export type Grade = 'A' | 'B' | 'C' | 'Parts';
export type OrderStatus = 'New' | 'Shipping' | 'Completed' | 'Cancelled';

export interface Product {
  id: string;
  name: string;
  category: string;
  grade: Grade;
  battery: number | null;
  price: number;
  stock: number;
  description: string;
  image: string | null;
}

export type ProductInput = Omit<Product, 'id'>;

export interface Meta {
  categories: { slug: string; name: string }[];
  grades: { code: Grade; name: string }[];
  statuses: OrderStatus[];
  categories_with_battery: string[];
  free_shipping_from: number;
  shipping_fee: number;
}

export interface CartItem {
  product_id: string;
  quantity: number;
}

export interface QuoteLine {
  product_id: string;
  name: string;
  unit_price: number;
  quantity: number;
  stock: number;
  image: string | null;
  grade: Grade;
  line_total: number;
  error: string | null;
}

export interface Quote {
  lines: QuoteLine[];
  subtotal: number;
  shipping: number;
  total: number;
  free_shipping_from: number;
}

export interface Customer {
  name: string;
  phone: string;
  email: string;
  address: string;
}

export interface Order {
  code: string;
  customer_name: string;
  phone: string;
  email: string;
  address: string;
  subtotal: number;
  shipping: number;
  total: number;
  status: OrderStatus;
  created_at: string;
  lines: { product_id: string; product_name: string; quantity: number; unit_price: number }[];
}

export interface Overview {
  revenue: number;
  order_count: number;
  orders_by_status: Partial<Record<OrderStatus, number>>;
  low_stock: Product[];
  low_stock_limit: number;
}
