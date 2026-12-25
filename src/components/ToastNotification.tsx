// src/components/ToastNotification.tsx
'use client';

import { useOrders } from '@/context/OrderContext';
import { CheckCircle2 } from 'lucide-react';

export function ToastNotification() {
  const { toastMessage } = useOrders();
  if (!toastMessage) return null;

  return (
    <div className="fixed bottom-5 right-5 z-50 max-w-sm bg-[#111827] text-white px-4 py-3 rounded-xl shadow-lg border border-gray-700 flex items-center gap-2.5 text-sm animate-fade-in">
      <CheckCircle2 className="w-4 h-4 text-[#10B981] shrink-0" />
      <span>{toastMessage}</span>
    </div>
  );
}
