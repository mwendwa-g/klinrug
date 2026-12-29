'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Lock, Loader2, Eye, EyeOff } from 'lucide-react';

export default function StaffLoginPage() {
  const router = useRouter();
  const [showSplash, setShowSplash] = useState(true);
  const [phoneDigits, setPhoneDigits] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowSplash(false);
    }, 1500);
    return () => clearTimeout(timer);
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoading) return;
    setError(null);
    setIsLoading(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phone: `+254 ${phoneDigits}`,
          password,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Invalid phone number or password');
        return;
      }

      router.push(data.redirectTo);
      router.refresh();
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  // Full-Screen Centered KlinRug Welcome Splash Screen
  if (showSplash) {
    return (
      <div className="fixed inset-0 z-50 bg-[#0F4C5C] text-white flex flex-col items-center justify-center px-6 select-none">
        <div className="flex flex-col items-center animate-fade-in">
          {/* Mint Geometric Carpet & Bubbles Emblem */}
          <svg
            viewBox="0 0 120 115"
            className="w-20 h-20 text-[#10B981] mb-4"
            fill="none"
            aria-hidden="true"
          >
            <rect
              x="38"
              y="10"
              width="64"
              height="44"
              rx="7"
              transform="rotate(9 38 10)"
              stroke="currentColor"
              strokeWidth="3"
            />
            <circle cx="48" cy="62" r="13" stroke="currentColor" strokeWidth="3" />
            <circle cx="32" cy="77" r="6.5" stroke="currentColor" strokeWidth="2.5" />
            <line x1="25" y1="93" x2="22" y2="104" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
            <line x1="36" y1="93" x2="33" y2="104" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
            <line x1="47" y1="93" x2="44" y2="104" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
          </svg>

          <h1 className="font-heading text-4xl sm:text-5xl font-extrabold tracking-tight text-white">
            KlinRug
          </h1>

          <p className="mt-2 text-xs font-bold uppercase tracking-[0.25em] text-[#10B981]">
            OPERATIONS &amp; DISPATCH
          </p>

          {/* Subtle Progress Indicator */}
          <div className="mt-8 w-36 h-1 rounded-full bg-white/15 overflow-hidden">
            <div className="h-full w-full bg-[#10B981] animate-pulse rounded-full" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F7F9FA] flex flex-col justify-center items-center px-4 py-10">
      <div className="w-full max-w-md bg-white rounded-2xl border border-[#E5E7EB] p-6 sm:p-8 shadow-xs">
        <div className="text-center">
          <Link
            href="/"
            className="font-heading text-2xl font-extrabold tracking-tight text-[#0F4C5C]"
          >
            KlinRug
          </Link>
          <p className="text-xs font-bold uppercase tracking-widest text-[#6B7280] mt-2">
            STAFF &amp; DISPATCH PORTAL
          </p>
        </div>

        <form onSubmit={handleLogin} className="mt-6 space-y-4">
          {error && (
            <div className="rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs font-medium text-red-700">
              {error}
            </div>
          )}

          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-[#6B7280] mb-1.5">
              STAFF PHONE NUMBER
            </label>
            <div className="flex items-center rounded-xl bg-[#F7F9FA] border border-[#E5E7EB] focus-within:border-[#0F4C5C] focus-within:bg-white px-3.5 py-3">
              <span className="text-sm font-semibold text-[#111827] pr-2.5 select-none">
                +254
              </span>
              <input
                type="tel"
                required
                value={phoneDigits}
                onChange={(e) => setPhoneDigits(e.target.value)}
                placeholder="700 100 200"
                className="w-full bg-transparent text-sm text-[#111827] outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-[#6B7280] mb-1.5">
              PASSWORD
            </label>
            <div className="flex items-center rounded-xl bg-[#F7F9FA] border border-[#E5E7EB] focus-within:border-[#0F4C5C] focus-within:bg-white px-3.5 py-3">
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full bg-transparent text-sm text-[#111827] outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="text-gray-400 hover:text-[#111827] pl-2 transition-colors cursor-pointer"
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full rounded-xl bg-[#0F4C5C] hover:bg-[#0c3d4a] disabled:opacity-75 text-white font-heading text-xs sm:text-sm font-bold uppercase tracking-wider py-3.5 px-5 flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            {isLoading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Lock className="w-4 h-4" />
            )}
            <span>{isLoading ? 'SIGNING IN...' : 'SIGN IN TO PORTAL'}</span>
          </button>
        </form>

        <p className="mt-6 text-center text-[11px] text-[#6B7280]">
          Tip: Tap <strong className="text-[#111827]">Add to Home Screen</strong> in your phone browser to install the KlinRug Staff App.
        </p>
      </div>
    </div>
  );
}
