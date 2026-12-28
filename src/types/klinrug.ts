export type OrderStatus =
  | 'awaiting_weigh_in'
  | 'weighed_washing'
  | 'payment_due'
  | 'paid_ready'
  | 'out_for_delivery'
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
  id: string;
  clientName: string;
  clientPhone: string;
  location: string;
  latitude?: number | null;
  longitude?: number | null;
  landmark: string;
  carpetCount: number;
  pickupWindow: string;
  status: OrderStatus;
  ratePerKg: number;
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
