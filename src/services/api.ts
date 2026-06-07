// Central API client for EcoFinds backend

const BASE_URL = '/api';

function getToken(): string | null {
  return localStorage.getItem('ecofinds_token');
}

async function request<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Request failed' }));
    throw new Error(error.message || 'Request failed');
  }

  return response.json() as Promise<T>;
}

// ─── Auth ──────────────────────────────────────────────────────────────────

export interface ApiUser {
  id: string;
  email: string;
  username: string;
  profileImage?: string;
}

export async function signup(email: string, username: string, password: string): Promise<{ token: string; user: ApiUser }> {
  return request('/auth/signup', {
    method: 'POST',
    body: JSON.stringify({ email, username, password }),
  });
}

export async function login(email: string, password: string): Promise<{ token: string; user: ApiUser }> {
  return request('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
}

export async function verifyToken(): Promise<{ user: ApiUser }> {
  return request('/auth/verify');
}

export async function updateProfile(data: { username?: string; profileImage?: string }): Promise<{ user: ApiUser }> {
  return request('/auth/profile', {
    method: 'PUT',
    body: JSON.stringify(data),
  });
}

// ─── Products ──────────────────────────────────────────────────────────────

export interface ApiProduct {
  id: string;
  title: string;
  description: string;
  category: string;
  price: number;
  image?: string;
  sellerId: string;
  rating?: number;
  isWishlisted?: boolean;
  createdAt: string;
}

export async function getProducts(params?: { search?: string; category?: string; sort?: string }): Promise<ApiProduct[]> {
  const qs = new URLSearchParams(
    Object.fromEntries(Object.entries(params || {}).filter(([, v]) => v !== undefined && v !== '')) 
  ).toString();
  return request(`/products${qs ? `?${qs}` : ''}`);
}

export async function getMyProducts(): Promise<ApiProduct[]> {
  return request('/products/my');
}

export async function createProduct(data: Omit<ApiProduct, 'id' | 'sellerId' | 'rating' | 'createdAt' | 'isWishlisted'>): Promise<ApiProduct> {
  return request('/products', { method: 'POST', body: JSON.stringify(data) });
}

export async function updateProduct(id: string, data: Partial<ApiProduct>): Promise<ApiProduct> {
  return request(`/products/${id}`, { method: 'PUT', body: JSON.stringify(data) });
}

export async function deleteProduct(id: string): Promise<void> {
  return request(`/products/${id}`, { method: 'DELETE' });
}

// ─── Cart ──────────────────────────────────────────────────────────────────

export interface ApiCartItem extends ApiProduct {
  quantity: number;
}

export async function getCart(): Promise<ApiCartItem[]> {
  return request('/cart');
}

export async function addToCart(productId: string, quantity = 1): Promise<void> {
  return request('/cart/add', { method: 'POST', body: JSON.stringify({ productId, quantity }) });
}

export async function removeFromCart(productId: string): Promise<void> {
  return request(`/cart/remove/${productId}`, { method: 'DELETE' });
}

export async function clearCart(): Promise<void> {
  return request('/cart/clear', { method: 'DELETE' });
}

// ─── Wishlist ──────────────────────────────────────────────────────────────

export async function getWishlist(): Promise<ApiProduct[]> {
  return request('/wishlist');
}

export async function getWishlistIds(): Promise<string[]> {
  return request('/wishlist/ids');
}

export async function toggleWishlist(productId: string): Promise<{ wishlisted: boolean }> {
  return request(`/wishlist/toggle/${productId}`, { method: 'POST' });
}

// ─── Purchases ─────────────────────────────────────────────────────────────

export interface ApiPurchase {
  id: string;
  userId: string;
  total: number;
  date: string;
  products: Array<{
    id: string;
    title: string;
    price: number;
    quantity: number;
    image?: string;
    category: string;
  }>;
}

export async function getPurchases(): Promise<ApiPurchase[]> {
  return request('/purchases');
}

export async function checkout(): Promise<ApiPurchase> {
  return request('/purchases/checkout', { method: 'POST' });
}
