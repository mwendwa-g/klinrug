'use client';

import React, { useState } from 'react';
import { X, KeyRound, Eye, EyeOff, Loader2 } from 'lucide-react';
import { useOrders } from '@/context/OrderContext';

export function ChangePasswordModal({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  const { showToast } = useOrders();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSaving(true);

    try {
      const res = await fetch('/api/auth/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Could not change password');
        return;
      }

      setCurrentPassword('');
      setNewPassword('');
      showToast('Password updated successfully!');
      onClose();
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl border border-[#E5E7EB] max-w-sm w-full p-6 shadow-xl">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <KeyRound className="w-4 h-4 text-[#0F4C5C]" />
            <h3 className="font-heading text-base font-bold text-[#111827]">
              Change Password
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 text-gray-400 hover:text-[#111827] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          {error && (
            <div className="rounded-xl bg-red-50 border border-red-200 px-3 py-2 text-xs text-red-700">
              {error}
            </div>
          )}

          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-[#6B7280] mb-1">
              CURRENT PASSWORD
            </label>
            <div className="flex items-center rounded-xl bg-[#F7F9FA] border border-[#E5E7EB] focus-within:border-[#0F4C5C] focus-within:bg-white px-3 py-2.5">
              <input
                type={showCurrent ? 'text' : 'password'}
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="w-full bg-transparent text-sm text-[#111827] outline-none"
              />
              <button
                type="button"
                onClick={() => setShowCurrent((p) => !p)}
                className="text-gray-400 hover:text-[#111827] pl-2 cursor-pointer"
              >
                {showCurrent ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-[#6B7280] mb-1">
              NEW PASSWORD (MIN. 6 CHARS)
            </label>
            <div className="flex items-center rounded-xl bg-[#F7F9FA] border border-[#E5E7EB] focus-within:border-[#0F4C5C] focus-within:bg-white px-3 py-2.5">
              <input
                type={showNew ? 'text' : 'password'}
                required
                minLength={6}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full bg-transparent text-sm text-[#111827] outline-none"
              />
              <button
                type="button"
                onClick={() => setShowNew((p) => !p)}
                className="text-gray-400 hover:text-[#111827] pl-2 cursor-pointer"
              >
                {showNew ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={isSaving}
            className="w-full mt-2 rounded-xl bg-[#0F4C5C] hover:bg-[#0c3d4a] text-white text-xs font-bold uppercase tracking-wider py-3 flex items-center justify-center gap-2 cursor-pointer"
          >
            {isSaving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            <span>{isSaving ? 'UPDATING...' : 'UPDATE PASSWORD'}</span>
          </button>
        </form>
      </div>
    </div>
  );
}
