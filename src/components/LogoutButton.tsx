'use client';

import { useRouter } from 'next/navigation';
import { LogOut } from 'lucide-react';

export function LogoutButton({ light = false }: { light?: boolean }) {
  const router = useRouter();

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/login');
    router.refresh();
  };

  return (
    <button
      type="button"
      onClick={handleLogout}
      title="Sign out"
      className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold transition-colors cursor-pointer ${
        light
          ? 'border border-white/25 text-white hover:bg-white/10 lg:border-[#E5E7EB] lg:text-[#6B7280] lg:hover:text-[#111827] lg:hover:bg-gray-50'
          : 'border border-[#E5E7EB] bg-white hover:bg-gray-50 text-[#6B7280] hover:text-[#111827]'
      }`}
    >
      <LogOut className="w-3.5 h-3.5" />
      <span className="hidden sm:inline">Sign Out</span>
    </button>
  );
}
