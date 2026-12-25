export type OrderStatus =
  | 'awaiting_weigh_in'
  | 'weighed_washing'
  | 'payment_due'
  | 'paid_ready'
  | 'delivered'
  | 'cancelled';

export interface Rider {
  id: string;
  name: string;
  phone: string;
  zone: string;
  activeJobs: number;
  status: 'Available' | 'On Route';
}

export interface CarpetOrder {
  id: string; // e.g., "KR-1042"
  clientName: string;
  clientPhone: string; // e.g., "+254 712 345 678"
  location: string;
  landmark: string;
  carpetCount: number;
  pickupWindow: string;
  status: OrderStatus;
  ratePerKg: number; // Locked at order creation (e.g., 250)
  weightKg?: number;
  totalAmount?: number;
  estimatedDelivery?: string;
  assignedRiderId?: string;
  mpesaReceipt?: string;
  createdAt: string;
}

export interface ActivityLog {
  id: string;
  type: 'SMS' | 'MPESA';
  orderId: string;
  phone: string;
  summary: string;
  amount?: number;
  status: 'Delivered' | 'Confirmed';
  timestamp: string;
}
