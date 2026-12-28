'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useOrders } from '@/context/OrderContext';
import {
  Check,
  Lock,
  Smartphone,
  Loader2,
  CheckCircle2,
  ArrowLeft,
  Clock,
} from 'lucide-react';

function TrackerContent() {
  const params = useParams();
  const rawOrderId = Array.isArray(params.orderId)
    ? params.orderId[0]
    : params.orderId || 'KR-1042';
  const orderId = decodeURIComponent(rawOrderId).toUpperCase();

  const { orders, isLoading, refreshData, simulateMpesaPayment, cancelOrder } = useOrders();
  const order = orders.find((o) => o.id.toUpperCase() === orderId);

  // Editable M-Pesa Phone State
  const [isEditingPhone, setIsEditingPhone] = useState(false);
  const [mpesaPhone, setMpesaPhone] = useState('');
  const [isPaying, setIsPaying] = useState(false);

  useEffect(() => {
    if (order?.clientPhone) {
      setMpesaPhone(order.clientPhone);
    }
  }, [order?.clientPhone]);

  // Automatically poll for Safaricom Daraja callback while awaiting payment
  useEffect(() => {
    if (order?.status !== 'payment_due') return;
    const interval = setInterval(() => {
      refreshData();
    }, 3500);
    return () => clearInterval(interval);
  }, [order?.status, refreshData]);


  if (isLoading && !order) {
    return (
      <div className="min-h-screen bg-[#F7F9FA] flex flex-col items-center justify-center p-6">
        <div className="bg-white rounded-2xl border border-[#E5E7EB] p-8 max-w-md w-full text-center shadow-xs space-y-3">
          <Loader2 className="w-7 h-7 text-[#0F4C5C] animate-spin mx-auto" />
          <p className="font-heading text-base font-bold text-[#111827]">
            Loading Order #{orderId}...
          </p>
          <p className="text-xs text-[#6B7280]">
            Fetching live status and weigh-in details
          </p>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen bg-[#F7F9FA] flex flex-col items-center justify-center p-6 text-center">
        <div className="bg-white rounded-2xl border border-[#E5E7EB] p-8 max-w-md w-full shadow-xs">
          <h1 className="font-heading text-xl font-bold text-[#111827]">
            Order #{orderId} Not Found
          </h1>
          <p className="text-sm text-[#6B7280] mt-2">
            We couldn&apos;t find an active order with that ID. Try booking a new pickup.
          </p>
          <div className="mt-6 flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              href="/track/KR-1042"
              className="px-4 py-2.5 rounded-xl bg-[#0F4C5C] text-white text-sm font-semibold"
            >
              View Demo #KR-1042
            </Link>
            <Link
              href="/"
              className="px-4 py-2.5 rounded-xl border border-[#E5E7EB] text-sm font-semibold text-[#111827]"
            >
              Book New Pickup
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const handlePayMpesa = async () => {
    if (!mpesaPhone.trim() || isPaying) return;
    setIsPaying(true);
    setIsEditingPhone(false);
    await simulateMpesaPayment(order.id, mpesaPhone.trim());
    setIsPaying(false);
  };

  // Dynamic Header & Pill Copy based on Order Status
  const statusMeta = {
    awaiting_weigh_in: {
      pill: 'PICKUP SCHEDULED • AWAITING WEIGH-IN',
      pillClasses: 'bg-[#E09F3E] text-white',
      headline: 'Rider En Route for Doorstep Weigh-In',
    },
    weighed_washing: {
      pill: 'WEIGHED • IN DEEP CLEANING',
      pillClasses: 'bg-[#E09F3E] text-white',
      headline: 'Your Carpets Are Being Deep-Cleaned!',
    },
    payment_due: {
      pill: 'READY FOR DELIVERY • PAYMENT DUE',
      pillClasses: 'bg-[#E09F3E] text-white',
      headline: 'Your Carpets Are Clean & Fresh!',
    },
    paid_ready: {
      pill: 'PAYMENT CONFIRMED • OUT FOR DELIVERY',
      pillClasses: 'bg-[#10B981] text-white',
      headline: 'Thank You! Your Rider Is on the Way',
    },
    delivered: {
      pill: 'DELIVERED • COMPLETED',
      pillClasses: 'bg-[#10B981] text-white',
      headline: 'Carpets Delivered Fresh to Your Door!',
    },
    cancelled: {
      pill: 'ORDER CANCELLED',
      pillClasses: 'bg-red-600 text-white',
      headline: 'This Pickup Request Was Cancelled',
    },
    out_for_delivery: {
      pill: 'OUT FOR FREE DELIVERY',
      pillClasses: 'bg-[#10B981] text-white',
      headline: 'Your Rider Is En Route With Your Carpets!',
    },
  }[order.status];

  // Step completion flags
  const step1Done = true; // Pickup Scheduled / Completed
  const step2Done = order.status !== 'awaiting_weigh_in';
  const step3Done =
    order.status === 'payment_due' ||
    order.status === 'paid_ready' ||
    order.status === 'delivered';
  const step4Done = order.status === 'delivered';
  const step4Active =
    order.status === 'payment_due' || order.status === 'paid_ready';

  const formattedTotal = order.totalAmount
    ? `KES ${order.totalAmount.toLocaleString()}`
    : 'Pending Weigh-In';

  const handleDownloadReceipt = () => {
    const receiptText = [
      'KLINRUG CARPET CLEANING - DIGITAL RECEIPT',
      '=========================================',
      `Order ID:        #${order.id}`,
      `Client:          ${order.clientName}`,
      `Location:        ${order.location}`,
      `Carpet Weight:   ${order.weightKg} kg @ KES ${order.ratePerKg}/kg`,
      `Pickup/Delivery: FREE`,
      `Amount Paid:     KES ${order.totalAmount?.toLocaleString()}`,
      `M-Pesa Receipt:  ${order.mpesaReceipt || 'QKL892M4P1'}`,
      `Paid Via:        ${order.clientPhone}`,
      `Status:          PAYMENT CONFIRMED`,
      '=========================================',
      'Thank you for choosing KlinRug!',
    ].join('\n');

    const blob = new Blob([receiptText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `KlinRug-Receipt-${order.id}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };
  
  return (
    <div className="min-h-screen bg-[#F7F9FA] text-[#111827] pb-14">
      {/* Top Header */}
      <header className="bg-white border-b border-[#E5E7EB]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="font-heading text-xl sm:text-2xl font-extrabold tracking-tight text-[#0F4C5C]"
            >
              KlinRug
            </Link>
          </div>

          <span className="px-3.5 py-1 rounded-full border border-[#E5E7EB] bg-white text-xs font-semibold text-[#111827] tracking-wide">
            #{order.id}
          </span>
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-6 sm:pt-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* LEFT CARD: Status Pill, Headline & 4-Step Progress Timeline */}
          <div className="lg:col-span-6 bg-white rounded-2xl border border-[#E5E7EB] p-6 sm:p-8 shadow-xs">
            <span
              className={`inline-block text-[10px] sm:text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full ${statusMeta.pillClasses}`}
            >
              {statusMeta.pill}
            </span>

            <h1 className="font-heading text-xl sm:text-[26px] font-bold text-[#111827] leading-snug mt-4">
              {statusMeta.headline}
            </h1>

            {/* 4-Step Vertical Timeline */}
            <div className="mt-7 relative">
              {/* Step 1: Pickup Completed */}
              <TimelineRow
                state={step1Done ? 'completed' : 'upcoming'}
                title="Pickup Completed"
                subtitle={`Today, ${order.createdAt} • ${order.location}`}
                isLast={false}
              />

              {/* Step 2: Weighed at Doorstep */}
              <TimelineRow
                state={
                  step2Done
                    ? 'completed'
                    : order.status === 'awaiting_weigh_in'
                    ? 'active'
                    : 'upcoming'
                }
                title="Weighed at Doorstep"
                subtitle={
                  order.weightKg
                    ? `${order.weightKg} kg @ KES ${order.ratePerKg}/kg`
                    : `${order.carpetCount} carpet(s) • Awaiting digital scale`
                }
                isLast={false}
              />

              {/* Step 3: Deep Washed & Dried */}
              <TimelineRow
                state={
                  step3Done
                    ? 'completed'
                    : order.status === 'weighed_washing'
                    ? 'active'
                    : 'upcoming'
                }
                title="Deep Washed & Dried"
                subtitle={
                  step3Done
                    ? 'Completed • Eco-sanitized & moisture-checked'
                    : order.status === 'weighed_washing'
                    ? 'In progress at KlinRug facility'
                    : 'Scheduled after weigh-in'
                }
                isLast={false}
              />

              {/* Step 4: Free Doorstep Drop-Off */}
              <TimelineRow
                state={
                  step4Done ? 'completed' : step4Active ? 'completed' : 'upcoming'
                }
                title="Free Doorstep Drop-Off"
                subtitle={
                  order.status === 'paid_ready' || order.status === 'delivered'
                    ? `Rider David Kamau • Arriving by ${
                        order.estimatedDelivery || '6:15 PM'
                      }`
                    : `Est. Delivery: ${
                        order.estimatedDelivery || 'Today, 5:30 PM – 6:30 PM'
                      }`
                }
                isLast={true}
              />
            </div>
          </div>

          {/* RIGHT CARD: Itemized Bill & M-Pesa Express Checkout */}
          <div className="lg:col-span-6 bg-white rounded-2xl border border-[#E5E7EB] p-6 sm:p-8 shadow-xs">
            {/* Itemized Rows */}
            <div className="space-y-3.5 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-[#6B7280]">Total Carpet Weight</span>
                <span className="font-semibold text-[#111827]">
                  {order.weightKg ? `${order.weightKg} kg` : 'Pending weigh-in'}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-[#6B7280]">Rate</span>
                <span className="font-semibold text-[#111827]">
                  KES {order.ratePerKg} / kg
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-[#6B7280]">Pickup &amp; Delivery</span>
                <span className="font-bold text-[#10B981] uppercase tracking-wide text-xs sm:text-sm">
                  FREE
                </span>
              </div>
            </div>

            <hr className="my-5 border-[#E5E7EB]" />

            {/* Amount Due / Total Row */}
            <div className="flex items-center justify-between">
              <span className="font-heading text-base font-bold text-[#111827]">
                {order.status === 'paid_ready' || order.status === 'delivered'
                  ? 'Total Paid'
                  : 'Amount Due'}
              </span>
              <span className="font-heading text-xl sm:text-2xl font-extrabold text-[#0F4C5C]">
                {formattedTotal}
              </span>
            </div>

            {/* Conditional Action Area based on Order Status */}
            {order.status === 'cancelled' ? (
            <div className="mt-6 rounded-xl bg-red-50 border border-red-200 p-4 space-y-3">
              <p className="text-xs text-red-800 leading-relaxed">
                No charges were applied to this order. If you still need your carpets cleaned, you can book a fresh pickup anytime.
              </p>
              <Link
                href="/"
                className="inline-block w-full text-center rounded-xl bg-[#0F4C5C] hover:bg-[#0c3d4a] text-white text-xs font-bold py-2.5 px-4 transition-colors"
              >
                Schedule New Pickup
              </Link>
            </div>
          ) : order.status === 'awaiting_weigh_in' ||
            order.status === 'weighed_washing' ? (
            <div className="mt-6 space-y-3">
              <div className="rounded-xl bg-[#F7F9FA] border border-[#E5E7EB] p-4 flex items-start gap-3">
                <Clock className="w-5 h-5 text-[#E09F3E] shrink-0 mt-0.5" />
                <div className="text-xs text-[#6B7280] leading-relaxed">
                  <p className="font-semibold text-[#111827]">
                    No payment needed yet
                  </p>
                  <p className="mt-0.5">
                    {order.status === 'awaiting_weigh_in'
                      ? 'Once our operator weighs your carpets at your doorstep, your exact KES quote will appear here.'
                      : 'Your carpets are currently being deep-washed and dried. You will receive an M-Pesa payment prompt once they are ready for delivery.'}
                  </p>
                </div>
              </div>

              {/* Self-service Cancel allowed ONLY before weigh-in */}
              {order.status === 'awaiting_weigh_in' && (
                <button
                  type="button"
                  onClick={() => {
                    if (window.confirm(`Cancel pickup request #${order.id}?`)) {
                      cancelOrder(order.id, 'Client');
                    }
                  }}
                  className="w-full rounded-xl border border-red-200 bg-white hover:bg-red-50 text-red-600 text-xs font-semibold py-2.5 px-4 transition-colors cursor-pointer"
                >
                  Cancel Pickup Request
                </button>
              )}
            </div>
          ) : order.status === 'payment_due' ? (
              <div className="mt-6 space-y-4">
                {/* Editable M-Pesa Phone Box */}
                <div className="rounded-xl bg-[#F7F9FA] border border-[#E5E7EB]/80 px-4 py-3 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <div className="w-8 h-8 rounded-lg bg-[#10B981]/10 flex items-center justify-center shrink-0">
                      <Smartphone className="w-4 h-4 text-[#10B981]" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <span className="block text-[10px] font-semibold uppercase tracking-wider text-[#6B7280]">
                        M-PESA PROMPT TO
                      </span>
                      {isEditingPhone ? (
                        <input
                          type="tel"
                          value={mpesaPhone}
                          onChange={(e) => setMpesaPhone(e.target.value)}
                          autoFocus
                          className="mt-0.5 w-full bg-white border border-[#0F4C5C] rounded-md px-2 py-1 text-sm font-semibold text-[#111827] outline-none"
                        />
                      ) : (
                        <span className="block text-sm font-bold text-[#111827] truncate">
                          {mpesaPhone}
                        </span>
                      )}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setIsEditingPhone((prev) => !prev)}
                    className="text-xs font-semibold text-[#0F4C5C] underline underline-offset-2 hover:text-[#09323d] shrink-0 cursor-pointer"
                  >
                    {isEditingPhone ? 'Done' : 'Change'}
                  </button>
                </div>

                {/* Full-Width Mint M-Pesa Button */}
                <button
                  type="button"
                  onClick={handlePayMpesa}
                  disabled={isPaying}
                  className="w-full rounded-xl bg-[#10B981] hover:bg-[#0ea371] disabled:opacity-80 text-white font-heading text-xs sm:text-sm font-bold uppercase tracking-wider py-3.5 px-5 flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-xs"
                >
                  {isPaying ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>SENDING M-PESA STK PUSH...</span>
                    </>
                  ) : (
                    <>
                      <Lock className="w-4 h-4" />
                      <span>
                        PAY KES {order.totalAmount?.toLocaleString()} VIA M-PESA
                      </span>
                    </>
                  )}
                </button>

                <p className="text-center text-[11px] text-[#6B7280] leading-relaxed px-2">
                  You will receive an M-Pesa PIN prompt on your phone. Free
                  drop-off begins immediately after payment.
                </p>
              </div>
            ) : (
              /* PAID RECEIPT STATE */
              <div className="mt-8 pt-6 border-t border-[#E5E7EB]">
                <span className="block text-[10px] font-bold uppercase tracking-widest text-[#6B7280] mb-3.5">
                  DIGITAL RECEIPT
                </span>

                <div className="space-y-3 text-xs sm:text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-[#6B7280]">M-Pesa Receipt No</span>
                    <span className="font-mono font-bold text-[#111827]">
                      {order.mpesaReceipt || 'QKL892M4P1'}
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-[#6B7280]">Amount Paid</span>
                    <span className="font-bold text-[#111827]">
                      KES {order.totalAmount?.toLocaleString()}
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-[#6B7280]">Paid via</span>
                    <span className="font-bold text-[#111827]">
                      {order.clientPhone}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleDownloadReceipt}
                  className="w-full mt-5 rounded-xl border border-[#E5E7EB] bg-white hover:bg-[#F7F9FA] text-[#0F4C5C] font-heading text-xs sm:text-sm font-bold py-3 px-4 transition-colors cursor-pointer"
                >
                  Download Receipt
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Subtle Back Link */}
        <div className="mt-6">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6B7280] hover:text-[#111827] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Book another carpet pickup
          </Link>
        </div>
      </div>
    </div>
  );
}

