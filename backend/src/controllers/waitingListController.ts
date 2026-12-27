import { Response, NextFunction } from 'express';
import { WaitingList } from '../models/WaitingList';
import { Product } from '../models/Product';
import { AuthRequest } from '../middleware/auth';

export const joinWaitingList = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { product: productId, email, preferences = {} } = req.body;

    // Validate product
    const product = await Product.findById(productId);
    if (!product) {
      res.status(404).json({
        error: 'Product not found',
        message: 'The requested product was not found',
      });
      return;
    }

    if (!product.isLimitedEdition) {
      res.status(400).json({
        error: 'Product not eligible',
        message: 'Only limited edition products can have waiting lists',
      });
      return;
    }

    // Check if user already on waiting list for this product
    const existingEntry = await WaitingList.findOne({
      product: productId,
      email,
      status: 'active',
    });

    if (existingEntry) {
      res.status(409).json({
        error: 'Already on waiting list',
        message: 'You are already on the waiting list for this product',
        waitingListEntry: {
          id: existingEntry._id,
          joinedAt: existingEntry.joinedAt,
          priority: existingEntry.priority,
        },
      });
      return;
    }

    // Get current queue position
    const currentQueueLength = await WaitingList.countDocuments({
      product: productId,
      status: 'active',
    });

    const waitingListEntry = await WaitingList.create({
      product: productId,
      customer: req.user?._id,
      email,
      priority: currentQueueLength + 1,
      preferences: {
        emailNotifications: preferences.emailNotifications ?? true,
        smsNotifications: preferences.smsNotifications ?? false,
        maxPrice: preferences.maxPrice,
      },
      source: req.user ? 'website' : 'api',
    });

    // Populate product details
    const populatedEntry = await WaitingList.findById(waitingListEntry._id)
      .populate('product', 'name slug images limitedEditionDetails')
      .lean();

    res.status(201).json({
      message: 'Successfully joined waiting list',
      waitingListEntry: populatedEntry,
      queuePosition: waitingListEntry.priority,
      estimatedAvailability: product.limitedEditionDetails?.remainingPieces 
        ? 'When product becomes available'
        : 'To be announced',
    });
  } catch (error: any) {
    if (error.code === 11000) {
      res.status(409).json({
        error: 'Already on waiting list',
        message: 'You are already on the waiting list for this product',
      });
    } else {
      next(error);
    }
  }
};

export const getWaitingListStatus = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { productId } = req.params;
    const { email } = req.query;

    if (!req.user && !email) {
      res.status(400).json({
        error: 'Email or authentication required',
        message: 'Please provide email or login to check waiting list status',
      });
      return;
    }

    const filter: any = { product: productId };
    
    if (req.user) {
      filter.customer = req.user._id;
    } else {
      filter.email = email;
    }

    const waitingListEntry = await WaitingList.findOne(filter)
      .populate('product', 'name slug images limitedEditionDetails')
      .lean();

    if (!waitingListEntry) {
      res.status(404).json({
        error: 'Not on waiting list',
        message: 'You are not on the waiting list for this product',
      });
      return;
    }

    // Get total queue length
    const totalInQueue = await WaitingList.countDocuments({
      product: productId,
      status: 'active',
    });

    res.json({
      waitingListEntry,
      queuePosition: waitingListEntry.priority,
      totalInQueue,
      status: waitingListEntry.status,
      joinedAt: waitingListEntry.joinedAt,
    });
  } catch (error) {
    next(error);
  }
};

export const updateWaitingListPreferences = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;
    const { preferences } = req.body;

    const waitingListEntry = await WaitingList.findById(id);
    
    if (!waitingListEntry) {
      res.status(404).json({
        error: 'Waiting list entry not found',
        message: 'The requested waiting list entry was not found',
      });
      return;
    }

    // Check ownership
   if (req.user && waitingListEntry.customer?.toString() !== (req.user!._id as any).toString()) {
      res.status(403).json({
        error: 'Access denied',
        message: 'You can only update your own waiting list preferences',
      });
      return;
    }

    waitingListEntry.preferences = {
      ...waitingListEntry.preferences,
      ...preferences,
    };

    await waitingListEntry.save();

    res.json({
      message: 'Waiting list preferences updated successfully',
      preferences: waitingListEntry.preferences,
    });
  } catch (error) {
    next(error);
  }
};

export const leaveWaitingList = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { productId } = req.params;
    const { email } = req.body;

    if (!req.user && !email) {
      res.status(400).json({
        error: 'Email or authentication required',
        message: 'Please provide email or login to leave waiting list',
      });
      return;
    }

    const filter: any = { 
      product: productId,
      status: 'active',
    };
    
    if (req.user) {
      filter.customer = req.user._id;
    } else {
      filter.email = email;
    }

    const waitingListEntry = await WaitingList.findOne(filter);
    
    if (!waitingListEntry) {
      res.status(404).json({
        error: 'Not on waiting list',
        message: 'You are not on the waiting list for this product',
      });
      return;
    }

    waitingListEntry.status = 'cancelled';
    waitingListEntry.cancelledAt = new Date();
    await waitingListEntry.save();

    // Update priorities for remaining entries
    await WaitingList.updateMany(
      {
        product: productId,
        status: 'active',
        priority: { $gt: waitingListEntry.priority },
      },
      { $inc: { priority: -1 } }
    );

    res.json({
      message: 'Successfully removed from waiting list',
      waitingListEntry: {
        id: waitingListEntry._id,
        status: waitingListEntry.status,
        cancelledAt: waitingListEntry.cancelledAt,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getProductWaitingList = async (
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

    const { productId } = req.params;
    const { status = 'active', page = 1, limit = 50 } = req.query;

    const pageNumber = Math.max(1, Number(page));
    const limitNumber = Math.min(100, Math.max(1, Number(limit)));
    const skip = (pageNumber - 1) * limitNumber;

    const filter: any = { product: productId };
    if (status !== 'all') {
      filter.status = status;
    }

    const [entries, totalEntries] = await Promise.all([
      WaitingList.find(filter)
        .sort({ priority: 1, joinedAt: 1 })
        .skip(skip)
        .limit(limitNumber)
        .populate('customer', 'firstName lastName email')
        .lean(),
      WaitingList.countDocuments(filter),
    ]);

    const totalPages = Math.ceil(totalEntries / limitNumber);

    res.json({
      entries,
      pagination: {
        currentPage: pageNumber,
        totalPages,
        totalEntries,
        hasNextPage: pageNumber < totalPages,
        hasPrevPage: pageNumber > 1,
      },
    });
  } catch (error) {
    next(error);
  }
};