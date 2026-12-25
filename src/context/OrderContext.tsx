'use client';

import React, { createContext, useContext, useState } from 'react';
import { CarpetOrder, Rider, ActivityLog, OrderStatus } from '@/types/klinrug';
import { INITIAL_ORDERS, INITIAL_RIDERS, INITIAL_LOGS } from '@/data/mockData';

interface CreateOrderInput {
  clientName: string;
  clientPhone: string;
  location: string;
  landmark: string;
  carpetCount: number;
  pickupWindow?: string;
  assignedRiderId?: string;
}

interface OrderContextType {
  orders: CarpetOrder[];
  riders: Rider[];
  logs: ActivityLog[];
  currentRate: number;
  toastMessage: string | null;
  setCurrentRate: (newRate: number) => void;
  showToast: (msg: string) => void;
  createOrder: (input: CreateOrderInput) => CarpetOrder;
  addRider: (input: { name: string; phone: string; zone: string }) => Rider;
  recordWeightAndQuote: (orderId: string, weightKg: number, estimatedDelivery: string) => void;
  markCleanedAndSendPaySms: (orderId: string) => void;
  simulateMpesaPayment: (orderId: string, phone: string) => Promise<void>;
  dispatchDropOff: (orderId: string) => void;
  assignRider: (orderId: string, riderId: string) => void;
  cancelOrder: (orderId: string, cancelledBy?: 'Client' | 'Admin') => void;
}

const OrderContext = createContext<OrderContextType | undefined>(undefined);

