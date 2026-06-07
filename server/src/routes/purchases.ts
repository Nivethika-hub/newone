import { Router, Response } from 'express';
import Purchase from '../models/Purchase';
import Cart from '../models/Cart';
import { protect, AuthRequest } from '../middleware/auth';

const router = Router();

// @route  GET /api/purchases
// @desc   Get current user's purchase history
router.get('/', protect, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const purchases = await Purchase.find({ userId: req.user!._id }).sort({ createdAt: -1 });

    const mapped = purchases.map((purchase) => ({
      id: purchase._id.toString(),
      userId: purchase.userId.toString(),
      total: purchase.total,
      date: purchase.createdAt.toISOString(),
      products: purchase.items.map((item) => ({
        id: item.productId.toString(),
        title: item.title,
        price: item.price,
        quantity: item.quantity,
        image: item.image,
        category: item.category,
      })),
    }));

    res.json(mapped);
  } catch (error) {
    console.error('Get purchases error:', error);
    res.status(500).json({ message: 'Server error fetching purchases' });
  }
});

// @route  POST /api/purchases/checkout
// @desc   Checkout - create purchase from cart and clear it
router.post('/checkout', protect, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const cart = await Cart.findOne({ userId: req.user!._id }).populate('items.productId');

    if (!cart || cart.items.length === 0) {
      res.status(400).json({ message: 'Your cart is empty' });
      return;
    }

    // Map cart items to purchase items snapshot
    const items = cart.items
      .filter((item) => item.productId)
      .map((item) => {
        const p = item.productId as unknown as {
          _id: { toString(): string };
          title: string;
          price: number;
          image?: string;
          category: string;
        };
        return {
          productId: p._id,
          title: p.title,
          price: p.price,
          quantity: item.quantity,
          image: p.image,
          category: p.category,
        };
      });

    const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

    const purchase = await Purchase.create({
      userId: req.user!._id,
      items,
      total,
    });

    // Clear the cart after checkout
    cart.items = [];
    await cart.save();

    res.status(201).json({
      id: purchase._id.toString(),
      total: purchase.total,
      date: purchase.createdAt.toISOString(),
      products: purchase.items.map((item) => ({
        id: item.productId.toString(),
        title: item.title,
        price: item.price,
        quantity: item.quantity,
        image: item.image,
        category: item.category,
      })),
    });
  } catch (error) {
    console.error('Checkout error:', error);
    res.status(500).json({ message: 'Server error during checkout' });
  }
});

export default router;
