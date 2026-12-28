import { OrderStatus } from '@/types/klinrug';

const STATUS_CONFIG: Record<
  OrderStatus,
  { label: string; classes: string }
> = {
  awaiting_weigh_in: {
    label: 'Awaiting Weigh-In',
    classes: 'bg-[#E09F3E]/15 text-[#B4781E] border-[#E09F3E]/30',
  },
  weighed_washing: {
    label: 'In Cleaning',
    classes: 'bg-[#E09F3E]/15 text-[#B4781E] border-[#E09F3E]/30',
  },
  payment_due: {
    label: 'Payment Due',
    classes: 'bg-[#E09F3E]/15 text-[#B4781E] border-[#E09F3E]/30',
  },
  paid_ready: {
    label: 'Paid • Ready for Drop-Off',
    classes: 'bg-[#10B981]/15 text-[#047857] border-[#10B981]/30',
  },
  delivered: {
    label: 'Delivered',
    classes: 'bg-[#10B981]/15 text-[#047857] border-[#10B981]/30',
  },
  cancelled: {
    label: 'Cancelled',
    classes: 'bg-red-500/10 text-red-700 border-red-500/25',
  },
    out_for_delivery: {
    label: 'Out for Delivery',
    classes: 'bg-[#0F4C5C]/15 text-[#0F4C5C] border-[#0F4C5C]/30',
  },
};

export function StatusBadge({ status }: { status: OrderStatus }) {
  const config = STATUS_CONFIG[status];
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${config.classes}`}
    >
      {config.label}
    </span>
  );
}
