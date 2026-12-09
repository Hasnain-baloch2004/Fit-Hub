import { clsx } from 'clsx';

const TONES = {
  neutral: 'bg-ink-100 text-ink-700 ring-ink-500/15',
  brand: 'bg-brand-100 text-brand-800 ring-brand-600/25',
  success: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  warning: 'bg-amber-50 text-amber-800 ring-amber-600/25',
  danger: 'bg-red-50 text-red-700 ring-red-600/20',
  info: 'bg-sky-50 text-sky-700 ring-sky-600/20',
  dark: 'bg-ink-900 text-white ring-ink-900',
};

export function Badge({ tone = 'neutral', icon: Icon, className, children }) {
  return (
    <span
      className={clsx(
        'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ring-1 ring-inset',
        TONES[tone],
        className,
      )}
    >
      {Icon && <Icon className="size-3.5" aria-hidden="true" />}
      {children}
    </span>
  );
}

const STATUS = {
  pending: ['warning', 'Pending'],
  processing: ['info', 'Processing'],
  confirmed: ['info', 'Confirmed'],
  shipped: ['info', 'Shipped'],
  active: ['success', 'Active'],
  approved: ['success', 'Approved'],
  completed: ['success', 'Completed'],
  delivered: ['success', 'Delivered'],
  cancelled: ['danger', 'Cancelled'],
  declined: ['danger', 'Declined'],
  rejected: ['danger', 'Rejected'],
  suspended: ['danger', 'Suspended'],
  expired: ['neutral', 'Expired'],
  inactive: ['neutral', 'Inactive'],
  hidden: ['neutral', 'Hidden'],
};

const DOT = {
  success: 'bg-emerald-500',
  warning: 'bg-amber-500',
  danger: 'bg-red-500',
  info: 'bg-sky-500',
  neutral: 'bg-ink-400',
};

/** Status pill: always a text label plus a dot, never colour alone. */
export function StatusBadge({ status, className }) {
  const [tone, label] = STATUS[status] ?? ['neutral', status];
  return (
    <Badge tone={tone} className={className}>
      <span className={clsx('size-1.5 rounded-full', DOT[tone])} aria-hidden="true" />
      {label}
    </Badge>
  );
}
