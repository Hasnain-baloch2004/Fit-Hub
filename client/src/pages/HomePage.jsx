import { useQuery } from '@tanstack/react-query';
import {
  ArrowRight,
  BadgeCheck,
  CalendarCheck,
  Check,
  Crown,
  Dumbbell,
  MapPinned,
  Package,
  Sparkles,
  Star,
  Store,
  UserRoundPlus,
} from 'lucide-react';
import { Link } from 'react-router';
import { GymCard } from '../components/gyms/GymCard';
import { Hero } from '../components/home/Hero';
import { ProductCard } from '../components/products/ProductCard';
import { TrainerCard } from '../components/trainers/TrainerCard';
import { Button } from '../components/ui/Button';
import { Media } from '../components/ui/Media';
import { SectionHeading } from '../components/ui/PageHeader';
import { Reveal } from '../components/ui/Reveal';
import { formatPKR } from '../lib/format';
import { gymService } from '../services/gym.service';
import { planService } from '../services/plan.service';
import { productService } from '../services/product.service';
import { trainerService } from '../services/trainer.service';

const STEPS = [
  { icon: Crown, title: 'Pick a membership', text: 'Monthly, 6-month or yearly — one plan unlocks every partner gym.' },
  { icon: MapPinned, title: 'Train at any gym', text: 'Walk into any FitHub partner gym in your city, as often as you like.' },
  { icon: CalendarCheck, title: 'Book expert coaches', text: 'Schedule online or in-person sessions with certified trainers.' },
];

