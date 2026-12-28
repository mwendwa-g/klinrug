'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useOrders } from '@/context/OrderContext';
import { LogoutButton } from '@/components/LogoutButton';
import { NewOrderModal } from '@/components/NewOrderModal';
import { ChangePasswordModal } from '@/components/ChangePasswordModal';
import { CarpetOrder } from '@/types/klinrug';
import {
  Calendar,
  Phone,
  MapPin,
  Send,
  Clock,
  Check,
  Sparkles,
  ChevronRight,
  ChevronLeft,
  Scale,
  Plus,
  KeyRound,
  Navigation,
} from 'lucide-react';

const DELIVERY_SLOTS = [
  'Today, 5:30 PM – 6:30 PM',
  'Today, 7:00 PM – 8:00 PM',
  'Tomorrow, 10:00 AM – 12:00 PM',
  'Tomorrow, 2:00 PM – 4:00 PM',
];

interface LoggedInStaff {
  id: string;
  name: string;
  phone: string;
  role: 'ADMIN' | 'OPERATOR';
}

function buildGoogleMapsUrl(order: CarpetOrder): string {
  const destination =
    order.latitude != null && order.longitude != null
      ? `${order.latitude},${order.longitude}`
      : `${order.location}, Kenya`;
  return `https://${['www', 'google', 'com'].join('.')}/maps/dir/?api=1&destination=${encodeURIComponent(destination)}`;
}

