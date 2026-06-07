import { Router, Response } from 'express';
import Wishlist from '../models/Wishlist';
import { protect, AuthRequest } from '../middleware/auth';
import mongoose from 'mongoose';

const router = Router();

// @route  GET /api/wishlist
// @desc   Get current user's wishlist (populated)
router.get('/', protect, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const wishlist = await Wishlist.findOne({ userId: req.user!._id }).populate('productIds');

    if (!wishlist) {
      res.json([]);
      return;
    }

    const products = wishlist.productIds
      .filter(Boolean)
      .map((p) => {
        const product = p as unknown as {
          _id: { toString(): string };
          title: string;
          description: string;
          category: string;
          price: number;
          image?: string;
          sellerId: { toString(): string };
          rating?: number;
          createdAt: Date;
        };
        return {
          id: product._id.toString(),
          title: product.title,
          description: product.description,
          category: product.category,
          price: product.price,
          image: product.image,
          sellerId: product.sellerId.toString(),
          rating: product.rating,
          createdAt: product.createdAt?.toISOString(),
          isWishlisted: true,
        };
      });

    res.json(products);
  } catch (error) {
    console.error('Get wishlist error:', error);
    res.status(500).json({ message: 'Server error fetching wishlist' });
  }
});

// @route  GET /api/wishlist/ids
// @desc   Get IDs only (for quick checking in feed)
router.get('/ids', protect, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const wishlist = await Wishlist.findOne({ userId: req.user!._id });
    const ids = wishlist ? wishlist.productIds.map((id) => id.toString()) : [];
    res.json(ids);
  } catch (error) {
    console.error('Get wishlist ids error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route  POST /api/wishlist/toggle/:productId
// @desc   Add or remove a product from wishlist
router.post('/toggle/:productId', protect, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const productId = new mongoose.Types.ObjectId(req.params.productId);

    let wishlist = await Wishlist.findOne({ userId: req.user!._id });

    if (!wishlist) {
      wishlist = await Wishlist.create({ userId: req.user!._id, productIds: [productId] });
      res.json({ wishlisted: true });
      return;
    }

    const index = wishlist.productIds.findIndex((id) => id.toString() === productId.toString());
    if (index > -1) {
      wishlist.productIds.splice(index, 1);
      await wishlist.save();
      res.json({ wishlisted: false });
    } else {
      wishlist.productIds.push(productId);
      await wishlist.save();
      res.json({ wishlisted: true });
    }
  } catch (error) {
    console.error('Toggle wishlist error:', error);
    res.status(500).json({ message: 'Server error toggling wishlist' });
  }
});

export default router;