function HowItWorks() {
  return (
    <section className="hero-bridge relative overflow-hidden">
      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <Reveal className="flex flex-wrap items-end justify-between gap-6">
          <SectionHeading
            eyebrow="A better way to train"
            title="Your fitness, simplified"
            description="One membership connects the places, people and tools that keep your momentum moving."
          />
          <span className="inline-flex items-center gap-2 rounded-full border border-line-strong bg-surface/70 px-4 py-2 text-sm font-medium text-fg-soft">
            <Sparkles className="size-4 text-brand-600" aria-hidden="true" />
            Built for real-life routines
          </span>
        </Reveal>
        <ol className="mt-12 grid gap-4 md:grid-cols-12">
          {STEPS.map((step, index) => (
            <Reveal as="li" key={step.title} delay={index * 120} className={index === 0 ? 'flex md:col-span-5' : index === 1 ? 'flex md:col-span-4' : 'flex md:col-span-3'}>
              <div className="group card-hover relative w-full overflow-hidden rounded-3xl border border-line bg-surface p-7 shadow-sm">
                <span className="absolute top-4 right-6 font-display text-7xl font-bold leading-none text-surface-3 transition-colors duration-300 group-hover:text-brand-400/30" aria-hidden="true">
                  0{index + 1}
                </span>
                <span className="relative flex size-12 items-center justify-center rounded-2xl bg-brand-400/15 text-brand-700 transition-all duration-300 group-hover:scale-110 group-hover:-rotate-6 group-hover:bg-brand-400 group-hover:text-ink-950">
                  <step.icon className="size-6" aria-hidden="true" />
                </span>
                <h3 className="relative mt-16 text-xl font-semibold text-fg">{step.title}</h3>
                <p className="mt-2 max-w-sm text-sm leading-relaxed text-fg-soft">{step.text}</p>
              </div>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}

function ExploreBento({ gyms, trainers, products }) {
  const gym = gyms?.[0];
  const trainer = trainers?.[0];
  const product = products?.products?.[0];

  return (
    <section className="bg-page py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal className="flex flex-wrap items-end justify-between gap-6">
          <SectionHeading
            eyebrow="Explore FitHub"
            title="Find your next move"
            description="A hand-picked starting point for every kind of training day."
          />
          <Button to="/gyms" variant="secondary" iconRight={ArrowRight}>
            Explore everything
          </Button>
        </Reveal>

        <div className="mt-10 grid gap-4 lg:grid-cols-12 lg:grid-rows-2">
          {gym && (
            <Link
              to={`/gyms/${gym._id}`}
              className="group relative min-h-[26rem] overflow-hidden rounded-[2rem] border border-ink-950/10 bg-ink-950 lg:col-span-7 lg:row-span-2"
            >
              <Media src={gym.image} alt={gym.name} className="absolute inset-0 size-full transition-transform duration-700 group-hover:scale-105" />
              <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-ink-950/35 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-7 text-white sm:p-9">
                <p className="text-xs font-semibold tracking-[0.2em] text-brand-300 uppercase">Partner gym spotlight</p>
                <h3 className="mt-2 font-display text-4xl font-bold uppercase sm:text-5xl">{gym.name}</h3>
                <p className="mt-2 max-w-lg text-sm text-ink-200">{gym.description}</p>
                <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-brand-300">
                  View gym details <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                </span>
              </div>
            </Link>
          )}

          {trainer && (
            <Link
              to={`/trainers/${trainer._id}`}
              className="group relative flex min-h-[16rem] overflow-hidden rounded-[2rem] border border-line bg-surface p-6 shadow-sm lg:col-span-5"
            >
              <div className="relative z-10 flex max-w-[58%] flex-col justify-between">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-400/15 px-3 py-1 text-xs font-semibold text-brand-700">
                    <Star className="size-3.5 fill-current" aria-hidden="true" /> Top-rated coach
                  </span>
                  <h3 className="mt-4 font-display text-3xl font-bold text-fg uppercase">Train with {trainer.user?.name?.split(' ')[0] ?? 'an expert'}</h3>
                </div>
                <span className="inline-flex items-center gap-2 text-sm font-semibold text-fg-soft group-hover:text-brand-700">
                  Book a session <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                </span>
              </div>
              <Media
                src={trainer.image}
                alt={trainer.user?.name ?? 'FitHub trainer'}
                className="absolute inset-y-0 right-0 h-full w-1/2 object-cover object-top transition-transform duration-500 group-hover:scale-105"
                iconClassName="size-12"
              />
              <div className="absolute inset-y-0 right-0 w-1/2 bg-gradient-to-r from-surface via-surface/45 to-transparent" />
            </Link>
          )}

          {product && (
            <Link
              to={`/shop/${product._id}`}
              className="group relative flex min-h-[16rem] overflow-hidden rounded-[2rem] border border-brand-200 bg-brand-100 p-6 lg:col-span-5"
            >
              <div className="relative z-10 flex max-w-[55%] flex-col justify-between">
                <div>
                  <span className="text-xs font-semibold tracking-[0.2em] text-brand-700 uppercase">Shop the essentials</span>
                  <h3 className="mt-4 font-display text-3xl font-bold text-ink-950 uppercase">Gear up for your next session</h3>
                </div>
                <span className="inline-flex items-center gap-2 text-sm font-semibold text-ink-800">
                  From {formatPKR(product.price)} <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                </span>
              </div>
              <Media
                src={product.image}
                alt={product.name}
                icon={Package}
                tone="light"
                className="absolute right-3 bottom-0 h-[92%] w-1/2 object-contain transition-transform duration-500 group-hover:scale-105"
                iconClassName="size-12"
              />
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}

function ProofStrip({ gyms, trainers, products }) {
  const reviews = trainers?.reduce((sum, trainer) => sum + (trainer.rating?.count ?? 0), 0) ?? 0;
  const items = [
    { value: gyms?.length ?? 0, label: 'partner gyms' },
    { value: trainers?.length ?? 0, label: 'verified coaches' },
    { value: products?.pagination?.total ?? 0, label: 'training essentials' },
    { value: reviews, label: 'coach reviews' },
  ];

  return (
    <section className="border-y border-line bg-section">
      <div className="mx-auto grid max-w-7xl grid-cols-2 divide-x divide-y divide-line px-4 sm:px-6 md:grid-cols-4 md:divide-y-0 lg:px-8">
        {items.map((item, index) => (
          <Reveal key={item.label} delay={index * 80} className="px-4 py-7 sm:px-7 md:py-9">
            <p className="font-display text-4xl font-bold text-fg sm:text-5xl">{item.value || '—'}</p>
            <p className="mt-1 text-sm text-muted">{item.label}</p>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

function MembershipSpotlight({ plans }) {
  const plan = plans?.find((item) => item.isPopular) ?? plans?.[1] ?? plans?.[0];
  if (!plan) return null;

  return (
    <section className="bg-section py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid overflow-hidden rounded-[2rem] border border-line bg-surface shadow-sm lg:grid-cols-[1.05fr_0.95fr]">
          <Reveal className="relative overflow-hidden bg-ink-950 p-8 text-white sm:p-12">
            <div className="pointer-events-none absolute -right-20 -bottom-28 size-72 rounded-full bg-brand-400/20 blur-3xl" aria-hidden="true" />
            <p className="relative text-xs font-semibold tracking-[0.2em] text-brand-300 uppercase">One membership, more freedom</p>
            <h2 className="relative mt-4 max-w-md font-display text-5xl font-bold uppercase sm:text-6xl">Make room for your strongest self.</h2>
            <p className="relative mt-5 max-w-md text-ink-300">Train on your schedule, switch up your environment and keep every week feeling fresh.</p>
            <Button to="/membership" className="relative mt-8" iconRight={ArrowRight}>
              Compare memberships
            </Button>
          </Reveal>
          <Reveal delay={130} className="p-8 sm:p-12">
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-400/15 px-3 py-1 text-xs font-semibold text-brand-700">
                  <Sparkles className="size-3.5" aria-hidden="true" /> Most popular
                </span>
                <h3 className="mt-4 text-2xl font-semibold text-fg">{plan.name} membership</h3>
              </div>
              <div className="text-right">
                <p className="font-display text-4xl font-bold text-fg">{formatPKR(plan.price)}</p>
                <p className="text-sm text-muted">for {plan.durationMonths} month{plan.durationMonths > 1 ? 's' : ''}</p>
              </div>
            </div>
            <ul className="mt-8 space-y-3 border-t border-line pt-6">
              {plan.features?.slice(0, 4).map((feature) => (
                <li key={feature} className="flex items-start gap-3 text-sm text-fg-soft">
                  <Check className="mt-0.5 size-4 shrink-0 text-brand-600" aria-hidden="true" />
                  {feature}
                </li>
              ))}
            </ul>
            <Link to="/membership" className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-fg transition-colors hover:text-brand-700">
              See every plan <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

function Showcase({ eyebrow, title, description, link, linkLabel, children, className }) {
  return (
    <section className={className}>
      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <Reveal className="flex flex-wrap items-end justify-between gap-6">
          <SectionHeading eyebrow={eyebrow} title={title} description={description} />
          <Button to={link} variant="secondary" iconRight={ArrowRight}>
            {linkLabel}
          </Button>
        </Reveal>
        <Reveal delay={120} className="mt-10">
          {children}
        </Reveal>
      </div>
    </section>
  );
}

function JoinCta() {
  const cards = [
    {
      icon: UserRoundPlus,
      title: 'Coach on FitHub',
      text: 'Create a trainer profile, set your own rates and get booked by members across the platform.',
      to: '/register/trainer',
      label: 'Apply as a trainer',
    },
    {
      icon: Store,
      title: 'Sell on FitHub',
      text: 'List supplements, gear and apparel, manage stock and fulfil orders from your seller dashboard.',
      to: '/register/seller',
      label: 'Open a store',
    },
  ];
  return (
    <section className="border-t border-white/10 bg-ink-950">
      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-20 sm:px-6 md:grid-cols-2 lg:px-8">
        {cards.map((card, index) => (
          <Reveal key={card.title} delay={index * 150} className="flex">
          <div className="card-hover w-full rounded-3xl border border-white/10 bg-white/3 p-8">
            <card.icon className="size-8 text-brand-400" aria-hidden="true" />
            <h2 className="mt-5 font-display text-4xl font-bold text-white uppercase">{card.title}</h2>
            <p className="mt-3 max-w-md text-ink-300">{card.text}</p>
            <Button to={card.to} className="mt-7" iconRight={ArrowRight}>
              {card.label}
            </Button>
          </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

export default function HomePage() {
  const gyms = useQuery({ queryKey: ['gyms', {}], queryFn: () => gymService.list() });
  const trainers = useQuery({ queryKey: ['trainers', { sort: 'rating' }], queryFn: () => trainerService.list({ sort: 'rating' }) });
  const products = useQuery({ queryKey: ['products', { limit: 4 }], queryFn: () => productService.list({ limit: 4 }) });
  const plans = useQuery({ queryKey: ['plans'], queryFn: () => planService.list() });

  const stats = [
    { label: 'Partner gyms', value: gyms.data?.length },
    { label: 'Expert trainers', value: trainers.data?.length },
    { label: 'Products', value: products.data?.pagination.total },
  ];

  return (
    <>
      <Hero stats={stats} trainers={trainers.data} />
      <HowItWorks />
      <ExploreBento gyms={gyms.data} trainers={trainers.data} products={products.data} />
      <ProofStrip gyms={gyms.data} trainers={trainers.data} products={products.data} />

      <Showcase
        className="border-y border-line bg-section"
        eyebrow="Partner gyms"
        title="Where you'll train"
        description="Modern facilities in every major city — all included in your membership."
        link="/gyms"
        linkLabel="All gyms"
      >
        <div className="stagger grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {gyms.data?.slice(0, 3).map((gym) => <GymCard key={gym._id} gym={gym} />)}
        </div>
      </Showcase>

      <MembershipSpotlight plans={plans.data} />

      <Showcase
        eyebrow="Top rated coaches"
        title="Train with the best"
        description="Certified trainers rated by FitHub members after real sessions."
        link="/trainers"
        linkLabel="All trainers"
      >
        <div className="stagger grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {trainers.data?.slice(0, 4).map((trainer) => <TrainerCard key={trainer._id} trainer={trainer} />)}
        </div>
      </Showcase>

      <Showcase
        className="border-y border-line bg-section"
        eyebrow="FitHub shop"
        title="Fuel your training"
        description="Supplements, equipment and accessories from verified sellers. Cash on delivery."
        link="/shop"
        linkLabel="Visit the shop"
      >
        <div className="stagger grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
          {products.data?.products.map((product) => <ProductCard key={product._id} product={product} />)}
        </div>
      </Showcase>

      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <Reveal className="relative overflow-hidden rounded-3xl bg-brand-400 px-8 py-14 sm:px-14">
          <Dumbbell className="absolute -right-6 -bottom-10 size-64 -rotate-12 animate-float text-brand-600/40" aria-hidden="true" />
          <div className="relative max-w-xl">
            <h2 className="font-display text-5xl font-bold text-ink-950 uppercase">Ready to start?</h2>
            <p className="mt-3 text-lg text-ink-800">
              Join FitHub today: one membership for every partner gym, plus expert coaching whenever you need it.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button to="/membership" variant="on-brand" size="lg" iconRight={ArrowRight}>
                Choose your plan
              </Button>
              <Button to="/register/customer" variant="on-brand-soft" size="lg" icon={BadgeCheck}>
                Create free account
              </Button>
            </div>
          </div>
        </Reveal>
      </section>

      <JoinCta />
    </>
  );
}
