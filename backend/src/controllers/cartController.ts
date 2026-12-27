import { Response, NextFunction } from 'express';
import { Cart } from '../models/Cart';
import { Product } from '../models/Product';
import { AuthRequest } from '../middleware/auth';
import { calculateTax, calculateShipping } from '../utils/razorpay';

export const getCart = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    let cart;

    if (req.user) {
      cart = await Cart.findOne({ customer: req.user._id })
        .populate('items.product', 'name slug price originalPrice images inventory isActive isLimitedEdition limitedEditionDetails')
        .lean();
    } else {
      const sessionId = req.headers['x-session-id'] as string;
      if (sessionId) {
        cart = await Cart.findOne({ sessionId })
          .populate('items.product', 'name slug price originalPrice images inventory isActive isLimitedEdition limitedEditionDetails')
          .lean();
      }
    }

    if (!cart) {
      res.json({
        cart: {
          items: [],
          totalItems: 0,
          subtotal: 0,
          currency: 'INR',
        },
        message: 'Cart is empty',
      });
      return;
    }

    // Filter out inactive products and update totals
    const activeItems = cart.items.filter((item: any) => 
      item.product && item.product.isActive
    );

    let subtotal = 0;
    const updatedItems = activeItems.map((item: any) => {
      const itemTotal = item.product.price * item.quantity;
      subtotal += itemTotal;
      return {
        ...item,
        totalPrice: itemTotal,
      };
    });

    // Calculate estimated tax and shipping
    const estimatedTax = calculateTax(subtotal);
    const estimatedShipping = calculateShipping(subtotal);
    const estimatedTotal = subtotal + estimatedTax + estimatedShipping;

    const updatedCart = {
      ...cart,
      items: updatedItems,
      totalItems: updatedItems.reduce((total: number, item: any) => total + item.quantity, 0),
      subtotal,
      estimatedTax,
      estimatedShipping,
      estimatedTotal,
    };

    // Update cart in database if totals changed
    if (cart.subtotal !== subtotal || cart.items.length !== updatedItems.length) {
      await Cart.findByIdAndUpdate(cart._id, {
        items: updatedItems,
        subtotal,
        totalItems: updatedCart.totalItems,
        estimatedTax,
        estimatedShipping,
        estimatedTotal,
      });
    }

    res.json({
      cart: updatedCart,
      message: 'Cart retrieved successfully',
    });
  } catch (error) {
    next(error);
  }
};

export const addToCart = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { product: productId, quantity = 1 } = req.body;

    // Validate product
    const product = await Product.findById(productId);
    if (!product || !product.isActive) {
      res.status(404).json({
        error: 'Product not found',
        message: 'The requested product is not available',
      });
      return;
    }

    // Check inventory
    if (product.inventory.trackInventory && product.inventory.quantity < quantity) {
      res.status(400).json({
        error: 'Insufficient inventory',
        message: `Only ${product.inventory.quantity} units available`,
      });
      return;
    }

    let cart;
    let cartFilter: any = {};

    if (req.user) {
      cartFilter.customer = req.user._id;
    } else {
      const sessionId = req.headers['x-session-id'] as string;
      if (!sessionId) {
        res.status(400).json({
          error: 'Session required',
          message: 'Please provide a session ID or login',
        });
        return;
      }
      cartFilter.sessionId = sessionId;
    }

    cart = await Cart.findOne(cartFilter);

    if (!cart) {
      // Create new cart
      const cartData: any = {
        items: [{
          product: productId,
          quantity,
        }],
        currency: 'INR',
      };

      if (req.user) {
        cartData.customer = req.user._id;
      } else {
        cartData.sessionId = req.headers['x-session-id'];
      }

      cart = await Cart.create(cartData);
    } else {
      // Update existing cart
      const existingItemIndex = cart.items.findIndex(
        item => item.product.toString() === productId
      );

      if (existingItemIndex > -1) {
        // Update quantity of existing item
        const newQuantity = cart.items[existingItemIndex].quantity + quantity;
        
        // Check total quantity against inventory
        if (product.inventory.trackInventory && product.inventory.quantity < newQuantity) {
          res.status(400).json({
            error: 'Insufficient inventory',
            message: `Cannot add ${quantity} more. Only ${product.inventory.quantity - cart.items[existingItemIndex].quantity} units can be added`,
          });
          return;
        }

        cart.items[existingItemIndex].quantity = newQuantity;
      } else {
        // Add new item
        cart.items.push({
          product: productId,
          quantity,
        } as any);
      }

      await cart.save();
    }

    // Populate and return updated cart
    const populatedCart = await Cart.findById(cart._id)
      .populate('items.product', 'name slug price originalPrice images inventory')
      .lean();

    res.status(201).json({
      message: 'Product added to cart successfully',
      cart: populatedCart,
    });
  } catch (error) {
    next(error);
  }
};

