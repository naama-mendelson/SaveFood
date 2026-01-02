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
    vendor: string;
    category: string;
    price: number;
    quantity: number;
    expiresAt: number;
    createdAt: number;
    updatedAt: number;
}
export interface CartItem {
    productId: ID;
    quantity: number;
}
export interface Order {
    id: ID;
    userId: ID | null;
    items: CartItem[];
    total: number;
    createdAt: number;
    status: 'placed' | 'collected' | 'canceled';
}
export interface HistoryLog {
    id: ID;
    type: 'login' | 'logout' | 'order' | 'product_add' | 'product_update' | 'product_delete' | 'archive';
    message: string;
    time: number;
}
export interface AppState {
    users: User[];
    products: Product[];
    orders: Order[];
    history: HistoryLog[];
    adminSession: {
        userId: ID;
    } | null;
}
//# sourceMappingURL=models.d.ts.map