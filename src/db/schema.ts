import {
  pgTable,
  text,
  integer,
  doublePrecision,
  timestamp,
} from 'drizzle-orm/pg-core';

export const staffUsers = pgTable('staff_users', {
  id: text('id').primaryKey(), // e.g., "R-01", "ADMIN-01"
  name: text('name').notNull(),
  phone: text('phone').notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  role: text('role').notNull(), // 'ADMIN' | 'OPERATOR'
  zone: text('zone').notNull(),
  status: text('status').notNull().default('Available'), // 'Available' | 'On Route'
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const orders = pgTable('orders', {
  id: text('id').primaryKey(), // e.g., "KR-1042"
  clientName: text('client_name').notNull(),
  clientPhone: text('client_phone').notNull(),
  location: text('location').notNull(),
  latitude: doublePrecision('latitude'),
  longitude: doublePrecision('longitude'),
  landmark: text('landmark').notNull(),
  carpetCount: integer('carpet_count').notNull().default(1),
  pickupWindow: text('pickup_window').notNull(),
  status: text('status').notNull().default('awaiting_weigh_in'),
  ratePerKg: integer('rate_per_kg').notNull().default(250),
  weightKg: doublePrecision('weight_kg'),
  totalAmount: integer('total_amount'),
  estimatedDelivery: text('estimated_delivery'),
  assignedRiderId: text('assigned_rider_id').references(() => staffUsers.id),
  checkoutRequestId: text('checkout_request_id'), // Daraja STK Push tracking ID
  mpesaReceipt: text('mpesa_receipt'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const activityLogs = pgTable('activity_logs', {
  id: text('id').primaryKey(),
  type: text('type').notNull(), // 'SMS' | 'MPESA'
  orderId: text('order_id').notNull(),
  phone: text('phone').notNull(),
  summary: text('summary').notNull(),
  amount: integer('amount'),
  status: text('status').notNull(), // 'Delivered' | 'Confirmed' | 'Failed'
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const appSettings = pgTable('app_settings', {
  key: text('key').primaryKey(),
  value: text('value').notNull(),
});
