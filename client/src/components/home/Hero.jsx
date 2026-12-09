import { ArrowRight, Pause, Play, Star } from 'lucide-react';
import { useState } from 'react';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';
import { Button } from '../ui/Button';
import { Avatar } from '../ui/Media';
import { HeroVideo } from './HeroVideo';

/** Staggered entrance: each element rises in slightly after the previous one. */
const rise = (step) => ({ animationDelay: `${0.15 + step * 0.12}s` });

/** "4.8 average from members" line with a few coach avatars. */
function SocialProof({ trainers }) {
  const rated = trainers.filter((t) => t.rating.count > 0);
  if (rated.length === 0) return null;
  const average = rated.reduce((sum, t) => sum + t.rating.average, 0) / rated.length;

  return (
    <div className="flex items-center gap-4">
      <div className="flex -space-x-1.5">
        {trainers.slice(0, 4).map((trainer) => (
          <Avatar key={trainer._id} src={trainer.image} name={trainer.user.name} size="sm" className="ring-2 ring-ink-950" />
        ))}
      </div>
      <p className="text-sm text-ink-300">
        <span className="inline-flex items-center gap-1 font-semibold text-white">
          <Star className="size-4 fill-amber-400 text-amber-400" aria-hidden="true" />
          {average.toFixed(1)}
        </span>{' '}
        average rating for our {trainers.length} certified coaches
      </p>
    </div>
  );
}

export function Hero({ stats, trainers = [] }) {
  const reducedMotion = usePrefersReducedMotion();
  const [paused, setPaused] = useState(false);

  return (
    <section className="relative isolate -mt-nav flex min-h-svh flex-col overflow-hidden bg-ink-950 pt-nav text-white">
      <HeroVideo paused={paused} reducedMotion={reducedMotion} />

      {/* Overlays: readable text on the left, smooth fade into the page below, lime glow accent. */}
      <div className="absolute inset-0 -z-10 bg-ink-950/55 md:bg-transparent" aria-hidden="true" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-ink-950 via-ink-950/70 to-transparent" aria-hidden="true" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-ink-950 via-transparent to-ink-950/70" aria-hidden="true" />
      <div
        className="absolute -bottom-40 -left-40 -z-10 size-[36rem] rounded-full bg-brand-400/10 blur-3xl"
        aria-hidden="true"
      />

      <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col justify-center px-4 py-16 sm:px-6 lg:px-8">
        <p
          style={rise(0)}
          className="inline-flex w-fit animate-rise items-center gap-2.5 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-ink-100 backdrop-blur-md"
        >
          <span className="relative flex size-2" aria-hidden="true">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-brand-400 opacity-75" />
            <span className="relative inline-flex size-2 rounded-full bg-brand-400" />
          </span>
          Gyms · Trainers · Gear — one platform
        </p>

        <h1 className="mt-7 font-display leading-[0.9] font-bold tracking-tight uppercase">
          <span style={rise(1)} className="block animate-rise text-6xl sm:text-7xl lg:text-8xl 2xl:text-9xl">
            Train anywhere.
          </span>
          <span
            style={rise(2)}
            className="block animate-rise text-6xl text-brand-400 drop-shadow-[0_0_40px_rgba(163,230,53,0.35)] sm:text-7xl lg:text-8xl 2xl:text-9xl"
          >
            One membership.
          </span>
        </h1>

        <p style={rise(3)} className="mt-7 max-w-xl animate-rise text-lg leading-relaxed text-ink-200 sm:text-xl">
          Access premium partner gyms across Pakistan, book certified personal trainers, and shop quality supplements
          and equipment — all from your FitHub account.
        </p>

        <div style={rise(4)} className="mt-10 flex animate-rise flex-wrap gap-3">
          <Button to="/membership" size="lg" iconRight={ArrowRight}>
            View membership plans
          </Button>
          <Button to="/trainers" size="lg" variant="outline" className="backdrop-blur-md">
            Find a trainer
          </Button>
        </div>

        <div style={rise(5)} className="mt-10 animate-rise">
          <SocialProof trainers={trainers} />
        </div>
      </div>

      {/* Bottom bar: live stats, scroll cue and the video control. */}
      <div className="mx-auto flex w-full max-w-7xl items-end justify-between gap-6 px-4 pb-8 sm:px-6 lg:px-8">
        <dl style={rise(6)} className="grid animate-rise grid-cols-3 gap-2 sm:gap-3">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="flex flex-col-reverse rounded-2xl border border-white/10 bg-white/5 px-4 py-3 backdrop-blur-md sm:px-5 sm:py-4"
            >
              <dt className="text-xs text-ink-300 sm:text-sm">{stat.label}</dt>
              <dd className="font-display text-3xl font-bold text-white sm:text-4xl">{stat.value ?? '—'}</dd>
            </div>
          ))}
        </dl>

        <div className="pointer-events-none absolute bottom-8 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 lg:flex" aria-hidden="true">
          <span className="text-[10px] font-semibold tracking-[0.3em] text-ink-400 uppercase">Scroll</span>
          <span className="relative h-10 w-px overflow-hidden bg-white/15">
            <span className="absolute inset-x-0 top-0 h-1/2 animate-scroll-cue bg-brand-400" />
          </span>
        </div>

        {!reducedMotion && (
          <button
            type="button"
            onClick={() => setPaused((value) => !value)}
            aria-label={paused ? 'Play background video' : 'Pause background video'}
            className="flex size-11 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white backdrop-blur-md transition-colors hover:bg-white/15"
          >
            {paused ? <Play className="size-4" aria-hidden="true" /> : <Pause className="size-4" aria-hidden="true" />}
          </button>
        )}
      </div>
    </section>
  );
}
