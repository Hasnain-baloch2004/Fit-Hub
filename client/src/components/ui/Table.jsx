import { clsx } from 'clsx';

/** Horizontally scrollable table with consistent styling. */
export function Table({ children, className }) {
  return (
    <div className={clsx('relative overflow-x-auto', className)}>
      <table className="min-w-full divide-y divide-ink-100 text-sm">{children}</table>
    </div>
  );
}

export function Th({ children, className, align = 'left' }) {
  return (
    <th
      scope="col"
      className={clsx(
        'bg-ink-50 px-4 py-3 text-xs font-semibold tracking-wide whitespace-nowrap text-ink-500 uppercase first:pl-5 last:pr-5 sm:first:pl-6 sm:last:pr-6',
        align === 'right' ? 'text-right' : 'text-left',
      )}
    >
      {children}
    </th>
  );
}

export function Td({ children, className, align = 'left' }) {
  return (
    <td
      className={clsx(
        'px-4 py-3.5 align-middle text-ink-700 tabular-nums first:pl-5 last:pr-5 sm:first:pl-6 sm:last:pr-6',
        align === 'right' && 'text-right',
        className,
      )}
    >
      {children}
    </td>
  );
}

export function TBody({ children }) {
  return <tbody className="divide-y divide-ink-100 bg-white">{children}</tbody>;
}
