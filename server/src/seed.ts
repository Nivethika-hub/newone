import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Product from './models/Product';
import User from './models/User';

dotenv.config();

const dummyProducts = [
  {
    title: 'Vintage Computer Terminal',
    description: 'Classic computer terminal from the 80s, fully functional and restored.',
    category: 'Electronics',
    price: 4500,
    image: 'https://images.unsplash.com/photo-1555680202-c86f0e12f086?w=800&q=80',
    rating: 4.5
  },
  {
    title: 'Refurbished Mechanical Keyboard',
    description: 'Custom built mechanical keyboard with clicky switches.',
    category: 'Electronics',
    price: 1200,
    image: 'https://images.unsplash.com/photo-1595225476474-87563907a212?w=800&q=80',
    rating: 4.8
  },
  {
    title: 'Upcycled Denim Jacket',
    description: 'Hand-painted vintage denim jacket with unique patchwork.',
    category: 'Fashion',
    price: 2500,
    image: 'https://images.unsplash.com/photo-1576995853123-5a10305d93c0?w=800&q=80',
    rating: 4.2
  },
  {
    title: 'Antique Wooden Side Table',
    description: 'Beautifully restored solid wood side table from the 1920s.',
    category: 'Home & Garden',
    price: 3200,
    image: 'https://images.unsplash.com/photo-1533090481720-856c6e3c1fdc?w=800&q=80',
    rating: 4.9
  },
  {
    title: 'Classic Literature Collection',
    description: 'Set of 10 classic novels in excellent condition.',
    category: 'Books',
    price: 1500,
    image: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?w=800&q=80',
    rating: 4.7
  },
  {
    title: 'Used Tennis Racket',
    description: 'Professional grade tennis racket, gently used.',
    category: 'Sports',
    price: 1800,
    image: 'https://images.unsplash.com/photo-1617083934555-56d4001d0c41?w=800&q=80',
    rating: 4.0
  },
  {
    title: 'Handcrafted Ceramic Vases',
    description: 'Set of 3 beautifully glazed ceramic vases.',
    category: 'Home & Garden',
    price: 2100,
    image: 'https://images.unsplash.com/photo-1612196808214-b8e1d6145a8c?w=800&q=80',
    rating: 4.6
  },
  {
    title: 'Vintage Leather Boots',
    description: 'Genuine leather boots, worn-in perfectly.',
    category: 'Fashion',
    price: 3500,
    image: 'https://images.unsplash.com/photo-1608256246200-53e65329e394?w=800&q=80',
    rating: 4.3
  }
];

const seedDB = async () => {
  try {
    const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/ecofinds';
    await mongoose.connect(mongoUri);
    console.log('MongoDB Connected for Seeding');

    // Create a dummy seller
    let seller = await User.findOne({ email: 'seller@ecofinds.com' });
    if (!seller) {
      seller = new User({
        username: 'EcoSeller',
        email: 'seller@ecofinds.com',
        password: 'password123'
      });
      await seller.save();
    }

    // Clear existing products
    await Product.deleteMany({});
    console.log('Existing products cleared');

    // Insert dummy products with the seller's ID
    const productsToInsert = dummyProducts.map(p => ({
      ...p,
      sellerId: seller._id
    }));

    await Product.insertMany(productsToInsert);
    console.log('Dummy products seeded successfully');

    process.exit(0);
  } catch (error) {
    console.error('Seeding error:', error);
    process.exit(1);
  }
};

seedDB();
