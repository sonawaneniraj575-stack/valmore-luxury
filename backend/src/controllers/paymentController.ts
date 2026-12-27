import { Response, NextFunction } from 'express';
import { AuthRequest } from '../middleware/auth';
import { Order } from '../models/Order';
import { Cart } from '../models/Cart';
import { Product } from '../models/Product';
import {
  createRazorpayOrder,
  verifyRazorpayPayment,
  fetchPaymentDetails,
  refundPayment,
  calculateTax,
  calculateShipping,
  formatDisplayAmount,
} from '../utils/razorpay';

export const createPaymentOrder = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({
        error: 'Authentication required',
        message: 'User not found in request',
      });
      return;
    }

    const {
      items,
      billingAddress,
      shippingAddress,
      shippingMethod = 'standard',
      currency = 'INR',
      notes,
    } = req.body;

    // Validate and calculate order totals
    let subtotal = 0;
    const orderItems = [];

    for (const item of items) {
      const product = await Product.findById(item.product);
      if (!product) {
        res.status(404).json({
          error: 'Product not found',
          message: `Product with ID ${item.product} not found`,
        });
        return;
      }

      if (!product.isActive) {
        res.status(400).json({
          error: 'Product unavailable',
          message: `Product ${product.name} is currently unavailable`,
        });
        return;
      }

      if (product.inventory.trackInventory && product.inventory.quantity < item.quantity) {
        res.status(400).json({
          error: 'Insufficient inventory',
          message: `Only ${product.inventory.quantity} units of ${product.name} available`,
        });
        return;
      }

      const itemTotal = product.price * item.quantity;
      subtotal += itemTotal;

      orderItems.push({
        product: product._id,
        quantity: item.quantity,
        price: product.price,
        totalPrice: itemTotal,
      });
    }

    // Calculate tax and shipping
    const taxAmount = calculateTax(subtotal);
    const shippingCost = calculateShipping(subtotal, shippingAddress.country, shippingAddress.state);
    const total = subtotal + taxAmount + shippingCost;

    // Generate unique order number
    const timestamp = Date.now().toString();
    const random = Math.random().toString(36).substr(2, 4).toUpperCase();
    const orderNumber = `VAL-${timestamp.slice(-6)}${random}`;

    // Create order record
    const order = await Order.create({
      orderNumber,
      customer: req.user._id,
      items: orderItems,
      subtotal,
      tax: {
        amount: taxAmount,
        percentage: 18,
      },
      shipping: {
        method: shippingMethod,
        cost: shippingCost,
      },
      total,
      currency,
      billingAddress,
      shippingAddress,
      paymentDetails: {
        method: 'razorpay',
      },
      notes,
    });

    // Create Razorpay order
    console.log('Creating payment order for:', {
      orderId: order._id,
      orderNumber: order.orderNumber,
      total,
      currency,
      customerId: req.user._id
    });
    
    const razorpayOrder = await createRazorpayOrder({
      amount: total,
      currency,
      receipt: order.orderNumber,
      notes: {
        orderId: (order._id as any).toString(),
        customerId: (req.user!._id as any).toString(),
      },
    });
    
    console.log('Razorpay order created successfully for order:', order.orderNumber);

    // Update order with Razorpay order ID
    order.paymentDetails.razorpayOrderId = razorpayOrder.id;
    await order.save();

    res.status(201).json({
      message: 'Payment order created successfully',
      order: {
        id: order._id,
        orderNumber: order.orderNumber,
        total: order.total,
        currency: order.currency,
      },
      razorpayOrder: {
        id: razorpayOrder.id,
        amount: razorpayOrder.amount,
        currency: razorpayOrder.currency,
      },
      paymentDetails: {
        keyId: process.env.RAZORPAY_KEY_ID,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const verifyPayment = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const {
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature,
    } = req.body;

    if (!razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
      res.status(400).json({
        error: 'Missing payment verification data',
        message: 'Razorpay order ID, payment ID, and signature are required',
      });
      return;
    }

    // Verify payment signature
    const isValid = verifyRazorpayPayment(
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature
    );

    if (!isValid) {
      res.status(400).json({
        error: 'Payment verification failed',
        message: 'Invalid payment signature',
      });
      return;
    }

    // Find and update order
    const order = await Order.findOne({
      'paymentDetails.razorpayOrderId': razorpayOrderId,
    }).populate('items.product', 'name inventory');

    if (!order) {
      res.status(404).json({
        error: 'Order not found',
        message: 'Order associated with this payment not found',
      });
      return;
    }

    // Fetch payment details from Razorpay
    const paymentDetails = await fetchPaymentDetails(razorpayPaymentId);

    // Update order with payment information
    order.paymentDetails.razorpayPaymentId = razorpayPaymentId;
    order.paymentDetails.razorpaySignature = razorpaySignature;
    order.paymentDetails.transactionId = paymentDetails.id;
    order.paymentStatus = 'completed';
    order.status = 'confirmed';

    await order.save();

    // Update product inventory
    for (const item of order.items) {
      const product = await Product.findById(item.product);
      if (product && product.inventory.trackInventory) {
        product.inventory.quantity -= item.quantity;
        
        // Update limited edition remaining pieces
        if (product.isLimitedEdition && product.limitedEditionDetails) {
          product.limitedEditionDetails.remainingPieces = 
            (product.limitedEditionDetails.remainingPieces || 0) - item.quantity;
        }
        
        await product.save();
      }
    }

    // Clear user's cart if exists
    if (req.user) {
      await Cart.findOneAndDelete({ customer: req.user._id });
    }

    res.json({
      message: 'Payment verified successfully',
      order: {
        id: order._id,
        orderNumber: order.orderNumber,
        status: order.status,
        paymentStatus: order.paymentStatus,
        total: order.total,
        currency: order.currency,
      },
      payment: {
        id: paymentDetails.id,
        amount: formatDisplayAmount(Number(paymentDetails.amount)),
        currency: paymentDetails.currency,
        status: paymentDetails.status,
        method: paymentDetails.method,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const refundOrder = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user || req.user.role !== 'admin') {
      res.status(403).json({
        error: 'Access denied',
        message: 'Admin privileges required',
      });
      return;
    }

    const { orderId } = req.params;
    const { amount, reason } = req.body;

    const order = await Order.findById(orderId);
    if (!order) {
      res.status(404).json({
        error: 'Order not found',
        message: 'Order not found',
      });
      return;
    }

    if (order.paymentStatus !== 'completed') {
      res.status(400).json({
        error: 'Cannot refund',
        message: 'Order payment is not completed',
      });
      return;
    }

    if (!order.paymentDetails.razorpayPaymentId) {
      res.status(400).json({
        error: 'Payment ID missing',
        message: 'Razorpay payment ID not found for this order',
      });
      return;
    }

    // Process refund
    const refund = await refundPayment(
      order.paymentDetails.razorpayPaymentId,
      amount,
      {
        orderId: order.orderNumber,
        reason: reason || 'Refund requested',
       refundedBy: (req.user!._id as any).toString(),
      }
    );

    // Update order status
    order.paymentStatus = amount && amount < order.total ? 'partially_refunded' : 'refunded';
    order.status = 'refunded';

    await order.save();

    res.json({
      message: 'Refund processed successfully',
      refund: {
        id: refund.id,
      amount: formatDisplayAmount(refund.amount || 0),
        currency: refund.currency,
        status: refund.status,
      },
      order: {
        id: order._id,
        orderNumber: order.orderNumber,
        status: order.status,
        paymentStatus: order.paymentStatus,
      },
    });
  } catch (error) {
    next(error);
  }
};