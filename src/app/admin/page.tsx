'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useOrders } from '@/context/OrderContext';
import { StatusBadge } from '@/components/StatusBadge';
import { NewOrderModal } from '@/components/NewOrderModal';
import { LogoutButton } from '@/components/LogoutButton';
import { ChangePasswordModal } from '@/components/ChangePasswordModal';
import { CarpetOrder, OrderStatus } from '@/types/klinrug';
import {
  Plus,
  Search,
  MapPin,
  Phone,
  MessageSquare,
  CheckCircle2,
  Truck,
  Edit3,
  Check,
  KeyRound,
} from 'lucide-react';

type AdminMainTab = 'orders' | 'riders' | 'logs';
type StatusFilter = 'all' | OrderStatus;

export default function AdminDashboardPage() {
  const {
    orders,
    riders,
    logs,
    currentRate,
    setCurrentRate,
    addRider,
    markCleanedAndSendPaySms,
    dispatchDropOff,
    markDelivered,
    assignRider,
    cancelOrder,
    showToast,
  } = useOrders();

  const [mainTab, setMainTab] = useState<AdminMainTab>('orders');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isNewOrderOpen, setIsNewOrderOpen] = useState(false);
  const [isPasswordOpen, setIsPasswordOpen] = useState(false);

  const [logsPage, setLogsPage] = useState(1);
  const LOGS_PER_PAGE = 10;
  const totalLogPages = Math.max(1, Math.ceil(logs.length / LOGS_PER_PAGE));
  const safeLogsPage = Math.min(logsPage, totalLogPages);
  const paginatedLogs = logs.slice(
    (safeLogsPage - 1) * LOGS_PER_PAGE,
    safeLogsPage * LOGS_PER_PAGE
  );

  // Inline Rate Editor State
  const [isEditingRate, setIsEditingRate] = useState(false);
  const [rateDraft, setRateDraft] = useState(String(currentRate ?? 250))

  // Rider assignment & Drop-off dispatch selector state per order
  const [assigningOrderId, setAssigningOrderId] = useState<string | null>(null);
  const [dispatchingOrderId, setDispatchingOrderId] = useState<string | null>(null);

  // Add New Rider Form State
  const [isAddRiderOpen, setIsAddRiderOpen] = useState(false);
  const [riderName, setRiderName] = useState('');
  const [riderPhoneDigits, setRiderPhoneDigits] = useState('');
  const [riderZone, setRiderZone] = useState('');

  const handleSaveRate = () => {
    const parsed = parseInt(rateDraft, 10);
    if (!isNaN(parsed) && parsed > 0) {
      setCurrentRate(parsed);
      setIsEditingRate(false);
    } else {
      showToast('Enter a valid rate in KES');
    }
  };

  const handleCreateRider = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!riderName.trim() || !riderPhoneDigits.trim() || !riderZone.trim()) {
      showToast('Please enter rider name, phone, and assigned zone');
      return;
    }
    const formattedPhone = `+254 ${riderPhoneDigits.replace(/^\+?254\s*/, '').trim()}`;
    await addRider({
      name: riderName.trim(),
      phone: formattedPhone,
      zone: riderZone.trim(),
    });
    setRiderName('');
    setRiderPhoneDigits('');
    setRiderZone('');
    setIsAddRiderOpen(false);
  };

  // KPI Metrics
  const activeOrdersCount = orders.filter((o) => o.status !== 'cancelled').length;
  const awaitingCount = orders.filter((o) => o.status === 'awaiting_weigh_in').length;
  const cleaningOrders = orders.filter((o) => o.status === 'weighed_washing');
  const totalCleaningWeight = cleaningOrders.reduce(
    (sum, o) => sum + (o.weightKg || 0),
    0
  );
  const readyForDeliveryCount = orders.filter(
    (o) => o.status === 'paid_ready' || o.status === 'out_for_delivery'
  ).length;
  const todaysRevenue = orders
    .filter(
      (o) =>
        o.status === 'paid_ready' ||
        o.status === 'out_for_delivery' ||
        o.status === 'delivered'
    )
    .reduce((sum, o) => sum + (o.totalAmount || 0), 0);

  // Filtered Orders
  const filteredOrders = orders.filter((order) => {
    const matchesStatus = statusFilter === 'all' || order.status === statusFilter;
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      order.id.toLowerCase().includes(q) ||
      order.clientName.toLowerCase().includes(q) ||
      order.clientPhone.toLowerCase().includes(q) ||
      order.location.toLowerCase().includes(q);
    return matchesStatus && matchesSearch;
  });

  const getRiderName = (riderId?: string) => {
    const found = riders.find((r) => r.id === riderId);
    return found ? found.name : 'Unassigned';
  };

  const canAdminCancel = (status: OrderStatus) =>
    status === 'awaiting_weigh_in' ||
    status === 'weighed_washing' ||
    status === 'payment_due';

  const renderCancelButton = (order: CarpetOrder, fullWidth = false) => {
    if (!canAdminCancel(order.status)) return null;
    return (
      <button
        type="button"
        onClick={() => {
          if (
            window.confirm(
              `Are you sure you want to cancel Order #${order.id} for ${order.clientName}?`
            )
          ) {
            cancelOrder(order.id, 'Admin');
          }
        }}
        className={`${
          fullWidth ? 'py-2.5 px-3 rounded-xl' : 'py-1.5 px-2.5 rounded-lg'
        } border border-red-200 bg-white hover:bg-red-50 text-red-600 text-xs font-semibold transition-colors cursor-pointer`}
      >
        Cancel
      </button>
    );
  };

  const renderPrimaryAction = (order: CarpetOrder, fullWidth = false) => {
    const baseBtn = fullWidth
      ? 'flex-1 py-2.5 px-4 rounded-xl text-xs font-bold transition-colors cursor-pointer'
      : 'py-1.5 px-3 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap';

    if (order.status === 'awaiting_weigh_in') {
      if (assigningOrderId === order.id) {
        return (
          <select
            autoFocus
            defaultValue=""
            onChange={(e) => {
              if (e.target.value) {
                assignRider(order.id, e.target.value);
              }
              setAssigningOrderId(null);
            }}
            onBlur={() => setAssigningOrderId(null)}
            className="rounded-lg border border-[#0F4C5C] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#111827] outline-none"
          >
            <option value="" disabled>
              Select pickup rider...
            </option>
            {riders.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name} ({r.status})
              </option>
            ))}
          </select>
        );
      }

      const assignedName = order.assignedRiderId
        ? getRiderName(order.assignedRiderId).split(' ')[0]
        : null;

      return (
        <button
          type="button"
          onClick={() => setAssigningOrderId(order.id)}
          className={`${baseBtn} ${
            assignedName
              ? 'border border-[#E5E7EB] bg-white hover:bg-gray-50 text-[#111827]'
              : 'bg-[#0F4C5C] hover:bg-[#0c3d4a] text-white'
          }`}
        >
          {assignedName ? `Rider: ${assignedName}` : 'Assign Rider'}
        </button>
      );
    }

    if (order.status === 'weighed_washing') {
      return (
        <button
          type="button"
          onClick={() => markCleanedAndSendPaySms(order.id)}
          className={`${baseBtn} border border-[#111827] bg-white hover:bg-gray-50 text-[#111827]`}
        >
          Send Pay SMS
        </button>
      );
    }

    if (order.status === 'payment_due') {
      return (
        <button
          type="button"
          onClick={() => markCleanedAndSendPaySms(order.id)}
          className={`${baseBtn} border border-[#E5E7EB] bg-white hover:bg-gray-50 text-[#0F4C5C]`}
        >
          Resend M-Pesa SMS
        </button>
      );
    }

    if (order.status === 'paid_ready') {
      if (dispatchingOrderId === order.id) {
        return (
          <select
            autoFocus
            defaultValue=""
            onChange={(e) => {
              if (e.target.value) {
                dispatchDropOff(order.id, e.target.value);
              }
              setDispatchingOrderId(null);
            }}
            onBlur={() => setDispatchingOrderId(null)}
            className="rounded-lg border border-[#10B981] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#111827] outline-none"
          >
            <option value="" disabled>
              Pick drop-off rider...
            </option>
            {riders.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name} ({r.status})
              </option>
            ))}
          </select>
        );
      }

      return (
        <button
          type="button"
          onClick={() => setDispatchingOrderId(order.id)}
          className={`${baseBtn} bg-[#0F4C5C] hover:bg-[#0c3d4a] text-white`}
        >
          Dispatch Drop-Off
        </button>
      );
    }

    if (order.status === 'out_for_delivery') {
      const driverName = order.assignedRiderId
        ? getRiderName(order.assignedRiderId).split(' ')[0]
        : 'Rider';
      return (
        <button
          type="button"
          onClick={() => markDelivered(order.id)}
          className={`${baseBtn} bg-[#10B981] hover:bg-[#0ea371] text-white`}
        >
          Mark Delivered ({driverName})
        </button>
      );
    }

    if (order.status === 'cancelled') {
      return (
        <span className="text-xs font-semibold text-red-600">Cancelled</span>
      );
    }

    return (
      <span className="text-xs font-semibold text-[#10B981]">
        Completed &bull; Delivered
      </span>
    );
  };

  const renderOrderAction = (order: CarpetOrder, fullWidth = false) => {
    return (
      <div
        className={`flex items-center ${
          fullWidth ? 'w-full gap-2' : 'justify-end gap-2'
        }`}
      >
        {renderPrimaryAction(order, fullWidth)}
        {renderCancelButton(order, fullWidth)}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-[#F7F9FA] text-[#111827] pb-16">
      {/* Top Admin Bar */}
      <header className="bg-[#0F4C5C] lg:bg-white text-white lg:text-[#111827] border-b border-[#E5E7EB]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2.5">
              <Link
                href="/"
                className="font-heading text-xl sm:text-2xl font-extrabold tracking-tight text-white lg:text-[#0F4C5C]"
              >
                KlinRug
              </Link>
              <span className="bg-white/15 lg:bg-[#0F4C5C]/10 text-white lg:text-[#0F4C5C] text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full">
                ADMIN
              </span>
            </div>

            <nav className="hidden lg:flex items-center gap-6 text-sm font-semibold">
              <button
                type="button"
                onClick={() => setMainTab('orders')}
                className={`py-5 border-b-2 transition-colors cursor-pointer ${
                  mainTab === 'orders'
                    ? 'border-[#0F4C5C] text-[#0F4C5C]'
                    : 'border-transparent text-[#6B7280] hover:text-[#111827]'
                }`}
              >
                Live Orders ({orders.length})
              </button>
              <button
                type="button"
                onClick={() => setMainTab('riders')}
                className={`py-5 border-b-2 transition-colors cursor-pointer ${
                  mainTab === 'riders'
                    ? 'border-[#0F4C5C] text-[#0F4C5C]'
                    : 'border-transparent text-[#6B7280] hover:text-[#111827]'
                }`}
              >
                Riders &amp; Dispatch
              </button>
              <button
                type="button"
                onClick={() => setMainTab('logs')}
                className={`py-5 border-b-2 transition-colors cursor-pointer ${
                  mainTab === 'logs'
                    ? 'border-[#0F4C5C] text-[#0F4C5C]'
                    : 'border-transparent text-[#6B7280] hover:text-[#111827]'
                }`}
              >
                SMS &amp; M-Pesa Logs
              </button>
            </nav>
          </div>

          {/* Right: Inline Rate Editor + New Phone Order + Password + Logout */}
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="hidden lg:flex items-center gap-2 bg-[#F7F9FA] border border-[#E5E7EB] rounded-xl px-3 py-1.5 text-xs">
              <span className="text-[#6B7280]">Current Rate:</span>
              {isEditingRate ? (
                <div className="flex items-center gap-1.5">
                  <span className="font-bold">KES</span>
                  <input
                    type="number"
                    value={rateDraft}
                    onChange={(e) => setRateDraft(e.target.value)}
                    className="w-16 bg-white border border-[#0F4C5C] rounded px-1.5 py-0.5 font-bold text-[#111827] outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleSaveRate}
                    className="p-1 rounded bg-[#10B981] text-white cursor-pointer"
                  >
                    <Check className="w-3 h-3" />
                  </button>
                </div>
              ) : (
                <>
                  <strong className="font-bold text-[#111827]">
                    {currentRate ? `KES ${currentRate} / kg` : 'Loading...'}
                  </strong>
                  <button
                    type="button"
                    onClick={() => {
                      setRateDraft(String(currentRate ?? 250));
                      setIsEditingRate(true);
                    }}
                    className="ml-1 px-2 py-0.5 rounded border border-[#E5E7EB] bg-white hover:bg-gray-50 text-[10px] font-bold uppercase tracking-wider text-[#0F4C5C] cursor-pointer"
                  >
                    EDIT RATE
                  </button>
                </>
              )}
            </div>

            <button
              type="button"
              onClick={() => setIsNewOrderOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-white lg:bg-[#0F4C5C] text-[#0F4C5C] lg:text-white hover:opacity-95 px-3.5 py-2 text-xs sm:text-sm font-bold transition-opacity cursor-pointer shadow-xs"
            >
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline">New Phone Order</span>
              <span className="sm:hidden">New Order</span>
            </button>

            <button
              type="button"
              onClick={() => setIsPasswordOpen(true)}
              title="Change Password"
              className="inline-flex items-center justify-center rounded-xl border border-white/25 lg:border-[#E5E7EB] text-white lg:text-[#6B7280] hover:bg-white/10 lg:hover:bg-gray-50 p-2 transition-colors cursor-pointer"
            >
              <KeyRound className="w-3.5 h-3.5" />
            </button>

            <LogoutButton light />
          </div>
        </div>

        {/* Mobile Sub-Bar: Current Rate */}
        <div className="lg:hidden bg-white text-[#111827] px-4 py-2.5 border-t border-[#E5E7EB] flex items-center justify-between text-xs">
          <div className="flex items-center gap-1.5">
            <span className="text-[#6B7280]">Current Rate:</span>
            {isEditingRate ? (
              <div className="flex items-center gap-1">
                <input
                  type="number"
                  value={rateDraft}
                  onChange={(e) => setRateDraft(e.target.value)}
                  className="w-14 border border-[#0F4C5C] rounded px-1.5 py-0.5 font-bold"
                />
                <button
                  type="button"
                  onClick={handleSaveRate}
                  className="px-2 py-0.5 rounded bg-[#10B981] text-white font-bold"
                >
                  Save
                </button>
              </div>
            ) : (
            <strong className="font-bold">
             {currentRate ? `KES ${currentRate} / kg` : 'Loading...'}
            </strong>
            )}
          </div>
          {!isEditingRate && (
            <button
              type="button"
              onClick={() => {
                setRateDraft(String(currentRate ?? 250));
                setIsEditingRate(true);
              }}
              className="text-[11px] font-bold uppercase tracking-wider text-[#0F4C5C] inline-flex items-center gap-1"
            >
              <Edit3 className="w-3 h-3" />
              EDIT RATE
            </button>
          )}
        </div>
      </header>

      {/* Main Content Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-5 sm:pt-7">
        {/* Mobile Section Switcher */}
        <div className="lg:hidden flex gap-2 mb-4 overflow-x-auto pb-1">
          {[
            { id: 'orders', label: `Live Orders (${orders.length})` },
            { id: 'riders', label: 'Riders & Dispatch' },
            { id: 'logs', label: 'SMS & M-Pesa Logs' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setMainTab(tab.id as AdminMainTab)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap ${
                mainTab === tab.id
                  ? 'bg-[#0F4C5C] text-white'
                  : 'bg-white border border-[#E5E7EB] text-[#6B7280]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* 4 KPI Summary Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5 mb-6">
          <div className="bg-white rounded-2xl border border-[#E5E7EB] p-4 sm:p-5 shadow-xs">
            <span className="block text-xs text-[#6B7280] font-medium">
              Today&apos;s Pickups
            </span>
            <p className="font-heading text-xl sm:text-2xl font-extrabold text-[#111827] mt-1">
              {activeOrdersCount} Orders
            </p>
            <span className="block text-[11px] text-[#6B7280] mt-1">
              {awaitingCount} awaiting weigh-in
            </span>
          </div>

          <div className="bg-white rounded-2xl border border-[#E5E7EB] p-4 sm:p-5 shadow-xs">
            <span className="block text-xs text-[#6B7280] font-medium">
              In Cleaning / Drying
            </span>
            <p className="font-heading text-xl sm:text-2xl font-extrabold text-[#111827] mt-1">
              {cleaningOrders.length} Orders
            </p>
            <span className="block text-[11px] text-[#6B7280] mt-1">
              {totalCleaningWeight.toFixed(1)} kg total load
            </span>
          </div>

          <div className="bg-white rounded-2xl border border-[#E5E7EB] p-4 sm:p-5 shadow-xs">
            <span className="block text-xs text-[#6B7280] font-medium">
              Ready / Out for Delivery
            </span>
            <div className="flex flex-wrap items-center gap-2 mt-1">
              <p className="font-heading text-xl sm:text-2xl font-extrabold text-[#111827]">
                {readyForDeliveryCount} Paid
              </p>
              <span className="bg-[#10B981]/15 text-[#047857] text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full">
                M-PESA CONFIRMED
              </span>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-[#E5E7EB] p-4 sm:p-5 shadow-xs">
            <span className="block text-xs text-[#6B7280] font-medium">
              Total M-Pesa Revenue
            </span>
            <div className="flex items-baseline gap-2 mt-1">
              <p className="font-heading text-xl sm:text-2xl font-extrabold text-[#111827]">
                KES {todaysRevenue.toLocaleString()}
              </p>
            </div>
          </div>
        </div>

        {/* TAB 1: LIVE ORDERS */}
        {mainTab === 'orders' && (
          <div className="bg-white rounded-2xl border border-[#E5E7EB] shadow-xs overflow-hidden">
            <div className="p-4 sm:p-5 border-b border-[#E5E7EB] flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div className="flex items-center gap-2 overflow-x-auto pb-1 lg:pb-0">
                {[
                  { id: 'all', label: `All (${orders.length})` },
                  { id: 'awaiting_weigh_in', label: 'Awaiting Pickup' },
                  { id: 'weighed_washing', label: 'Weighed & Washing' },
                  { id: 'payment_due', label: 'Payment Due' },
                  { id: 'paid_ready', label: 'Paid • Ready' },
                  { id: 'out_for_delivery', label: 'Out for Delivery' },
                  { id: 'cancelled', label: 'Cancelled' },
                ].map((pill) => (
                  <button
                    key={pill.id}
                    type="button"
                    onClick={() => setStatusFilter(pill.id as StatusFilter)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                      statusFilter === pill.id
                        ? 'bg-[#0F4C5C] text-white'
                        : 'bg-[#F7F9FA] text-[#6B7280] hover:text-[#111827]'
                    }`}
                  >
                    {pill.label}
                  </button>
                ))}
              </div>

              <div className="relative w-full lg:w-64">
                <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search phone or Order ID"
                  className="w-full rounded-xl bg-[#F7F9FA] border border-[#E5E7EB] focus:border-[#0F4C5C] focus:bg-white pl-9 pr-3.5 py-2 text-xs text-[#111827] placeholder:text-gray-400 outline-none"
                />
              </div>
            </div>

            {/* DESKTOP TABLE VIEW */}
            <div className="hidden lg:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#E5E7EB] text-[10px] font-bold uppercase tracking-wider text-[#6B7280] bg-[#F7F9FA]/60">
                    <th className="py-3.5 px-5">ORDER ID</th>
                    <th className="py-3.5 px-4">CLIENT &amp; PHONE</th>
                    <th className="py-3.5 px-4">LOCATION &amp; LANDMARK</th>
                    <th className="py-3.5 px-4">WEIGHT</th>
                    <th className="py-3.5 px-4">TOTAL (KES)</th>
                    <th className="py-3.5 px-4">STATUS</th>
                    <th className="py-3.5 px-5 text-right">ACTION</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E7EB] text-sm">
                  {filteredOrders.map((order) => (
                    <tr key={order.id} className="hover:bg-[#F7F9FA]/70 transition-colors">
                      <td className="py-4 px-5 font-bold text-[#111827] align-top">
                        <Link
                          href={`/track/${order.id}`}
                          className="hover:text-[#0F4C5C] hover:underline"
                        >
                          #{order.id}
                        </Link>
                      </td>
                      <td className="py-4 px-4 align-top">
                        <p className="font-bold text-[#111827]">{order.clientName}</p>
                        <p className="text-xs text-[#6B7280]">{order.clientPhone}</p>
                      </td>
                      <td className="py-4 px-4 text-xs text-[#111827] max-w-[230px] align-top">
                        <p className="font-semibold break-words">{order.location}</p>
                        <p className="text-[#6B7280] mt-0.5 whitespace-pre-wrap break-words">
                          {order.landmark}
                        </p>
                      </td>
                      <td className="py-4 px-4 text-xs font-medium text-[#111827] align-top">
                        {order.weightKg ? `${order.weightKg.toFixed(1)} kg` : '—'}
                      </td>
                      <td className="py-4 px-4 font-bold text-[#111827] align-top">
                        {order.totalAmount ? order.totalAmount.toLocaleString() : '—'}
                      </td>
                      <td className="py-4 px-4 align-top">
                        <StatusBadge status={order.status} />
                      </td>
                      <td className="py-4 px-5 text-right align-top">
                        {renderOrderAction(order)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* MOBILE STACKED ORDER CARDS */}
            <div className="lg:hidden divide-y divide-[#E5E7EB]">
              {filteredOrders.map((order) => (
                <div key={order.id} className="p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <Link
                      href={`/track/${order.id}`}
                      className="font-heading text-sm font-extrabold text-[#111827]"
                    >
                      #{order.id}
                    </Link>
                    <StatusBadge status={order.status} />
                  </div>

                  <div>
                    <p className="text-sm font-bold text-[#111827]">
                      {order.clientName}
                    </p>
                    <p className="text-xs text-[#6B7280]">{order.clientPhone}</p>
                    <div className="text-xs text-[#6B7280] flex items-start gap-1.5 mt-1.5">
                      <MapPin className="w-3.5 h-3.5 text-[#0F4C5C] shrink-0 mt-0.5" />
                      <div className="min-w-0 flex-1">
                        <p className="font-semibold text-[#111827] break-words">
                          {order.location}
                        </p>
                        <p className="mt-0.5 whitespace-pre-wrap break-words">
                          {order.landmark}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-[#F7F9FA] text-xs">
                    <div>
                      <span className="block text-[10px] uppercase text-[#6B7280]">
                        WEIGHT
                      </span>
                      <strong className="font-bold text-[#111827]">
                        {order.weightKg ? `${order.weightKg.toFixed(1)} kg` : '—'}
                      </strong>
                    </div>
                    <div className="text-right">
                      <span className="block text-[10px] uppercase text-[#6B7280]">
                        TOTAL
                      </span>
                      <strong className="font-bold text-[#111827]">
                        {order.totalAmount
                          ? `KES ${order.totalAmount.toLocaleString()}`
                          : '—'}
                      </strong>
                    </div>
                  </div>

                  <div>{renderOrderAction(order, true)}</div>
                </div>
              ))}
            </div>

            <div className="px-5 py-3 bg-[#F7F9FA]/50 border-t border-[#E5E7EB] text-xs text-[#6B7280]">
              Showing {filteredOrders.length} of {orders.length} orders
            </div>
          </div>
        )}

        {/* TAB 2: RIDERS & DISPATCH */}
        {mainTab === 'riders' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-heading text-base sm:text-lg font-bold text-[#111827]">
                  Field Riders &amp; Operators ({riders.length})
                </h2>
                <p className="text-xs text-[#6B7280]">
                  Status switches automatically between Available and On Route based on active pickups &amp; deliveries.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setIsAddRiderOpen((prev) => !prev)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F4C5C] hover:bg-[#0c3d4a] text-white px-3.5 py-2 text-xs sm:text-sm font-bold transition-colors cursor-pointer shadow-xs"
              >
                <Plus className="w-4 h-4" />
                <span>Add New Rider</span>
              </button>
            </div>

            {isAddRiderOpen && (
              <form
                onSubmit={handleCreateRider}
                className="bg-white rounded-2xl border border-[#0F4C5C]/30 p-5 shadow-xs space-y-4"
              >
                <div className="flex items-center justify-between">
                  <h3 className="font-heading text-sm font-bold text-[#111827]">
                    New Field Rider Details
                  </h3>
                  <span className="text-[11px] text-[#6B7280]">
                    Default password: <strong className="text-[#111827]">rider123</strong>
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-[#6B7280] mb-1">
                      FULL NAME
                    </label>
                    <input
                      type="text"
                      required
                      value={riderName}
                      onChange={(e) => setRiderName(e.target.value)}
                      placeholder="e.g., Joseph Mwangi"
                      className="w-full rounded-xl bg-[#F7F9FA] border border-[#E5E7EB] focus:border-[#0F4C5C] focus:bg-white px-3.5 py-2 text-sm text-[#111827] outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-[#6B7280] mb-1">
                      PHONE NUMBER
                    </label>
                    <div className="flex items-center rounded-xl bg-[#F7F9FA] border border-[#E5E7EB] focus-within:border-[#0F4C5C] focus-within:bg-white px-3 py-2">
                      <span className="text-xs font-semibold text-[#111827] pr-2">
                        +254
                      </span>
                      <input
                        type="tel"
                        required
                        value={riderPhoneDigits}
                        onChange={(e) => setRiderPhoneDigits(e.target.value)}
                        placeholder="710 554 321"
                        className="w-full bg-transparent text-sm text-[#111827] outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-[#6B7280] mb-1">
                      PRIMARY ZONE / ESTATE
                    </label>
                    <input
                      type="text"
                      required
                      value={riderZone}
                      onChange={(e) => setRiderZone(e.target.value)}
                      placeholder="e.g., Karen / Lang’ata"
                      className="w-full rounded-xl bg-[#F7F9FA] border border-[#E5E7EB] focus:border-[#0F4C5C] focus:bg-white px-3.5 py-2 text-sm text-[#111827] outline-none"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => setIsAddRiderOpen(false)}
                    className="px-4 py-2 rounded-xl border border-[#E5E7EB] text-xs font-bold text-[#6B7280] hover:text-[#111827] cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl bg-[#10B981] hover:bg-[#0ea371] text-white text-xs font-bold cursor-pointer"
                  >
                    Save Rider
                  </button>
                </div>
              </form>
            )}

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {riders.map((rider) => (
                <div
                  key={rider.id}
                  className="bg-white rounded-2xl border border-[#E5E7EB] p-5 shadow-xs space-y-4"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#6B7280]">
                        {rider.id}
                      </span>
                      <h3 className="font-heading text-base font-bold text-[#111827]">
                        {rider.name}
                      </h3>
                      <p className="text-xs text-[#6B7280] mt-0.5">{rider.zone}</p>
                      <p className="text-xs text-[#111827] font-medium mt-1">
                        {rider.phone}
                      </p>
                    </div>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                        rider.status === 'Available'
                          ? 'bg-[#10B981]/15 text-[#047857]'
                          : 'bg-[#E09F3E]/15 text-[#B4781E]'
                      }`}
                    >
                      {rider.status}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-xs text-[#6B7280] pt-3 border-t border-[#E5E7EB]">
                    <span className="inline-flex items-center gap-1.5">
                      <Truck className="w-3.5 h-3.5 text-[#0F4C5C]" />
                      {rider.activeJobs} active job(s)
                    </span>
                    <a
                      href={`tel:${rider.phone.replace(/\s+/g, '')}`}
                      className="inline-flex items-center gap-1 font-semibold text-[#0F4C5C] hover:underline"
                    >
                      <Phone className="w-3.5 h-3.5" />
                      Call Rider
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 3: SMS & M-PESA LOGS */}
             {/* TAB 3: SMS & M-PESA LOGS */}
     {mainTab === 'logs' && (
       <div className="bg-white rounded-2xl border border-[#E5E7EB] overflow-hidden shadow-xs">
         <div className="divide-y divide-[#E5E7EB]">
           {paginatedLogs.length === 0 ? (
             <div className="p-8 text-center text-xs text-[#6B7280]">
               No SMS or M-Pesa logs recorded yet.
             </div>
           ) : (
             paginatedLogs.map((log) => (
               <div
                 key={log.id}
                 className="p-4 sm:p-5 flex items-start justify-between gap-4"
               >
                 <div className="flex items-start gap-3">
                   <div
                     className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                       log.type === 'MPESA'
                         ? 'bg-[#10B981]/15 text-[#047857]'
                         : 'bg-[#0F4C5C]/10 text-[#0F4C5C]'
                     }`}
                   >
                     {log.type === 'MPESA' ? (
                       <CheckCircle2 className="w-4 h-4" />
                     ) : (
                       <MessageSquare className="w-4 h-4" />
                     )}
                   </div>
                   <div>
                     <div className="flex items-center gap-2">
                       <span className="text-xs font-bold text-[#111827]">
                         #{log.orderId}
                       </span>
                       <span className="text-xs text-[#6B7280]">{log.phone}</span>
                     </div>
                     <p className="text-xs sm:text-sm text-[#111827] mt-0.5">
                       {log.summary}
                     </p>
                   </div>
                 </div>

                 <div className="text-right shrink-0">
                   <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-[#10B981]/15 text-[#047857]">
                     {log.status}
                   </span>
                   <span className="block text-[11px] text-[#6B7280] mt-1">
                     {log.timestamp}
                   </span>
                 </div>
               </div>
             ))
           )}
         </div>

         {/* Pagination Footer */}
         {logs.length > 0 && (
           <div className="px-4 sm:px-5 py-3.5 bg-[#F7F9FA]/60 border-t border-[#E5E7EB] flex items-center justify-between gap-3 text-xs">
             <span className="text-[#6B7280]">
               Showing{' '}
               <strong className="text-[#111827]">
                 {(safeLogsPage - 1) * LOGS_PER_PAGE + 1}
               </strong>
               –
               <strong className="text-[#111827]">
                 {Math.min(safeLogsPage * LOGS_PER_PAGE, logs.length)}
               </strong>{' '}
               of <strong className="text-[#111827]">{logs.length}</strong> logs
             </span>

             <div className="flex items-center gap-2">
               <button
                 type="button"
                 disabled={safeLogsPage <= 1}
                 onClick={() => setLogsPage((p) => Math.max(1, p - 1))}
                 className="px-3 py-1.5 rounded-lg border border-[#E5E7EB] bg-white hover:bg-gray-50 disabled:opacity-40 font-semibold text-[#111827] cursor-pointer disabled:cursor-not-allowed"
               >
                 Previous
               </button>
               <span className="font-semibold text-[#111827] px-1">
                 Page {safeLogsPage} of {totalLogPages}
               </span>
               <button
                 type="button"
                 disabled={safeLogsPage >= totalLogPages}
                 onClick={() =>
                   setLogsPage((p) => Math.min(totalLogPages, p + 1))
                 }
                 className="px-3 py-1.5 rounded-lg border border-[#E5E7EB] bg-white hover:bg-gray-50 disabled:opacity-40 font-semibold text-[#111827] cursor-pointer disabled:cursor-not-allowed"
               >
                 Next
               </button>
             </div>
           </div>
         )}
       </div>
     )}
      </div>

      <NewOrderModal
        isOpen={isNewOrderOpen}
        onClose={() => setIsNewOrderOpen(false)}
        sourceRole="admin"
      />

      <ChangePasswordModal
        isOpen={isPasswordOpen}
        onClose={() => setIsPasswordOpen(false)}
      />
    </div>
  );
}
