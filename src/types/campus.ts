export type ProductCategory = 'Snacks' | 'Food' | 'Stationery' | 'Daily Essentials';

export type AvailabilityStatus = 'in_stock' | 'low_stock' | 'out_of_stock';

export interface Product {
  id: string;
  name: string;
  category: ProductCategory;
  price: number; // in INR
  unit: string;
  description: string;
  availability: AvailabilityStatus;
  availabilityLabel: string;
  image: string;
  imageAlt: string;
  prepMinutes: number;
}

export interface UserAccount {
  id: string;
  fullName: string;
  email: string;
  hostel: string;
  roomNumber: string;
  password: string;
  createdAt: string;
}

export interface UserSession {
  userId: string;
  email: string;
  loggedInAt: string;
}

export interface CartItem {
  productId: string;
  quantity: number;
}

export type DeliveryWindowId = 'between_classes' | 'evening_break' | 'late_evening';

export interface DeliveryWindowOption {
  id: DeliveryWindowId;
  label: string;
  timeRange: string;
  note: string;
}

export type OrderStatus =
  | 'Order Placed'
  | 'Packing'
  | 'Out for Hostel Delivery'
  | 'Delivered';

export interface OrderLineItem {
  productId: string;
  name: string;
  category: ProductCategory;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
}

export interface Order {
  id: string;
  userEmail: string;
  customerName: string;
  hostel: string;
  roomNumber: string;
  items: OrderLineItem[];
  subtotal: number;
  convenienceFee: number;
  totalPayable: number;
  estimatedMinutesSaved: number;
  rupeesSavedVsExternal: number;
  deliveryWindowId: DeliveryWindowId;
  deliveryWindowLabel: string;
  deliveryNote?: string;
  status: OrderStatus;
  paid: boolean;
  createdAt: string;
  updatedAt: string;
}

export type AppTab = 'catalogue' | 'orders' | 'pilot' | 'account';
