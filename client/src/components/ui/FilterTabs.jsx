import { clsx } from 'clsx';

/**
 * Segmented filter buttons.
 * `tabs` is `[{ value, label, count? }]`; the selected one is marked with aria-pressed.
 */
export function FilterTabs({ tabs, value, onChange, className }) {
  return (
    <div className={clsx('flex max-w-full gap-1 overflow-x-auto rounded-xl bg-ink-100 p-1', className)}>
      {tabs.map((tab) => {
        const selected = tab.value === value;
        return (
          <button
            key={tab.value}
            type="button"
            aria-pressed={selected}
            onClick={() => onChange(tab.value)}
            className={clsx(
              'inline-flex h-9 items-center gap-2 rounded-lg px-3.5 text-sm font-medium whitespace-nowrap transition-colors duration-150',
              selected ? 'bg-white text-ink-950 shadow-sm' : 'text-ink-600 hover:text-ink-900',
            )}
          >
            {tab.label}
            {tab.count !== undefined && (
              <span
                className={clsx(
                  'rounded-full px-1.5 text-xs tabular-nums',
                  selected ? 'bg-ink-900 text-white' : 'bg-ink-200 text-ink-600',
                )}
              >
                {tab.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
