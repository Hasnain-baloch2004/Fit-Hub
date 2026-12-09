import { ArrowRight, Dumbbell, Store, UserRound } from 'lucide-react';
import { Link } from 'react-router';
import { AuthLayout } from '../../components/layout/AuthLayout';

const ACCOUNT_TYPES = [
  {
    role: 'customer',
    icon: UserRound,
    title: 'Member',
    text: 'Get a membership, train at partner gyms, book trainers and shop gear.',
  },
  {
    role: 'trainer',
    icon: Dumbbell,
    title: 'Trainer',
    text: 'Create a coaching profile, set your rate and manage session bookings.',
  },
  {
    role: 'seller',
    icon: Store,
    title: 'Seller',
    text: 'Open a store, list products, manage stock and fulfil orders.',
  },
];

export default function RegisterPage() {
  return (
    <AuthLayout title="Join FitHub" subtitle="Choose the kind of account you want to create.">
      <ul className="space-y-3">
        {ACCOUNT_TYPES.map(({ role, icon: Icon, title, text }) => (
          <li key={role}>
            <Link
              to={`/register/${role}`}
              className="group flex items-center gap-4 rounded-2xl border border-ink-200 bg-white p-5 shadow-sm transition-colors hover:border-ink-950"
            >
              <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-ink-950 text-brand-400">
                <Icon className="size-6" aria-hidden="true" />
              </span>
              <span className="flex-1">
                <span className="block font-semibold text-ink-950">{title}</span>
                <span className="block text-sm text-ink-600">{text}</span>
              </span>
              <ArrowRight className="size-5 text-ink-400 transition-transform group-hover:translate-x-1 group-hover:text-ink-950" aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
      <p className="mt-8 text-center text-sm text-ink-600">
        Already have an account?{' '}
        <Link to="/login" className="font-semibold text-ink-950 underline-offset-4 hover:underline">
          Log in
        </Link>
      </p>
    </AuthLayout>
  );
}
