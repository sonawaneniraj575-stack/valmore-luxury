import { Response, NextFunction } from 'express';
import { Order } from '../models/Order';
import { AuthRequest } from '../middleware/auth';

export const getOrders = async (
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
      status,
      paymentStatus,
      page = 1,
      limit = 10,
      sortBy = 'createdAt',
      sortOrder = 'desc',
    } = req.query;

    const filter: any = {};
    
    if (req.user.role === 'customer') {
      filter.customer = req.user._id;
    }

    if (status) filter.status = status;
    if (paymentStatus) filter.paymentStatus = paymentStatus;

    const sortOptions: any = {};
    sortOptions[sortBy as string] = sortOrder === 'desc' ? -1 : 1;

    const pageNumber = Math.max(1, Number(page));
    const limitNumber = Math.min(50, Math.max(1, Number(limit)));
    const skip = (pageNumber - 1) * limitNumber;

    const [orders, totalOrders] = await Promise.all([
      Order.find(filter)
        .sort(sortOptions)
        .skip(skip)
        .limit(limitNumber)
        .populate('items.product', 'name slug images')
        .populate('customer', 'firstName lastName email')
        .lean(),
      Order.countDocuments(filter),
    ]);

    const totalPages = Math.ceil(totalOrders / limitNumber);

    res.json({
      orders,
      pagination: {
        currentPage: pageNumber,
        totalPages,
        totalOrders,
        hasNextPage: pageNumber < totalPages,
        hasPrevPage: pageNumber > 1,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getOrderById = async (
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

    const { id } = req.params;

    const filter: any = { _id: id };
    
    if (req.user.role === 'customer') {
      filter.customer = req.user._id;
    }

    const order = await Order.findOne(filter)
      .populate('items.product', 'name slug images specifications')
      .populate('customer', 'firstName lastName email phoneNumber')
      .lean();

    if (!order) {
      res.status(404).json({
        error: 'Order not found',
        message: 'The requested order was not found',
      });
      return;
    }

    res.json({ order });
  } catch (error) {
    next(error);
  }
};

export const getOrderByNumber = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { orderNumber } = req.params;
    const { email } = req.query;

    let filter: any = { orderNumber };

    if (req.user) {
      if (req.user.role === 'customer') {
        filter.customer = req.user._id;
      }
    } else if (email) {
      filter['billingAddress.email'] = email;
    } else {
      res.status(400).json({
        error: 'Authentication or email required',
        message: 'Please login or provide the email used for the order',
      });
      return;
    }

    const order = await Order.findOne(filter)
      .populate('items.product', 'name slug images')
      .lean();

    if (!order) {
      res.status(404).json({
        error: 'Order not found',
        message: 'The requested order was not found',
      });
      return;
    }

    res.json({ order });
  } catch (error) {
    next(error);
  }
};

export const updateOrderStatus = async (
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

    const { id } = req.params;
    const { status, notes, tracking } = req.body;

    const order = await Order.findById(id);
    if (!order) {
      res.status(404).json({
        error: 'Order not found',
        message: 'The requested order was not found',
      });
      return;
    }

    const oldStatus = order.status;
    order.status = status;
    
    if (notes) {
      order.notes = notes;
    }

    if (tracking) {
      order.tracking = {
        carrier: tracking.carrier,
        trackingNumber: tracking.trackingNumber,
        trackingUrl: tracking.trackingUrl,
      };
    }

    if (status === 'delivered' && !order.actualDeliveryDate) {
      order.actualDeliveryDate = new Date();
    }

    order.history.push({
      status: status,
      timestamp: new Date(),
      note: `Status updated from ${oldStatus} to ${status}`,
   updatedBy: req.user!._id as any,
    });

    await order.save();

    res.json({
      message: 'Order status updated successfully',
      order: {
        id: order._id,
        orderNumber: order.orderNumber,
        status: order.status,
        tracking: order.tracking,
        updatedAt: order.updatedAt,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const cancelOrder = async (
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

    const { id } = req.params;
    const { reason } = req.body;

    const filter: any = { _id: id };
    
    if (req.user.role === 'customer') {
      filter.customer = req.user._id;
    }

    const order = await Order.findOne(filter);
    if (!order) {
      res.status(404).json({
        error: 'Order not found',
        message: 'The requested order was not found',
      });
      return;
    }

    if (!['pending', 'confirmed'].includes(order.status)) {
      res.status(400).json({
        error: 'Cannot cancel order',
        message: 'Order cannot be cancelled in its current status',
      });
      return;
    }

    order.status = 'cancelled';
    order.history.push({
      status: 'cancelled',
      timestamp: new Date(),
      note: reason || 'Order cancelled by customer',
      updatedBy: req.user!._id as any,
    });

    await order.save();

    res.json({
      message: 'Order cancelled successfully',
      order: {
        id: order._id,
        orderNumber: order.orderNumber,
        status: order.status,
        cancelledAt: new Date(),
      },
    });
  } catch (error) {
    next(error);
  }
};