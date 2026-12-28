'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { CarpetOrder, Rider, ActivityLog } from '@/types/klinrug';

interface CreateOrderInput {
  clientName: string;
  clientPhone: string;
  location: string;
  landmark: string;
  carpetCount: number;
  pickupWindow?: string;
  assignedRiderId?: string;
  latitude?: number;
  longitude?: number;
}

interface OrderContextType {
  isLoading: boolean;
  orders: CarpetOrder[];
  riders: Rider[];
  logs: ActivityLog[];
  currentRate: number | null;
  toastMessage: string | null;
  refreshData: () => Promise<void>;
  setCurrentRate: (newRate: number) => Promise<void>;
  showToast: (msg: string) => void;
  createOrder: (input: CreateOrderInput) => Promise<CarpetOrder>;
  addRider: (input: { name: string; phone: string; zone: string }) => Promise<void>;
  recordWeightAndQuote: (orderId: string, weightKg: number, estimatedDelivery: string) => Promise<void>;
  markCleanedAndSendPaySms: (orderId: string) => Promise<void>;
  simulateMpesaPayment: (orderId: string, phone: string) => Promise<void>;
  assignRider: (orderId: string, riderId: string) => Promise<void>;
  cancelOrder: (orderId: string, cancelledBy?: 'Client' | 'Admin') => Promise<void>;
  dispatchDropOff: (orderId: string, riderId?: string) => Promise<void>;
  markDelivered: (orderId: string) => Promise<void>;
}

const OrderContext = createContext<OrderContextType | undefined>(undefined);

export function OrderProvider({ children }: { children: React.ReactNode }) {
  const [orders, setOrders] = useState<CarpetOrder[]>([]);
  const [riders, setRiders] = useState<Rider[]>([]);
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [currentRate, setCurrentRateState] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 4000);
  };

  const refreshData = useCallback(async () => {
    try {
      const res = await fetch('/api/orders', { cache: 'no-store' });
      if (!res.ok) return;
      const data = await res.json();
      if (data.orders) setOrders(data.orders);
      if (data.riders) setRiders(data.riders);
      if (data.logs) setLogs(data.logs);
      if (data.currentRate) setCurrentRateState(data.currentRate);
    } catch (err) {
      console.error('Failed to refresh data:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshData();
  }, [refreshData]);

  useEffect(() => {
    refreshData();

    // Auto-sync live orders, riders, and logs every 4s when tab is active
    const interval = setInterval(() => {
      if (document.visibilityState === 'visible') {
        refreshData();
      }
    }, 4000);

    return () => clearInterval(interval);
  }, [refreshData]);

  const setCurrentRate = async (newRate: number) => {
    if (newRate <= 0) return;
    setCurrentRateState(newRate);
    await fetch('/api/settings/rate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ rate: newRate }),
    });
    showToast(`Rate updated to KES ${newRate}/kg for all new orders`);
  };

  const createOrder = async (input: CreateOrderInput): Promise<CarpetOrder> => {
    const res = await fetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
    });
    const data = await res.json();
    if (!res.ok || !data.order) {
      showToast(data.error || 'Failed to create order');
      throw new Error(data.error || 'Failed to create order');
    }
    await refreshData();
    showToast(`Order #${data.order.id} created & confirmation SMS sent`);
    return data.order;
  };

  const addRider = async (input: { name: string; phone: string; zone: string }) => {
    const res = await fetch('/api/riders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
    });
    if (res.ok) {
      await refreshData();
      showToast(`Rider ${input.name} saved (default password: rider123)`);
    } else {
      showToast('Could not add rider—check if phone already exists');
    }
  };

  const recordWeightAndQuote = async (
    orderId: string,
    weightKg: number,
    estimatedDelivery: string
  ) => {
    await fetch(`/api/orders/${orderId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'weigh', weightKg, estimatedDelivery }),
    });
    await refreshData();
    showToast(`Saved ${weightKg} kg & sent SMS quote`);
  };

  const markCleanedAndSendPaySms = async (orderId: string) => {
    await fetch(`/api/orders/${orderId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'mark_cleaned' }),
    });
    await refreshData();
    showToast(`Payment SMS triggered for #${orderId}`);
  };

    const simulateMpesaPayment = async (orderId: string, phone: string) => {
    try {
      const res = await fetch('/api/mpesa/stkpush', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId, phone }),
      });

      const data = await res.json();

      if (!res.ok) {
        showToast(data.error || 'M-Pesa STK Push failed');
        return;
      }

      await refreshData();
      showToast(data.message || `M-Pesa PIN prompt sent to ${phone}`);
    } catch {
      showToast('Network error initiating M-Pesa payment');
    }
  };

  const assignRider = async (orderId: string, riderId: string) => {
    await fetch(`/api/orders/${orderId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'assign_rider', riderId }),
    });
    await refreshData();
    showToast(`Rider assigned to #${orderId}`);
  };

  const cancelOrder = async (
    orderId: string,
    cancelledBy: 'Client' | 'Admin' = 'Admin'
  ) => {
    await fetch(`/api/orders/${orderId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'cancel', cancelledBy }),
    });
    await refreshData();
    showToast(`Order #${orderId} cancelled`);
  };

  const dispatchDropOff = async (orderId: string, riderId?: string) => {
    await fetch(`/api/orders/${orderId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'dispatch', riderId }),
    });
    await refreshData();
    showToast(`Order #${orderId} dispatched & rider notified via SMS`);
  };

  const markDelivered = async (orderId: string) => {
    await fetch(`/api/orders/${orderId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'mark_delivered' }),
    });
    await refreshData();
    showToast(`Order #${orderId} marked as delivered!`);
  };

  return (
    <OrderContext.Provider
      value={{
        orders,
        riders,
        logs,
        currentRate,
        toastMessage,
        refreshData,
        setCurrentRate,
        showToast,
        createOrder,
        addRider,
        recordWeightAndQuote,
        markCleanedAndSendPaySms,
        simulateMpesaPayment,
        dispatchDropOff,
        assignRider,
        cancelOrder,
        isLoading,
        markDelivered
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