export default function OperatorFieldPage() {
  const {
    orders,
    riders,
    recordWeightAndQuote,
    markCleanedAndSendPaySms,
    markDelivered,
    showToast,
  } = useOrders();

  const [currentStaff, setCurrentStaff] = useState<LoggedInStaff | null>(null);
  const [isNewOrderOpen, setIsNewOrderOpen] = useState(false);
  const [isPasswordOpen, setIsPasswordOpen] = useState(false);

  useEffect(() => {
    fetch('/api/auth/me')
      .then((res) => res.json())
      .then((data) => {
        if (data.user) setCurrentStaff(data.user);
      })
      .catch(() => {});
  }, []);

  const myOrders =
    currentStaff && currentStaff.role === 'OPERATOR'
      ? orders.filter((o) => o.assignedRiderId === currentStaff.id)
      : orders;

  const awaitingJobs = myOrders.filter((o) => o.status === 'awaiting_weigh_in');
  const queueJobs = myOrders.filter(
    (o) =>
      o.status === 'weighed_washing' ||
      o.status === 'payment_due' ||
      o.status === 'paid_ready' ||
      o.status === 'out_for_delivery'
  );

  const [selectedIndex, setSelectedIndex] = useState(0);
  const safeIndex =
    awaitingJobs.length > 0 ? Math.min(selectedIndex, awaitingJobs.length - 1) : 0;
  const activeJob = awaitingJobs[safeIndex];

  const [weightInput, setWeightInput] = useState('6.5');
  const [deliveryWindow, setDeliveryWindow] = useState(DELIVERY_SLOTS[0]);

  useEffect(() => {
    setWeightInput('6.5');
    setDeliveryWindow(DELIVERY_SLOTS[0]);
  }, [activeJob?.id]);

  const parsedWeight = parseFloat(weightInput);
  const validWeight = !isNaN(parsedWeight) && parsedWeight > 0 ? parsedWeight : 0;
  const calculatedQuote = activeJob
    ? Math.round(validWeight * activeJob.ratePerKg)
    : 0;

  const handleSaveWeight = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeJob) return;
    if (validWeight <= 0) {
      showToast('Enter a valid carpet weight in kg');
      return;
    }
    await recordWeightAndQuote(activeJob.id, validWeight, deliveryWindow);
  };

  const getRiderName = (riderId?: string) => {
    const rider = riders.find((r) => r.id === riderId);
    return rider ? rider.name.split(' ')[0] : 'Unassigned';
  };

  const totalTodayJobs = myOrders.filter(
    (o) => o.status !== 'delivered' && o.status !== 'cancelled'
  ).length;

  return (
    <div className="min-h-screen bg-[#F7F9FA] text-[#111827] pb-14">
      <header className="bg-white border-b border-[#E5E7EB]">
        <div className="max-w-md lg:max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <Link
              href="/"
              className="font-heading text-xl sm:text-2xl font-extrabold tracking-tight text-[#0F4C5C] shrink-0"
            >
              KlinRug
            </Link>
            <span className="bg-[#E09F3E]/20 text-[#B4781E] text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full truncate">
              {currentStaff ? currentStaff.name.split(' ')[0] : 'OPERATOR'}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setIsNewOrderOpen(true)}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#0F4C5C] hover:bg-[#0c3d4a] text-white text-xs font-bold transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>New Order</span>
            </button>

            <div className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#E5E7EB] bg-white text-xs font-semibold text-[#111827]">
              <Calendar className="w-3.5 h-3.5 text-[#0F4C5C]" />
              <span>My Jobs: {totalTodayJobs}</span>
            </div>

            <button
              type="button"
              onClick={() => setIsPasswordOpen(true)}
              title="Change Password"
              className="inline-flex items-center justify-center rounded-xl border border-[#E5E7EB] bg-white hover:bg-gray-50 p-2 text-[#6B7280] hover:text-[#111827] transition-colors cursor-pointer"
            >
              <KeyRound className="w-3.5 h-3.5" />
            </button>

            <LogoutButton />
          </div>
        </div>
      </header>

      <div className="max-w-md lg:max-w-5xl mx-auto px-4 sm:px-6 pt-5 sm:pt-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* LEFT COLUMN: Current Pickup & Digital Scale Input */}
          <div className="lg:col-span-6">
            {activeJob ? (
              <div className="bg-white rounded-2xl border border-[#E5E7EB] p-5 sm:p-6 shadow-xs">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#6B7280]">
                      CURRENT PICKUP
                    </span>
                    {awaitingJobs.length > 1 && (
                      <div className="inline-flex items-center gap-1 bg-[#F7F9FA] rounded-md px-1.5 py-0.5 border border-[#E5E7EB]">
                        <button
                          type="button"
                          onClick={() =>
                            setSelectedIndex((prev) =>
                              prev > 0 ? prev - 1 : awaitingJobs.length - 1
                            )
                          }
                          aria-label="Previous pickup job"
                          className="p-0.5 text-[#6B7280] hover:text-[#111827] cursor-pointer"
                        >
                          <ChevronLeft className="w-3.5 h-3.5" />
                        </button>
                        <span className="text-[10px] font-semibold text-[#111827]">
                          {safeIndex + 1}/{awaitingJobs.length}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setSelectedIndex((prev) =>
                              prev < awaitingJobs.length - 1 ? prev + 1 : 0
                            )
                          }
                          aria-label="Next pickup job"
                          className="p-0.5 text-[#6B7280] hover:text-[#111827] cursor-pointer"
                        >
                          <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>

                  <span className="bg-[#E09F3E]/15 text-[#B4781E] text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full">
                    AWAITING WEIGH-IN
                  </span>
                </div>

                <h1 className="font-heading text-xl font-extrabold text-[#111827] mt-0.5">
                  #{activeJob.id}
                </h1>

                <div className="mt-4 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-base font-bold text-[#111827]">
                      {activeJob.clientName}
                    </p>
                    <a
                      href={`tel:${activeJob.clientPhone.replace(/\s+/g, '')}`}
                      className="text-xs sm:text-sm font-medium text-[#6B7280] hover:text-[#0F4C5C]"
                    >
                      {activeJob.clientPhone}
                    </a>
                  </div>

                  <a
                    href={`tel:${activeJob.clientPhone.replace(/\s+/g, '')}`}
                    aria-label={`Call ${activeJob.clientName}`}
                    className="w-10 h-10 rounded-full border border-[#E5E7EB] hover:bg-[#F7F9FA] flex items-center justify-center text-[#0F4C5C] shrink-0 transition-colors"
                  >
                    <Phone className="w-4 h-4" />
                  </a>
                </div>

                <div className="mt-4 rounded-xl bg-[#F7F9FA] p-3.5 flex items-start justify-between gap-3">
                  <div className="flex items-start gap-2.5 min-w-0 flex-1">
                    <MapPin className="w-4 h-4 text-[#0F4C5C] shrink-0 mt-0.5" />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs sm:text-sm font-bold text-[#111827] leading-snug break-words">
                        {activeJob.location}
                      </p>
                      <p className="text-xs text-[#6B7280] mt-1 leading-relaxed whitespace-pre-wrap break-words">
                        {activeJob.landmark}
                      </p>
                      <span className="inline-block mt-1.5 text-[11px] font-semibold text-[#0F4C5C]">
                        Est. {activeJob.carpetCount}{' '}
                        {activeJob.carpetCount === 1 ? 'carpet' : 'carpets'}
                      </span>
                    </div>
                  </div>

                  <a
                    href={buildGoogleMapsUrl(activeJob)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="shrink-0 rounded-xl border border-[#111827] bg-white hover:bg-gray-50 px-3 py-2 text-[11px] font-bold text-[#111827] leading-tight text-center transition-colors"
                  >
                    Navigate
                    <br />
                    Maps
                  </a>
                </div>

                <form onSubmit={handleSaveWeight} className="mt-5">
                  <div className="rounded-xl bg-[#F7F9FA] p-4 space-y-4">
                    <div>
                      <label
                        htmlFor="scale-weight"
                        className="block text-[10px] font-bold uppercase tracking-wider text-[#6B7280] mb-2"
                      >
                        MEASURED SCALE WEIGHT (KG)
                      </label>
                      <div className="flex items-center justify-between rounded-xl bg-white border border-[#E5E7EB] focus-within:border-[#0F4C5C] px-4 py-3 transition-colors">
                        <input
                          id="scale-weight"
                          type="number"
                          step="0.1"
                          min="0.1"
                          max="200"
                          required
                          value={weightInput}
                          onChange={(e) => setWeightInput(e.target.value)}
                          placeholder="0.0"
                          className="w-full font-heading text-2xl sm:text-3xl font-extrabold text-[#111827] bg-transparent outline-none"
                        />
                        <span className="text-base font-medium text-[#6B7280] pl-2 select-none">
                          kg
                        </span>
                      </div>
                    </div>

                    <div className="flex items-end justify-between pt-1">
                      <span className="text-xs text-[#6B7280]">
                        Rate:{' '}
                        <strong className="font-bold text-[#111827]">
                          KES {activeJob.ratePerKg}/kg
                        </strong>
                      </span>

                      <div className="text-right">
                        <span className="block text-[11px] text-[#6B7280]">
                          Total Quote
                        </span>
                        <span className="font-heading text-xl sm:text-2xl font-extrabold text-[#0F4C5C]">
                          KES {calculatedQuote.toLocaleString()}
                        </span>
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="delivery-slot"
                        className="block text-[10px] font-bold uppercase tracking-wider text-[#6B7280] mb-1.5"
                      >
                        ESTIMATED DELIVERY TIME
                      </label>
                      <div className="relative">
                        <Clock className="w-4 h-4 text-[#6B7280] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <select
                          id="delivery-slot"
                          value={deliveryWindow}
                          onChange={(e) => setDeliveryWindow(e.target.value)}
                          className="w-full rounded-xl bg-white border border-[#E5E7EB] focus:border-[#0F4C5C] pl-10 pr-4 py-2.5 text-xs sm:text-sm font-medium text-[#111827] outline-none cursor-pointer"
                        >
                          {DELIVERY_SLOTS.map((slot) => (
                            <option key={slot} value={slot}>
                              {slot}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full mt-4 rounded-xl bg-[#0F4C5C] hover:bg-[#0c3d4a] text-white font-heading text-xs sm:text-sm font-bold uppercase tracking-wider py-3.5 px-5 flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-xs"
                  >
                    <Send className="w-4 h-4" />
                    <span>SAVE WEIGHT &amp; SEND SMS QUOTE</span>
                  </button>
                </form>
              </div>
            ) : (
              <div className="bg-white rounded-2xl border border-[#E5E7EB] p-8 text-center shadow-xs">
                <div className="w-12 h-12 rounded-full bg-[#10B981]/10 text-[#10B981] flex items-center justify-center mx-auto">
                  <Scale className="w-6 h-6" />
                </div>
                <h2 className="font-heading text-lg font-bold text-[#111827] mt-3">
                  No Pending Pickups Assigned
                </h2>
                <p className="text-xs sm:text-sm text-[#6B7280] mt-1">
                  All pickups assigned to you have been weighed. New orders assigned by Admin or logged by you will appear here.
                </p>
                <button
                  type="button"
                  onClick={() => setIsNewOrderOpen(true)}
                  className="inline-flex items-center gap-1.5 mt-5 px-4 py-2 rounded-xl bg-[#0F4C5C] text-white text-xs font-semibold cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Log Walk-In Pickup Order</span>
                </button>
              </div>
            )}
          </div>

          {/* RIGHT COLUMN: Assigned Queue (Washing / Payment / Drop-Off) */}
          <div className="lg:col-span-6">
            <div className="flex items-center justify-between mb-3 px-0.5">
              <h2 className="text-[11px] font-bold uppercase tracking-wider text-[#6B7280]">
                MY ASSIGNED QUEUE (WASHING / DROP-OFF)
              </h2>
              <span className="px-2.5 py-0.5 rounded-full bg-white border border-[#E5E7EB] text-xs font-semibold text-[#111827]">
                {queueJobs.length} {queueJobs.length === 1 ? 'item' : 'items'}
              </span>
            </div>

            <div className="bg-white rounded-2xl border border-[#E5E7EB] divide-y divide-[#E5E7EB] overflow-hidden shadow-xs">
              {queueJobs.length === 0 ? (
                <div className="p-6 text-center text-xs text-[#6B7280]">
                  No assigned carpets currently in wash, awaiting payment, or out for delivery.
                </div>
              ) : (
                queueJobs.map((job) => (
                  <div key={job.id} className="p-4 sm:p-5">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <span className="block text-[11px] font-semibold text-[#6B7280]">
                          #{job.id}
                        </span>
                        <p className="text-sm sm:text-base font-bold text-[#111827] mt-0.5">
                          {job.clientName}
                        </p>
                        <p className="text-xs text-[#6B7280] mt-0.5">
                          {job.weightKg?.toFixed(1)} kg &bull; KES{' '}
                          {job.totalAmount?.toLocaleString()}
                        </p>
                      </div>

                      {job.status === 'weighed_washing' && (
                        <span
                          title="In Cleaning"
                          className="w-8 h-8 rounded-full bg-[#0F4C5C]/10 text-[#0F4C5C] flex items-center justify-center shrink-0"
                        >
                          <Sparkles className="w-4 h-4" />
                        </span>
                      )}

                      {job.status === 'payment_due' && (
                        <span className="bg-[#E09F3E]/15 text-[#B4781E] text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full shrink-0">
                          PAYMENT DUE
                        </span>
                      )}

                      {job.status === 'paid_ready' && (
                        <div className="text-right shrink-0">
                          <span className="inline-flex items-center gap-1 bg-[#10B981]/15 text-[#047857] text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full">
                            <Check className="w-3 h-3 stroke-[3]" />
                            PAID &bull; AWAITING DISPATCH
                          </span>
                        </div>
                      )}

                      {job.status === 'out_for_delivery' && (
                        <span className="inline-flex items-center gap-1 bg-[#0F4C5C] text-white text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full shrink-0">
                          <Navigation className="w-3 h-3" />
                          OUT FOR DELIVERY
                        </span>
                      )}
                    </div>

                    {job.status === 'weighed_washing' && (
                      <button
                        type="button"
                        onClick={() => markCleanedAndSendPaySms(job.id)}
                        className="w-full mt-3.5 rounded-xl border border-[#10B981] bg-white hover:bg-[#10B981]/5 text-[#047857] text-xs font-bold py-2.5 px-4 transition-colors cursor-pointer"
                      >
                        Mark Cleaned &amp; Send Pay SMS
                      </button>
                    )}

                    {job.status === 'payment_due' && (
                      <div className="mt-3 pt-2.5 border-t border-[#F7F9FA] flex items-center justify-between text-xs">
                        <span className="text-[#6B7280]">
                          Awaiting client M-Pesa payment
                        </span>
                        <span className="font-semibold text-[#B4781E]">
                          SMS Link Sent
                        </span>
                      </div>
                    )}

                    {job.status === 'out_for_delivery' && (
                      <div className="mt-3.5 space-y-3">
                        <div className="rounded-xl bg-[#F7F9FA] p-3 flex items-start justify-between gap-3">
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-bold text-[#111827] break-words">
                              {job.location}
                            </p>
                            <p className="text-xs text-[#6B7280] mt-1 whitespace-pre-wrap break-words">
                              {job.landmark}
                            </p>
                            <a
                              href={`tel:${job.clientPhone.replace(/\s+/g, '')}`}
                              className="inline-block mt-1 text-xs font-semibold text-[#0F4C5C] hover:underline"
                            >
                              {job.clientPhone}
                            </a>
                          </div>

                          <a
                            href={buildGoogleMapsUrl(job)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="shrink-0 rounded-xl border border-[#111827] bg-white hover:bg-gray-50 px-2.5 py-1.5 text-[11px] font-bold text-[#111827] text-center"
                          >
                            Navigate
                            <br />
                            Maps
                          </a>
                        </div>

                        <button
                          type="button"
                          onClick={() => markDelivered(job.id)}
                          className="w-full rounded-xl bg-[#10B981] hover:bg-[#0ea371] text-white text-xs font-bold uppercase tracking-wider py-2.5 px-4 transition-colors cursor-pointer"
                        >
                          Mark Delivered
                        </button>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      <NewOrderModal
        isOpen={isNewOrderOpen}
        onClose={() => setIsNewOrderOpen(false)}
        sourceRole="operator"
        currentStaffId={currentStaff?.id}
      />

      <ChangePasswordModal
        isOpen={isPasswordOpen}
        onClose={() => setIsPasswordOpen(false)}
      />
    </div>
  );
}
