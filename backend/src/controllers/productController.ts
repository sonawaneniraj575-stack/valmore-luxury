import { Request, Response, NextFunction } from 'express';
import { Product } from '../models/Product';
import { AuthRequest } from '../middleware/auth';

export const getAllProducts = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const {
      category,
      subcategory,
      minPrice,
      maxPrice,
      isLimitedEdition,
      tags,
      sortBy = 'createdAt',
      sortOrder = 'desc',
      page = 1,
      limit = 20,
      search,
    } = req.query;

    const filter: any = { isActive: true };

    if (category) filter.category = category;
    if (subcategory) filter.subcategory = subcategory;
    if (isLimitedEdition !== undefined) filter.isLimitedEdition = isLimitedEdition === 'true';
    
    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = Number(minPrice);
      if (maxPrice) filter.price.$lte = Number(maxPrice);
    }

    if (tags) {
      const tagArray = Array.isArray(tags) ? tags : [tags];
      filter.tags = { $in: tagArray };
    }

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { shortDescription: { $regex: search, $options: 'i' } },
        { tags: { $regex: search, $options: 'i' } },
      ];
    }

    const sortOptions: any = {};
    sortOptions[sortBy as string] = sortOrder === 'desc' ? -1 : 1;

    const pageNumber = Math.max(1, Number(page));
    const limitNumber = Math.min(100, Math.max(1, Number(limit)));
    const skip = (pageNumber - 1) * limitNumber;

    const [products, totalProducts] = await Promise.all([
      Product.find(filter)
        .sort(sortOptions)
        .skip(skip)
        .limit(limitNumber)
        .populate('createdBy', 'firstName lastName')
        .lean(),
      Product.countDocuments(filter),
    ]);

    const totalPages = Math.ceil(totalProducts / limitNumber);

    res.json({
      products,
      pagination: {
        currentPage: pageNumber,
        totalPages,
        totalProducts,
        hasNextPage: pageNumber < totalPages,
        hasPrevPage: pageNumber > 1,
      },
      filters: {
        category,
        subcategory,
        minPrice,
        maxPrice,
        isLimitedEdition,
        tags,
        search,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getProductById = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;

    const product = await Product.findOne({ _id: id, isActive: true })
      .populate('createdBy', 'firstName lastName')
      .lean();

    if (!product) {
      res.status(404).json({
        error: 'Product not found',
        message: 'The requested product was not found or is no longer available',
      });
      return;
    }

    res.json({ product });
  } catch (error) {
    next(error);
  }
};

export const getProductBySlug = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { slug } = req.params;

    const product = await Product.findOne({ slug, isActive: true })
      .populate('createdBy', 'firstName lastName')
      .lean();

    if (!product) {
      res.status(404).json({
        error: 'Product not found',
        message: 'The requested product was not found or is no longer available',
      });
      return;
    }

    res.json({ product });
  } catch (error) {
    next(error);
  }
};

export const createProduct = async (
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

    const productData = {
      ...req.body,
      createdBy: req.user._id,
      updatedBy: req.user._id,
    };

    // Check for duplicate SKU
    const existingProduct = await Product.findOne({ sku: productData.sku });
    if (existingProduct) {
      res.status(409).json({
        error: 'Duplicate SKU',
        message: 'A product with this SKU already exists',
      });
      return;
    }

    const product = await Product.create(productData);

    res.status(201).json({
      message: 'Product created successfully',
      product,
    });
  } catch (error: any) {
    if (error.code === 11000) {
      const field = Object.keys(error.keyValue)[0];
      res.status(409).json({
        error: 'Duplicate entry',
        message: `A product with this ${field} already exists`,
      });
    } else {
      next(error);
    }
  }
};

export const updateProduct = async (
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
    const updateData = {
      ...req.body,
      updatedBy: req.user._id,
    };

    const product = await Product.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true }
    );

    if (!product) {
      res.status(404).json({
        error: 'Product not found',
        message: 'The requested product was not found',
      });
      return;
    }

    res.json({
      message: 'Product updated successfully',
      product,
    });
  } catch (error: any) {
    if (error.code === 11000) {
      const field = Object.keys(error.keyValue)[0];
      res.status(409).json({
        error: 'Duplicate entry',
        message: `A product with this ${field} already exists`,
      });
    } else {
      next(error);
    }
  }
};

export const deleteProduct = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;

    const product = await Product.findById(id);
    if (!product) {
      res.status(404).json({
        error: 'Product not found',
        message: 'The requested product was not found',
      });
      return;
    }

    // Soft delete by setting isActive to false
    product.isActive = false;
    if (req.user) {
     product.updatedBy = req.user!._id as any;
    }
    await product.save();

    res.json({
      message: 'Product deleted successfully',
      product: {
        id: product._id,
        name: product.name,
        isActive: product.isActive,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getFeaturedProducts = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { category, limit = 6 } = req.query;

    const filter: any = {
      isActive: true,
    };

    if (category) {
      filter.category = category;
    }

    const products = await Product.find(filter)
      .sort({ 'ratings.averageRating': -1, createdAt: -1 })
      .limit(Number(limit))
      .select('name slug price originalPrice images shortDescription category isLimitedEdition limitedEditionDetails inventory')
      .lean();

    res.json({
      products,
      message: `Featured ${category || 'products'} retrieved successfully`,
    });
  } catch (error) {
    next(error);
  }
};

export const getLimitedEditionProducts = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { category, limit = 10 } = req.query;

    const filter: any = {
      isActive: true,
      isLimitedEdition: true,
    };

    if (category) {
      filter.category = category;
    }

    const products = await Product.find(filter)
      .sort({ 'limitedEditionDetails.remainingPieces': 1, createdAt: -1 })
      .limit(Number(limit))
      .select('name slug price images shortDescription category limitedEditionDetails inventory')
      .lean();

    res.json({
      products,
      message: 'Limited edition products retrieved successfully',
    });
  } catch (error) {
    next(error);
  }
};