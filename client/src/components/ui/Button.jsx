import { clsx } from 'clsx';
import { LoaderCircle } from 'lucide-react';
import { Link } from 'react-router';

const VARIANTS = {
  primary: 'bg-brand-400 text-ink-950 shadow-sm hover:bg-brand-300',
  dark: 'bg-ink-900 text-white shadow-sm hover:bg-ink-700',
  secondary: 'border border-ink-200 bg-white text-ink-800 shadow-sm hover:border-ink-300 hover:bg-ink-50',
  ghost: 'text-ink-700 hover:bg-ink-100',
  'ghost-dark': 'text-ink-200 hover:bg-white/10 hover:text-white', // ghost button on dark backgrounds
  danger: 'bg-red-600 text-white shadow-sm hover:bg-red-700',
  'danger-ghost': 'text-red-600 hover:bg-red-50',
  outline: 'border border-white/30 text-white hover:bg-white/10',
};

const SIZES = {
  sm: 'h-9 gap-1.5 px-3 text-sm',
  md: 'h-11 gap-2 px-4 text-sm',
  lg: 'h-12 gap-2 px-6 text-base',
};

const base =
  'inline-flex items-center justify-center whitespace-nowrap rounded-lg font-semibold transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-60';

/**
 * Renders a <button>, or a router <Link> when `to` is given.
 * `loading` shows a spinner and disables the button.
 */
export function Button({
  variant = 'primary',
  size = 'md',
  icon: Icon,
  iconRight: IconRight,
  loading = false,
  disabled,
  to,
  type = 'button',
  className,
  children,
  ...props
}) {
  const classes = clsx(base, VARIANTS[variant], SIZES[size], className);
  const content = (
    <>
      {loading ? (
        <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
      ) : (
        Icon && <Icon className="size-4 shrink-0" aria-hidden="true" />
      )}
      {children}
      {IconRight && <IconRight className="size-4 shrink-0" aria-hidden="true" />}
    </>
  );

  if (to) {
    return (
      <Link to={to} className={classes} {...props}>
        {content}
      </Link>
    );
  }

  return (
    <button type={type} className={classes} disabled={disabled || loading} aria-busy={loading || undefined} {...props}>
      {content}
    </button>
  );
}

/** Square icon-only button; `label` is required for screen readers. */
export function IconButton({ icon: Icon, label, variant = 'ghost', size = 'md', className, ...props }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={clsx(
        'inline-flex shrink-0 items-center justify-center rounded-lg transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-50',
        VARIANTS[variant],
        size === 'sm' ? 'size-9' : 'size-11',
        className,
      )}
      {...props}
    >
      <Icon className="size-4.5" aria-hidden="true" />
    </button>
  );
}