export function OrderProvider({ children }: { children: React.ReactNode }) {
  const [orders, setOrders] = useState<CarpetOrder[]>(INITIAL_ORDERS);
  const [riders, setRiders] = useState<Rider[]>(INITIAL_RIDERS);
  const [logs, setLogs] = useState<ActivityLog[]>(INITIAL_LOGS);
  const [currentRate, setCurrentRateState] = useState<number>(250);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 4000);
  };

  const getNowTime = () =>
    new Date().toLocaleTimeString('en-KE', { hour: '2-digit', minute: '2-digit' });

  const setCurrentRate = (newRate: number) => {
    if (newRate > 0) {
      setCurrentRateState(newRate);
      showToast(`Rate updated to KES ${newRate}/kg for all new orders`);
    }
  };

  const addLog = (entry: Omit<ActivityLog, 'id' | 'timestamp'>) => {
    const uniqueSuffix = Math.random().toString(36).substring(2, 7);
    setLogs((prev) => [
      { ...entry, id: `LOG-${Date.now()}-${uniqueSuffix}`, timestamp: getNowTime() },
      ...prev,
    ]);
  };

  const createOrder = (input: CreateOrderInput): CarpetOrder => {
    const nextNum = 1042 + orders.length;
    const newOrder: CarpetOrder = {
      id: `KR-${nextNum}`,
      clientName: input.clientName,
      clientPhone: input.clientPhone,
      location: input.location,
      landmark: input.landmark,
      carpetCount: input.carpetCount,
      pickupWindow: input.pickupWindow || 'Today, Within 2 Hours',
      status: 'awaiting_weigh_in',
      ratePerKg: currentRate, // Locked at current rate
      assignedRiderId: input.assignedRiderId,
      createdAt: getNowTime(),
    };

    setOrders((prev) => [newOrder, ...prev]);
    addLog({
      type: 'SMS',
      orderId: newOrder.id,
      phone: newOrder.clientPhone,
      summary: `Pickup booked (${newOrder.carpetCount} carpet(s)) @ KES ${newOrder.ratePerKg}/kg. Rider on the way!`,
      status: 'Delivered',
    });
    showToast(`Order #${newOrder.id} created & confirmation SMS sent`);
    return newOrder;
  };

  const recordWeightAndQuote = (
    orderId: string,
    weightKg: number,
    estimatedDelivery: string
  ) => {
    setOrders((prev) =>
      prev.map((order) => {
        if (order.id !== orderId) return order;
        const totalAmount = Math.round(weightKg * order.ratePerKg);
        addLog({
          type: 'SMS',
          orderId,
          phone: order.clientPhone,
          summary: `Weighed at ${weightKg} kg @ KES ${order.ratePerKg}/kg. Total: KES ${totalAmount.toLocaleString()}. Deep wash started.`,
          status: 'Delivered',
        });
        showToast(`Saved ${weightKg} kg & sent SMS quote (KES ${totalAmount.toLocaleString()})`);
        return {
          ...order,
          weightKg,
          totalAmount,
          estimatedDelivery,
          status: 'weighed_washing' as OrderStatus,
        };
      })
    );
  };

  const markCleanedAndSendPaySms = (orderId: string) => {
    setOrders((prev) =>
      prev.map((order) => {
        if (order.id !== orderId) return order;
        const total = order.totalAmount || 0;
        addLog({
          type: 'SMS',
          orderId,
          phone: order.clientPhone,
          summary: `Carpets clean & dry! Pay KES ${total.toLocaleString()} via M-Pesa to unlock free drop-off.`,
          status: 'Delivered',
        });
        showToast(`Payment SMS sent to ${order.clientPhone}`);
        return { ...order, status: 'payment_due' as OrderStatus };
      })
    );
  };

  const simulateMpesaPayment = async (orderId: string, phone: string) => {
    await new Promise((resolve) => setTimeout(resolve, 1800));
    const receipt = `SLK${Math.random().toString(36).substring(2, 9).toUpperCase()}`;

    setOrders((prev) =>
      prev.map((order) => {
        if (order.id !== orderId) return order;
        const amount = order.totalAmount || 0;
        addLog({
          type: 'MPESA',
          orderId,
          phone,
          summary: `M-Pesa Express Confirmed (Ref: ${receipt})`,
          amount,
          status: 'Confirmed',
        });
        showToast(`M-Pesa payment of KES ${amount.toLocaleString()} confirmed!`);
        return {
          ...order,
          clientPhone: phone,
          status: 'paid_ready' as OrderStatus,
          mpesaReceipt: receipt,
        };
      })
    );
  };

  const dispatchDropOff = (orderId: string) => {
    setOrders((prev) =>
      prev.map((order) => {
        if (order.id !== orderId) return order;
        addLog({
          type: 'SMS',
          orderId,
          phone: order.clientPhone,
          summary: `Your freshly cleaned carpets are out for FREE doorstep delivery!`,
          status: 'Delivered',
        });
        showToast(`Order #${orderId} dispatched for delivery`);
        return { ...order, status: 'delivered' as OrderStatus };
      })
    );
  };

  const assignRider = (orderId: string, riderId: string) => {
    const rider = riders.find((r) => r.id === riderId);
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, assignedRiderId: riderId } : o))
    );
    if (rider) showToast(`Assigned ${rider.name} to #${orderId}`);
  };

  const addRider = (input: { name: string; phone: string; zone: string }): Rider => {
    const nextNum = String(riders.length + 1).padStart(2, '0');
    const newRider: Rider = {
      id: `R-${nextNum}`,
      name: input.name,
      phone: input.phone,
      zone: input.zone,
      activeJobs: 0,
      status: 'Available',
    };
    setRiders((prev) => [...prev, newRider]);
    showToast(`Rider ${newRider.name} added to dispatch roster`);
    return newRider;
  };

  const cancelOrder = (orderId: string, cancelledBy: 'Client' | 'Admin' = 'Admin') => {
    setOrders((prev) =>
      prev.map((order) => {
        if (order.id !== orderId) return order;
        addLog({
          type: 'SMS',
          orderId,
          phone: order.clientPhone,
          summary: `Order #${orderId} cancelled by ${cancelledBy}. No charges applied.`,
          status: 'Delivered',
        });
        showToast(`Order #${orderId} has been cancelled`);
        return { ...order, status: 'cancelled' as OrderStatus };
      })
    );
  };

  return (
    <OrderContext.Provider
      value={{
        orders,
        riders,
        logs,
        currentRate,
        toastMessage,
        setCurrentRate,
        showToast,
        createOrder,
        recordWeightAndQuote,
        markCleanedAndSendPaySms,
        simulateMpesaPayment,
        dispatchDropOff,
        assignRider,
        addRider,
        cancelOrder
      }}
    >
      {children}
    </OrderContext.Provider>
  );
}

export function useOrders() {
  const context = useContext(OrderContext);
  if (!context) throw new Error('useOrders must be used within an OrderProvider');
  return context;
}
