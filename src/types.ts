export interface Dish {
  id: string;
  nameEn: string;
  nameJa: string;
  descEn: string;
  descJa: string;
  price: number; // in JPY (Yen)
  imageUrl: string;
}

export type OrderStatus = 'unpaid' | 'preparing' | 'ready' | 'completed';
export type PaymentMethod = 'cash' | 'paypay';

export interface OrderItem {
  dishId: string;
  quantity: number;
  priceAtOrder: number;
}

export interface Order {
  id: string;
  orderNumber: number; // Incremental queue number starting from 1 or 101
  items: OrderItem[];
  paymentMethod: PaymentMethod;
  status: OrderStatus;
  totalAmount: number;
  createdAt: string;
}

export interface SalesStats {
  totalCash: number;
  totalPaypay: number;
  dishCount: Record<string, number>;
}
