import { MapPin } from 'lucide-react';
import { formatDate, formatPKR, shortId } from '../../lib/format';
import { StatusBadge } from '../ui/Badge';
import { OrderItemRow } from './OrderItemRow';

/** A customer's order: items, totals, delivery address and optional actions. */
export function OrderCard({ order, actions }) {
  const { shippingAddress: address } = order;
  return (
    <article className="overflow-hidden rounded-2xl border border-ink-200 bg-white shadow-sm">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-ink-100 bg-ink-50/60 px-5 py-3.5">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
          <span className="font-semibold text-ink-950">Order {shortId(order._id)}</span>
          <span className="text-ink-500">{formatDate(order.createdAt)}</span>
        </div>
        <StatusBadge status={order.status} />
      </header>

      <div className="px-5">
        <ul className="divide-y divide-ink-100">
          {order.items.map((item) => (
            <OrderItemRow key={item._id} item={item} showStatus={order.items.length > 1 && order.status !== 'cancelled'} />
          ))}
        </ul>
      </div>

      <footer className="flex flex-wrap items-end justify-between gap-4 border-t border-ink-100 px-5 py-4">
        <p className="flex max-w-sm items-start gap-2 text-sm text-ink-600">
          <MapPin className="mt-0.5 size-4 shrink-0 text-ink-400" aria-hidden="true" />
          <span>
            {address.fullName}, {address.address}, {address.city} · {address.phone}
          </span>
        </p>
        <div className="flex flex-wrap items-center gap-4">
          <div className="text-right text-sm">
            {order.discount > 0 && (
              <p className="text-ink-500">
                {order.couponCode} saved {formatPKR(order.discount)}
              </p>
            )}
            <p className="text-ink-600">
              Total <span className="ml-1 text-base font-semibold text-ink-950">{formatPKR(order.total)}</span>
            </p>
          </div>
          {actions}
        </div>
      </footer>
    </article>
  );
}
