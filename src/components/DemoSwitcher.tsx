// src/components/DemoSwitcher.tsx
'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Sparkles, Truck, Scale, LayoutDashboard } from 'lucide-react';

const ROLES = [
  { href: '/', label: 'Client Booking', icon: Sparkles },
  { href: '/track/KR-1042', label: 'Client Tracker', icon: Truck },
  { href: '/operator', label: 'Operator App', icon: Scale },
  { href: '/admin', label: 'Admin Dispatch', icon: LayoutDashboard },
];

export function DemoSwitcher() {
  const pathname = usePathname();

  return (
    <div className="bg-[#111827] text-white text-xs border-b border-gray-800 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 py-2 flex items-center justify-between gap-2 overflow-x-auto">
        <span className="font-heading font-semibold text-gray-400 uppercase tracking-wider shrink-0 hidden sm:inline">
          Demo Role:
        </span>
        <nav className="flex items-center gap-1.5 sm:gap-2">
          {ROLES.map((role) => {
            const Icon = role.icon;
            const isActive =
              role.href === '/'
                ? pathname === '/'
                : pathname.startsWith(role.href.split('/KR-')[0]);
            return (
              <Link
                key={role.href}
                href={role.href}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md font-medium whitespace-nowrap transition-colors ${
                  isActive
                    ? 'bg-[#0F4C5C] text-white'
                    : 'text-gray-300 hover:bg-gray-800 hover:text-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {role.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
