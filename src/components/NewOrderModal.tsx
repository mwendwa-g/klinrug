'use client';

import React, { useState } from 'react';
import { useOrders } from '@/context/OrderContext';
import { X, MapPin, Minus, Plus, Send } from 'lucide-react';

interface NewOrderModalProps {
  isOpen: boolean;
  onClose: () => void;
  sourceRole?: 'admin' | 'operator';
  currentStaffId?: string;
}

const PICKUP_WINDOWS = [
  { id: 'immediate', desktopLabel: 'Immediate / Next Rider', mobileLabel: 'Immediate' },
  { id: 'afternoon', desktopLabel: 'Today Afternoon', mobileLabel: 'Today PM' },
  { id: 'tomorrow', desktopLabel: 'Tomorrow Morning', mobileLabel: 'Tomorrow AM' },
];

export function NewOrderModal({
  isOpen,
  onClose,
  sourceRole = 'admin',
  currentStaffId,
}: NewOrderModalProps) {
  const { riders, createOrder, showToast } = useOrders();

  const [clientName, setClientName] = useState('');
  const [phoneDigits, setPhoneDigits] = useState('');
  const [location, setLocation] = useState('');
  const [landmark, setLandmark] = useState('');
  const [carpetCount, setCarpetCount] = useState(2);
  const [pickupWindow, setPickupWindow] = useState(PICKUP_WINDOWS[0].desktopLabel);
  const [assignedRiderId, setAssignedRiderId] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    if (!clientName.trim() || !phoneDigits.trim() || !location.trim()) {
      showToast('Please fill in client name, phone, and estate/location');
      return;
    }

    setIsSubmitting(true);
    const formattedPhone = `+254 ${phoneDigits.replace(/^\+?254\s*/, '').trim()}`;

    // Operators auto-assign walk-ins to themselves; Admins use their dropdown choice
    const finalRiderId =
      sourceRole === 'operator'
        ? currentStaffId || undefined
        : assignedRiderId || undefined;

    try {
      await createOrder({
        clientName: clientName.trim(),
        clientPhone: formattedPhone,
        location: location.trim(),
        landmark: landmark.trim() || 'Doorstep pickup',
        carpetCount,
        pickupWindow,
        assignedRiderId: finalRiderId,
      });

      setClientName('');
      setPhoneDigits('');
      setLocation('');
      setLandmark('');
      setCarpetCount(2);
      setAssignedRiderId('');
      onClose();
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[1px] flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="bg-white w-full sm:max-w-lg rounded-t-3xl sm:rounded-2xl border border-[#E5E7EB] shadow-2xl max-h-[92vh] flex flex-col overflow-hidden">
        {/* Mobile Drag Handle */}
        <div className="sm:hidden flex justify-center pt-2.5 pb-1">
          <span className="w-10 h-1 rounded-full bg-gray-300" />
        </div>

        {/* Header */}
        <div className="px-5 sm:px-6 pt-3 sm:pt-5 pb-3 border-b border-[#E5E7EB] flex items-start justify-between">
          <div>
            <span className="hidden sm:inline-block bg-[#10B981] text-white text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full mb-1.5">
              {sourceRole === 'operator' ? 'WALK-IN / FIELD ORDER' : 'NEW ORDER'}
            </span>
            <h2 className="font-heading text-lg sm:text-xl font-bold text-[#111827]">
              {sourceRole === 'operator'
                ? 'Log Walk-In / Field Pickup'
                : 'Log New Phone / WhatsApp Order'}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 rounded-lg text-gray-400 hover:text-[#111827] hover:bg-gray-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-5 sm:px-6 py-4 space-y-4">
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-[#6B7280] mb-1.5">
              CLIENT FULL NAME
            </label>
            <input
              type="text"
              required
              value={clientName}
              onChange={(e) => setClientName(e.target.value)}
              placeholder="Peter Kamau"
              className="w-full rounded-xl bg-[#F7F9FA] border border-[#E5E7EB] focus:border-[#0F4C5C] focus:bg-white px-3.5 py-2.5 text-sm text-[#111827] placeholder:text-gray-400 outline-none"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-[#6B7280] mb-1.5">
              CLIENT PHONE NUMBER
            </label>
            <div className="flex items-center rounded-xl bg-[#F7F9FA] border border-[#E5E7EB] focus-within:border-[#0F4C5C] focus-within:bg-white px-3.5 py-2.5">
              <span className="text-sm font-semibold text-[#111827] pr-2.5 select-none">
                +254
              </span>
              <input
                type="tel"
                required
                value={phoneDigits}
                onChange={(e) => setPhoneDigits(e.target.value)}
                placeholder="720 112 233"
                className="w-full bg-transparent text-sm text-[#111827] placeholder:text-gray-400 outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-[#6B7280] mb-1.5">
              PICKUP ESTATE / LOCATION
            </label>
            <div className="relative">
              <MapPin className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                required
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g. Kilimani, Lavington"
                className="w-full rounded-xl bg-[#F7F9FA] border border-[#E5E7EB] focus:border-[#0F4C5C] focus:bg-white pl-10 pr-3.5 py-2.5 text-sm text-[#111827] placeholder:text-gray-400 outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-[#6B7280] mb-1.5">
              APARTMENT / LANDMARK NOTES
            </label>
            <textarea
              rows={2}
              value={landmark}
              onChange={(e) => setLandmark(e.target.value)}
              placeholder="Building, floor, gate or nearby landmark"
              className="w-full rounded-xl bg-[#F7F9FA] border border-[#E5E7EB] focus:border-[#0F4C5C] focus:bg-white px-3.5 py-2.5 text-sm text-[#111827] placeholder:text-gray-400 outline-none resize-none"
            />
          </div>

          <div className="flex items-center justify-between pt-1">
            <span className="text-xs sm:text-sm font-bold text-[#111827]">
              Estimated Carpet Count
            </span>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setCarpetCount((c) => Math.max(1, c - 1))}
                aria-label="Decrease carpet count"
                className="w-8 h-8 rounded-lg border border-[#E5E7EB] flex items-center justify-center text-[#111827] hover:bg-gray-50 cursor-pointer"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="font-heading text-base font-bold w-6 text-center">
                {carpetCount}
              </span>
              <button
                type="button"
                onClick={() => setCarpetCount((c) => Math.min(25, c + 1))}
                aria-label="Increase carpet count"
                className="w-8 h-8 rounded-lg border border-[#E5E7EB] flex items-center justify-center text-[#111827] hover:bg-gray-50 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-[#6B7280] mb-2">
              PREFERRED PICKUP WINDOW
            </label>
            <div className="grid grid-cols-3 gap-2">
              {PICKUP_WINDOWS.map((win) => {
                const isSelected = pickupWindow === win.desktopLabel;
                return (
                  <button
                    key={win.id}
                    type="button"
                    onClick={() => setPickupWindow(win.desktopLabel)}
                    className={`py-2 px-2 rounded-xl text-[11px] sm:text-xs font-semibold border transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[#0F4C5C] text-white border-[#0F4C5C]'
                        : 'bg-[#F7F9FA] text-[#111827] border-[#E5E7EB] hover:bg-gray-100'
                    }`}
                  >
                    <span className="hidden sm:inline">{win.desktopLabel}</span>
                    <span className="sm:hidden">{win.mobileLabel}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* ONLY Admin sees the Field Rider dropdown; Operators auto-assign to themselves */}
          {sourceRole === 'admin' ? (
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#6B7280] mb-1.5">
                ASSIGN FIELD RIDER (OPTIONAL)
              </label>
              <select
                value={assignedRiderId}
                onChange={(e) => setAssignedRiderId(e.target.value)}
                className="w-full rounded-xl bg-[#F7F9FA] border border-[#E5E7EB] focus:border-[#0F4C5C] focus:bg-white px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-[#111827] outline-none cursor-pointer"
              >
                <option value="">Leave Unassigned (Assign Later)</option>
                {riders.map((rider) => (
                  <option key={rider.id} value={rider.id}>
                    {rider.name} — {rider.status} ({rider.zone})
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <div className="rounded-xl bg-[#E09F3E]/10 border border-[#E09F3E]/30 px-3.5 py-2.5 text-xs font-medium text-[#926116]">
              This walk-in order will be assigned directly to you for immediate weigh-in.
            </div>
          )}

          <div className="rounded-xl bg-[#0F4C5C]/5 border border-[#0F4C5C]/15 px-3.5 py-2.5 flex items-start gap-2.5 text-xs text-[#0F4C5C]">
            <span className="w-2 h-2 rounded-full bg-[#10B981] mt-1.5 shrink-0" />
            <span>
              Client will immediately receive an SMS with their tracking link and confirmation.
            </span>
          </div>

          <div className="pt-2 pb-1 flex items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              className="w-1/3 rounded-xl border border-[#E5E7EB] bg-white hover:bg-gray-50 text-xs font-bold uppercase tracking-wider text-[#111827] py-3 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 rounded-xl bg-[#0F4C5C] hover:bg-[#0c3d4a] disabled:opacity-70 text-white font-heading text-xs font-bold uppercase tracking-wider py-3 px-4 flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <span>{isSubmitting ? 'CREATING...' : 'CREATE ORDER & SEND SMS'}</span>
              <Send className="w-3.5 h-3.5" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
