import React, { useState, useEffect } from 'react';
import { Navigation } from './navigation';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Card, CardContent } from './ui/card';
import { Badge } from './ui/badge';
import { SocialFooter } from './social-footer';
import { Search, Plus, Heart, Star } from 'lucide-react';
import { ImageWithFallback } from './figma/ImageWithFallback';
import type { User, Product } from '../App';
import { CATEGORIES } from '../App';
import { getProducts, getWishlistIds, toggleWishlist as apiToggleWishlist, addToCart } from '../services/api';
import { toast } from 'sonner';

interface ProductFeedProps {
  onNavigate: (screen: string, product?: Product) => void;
  currentUser: User | null;
}

export function ProductFeed({ onNavigate, currentUser }: ProductFeedProps) {
  const [products, setProducts] = useState<Product[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [sortBy, setSortBy] = useState<string>('newest');
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [wishlistedItems, setWishlistedItems] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Load products from backend
    setIsLoading(true);
    getProducts()
      .then((data) => {
        const mapped: Product[] = data.map((p) => ({
          id: p.id,
          title: p.title,
          description: p.description,
          category: p.category,
          price: p.price,
          image: p.image,
          sellerId: p.sellerId,
          createdAt: p.createdAt,
          rating: p.rating,
          isWishlisted: false,
        }));
        setProducts(mapped);
      })
      .catch(() => toast.error('Failed to load products'))
      .finally(() => setIsLoading(false));

    if (currentUser) {
      getWishlistIds()
        .then((ids) => setWishlistedItems(ids))
        .catch(() => {});
    }
  }, [currentUser]);

  useEffect(() => {
    let filtered = products;

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(product =>
        product.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.description.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Filter by category
    if (selectedCategory !== 'all') {
      filtered = filtered.filter(product => product.category === selectedCategory);
    }

    // Sort products
    filtered = [...filtered].sort((a, b) => {
      switch (sortBy) {
        case 'price-low':
          return a.price - b.price;
        case 'price-high':
          return b.price - a.price;
        case 'newest':
        default:
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }
    });

    setFilteredProducts(filtered);
  }, [products, searchTerm, selectedCategory, sortBy]);

  const handleLogout = () => {
    localStorage.removeItem('ecofinds_token');
    onNavigate('auth');
  };

  const handleToggleWishlist = async (productId: string, event: React.MouseEvent) => {
    event.stopPropagation();
    if (!currentUser) {
      toast.error('Please log in to save to wishlist');
      return;
    }
    try {
      const { wishlisted } = await apiToggleWishlist(productId);
      setWishlistedItems((prev) =>
        wishlisted ? [...prev, productId] : prev.filter((id) => id !== productId)
      );
    } catch {
      toast.error('Failed to update wishlist');
    }
  };

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, index) => (
      <Star
        key={index}
        className={`h-4 w-4 ${index < Math.floor(rating) ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`}
      />
    ));
  };

  return (
    <div className="min-h-screen bg-transparent pb-20 md:pb-0">
      <Navigation 
        currentUser={currentUser}
        onNavigate={onNavigate}
        onLogout={handleLogout}
        currentScreen="feed"
      />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          {/* Header Section */}
          <div className="text-center mb-12">
            <h1 className="text-4xl md:text-5xl font-bold mb-4" style={{ color: '#102320' }}>
              Discover Sustainable <span style={{ color: '#4D2D18' }}>Treasures</span>
            </h1>
            <p className="text-lg md:text-xl" style={{ color: '#4D2D18' }}>
              Browse eco-friendly marketplace items in Indian Rupees (₹)
            </p>
          </div>
          
          {/* Search and Filters */}
          <div className="flex flex-col lg:flex-row gap-4 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4" style={{ color: '#102320' }} />
              <Input
                placeholder="Search pre-loved treasures..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 border-0 shadow-md"
                style={{ backgroundColor: 'rgba(202, 186, 156, 0.8)', color: '#102320' }}
              />
            </div>
            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
              <SelectTrigger className="w-full lg:w-48 border-0 shadow-md" style={{ backgroundColor: 'rgba(202, 186, 156, 0.8)', color: '#102320' }}>
                <SelectValue placeholder="All Categories" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {CATEGORIES.map(category => (
                  <SelectItem key={category} value={category}>{category}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            
            {/* Sorting Buttons */}
            <div className="flex gap-2">
              {[
                { key: 'newest', label: 'Newest' },
                { key: 'price-low', label: 'Price: Low' },
                { key: 'price-high', label: 'Price: High' }
              ].map((sort) => (
                <Button
                  key={sort.key}
                  variant={sortBy === sort.key ? "default" : "outline"}
                  onClick={() => setSortBy(sort.key)}
                  className="px-4 py-2 rounded-full transition-all duration-200 hover:scale-105"
                  style={sortBy === sort.key ? 
                    { backgroundColor: '#4D2D18', color: '#CABA9C', border: 'none' } :
                    { borderColor: '#4C6444', color: '#4C6444', backgroundColor: 'transparent' }
                  }
                >
                  {sort.label}
                </Button>
              ))}
            </div>
          </div>
        </div>

        {/* Products Grid */}
        {isLoading ? (
          <div className="text-center py-12">
            <p className="text-gray-500 mb-4">Loading products...</p>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-500 mb-4">No products found</p>
            {currentUser && (
              <Button onClick={() => onNavigate('add-product')}>
                Add the first product
              </Button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredProducts.map((product) => (
              <Card 
                key={product.id} 
                className="cursor-pointer hover:shadow-xl hover:scale-105 transition-all duration-300 border-0 shadow-lg overflow-hidden"
                style={{ backgroundColor: 'rgba(202, 186, 156, 0.8)', border: '1px solid rgba(16, 35, 32, 0.1)' }}
                onClick={() => onNavigate('product-detail', product)}
              >
                <CardContent className="p-0">
                  <div className="relative aspect-square overflow-hidden">
                    <ImageWithFallback
                      src={product.image || ''}
                      alt={product.title}
                      className="w-full h-full object-cover transition-transform duration-300 hover:scale-110"
                    />
                    {/* Wishlist Heart */}
                    <Button
                      variant="ghost"
                      size="sm"
                      className="absolute top-2 right-2 p-2 rounded-full transition-all duration-200 hover:scale-110"
                      style={{ 
                        backgroundColor: 'rgba(255, 255, 255, 0.9)',
                        backdropFilter: 'blur(4px)'
                      }}
                      onClick={(e) => handleToggleWishlist(product.id, e)}
                    >
                      <Heart 
                        className={`h-4 w-4 ${
                          wishlistedItems.includes(product.id) 
                            ? 'fill-red-500 text-red-500' 
                            : 'text-gray-600'
                        }`} 
                      />
                    </Button>
                  </div>
                  <div className="p-4">
                    <h3 className="text-lg font-medium mb-2 line-clamp-2" style={{ color: '#102320' }}>{product.title}</h3>
                    
                    {/* Star Rating */}
                    {product.rating && (
                      <div className="flex items-center gap-1 mb-2">
                        {renderStars(product.rating)}
                        <span className="text-sm ml-1" style={{ color: '#4D2D18' }}>
                          ({product.rating})
                        </span>
                      </div>
                    )}
                    
                    <Badge 
                      variant="secondary" 
                      className="mb-3 px-3 py-1 rounded-full"
                      style={{ backgroundColor: '#4C6444', color: '#CABA9C' }}
                    >
                      {product.category}
                    </Badge>
                    <p className="text-2xl font-bold" style={{ color: '#4D2D18' }}>
                      ₹{product.price.toFixed(2)}
                    </p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </main>

      <SocialFooter />
    </div>
  );
}