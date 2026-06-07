import { Router, Request, Response } from 'express';
import Product from '../models/Product';
import { protect, AuthRequest } from '../middleware/auth';

const router = Router();

// @route  GET /api/products
// @desc   Get all products with optional search, filter, sort
router.get('/', async (req: Request, res: Response): Promise<void> => {
  try {
    const { search, category, sort } = req.query as Record<string, string>;

    // Build query filter
    const filter: Record<string, unknown> = {};
    if (category && category !== 'all') {
      filter.category = category;
    }
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }

    // Build sort
    let sortOption: Record<string, 1 | -1> = { createdAt: -1 };
    if (sort === 'price-low') sortOption = { price: 1 };
    if (sort === 'price-high') sortOption = { price: -1 };

    const products = await Product.find(filter)
      .sort(sortOption)
      .populate('sellerId', 'username profileImage');

    const mapped = products.map((p) => ({
      id: p._id.toString(),
      title: p.title,
      description: p.description,
      category: p.category,
      price: p.price,
      image: p.image,
      sellerId: p.sellerId.toString(),
      rating: p.rating,
      createdAt: p.createdAt.toISOString(),
    }));

    res.json(mapped);
  } catch (error) {
    console.error('Get products error:', error);
    res.status(500).json({ message: 'Server error fetching products' });
  }
});

// @route  POST /api/products
// @desc   Create a new product listing (protected)
router.post('/', protect, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { title, description, category, price, image } = req.body;

    if (!title || !description || !category || price === undefined) {
      res.status(400).json({ message: 'Please provide title, description, category, and price' });
      return;
    }

    const product = await Product.create({
      title,
      description,
      category,
      price,
      image,
      sellerId: req.user!._id,
    });

    res.status(201).json({
      id: product._id.toString(),
      title: product.title,
      description: product.description,
      category: product.category,
      price: product.price,
      image: product.image,
      sellerId: product.sellerId.toString(),
      rating: product.rating,
      createdAt: product.createdAt.toISOString(),
    });
  } catch (error) {
    console.error('Create product error:', error);
    res.status(500).json({ message: 'Server error creating product' });
  }
});

// @route  GET /api/products/my
// @desc   Get current user's listings (protected)
router.get('/my', protect, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const products = await Product.find({ sellerId: req.user!._id }).sort({ createdAt: -1 });

    const mapped = products.map((p) => ({
      id: p._id.toString(),
      title: p.title,
      description: p.description,
      category: p.category,
      price: p.price,
      image: p.image,
      sellerId: p.sellerId.toString(),
      rating: p.rating,
      createdAt: p.createdAt.toISOString(),
    }));

    res.json(mapped);
  } catch (error) {
    console.error('Get my products error:', error);
    res.status(500).json({ message: 'Server error fetching your listings' });
  }
});

// @route  PUT /api/products/:id
// @desc   Update a product listing (protected, owner only)
router.put('/:id', protect, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      res.status(404).json({ message: 'Product not found' });
      return;
    }

    if (product.sellerId.toString() !== req.user!._id.toString()) {
      res.status(403).json({ message: 'Not authorized to update this product' });
      return;
    }

    const { title, description, category, price, image } = req.body;
    if (title) product.title = title;
    if (description) product.description = description;
    if (category) product.category = category;
    if (price !== undefined) product.price = price;
    if (image !== undefined) product.image = image;

    await product.save();

    res.json({
      id: product._id.toString(),
      title: product.title,
      description: product.description,
      category: product.category,
      price: product.price,
      image: product.image,
      sellerId: product.sellerId.toString(),
      rating: product.rating,
      createdAt: product.createdAt.toISOString(),
    });
  } catch (error) {
    console.error('Update product error:', error);
    res.status(500).json({ message: 'Server error updating product' });
  }
});

// @route  DELETE /api/products/:id
// @desc   Delete a product (protected, owner only)
router.delete('/:id', protect, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      res.status(404).json({ message: 'Product not found' });
      return;
    }

    if (product.sellerId.toString() !== req.user!._id.toString()) {
      res.status(403).json({ message: 'Not authorized to delete this product' });
      return;
    }

    await product.deleteOne();
    res.json({ message: 'Product deleted successfully' });
  } catch (error) {
    console.error('Delete product error:', error);
    res.status(500).json({ message: 'Server error deleting product' });
  }
});

export default router;