export const updateCartItem = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { product: productId, quantity } = req.body;

    if (quantity < 0) {
      res.status(400).json({
        error: 'Invalid quantity',
        message: 'Quantity cannot be negative',
      });
      return;
    }

    let cartFilter: any = {};
    if (req.user) {
      cartFilter.customer = req.user._id;
    } else {
      const sessionId = req.headers['x-session-id'] as string;
      if (!sessionId) {
        res.status(400).json({
          error: 'Session required',
          message: 'Please provide a session ID or login',
        });
        return;
      }
      cartFilter.sessionId = sessionId;
    }

    const cart = await Cart.findOne(cartFilter);
    if (!cart) {
      res.status(404).json({
        error: 'Cart not found',
        message: 'No cart found for this user/session',
      });
      return;
    }

    const itemIndex = cart.items.findIndex(
      item => item.product.toString() === productId
    );

    if (itemIndex === -1) {
      res.status(404).json({
        error: 'Item not found',
        message: 'Product not found in cart',
      });
      return;
    }

    if (quantity === 0) {
      // Remove item from cart
      cart.items.splice(itemIndex, 1);
    } else {
      // Validate inventory
      const product = await Product.findById(productId);
      if (product && product.inventory.trackInventory && product.inventory.quantity < quantity) {
        res.status(400).json({
          error: 'Insufficient inventory',
          message: `Only ${product.inventory.quantity} units available`,
        });
        return;
      }

      // Update quantity
      cart.items[itemIndex].quantity = quantity;
    }

    await cart.save();

    // Populate and return updated cart
    const populatedCart = await Cart.findById(cart._id)
      .populate('items.product', 'name slug price originalPrice images inventory')
      .lean();

    res.json({
      message: quantity === 0 ? 'Item removed from cart' : 'Cart item updated successfully',
      cart: populatedCart,
    });
  } catch (error) {
    next(error);
  }
};

export const removeFromCart = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { productId } = req.params;

    let cartFilter: any = {};
    if (req.user) {
      cartFilter.customer = req.user._id;
    } else {
      const sessionId = req.headers['x-session-id'] as string;
      if (!sessionId) {
        res.status(400).json({
          error: 'Session required',
          message: 'Please provide a session ID or login',
        });
        return;
      }
      cartFilter.sessionId = sessionId;
    }

    const cart = await Cart.findOne(cartFilter);
    if (!cart) {
      res.status(404).json({
        error: 'Cart not found',
        message: 'No cart found for this user/session',
      });
      return;
    }

    cart.items = cart.items.filter(
      item => item.product.toString() !== productId
    );

    await cart.save();

    // Populate and return updated cart
    const populatedCart = await Cart.findById(cart._id)
      .populate('items.product', 'name slug price originalPrice images inventory')
      .lean();

    res.json({
      message: 'Item removed from cart successfully',
      cart: populatedCart,
    });
  } catch (error) {
    next(error);
  }
};

export const clearCart = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    let cartFilter: any = {};
    if (req.user) {
      cartFilter.customer = req.user._id;
    } else {
      const sessionId = req.headers['x-session-id'] as string;
      if (!sessionId) {
        res.status(400).json({
          error: 'Session required',
          message: 'Please provide a session ID or login',
        });
        return;
      }
      cartFilter.sessionId = sessionId;
    }

    const result = await Cart.findOneAndDelete(cartFilter);

    if (!result) {
      res.status(404).json({
        error: 'Cart not found',
        message: 'No cart found for this user/session',
      });
      return;
    }

    res.json({
      message: 'Cart cleared successfully',
      cart: {
        items: [],
        totalItems: 0,
        subtotal: 0,
        currency: 'INR',
      },
    });
  } catch (error) {
    next(error);
  }
};