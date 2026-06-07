import { Router, Response } from 'express';
import Cart from '../models/Cart';
import Product from '../models/Product';
import { protect, AuthRequest } from '../middleware/auth';

const router = Router();

// @route  GET /api/cart
// @desc   Get current user's cart (populated)
router.get('/', protect, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const cart = await Cart.findOne({ userId: req.user!._id }).populate('items.productId');

    if (!cart) {
      res.json([]);
      return;
    }

    const items = cart.items
      .filter((item) => item.productId) // filter out deleted products
      .map((item) => {
        const p = item.productId as unknown as {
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
          id: p._id.toString(),
          title: p.title,
          description: p.description,
          category: p.category,
          price: p.price,
          image: p.image,
          sellerId: p.sellerId.toString(),
          rating: p.rating,
          createdAt: p.createdAt?.toISOString(),
          quantity: item.quantity,
        };
      });

    res.json(items);
  } catch (error) {
    console.error('Get cart error:', error);
    res.status(500).json({ message: 'Server error fetching cart' });
  }
});

// @route  POST /api/cart/add
// @desc   Add a product to the cart
router.post('/add', protect, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { productId, quantity = 1 } = req.body;

    if (!productId) {
      res.status(400).json({ message: 'productId is required' });
      return;
    }

    const product = await Product.findById(productId);
    if (!product) {
      res.status(404).json({ message: 'Product not found' });
      return;
    }

    let cart = await Cart.findOne({ userId: req.user!._id });

    if (!cart) {
      cart = await Cart.create({ userId: req.user!._id, items: [{ productId, quantity }] });
    } else {
      const existingItem = cart.items.find((i) => i.productId.toString() === productId);
      if (existingItem) {
        existingItem.quantity += quantity;
      } else {
        cart.items.push({ productId, quantity });
      }
      await cart.save();
    }

    res.json({ message: 'Item added to cart' });
  } catch (error) {
    console.error('Add to cart error:', error);
    res.status(500).json({ message: 'Server error adding to cart' });
  }
});

// @route  DELETE /api/cart/remove/:productId
// @desc   Remove one item from cart
router.delete('/remove/:productId', protect, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const cart = await Cart.findOne({ userId: req.user!._id });
    if (!cart) {
      res.status(404).json({ message: 'Cart not found' });
      return;
    }

    cart.items = cart.items.filter((i) => i.productId.toString() !== req.params.productId);
    await cart.save();

    res.json({ message: 'Item removed from cart' });
  } catch (error) {
    console.error('Remove from cart error:', error);
    res.status(500).json({ message: 'Server error removing from cart' });
  }
});

// @route  DELETE /api/cart/clear
// @desc   Clear entire cart
router.delete('/clear', protect, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    await Cart.findOneAndUpdate({ userId: req.user!._id }, { items: [] });
    res.json({ message: 'Cart cleared' });
  } catch (error) {
    console.error('Clear cart error:', error);
    res.status(500).json({ message: 'Server error clearing cart' });
  }
});

export default router;
