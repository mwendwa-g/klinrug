'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useOrders } from '@/context/OrderContext';
import { LocateFixed, Minus, Plus, Search, X, Check } from 'lucide-react';

const SIMULATED_GPS_PINS = [
  'Kilimani, Argwings Kodhek Rd',
  'Westlands, Rhapta Road',
  'Kileleshwa, Oloitoktok Road',
  'Lavington, Gitanga Road',
  'South C, Muhoho Avenue',
];

export default function ClientBookingPage() {
  const router = useRouter();
  const { currentRate, createOrder, showToast } = useOrders();

  // Booking Form State
  const [clientName, setClientName] = useState('');
  const [phoneDigits, setPhoneDigits] = useState('');
  const [location, setLocation] = useState('');
  const [gpsUsed, setGpsUsed] = useState(false);
  const [isLocating, setIsLocating] = useState(false);
  const [landmark, setLandmark] = useState('');
  const [carpetCount, setCarpetCount] = useState(2);

  // Track Order Lookup Modal State
  const [isTrackOpen, setIsTrackOpen] = useState(false);
  const [lookupId, setLookupId] = useState('');

  const handleUseGps = () => {
    if (!navigator.geolocation) {
      showToast('GPS is not supported by your browser—enter estate below');
      return;
    }

    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        try {
          // Free OpenStreetMap reverse-geocoding for readable estate/road name
          const res = await fetch(
            `https://openstreetmap.org{latitude}&lon=${longitude}`
          );
          const geo = await res.json();
          const area =
            geo?.address?.suburb ||
            geo?.address?.neighbourhood ||
            geo?.address?.road ||
            geo?.address?.town ||
            `${latitude.toFixed(5)}, ${longitude.toFixed(5)}`;
          setLocation(`${area} (GPS Verified)`);
          setGpsUsed(true);
          showToast(`GPS Pin locked: ${area}`);
        } catch {
          setLocation(`GPS: ${latitude.toFixed(5)}, ${longitude.toFixed(5)}`);
          setGpsUsed(true);
          showToast('GPS coordinates captured');
        } finally {
          setIsLocating(false);
        }
      },
      () => {
        setIsLocating(false);
        showToast('Location permission denied—type your estate/landmark below');
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientName.trim() || !phoneDigits.trim()) {
      showToast('Please enter your name and phone number');
      return;
    }

    const formattedPhone = `+254 ${phoneDigits.replace(/^\+?254\s*/, '').trim()}`;
    const finalLocation = location.trim() || 'Nairobi, Kilimani Area';

    const newOrder = await createOrder({
      clientName: clientName.trim(),
      clientPhone: formattedPhone,
      location: finalLocation,
      landmark: landmark.trim() || 'Doorstep pickup',
      carpetCount,
    });

    router.push(`/track/${newOrder.id}`);
  };

  const handleTrackLookup = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = lookupId.trim().toUpperCase().replace(/^#/, '');
    if (!cleaned) return;
    const formattedId = cleaned.startsWith('KR-') ? cleaned : `KR-${cleaned}`;
    router.push(`/track/${formattedId}`);
  };

  return (
    <div className="min-h-screen bg-[#F7F9FA] text-[#111827] pb-14">
      {/* Top Brand Header */}
      <header className="bg-white border-b border-[#E5E7EB]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <span className="font-heading text-xl sm:text-2xl font-extrabold tracking-tight text-[#0F4C5C]">
            KlinRug
          </span>

          <button
            type="button"
            onClick={() => setIsTrackOpen(true)}
            className="px-4 py-1.5 rounded-full border border-[#E5E7EB] bg-white hover:bg-gray-50 text-xs sm:text-sm font-medium text-[#111827] transition-colors cursor-pointer"
          >
            Track Order
          </button>
        </div>
      </header>

      {/* Main Content Container */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-6 sm:pt-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* LEFT COLUMN (Desktop): Hero Card + How It Works */}
          <div className="lg:col-span-6 flex flex-col gap-6">
            {/* Hero Teal Card */}
            <div className="relative overflow-hidden rounded-2xl bg-[#0F4C5C] text-white p-6 sm:p-8 shadow-sm">
              {/* Mint Pill Badge */}
              <span className="inline-block bg-[#10B981] text-white text-[10px] sm:text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full">
                FREE PICKUP &amp; DELIVERY
              </span>

              {/* Hero Heading */}
              <h1 className="font-heading text-2xl sm:text-[32px] font-bold leading-tight mt-4 max-w-[270px] sm:max-w-sm">
                Fresh, Deep-Cleaned Carpets Without Leaving Home
              </h1>

              {/* Value Bullets + Geometric Carpet/Bubble Illustration */}
              <div className="mt-5 flex items-end justify-between gap-2">
                <ul className="space-y-2.5 text-xs sm:text-sm text-white/95">
                  <li className="flex items-center gap-2.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#10B981] shrink-0" />
                    <span>We weigh at your doorstep</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#10B981] shrink-0" />
                    <span>Transparent KES {currentRate}/kg rate</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#10B981] shrink-0" />
                    <span>Pay only after cleaning</span>
                  </li>
                </ul>

                {/* Inline SVG recreating the Figma geometric carpet & bubbles */}
                <svg
                  viewBox="0 0 120 115"
                  className="w-24 h-24 sm:w-28 sm:h-28 shrink-0 text-[#10B981]"
                  fill="none"
                  aria-hidden="true"
                >
                  {/* Tilted Carpet Outline */}
                  <rect
                    x="38"
                    y="10"
                    width="64"
                    height="44"
                    rx="7"
                    transform="rotate(9 38 10)"
                    stroke="currentColor"
                    strokeWidth="2.5"
                  />
                  {/* Bubbles */}
                  <circle
                    cx="48"
                    cy="62"
                    r="13"
                    stroke="currentColor"
                    strokeWidth="2.5"
                  />
                  <circle
                    cx="32"
                    cy="77"
                    r="6.5"
                    stroke="currentColor"
                    strokeWidth="2.2"
                  />
                  {/* Clean Shine Lines */}
                  <line x1="25" y1="93" x2="22" y2="104" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
                  <line x1="36" y1="93" x2="33" y2="104" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
                  <line x1="47" y1="93" x2="44" y2="104" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
                  <line x1="58" y1="93" x2="55" y2="104" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
                  <line x1="69" y1="93" x2="66" y2="104" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
                </svg>
              </div>
            </div>

            {/* Desktop "How It Works" Card (Hidden on mobile here so it renders below form on mobile) */}
            <div className="hidden lg:block bg-white rounded-2xl border border-[#E5E7EB] p-6">
              <HowItWorksContent />
            </div>
          </div>

          {/* RIGHT COLUMN (Desktop): Schedule Free Pickup Form Card */}
          <div className="lg:col-span-6">
            <div className="bg-white rounded-2xl border border-[#E5E7EB] p-6 sm:p-8 shadow-xs">
              <h2 className="font-heading text-lg sm:text-xl font-bold text-[#111827]">
                Schedule Free Pickup
              </h2>

              <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                {/* Your Name */}
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#6B7280] mb-1.5">
                    YOUR NAME
                  </label>
                  <input
                    type="text"
                    required
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    placeholder="e.g., Wanjiku Mwangi"
                    className="w-full rounded-xl bg-[#F7F9FA] border border-transparent focus:border-[#0F4C5C] focus:bg-white px-3.5 py-3 text-sm text-[#111827] placeholder:text-gray-400 outline-none transition-colors"
                  />
                </div>

                {/* Phone Number (+254) */}
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#6B7280] mb-1.5">
                    PHONE NUMBER (FOR SMS &amp; M-PESA)
                  </label>
                  <div className="flex items-center rounded-xl bg-[#F7F9FA] border border-transparent focus-within:border-[#0F4C5C] focus-within:bg-white px-3.5 py-3 transition-colors">
                    <span className="text-sm font-medium text-[#111827] pr-2.5 select-none">
                      +254
                    </span>
                    <input
                      type="tel"
                      required
                      value={phoneDigits}
                      onChange={(e) => setPhoneDigits(e.target.value)}
                      placeholder="712 345 678"
                      className="w-full bg-transparent text-sm text-[#111827] placeholder:text-gray-400 outline-none"
                    />
                  </div>
                </div>

                {/* Pickup Location / Estate + GPS Pin Button */}
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#6B7280] mb-1.5">
                    PICKUP LOCATION / ESTATE
                  </label>

                  <button
                    type="button"
                    onClick={handleUseGps}
                    disabled={isLocating}
                    className="w-full flex items-center justify-center gap-2 rounded-xl border border-[#111827] bg-white hover:bg-gray-50 px-4 py-2.5 text-xs sm:text-sm font-semibold text-[#111827] transition-colors cursor-pointer"
                  >
                    {gpsUsed ? (
                      <Check className="w-4 h-4 text-[#10B981]" />
                    ) : (
                      <LocateFixed className="w-4 h-4 text-[#0F4C5C]" />
                    )}
                    <span>
                      {isLocating
                        ? 'Detecting GPS Pin...'
                        : gpsUsed
                        ? `Pinned: ${location}`
                        : 'Use Current GPS Pin'}
                    </span>
                  </button>

                  {gpsUsed && (
                    <input
                      type="text"
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      aria-label="Edit pinned location"
                      className="mt-2 w-full rounded-xl bg-[#F7F9FA] border border-[#E5E7EB] focus:border-[#0F4C5C] focus:bg-white px-3.5 py-2 text-xs text-[#111827] outline-none"
                    />
                  )}

                  {/* Apartment, house no., landmark */}
                  <textarea
                    rows={3}
                    value={landmark}
                    onChange={(e) => setLandmark(e.target.value)}
                    placeholder="Apartment, house no., landmark"
                    className="mt-2.5 w-full rounded-xl bg-[#F7F9FA] border border-transparent focus:border-[#0F4C5C] focus:bg-white px-3.5 py-3 text-sm text-[#111827] placeholder:text-gray-400 outline-none resize-none transition-colors"
                  />
                </div>

                {/* Estimated Number of Carpets Stepper */}
                <div className="pt-1 flex items-center justify-between">
                  <span className="text-sm font-medium text-[#111827] leading-snug max-w-[140px]">
                    Estimated Number of Carpets
                  </span>

                  <div className="flex items-center gap-3.5">
                    <button
                      type="button"
                      onClick={() => setCarpetCount((c) => Math.max(1, c - 1))}
                      aria-label="Decrease carpet count"
                      className="w-8 h-8 rounded-full border border-[#E5E7EB] flex items-center justify-center text-[#111827] hover:bg-gray-50 transition-colors cursor-pointer"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="font-heading text-base font-bold w-5 text-center">
                      {carpetCount}
                    </span>
                    <button
                      type="button"
                      onClick={() => setCarpetCount((c) => Math.min(20, c + 1))}
                      aria-label="Increase carpet count"
                      className="w-8 h-8 rounded-full border border-[#E5E7EB] flex items-center justify-center text-[#111827] hover:bg-gray-50 transition-colors cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Primary CTA Button */}
                <button
                  type="submit"
                  className="w-full mt-2 rounded-xl bg-[#0F4C5C] hover:bg-[#0c3d4a] text-white font-heading text-xs sm:text-sm font-bold uppercase tracking-wider py-3.5 px-5 transition-colors cursor-pointer shadow-xs"
                >
                  REQUEST FREE PICKUP
                </button>
              </form>
            </div>
          </div>

          {/* Mobile-Only "How It Works" Strip (Renders cleanly below the form on mobile) */}
          <div className="lg:hidden pt-2 pb-4 px-2">
            <HowItWorksContent />
          </div>
        </div>
      </div>

      {/* Track Order Lookup Modal */}
      {isTrackOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-[#E5E7EB] max-w-sm w-full p-6 shadow-xl">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-heading text-lg font-bold text-[#111827]">
                Track Your Order
              </h3>
              <button
                type="button"
                onClick={() => setIsTrackOpen(false)}
                className="p-1 text-gray-400 hover:text-gray-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-[#6B7280] mb-4">
              Enter your KlinRug Order ID from your SMS confirmation (e.g., KR-1042).
            </p>

            <form onSubmit={handleTrackLookup} className="space-y-3">
              <div className="relative">
                <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={lookupId}
                  onChange={(e) => setLookupId(e.target.value)}
                  placeholder="KR-1042"
                  className="w-full rounded-xl bg-[#F7F9FA] border border-[#E5E7EB] focus:border-[#0F4C5C] focus:bg-white pl-10 pr-4 py-2.5 text-sm uppercase outline-none"
                />
              </div>

              <button
                type="submit"
                className="w-full rounded-xl bg-[#0F4C5C] hover:bg-[#0c3d4a] text-white text-sm font-semibold py-2.5 transition-colors cursor-pointer"
              >
                View Live Status
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function HowItWorksContent() {
  return (
    <div>
      <p className="text-center text-[11px] font-semibold uppercase tracking-widest text-[#6B7280] mb-5">
        HOW IT WORKS
      </p>

      <div className="grid grid-cols-3 gap-2 text-center">
        {/* Step 1 */}
        <div className="flex flex-col items-center">
          <div className="w-8 h-8 rounded-full bg-[#10B981] text-white font-heading text-xs font-bold flex items-center justify-center shadow-xs">
            1
          </div>
          <p className="mt-2.5 text-[10px] sm:text-xs font-bold uppercase tracking-tight text-[#111827] leading-tight max-w-[110px]">
            FREE DOORSTEP WEIGH-IN
          </p>
        </div>

        {/* Step 2 */}
        <div className="flex flex-col items-center">
          <div className="w-8 h-8 rounded-full bg-[#0F4C5C] text-white font-heading text-xs font-bold flex items-center justify-center shadow-xs">
            2
          </div>
          <p className="mt-2.5 text-[10px] sm:text-xs font-bold uppercase tracking-tight text-[#111827] leading-tight max-w-[100px]">
            DEEP WASH &amp; DRY
          </p>
        </div>

        {/* Step 3 */}
        <div className="flex flex-col items-center">
          <div className="w-8 h-8 rounded-full bg-[#E09F3E] text-white font-heading text-xs font-bold flex items-center justify-center shadow-xs">
            3
          </div>
          <p className="mt-2.5 text-[10px] sm:text-xs font-bold uppercase tracking-tight text-[#111827] leading-tight max-w-[120px]">
            PAY VIA M-PESA &amp; FREE DELIVERY
          </p>
        </div>
      </div>
    </div>
  );
}
