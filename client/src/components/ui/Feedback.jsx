import { clsx } from 'clsx';
import { CircleAlert, LoaderCircle } from 'lucide-react';
import { getErrorMessage } from '../../lib/api';
import { Button } from './Button';

export function Spinner({ className }) {
  return <LoaderCircle className={clsx('size-6 animate-spin text-ink-400', className)} aria-hidden="true" />;
}

/** Centered loader for whole pages or sections. */
export function PageLoader({ label = 'Loading…', className }) {
  return (
    <div className={clsx('flex min-h-[40vh] flex-col items-center justify-center gap-3', className)} role="status">
      <Spinner className="size-8" />
      <span className="text-sm text-ink-500">{label}</span>
    </div>
  );
}

/** Friendly "nothing here yet" block with an optional call to action. */
export function EmptyState({ icon: Icon, title, description, action, className }) {
  return (
    <div className={clsx('flex flex-col items-center px-6 py-14 text-center', className)}>
      {Icon && (
        <div className="mb-4 flex size-14 items-center justify-center rounded-2xl bg-ink-100 text-ink-500">
          <Icon className="size-7" aria-hidden="true" />
        </div>
      )}
      <h3 className="text-base font-semibold text-ink-900">{title}</h3>
      {description && <p className="mt-1 max-w-sm text-sm text-ink-500">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function ErrorState({ error, onRetry, className }) {
  return (
    <EmptyState
      icon={CircleAlert}
      title="We couldn't load this"
      description={getErrorMessage(error)}
      action={onRetry && <Button variant="secondary" onClick={onRetry}>Try again</Button>}
      className={className}
    />
  );
}

/** Highlighted inline message (info / success / warning / danger). */
export function Alert({ tone = 'info', icon: Icon, title, children, action, className }) {
  const tones = {
    info: 'border-sky-200 bg-sky-50 text-sky-900',
    success: 'border-emerald-200 bg-emerald-50 text-emerald-900',
    warning: 'border-amber-200 bg-amber-50 text-amber-900',
    danger: 'border-red-200 bg-red-50 text-red-900',
  };
  return (
    <div className={clsx('flex flex-wrap items-start gap-3 rounded-xl border p-4', tones[tone], className)}>
      {Icon && <Icon className="mt-0.5 size-5 shrink-0" aria-hidden="true" />}
      <div className="min-w-0 flex-1 text-sm">
        {title && <p className="font-semibold">{title}</p>}
        {children && <div className={clsx(title && 'mt-0.5', 'opacity-90')}>{children}</div>}
      </div>
      {action}
    </div>
  );
}