function TimelineRow({
  state,
  title,
  subtitle,
  isLast,
}: {
  state: 'completed' | 'active' | 'upcoming';
  title: string;
  subtitle: string;
  isLast: boolean;
}) {
  return (
    <div className="relative flex items-start gap-3.5 pb-6 last:pb-0">
      {/* Vertical Connector Line */}
      {!isLast && (
        <span
          aria-hidden="true"
          className={`absolute left-[13px] top-7 bottom-0 w-[2px] ${
            state === 'completed' ? 'bg-[#10B981]/40' : 'bg-[#E5E7EB]'
          }`}
        />
      )}

      {/* Node Icon */}
      {state === 'completed' && (
        <span className="relative z-10 w-7 h-7 rounded-full bg-[#10B981] text-white flex items-center justify-center shrink-0">
          <Check className="w-4 h-4 stroke-[2.5]" />
        </span>
      )}

      {state === 'active' && (
        <span className="relative z-10 w-7 h-7 rounded-full bg-white border-2 border-[#0F4C5C] flex items-center justify-center shrink-0">
          <span className="w-2.5 h-2.5 rounded-full bg-[#0F4C5C]" />
        </span>
      )}

      {state === 'upcoming' && (
        <span className="relative z-10 w-7 h-7 rounded-full bg-[#F7F9FA] border-2 border-[#E5E7EB] shrink-0" />
      )}

      {/* Step Text */}
      <div className="pt-0.5">
        <p
          className={`text-sm font-bold ${
            state === 'upcoming' ? 'text-[#6B7280]' : 'text-[#111827]'
          }`}
        >
          {title}
        </p>
        <p className="text-xs text-[#6B7280] mt-0.5">{subtitle}</p>
      </div>
    </div>
  );
}

export default function ClientTrackerPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F7F9FA] flex items-center justify-center text-sm text-[#6B7280]">
          Loading order tracker...
        </div>
      }
    >
      <TrackerContent />
    </Suspense>
  );
}
