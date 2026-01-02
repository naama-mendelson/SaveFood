export type ID = string;

export interface User {
  id: ID;
  email: string;
  role: 'admin' | 'customer';
  createdAt: number;
}

export interface Product {
  id: ID;
  name: string;
  vendor: string; // bakery/restaurant
  category: string;
  location: string; // city/area
  price: number; // NIS
  quantity: number;
  expiresAt: number; // epoch ms
  createdAt: number;
  updatedAt: number;
  description?: string;
  tags?: string[];
  shop?: ShopInfo;
  shopId?: string; // ID of the shop this product belongs to
  shopName?: string; // Name of the shop
}

export interface ShopInfo {
  name?: string;
  address?: string;
  hours?: string;
  phone?: string;
  whatsapp?: string;
  lat?: number;
  lng?: number;
}

export interface CartItem {
  productId: ID;
  quantity: number;
}

export interface Order {
  id: ID;
  userId: ID | null; // allow guest checkout for MVP
  items: CartItem[];
  total: number;
  createdAt: number;
  status: 'placed' | 'collected' | 'canceled';
}

export interface HistoryLog {
  id: ID;
  type: 'login' | 'logout' | 'order' | 'product_add' | 'product_update' | 'product_delete' | 'archive' | 'donate' | 'contact';
  message: string;
  time: number;
}

export interface AppState {
  users: User[];
  products: Product[];
  orders: Order[];
  history: HistoryLog[];
  adminSession: { userId: ID } | null;
  customerSession?: { userId: ID } | null;
}
