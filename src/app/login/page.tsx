'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Lock, Loader2, ShieldCheck, Truck } from 'lucide-react';

export default function StaffLoginPage() {
  const router = useRouter();
  const [phoneDigits, setPhoneDigits] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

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
        setError(data.error || 'Login failed');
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
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-xl bg-[#F7F9FA] border border-[#E5E7EB] focus:border-[#0F4C5C] focus:bg-white px-3.5 py-3 text-sm text-[#111827] outline-none"
            />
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

        {/* Staff Account Quick Fillers */}
        <div className="mt-6 pt-5 border-t border-[#E5E7EB]">
          <span className="block text-[10px] font-bold uppercase tracking-wider text-[#6B7280] mb-2.5 text-center">
            STAFF ACCOUNTS
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => {
                setError(null);
                setPhoneDigits('700 100 200');
                setPassword('admin123');
              }}
              className="flex items-center justify-center gap-1.5 rounded-xl border border-[#E5E7EB] hover:bg-[#F7F9FA] py-2 px-2.5 text-xs font-semibold text-[#0F4C5C] cursor-pointer"
            >
              <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
              <span>Admin</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setError(null);
                setPhoneDigits('722 410 892');
                setPassword('rider123');
              }}
              className="flex items-center justify-center gap-1.5 rounded-xl border border-[#E5E7EB] hover:bg-[#F7F9FA] py-2 px-2.5 text-xs font-semibold text-[#B4781E] cursor-pointer"
            >
              <Truck className="w-3.5 h-3.5 shrink-0" />
              <span>David (R-01)</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setError(null);
                setPhoneDigits('714 883 210');
                setPassword('rider123');
              }}
              className="flex items-center justify-center gap-1.5 rounded-xl border border-[#E5E7EB] hover:bg-[#F7F9FA] py-2 px-2.5 text-xs font-semibold text-[#B4781E] cursor-pointer"
            >
              <Truck className="w-3.5 h-3.5 shrink-0" />
              <span>Brian (R-02)</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
