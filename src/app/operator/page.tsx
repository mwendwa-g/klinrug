'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useOrders } from '@/context/OrderContext';
import { NewOrderModal } from '@/components/NewOrderModal';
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
  Plus
} from 'lucide-react';

const DELIVERY_SLOTS = [
  'Today, 5:30 PM – 6:30 PM',
  'Today, 7:00 PM – 8:00 PM',
  'Tomorrow, 10:00 AM – 12:00 PM',
  'Tomorrow, 2:00 PM – 4:00 PM',
];

export default function OperatorFieldPage() {
  const {
    orders,
    riders,
    recordWeightAndQuote,
    markCleanedAndSendPaySms,
    showToast,
  } = useOrders();

  // Filter jobs by stage
  const awaitingJobs = orders.filter((o) => o.status === 'awaiting_weigh_in');
  const queueJobs = orders.filter(
    (o) =>
      o.status === 'weighed_washing' ||
      o.status === 'payment_due' ||
      o.status === 'paid_ready'
  );

  const [isNewOrderOpen, setIsNewOrderOpen] = useState(false);

  // Active pickup index (in case there are multiple awaiting weigh-in jobs)
  const [selectedIndex, setSelectedIndex] = useState(0);
  const safeIndex =
    awaitingJobs.length > 0 ? Math.min(selectedIndex, awaitingJobs.length - 1) : 0;
  const activeJob = awaitingJobs[safeIndex];

  // Scale & delivery form state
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

  const handleSaveWeight = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeJob) return;
    if (validWeight <= 0) {
      showToast('Enter a valid carpet weight in kg');
      return;
    }
    recordWeightAndQuote(activeJob.id, validWeight, deliveryWindow);
  };

  const getRiderName = (riderId?: string) => {
    const rider = riders.find((r) => r.id === riderId);
    return rider ? rider.name.split(' ')[0] : 'Unassigned';
  };

  const totalTodayJobs = orders.filter(
    (o) => o.status !== 'delivered' && o.status !== 'cancelled'
  ).length;

  return (
    <div className="min-h-screen bg-[#F7F9FA] text-[#111827] pb-14">
      {/* Top Operator Header */}
      <header className="bg-white border-b border-[#E5E7EB]">
        <div className="max-w-md lg:max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Link
              href="/"
              className="font-heading text-xl sm:text-2xl font-extrabold tracking-tight text-[#0F4C5C]"
            >
              KlinRug
            </Link>
            <span className="bg-[#E09F3E]/20 text-[#B4781E] text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full">
              OPERATOR
            </span>
          </div>

                    <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsNewOrderOpen(true)}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#0F4C5C] hover:bg-[#0c3d4a] text-white text-xs font-bold transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>New Order</span>
            </button>

            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#E5E7EB] bg-white text-xs font-semibold text-[#111827]">
              <Calendar className="w-3.5 h-3.5 text-[#0F4C5C]" />
              <span>Today: {totalTodayJobs} Jobs</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content: Single column on mobile/tablet (max-w-md), 2-column workstation on desktop */}
      <div className="max-w-md lg:max-w-5xl mx-auto px-4 sm:px-6 pt-5 sm:pt-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* LEFT COLUMN: Current Pickup & Digital Scale Input */}
          <div className="lg:col-span-6">
            {activeJob ? (
              <div className="bg-white rounded-2xl border border-[#E5E7EB] p-5 sm:p-6 shadow-xs">
                {/* Card Top Meta Row */}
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

                {/* Order ID */}
                <h1 className="font-heading text-xl font-extrabold text-[#111827] mt-0.5">
                  #{activeJob.id}
                </h1>

                {/* Client Name, Phone & Call Circle Button */}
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

                {/* Location & Open Maps Pin Sub-card */}
                <div className="mt-4 rounded-xl bg-[#F7F9FA] p-3.5 flex items-center justify-between gap-3">
                  <div className="flex items-start gap-2.5 min-w-0">
                    <MapPin className="w-4 h-4 text-[#0F4C5C] shrink-0 mt-0.5" />
                    <div className="min-w-0">
                      <p className="text-xs sm:text-sm font-bold text-[#111827] leading-snug">
                        {activeJob.location}
                      </p>
                      <p className="text-xs text-[#6B7280] mt-0.5 truncate">
                        {activeJob.landmark} &bull; Est. {activeJob.carpetCount}{' '}
                        {activeJob.carpetCount === 1 ? 'carpet' : 'carpets'}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      showToast(`Opening Google Maps pin for ${activeJob.location}`)
                    }
                    className="shrink-0 rounded-xl border border-[#111827] bg-white hover:bg-gray-50 px-3 py-2 text-[11px] font-bold text-[#111827] leading-tight text-center transition-colors cursor-pointer"
                  >
                    Open Maps
                    <br />
                    Pin
                  </button>
                </div>

                {/* Digital Scale Form */}
                <form onSubmit={handleSaveWeight} className="mt-5">
                  <div className="rounded-xl bg-[#F7F9FA] p-4 space-y-4">
                    {/* Measured Scale Weight Input */}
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

                    {/* Live Rate & Total Quote Calculation */}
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

                    {/* Estimated Delivery Time Selector */}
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

                  {/* Primary Action CTA */}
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
              /* Empty State when all pickups are weighed */
              <div className="bg-white rounded-2xl border border-[#E5E7EB] p-8 text-center shadow-xs">
                <div className="w-12 h-12 rounded-full bg-[#10B981]/10 text-[#10B981] flex items-center justify-center mx-auto">
                  <Scale className="w-6 h-6" />
                </div>
                <h2 className="font-heading text-lg font-bold text-[#111827] mt-3">
                  All Pickups Weighed!
                </h2>
                <p className="text-xs sm:text-sm text-[#6B7280] mt-1">
                  Every scheduled pickup has been weighed and quoted. New client bookings will appear here automatically.
                </p>
                <Link
                  href="/"
                  className="inline-block mt-5 px-4 py-2 rounded-xl bg-[#0F4C5C] text-white text-xs font-semibold"
                >
                  Create Test Pickup Order
                </Link>
              </div>
            )}
          </div>

          {/* RIGHT COLUMN (Desktop) / BOTTOM SECTION (Mobile): In Cleaning / Ready for Payment Queue */}
          <div className="lg:col-span-6">
            <div className="flex items-center justify-between mb-3 px-0.5">
              <h2 className="text-[11px] font-bold uppercase tracking-wider text-[#6B7280]">
                IN CLEANING / READY FOR PAYMENT
              </h2>
              <span className="px-2.5 py-0.5 rounded-full bg-white border border-[#E5E7EB] text-xs font-semibold text-[#111827]">
                {queueJobs.length} {queueJobs.length === 1 ? 'item' : 'items'}
              </span>
            </div>

            <div className="bg-white rounded-2xl border border-[#E5E7EB] divide-y divide-[#E5E7EB] overflow-hidden shadow-xs">
              {queueJobs.length === 0 ? (
                <div className="p-6 text-center text-xs text-[#6B7280]">
                  No carpets currently in wash or awaiting payment.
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

                      {/* Right Status Badge / Icon */}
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
                          <span className="inline-flex items-center gap-1 bg-[#10B981] text-white text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full">
                            <Check className="w-3 h-3 stroke-[3]" />
                            PAID &bull; READY FOR DROP-OFF
                          </span>
                          <span className="block text-[11px] text-[#6B7280] mt-1">
                            Drop-off: {getRiderName(job.assignedRiderId)}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Action Button for Washing Jobs */}
                    {job.status === 'weighed_washing' && (
                      <button
                        type="button"
                        onClick={() => markCleanedAndSendPaySms(job.id)}
                        className="w-full mt-3.5 rounded-xl border border-[#10B981] bg-white hover:bg-[#10B981]/5 text-[#047857] text-xs font-bold py-2.5 px-4 transition-colors cursor-pointer"
                      >
                        Mark Cleaned &amp; Send Pay SMS
                      </button>
                    )}

                    {/* Quick Link to Client Tracker for Payment Due Jobs */}
                    {job.status === 'payment_due' && (
                      <div className="mt-3 pt-2.5 border-t border-[#F7F9FA] flex items-center justify-between text-xs">
                        <span className="text-[#6B7280]">
                          Awaiting client M-Pesa payment
                        </span>
                        <Link
                          href={`/track/${job.id}`}
                          className="font-semibold text-[#0F4C5C] hover:underline"
                        >
                          Open Client Tracker &rarr;
                        </Link>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
