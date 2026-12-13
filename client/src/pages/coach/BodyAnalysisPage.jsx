import { useQuery } from '@tanstack/react-query';
import { clsx } from 'clsx';
import { CheckCircle2, Dumbbell, Flame, Lightbulb, Plus, Salad, ScanEye, Sparkles, Target, Trash2, UserRoundCog } from 'lucide-react';
import { useState } from 'react';
import { AIDisclaimer } from '../../components/ai/MacroMeter';
import { MemberGate } from '../../components/ai/MemberGate';
import { Badge } from '../../components/ui/Badge';
import { Button, IconButton } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Alert, EmptyState, PageLoader } from '../../components/ui/Feedback';
import { Input, Textarea, Toggle } from '../../components/ui/FormField';
import { ImageUpload } from '../../components/ui/ImageUpload';
import { Modal } from '../../components/ui/Modal';
import { PageHeader } from '../../components/ui/PageHeader';
import { useConfirm } from '../../context/ConfirmContext';
import { useAIStatus } from '../../hooks/useAIStatus';
import { useApiMutation } from '../../hooks/useApiMutation';
import { useForm } from '../../hooks/useForm';
import { formatDate } from '../../lib/format';
import { aiService } from '../../services/ai.service';

const VIEWS = [
  ['front', 'Front photo', 'Facing the camera, arms slightly away from your sides.'],
  ['side', 'Side photo', 'Optional — standing sideways, relaxed.'],
  ['back', 'Back photo', 'Optional — facing away from the camera.'],
];

const GOAL_LABELS = {
  lose_weight: 'Fat loss',
  maintain: 'Maintain & recompose',
  gain_muscle: 'Build lean muscle',
  gain_weight: 'Healthy weight gain',
  improve_fitness: 'Recomposition & fitness',
};

const CATEGORY = {
  essential: { label: 'Very lean', tone: 'info', color: 'bg-sky-400' },
  athletic: { label: 'Athletic', tone: 'brand', color: 'bg-brand-400' },
  fit: { label: 'Fit', tone: 'success', color: 'bg-emerald-400' },
  average: { label: 'Average', tone: 'warning', color: 'bg-amber-400' },
  above_average: { label: 'Above average', tone: 'danger', color: 'bg-orange-500' },
};

/** Band edges (body-fat %) used for the scale bar — matches the server's categories. */
const SCALE = {
  male: { min: 2, max: 40, bands: [['essential', 6], ['athletic', 14], ['fit', 18], ['average', 25], ['above_average', 40]] },
  female: { min: 10, max: 45, bands: [['essential', 14], ['athletic', 21], ['fit', 25], ['average', 32], ['above_average', 45]] },
};

const CONFIDENCE_TONE = { low: 'warning', medium: 'info', high: 'success' };

/* ---------------- New analysis form ---------------- */

function NewAnalysisForm({ onDone }) {
  const form = useForm({ front: null, side: null, back: null, weightKg: '', waistCm: '', neckCm: '', hipsCm: '', notes: '', keepPhotos: true });
  const create = useApiMutation(aiService.createBodyAnalysis, {
    form,
    invalidate: [['ai', 'body-analysis']],
    successMessage: 'Your body analysis is ready',
    onSuccess: onDone,
  });

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        const values = Object.fromEntries(Object.entries(form.values).filter(([, v]) => v !== '' && v !== null));
        create.mutate(values);
      }}
      className="space-y-5"
    >
      <Alert tone="info" icon={Lightbulb} title="For the most accurate estimate">
        Wear fitted clothing (e.g. shorts and a fitted top or sports bra), stand in good, even light against a plain background, and show your body from shoulders to knees.
        Photos are private — only you can see them.
      </Alert>

      <div className="grid gap-4 sm:grid-cols-3">
        {VIEWS.map(([view, label, hint]) => (
          <ImageUpload key={view} label={label} hint={hint} required={view === 'front'} error={form.errors[view]} onChange={(file) => form.setValue(view, file)} />
        ))}
      </div>

      <div>
        <p className="mb-1 text-sm font-medium text-fg-soft">Measurements (optional, cm)</p>
        <p className="mb-2 text-xs text-muted">
          Adding waist and neck (plus hips for women) lets us cross-check with the U.S. Navy tape-measure formula for a more reliable result. Measure the waist at the navel and the neck just below the Adam’s apple.
        </p>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Input label="Weight (kg)" type="number" step="0.1" placeholder="From profile" {...form.register('weightKg')} />
          <Input label="Waist" type="number" step="0.1" {...form.register('waistCm')} />
          <Input label="Neck" type="number" step="0.1" {...form.register('neckCm')} />
          <Input label="Hips (women)" type="number" step="0.1" {...form.register('hipsCm')} />
        </div>
      </div>

      <Textarea label="Anything the coach should know?" rows={2} maxLength={300} placeholder="e.g. I want visible abs, I have knee pain…" {...form.register('notes')} />
      <Toggle
        label="Keep my photos"
        description="Saved privately so you can compare later. Turn off to analyse and discard them."
        checked={form.values.keepPhotos}
        onChange={(v) => form.setValue('keepPhotos', v)}
      />
      <Button type="submit" size="lg" className="w-full" loading={create.isPending} icon={ScanEye} disabled={!form.values.front}>
        {create.isPending ? 'Analysing your body… (up to a minute)' : 'Analyse my body'}
      </Button>
    </form>
  );
}

/* ---------------- Result ---------------- */

function BodyFatScale({ sex, low, high, estimate }) {
  const { min, max, bands } = SCALE[sex === 'female' ? 'female' : 'male'];
  const pos = (value) => `${((Math.min(max, Math.max(min, value)) - min) / (max - min)) * 100}%`;
  let start = min;

  return (
    <div className="mt-6">
      <div className="relative h-3 overflow-hidden rounded-full">
        <div className="flex h-full">
          {bands.map(([key, upper]) => {
            const width = ((upper - start) / (max - min)) * 100;
            start = upper;
            return <div key={key} className={clsx(CATEGORY[key].color, 'h-full opacity-80')} style={{ width: `${width}%` }} />;
          })}
        </div>
        <div className="absolute inset-y-0 rounded-full bg-white/40 ring-2 ring-white" style={{ left: pos(low), width: `calc(${pos(high)} - ${pos(low)})` }} />
      </div>
      <div className="relative mt-1 h-4">
        <span className="absolute -translate-x-1/2 text-xs font-semibold text-white" style={{ left: pos(estimate) }}>
          ▲
        </span>
      </div>
      <div className="flex justify-between text-[11px] text-ink-400">
        {bands.map(([key]) => (
          <span key={key}>{CATEGORY[key].label}</span>
        ))}
      </div>
    </div>
  );
}

function BulletList({ items }) {
  return (
    <ul className="list-disc space-y-1.5 pl-5 text-sm text-fg-soft">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}

function AnalysisResult({ analysis }) {
  const confirm = useConfirm();
  const { bodyFat, physique, plan, inputs } = analysis;
  const category = CATEGORY[bodyFat.category];

  const apply = useApiMutation(() => aiService.applyBodyAnalysis(analysis._id), {
    invalidate: [['ai', 'body-analysis'], ['ai', 'profile'], ['ai', 'status'], ['ai', 'tracker']],
    successMessage: 'Your fitness profile goal was updated',
  });
  const remove = useApiMutation(() => aiService.deleteBodyAnalysis(analysis._id), {
    invalidate: [['ai', 'body-analysis']],
    successMessage: 'Analysis and photos deleted',
  });

  const physiqueRows = [
    ['Body type', physique.bodyType],
    ['Muscle development', physique.muscleDevelopment],
    ['Fat distribution', physique.fatDistribution],
    ['Posture', physique.posture],
  ].filter(([, value]) => value);

  return (
    <div className="stagger space-y-6">
      {/* Body-fat estimate */}
      <section className="rounded-2xl bg-ink-950 p-6 text-white shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-sm text-ink-400">Estimated body fat · {formatDate(analysis.createdAt)}</p>
            <p className="mt-1 text-5xl font-semibold text-brand-400 tabular-nums">
              {bodyFat.low}–{bodyFat.high}%
            </p>
            <p className="mt-1 text-sm text-ink-300">Best estimate {bodyFat.estimate}%</p>
          </div>
          <div className="flex flex-col items-end gap-2">
            <div className="flex flex-wrap justify-end gap-2">
              <Badge tone={category.tone}>{category.label}</Badge>
              <Badge tone={CONFIDENCE_TONE[bodyFat.confidence]}>{bodyFat.confidence} confidence</Badge>
            </div>
            <IconButton
              icon={Trash2}
              size="sm"
              variant="ghost-dark"
              label="Delete analysis"
              onClick={async () => {
                const ok = await confirm({ title: 'Delete this analysis?', message: 'The analysis and its photos are permanently removed.', confirmLabel: 'Delete', tone: 'danger' });
                if (ok) remove.mutate();
              }}
            />
          </div>
        </div>

        <BodyFatScale sex={inputs?.sex} low={bodyFat.low} high={bodyFat.high} estimate={bodyFat.estimate} />

        <div className="mt-5 grid gap-3 text-sm sm:grid-cols-3">
          {bodyFat.navyEstimate != null && (
            <div className="rounded-xl bg-white/5 p-3">
              <p className="text-ink-400">Tape-measure estimate</p>
              <p className="text-lg font-semibold">{bodyFat.navyEstimate}%</p>
            </div>
          )}
          {analysis.leanMassKg != null && (
            <div className="rounded-xl bg-white/5 p-3">
              <p className="text-ink-400">Estimated lean mass</p>
              <p className="text-lg font-semibold">{analysis.leanMassKg} kg</p>
            </div>
          )}
          {inputs?.weightKg && (
            <div className="rounded-xl bg-white/5 p-3">
              <p className="text-ink-400">Weight used</p>
              <p className="text-lg font-semibold">{inputs.weightKg} kg</p>
            </div>
          )}
        </div>
        {bodyFat.reasoning && <p className="mt-4 text-sm leading-relaxed text-ink-300">{bodyFat.reasoning}</p>}
      </section>

      {analysis.photoViews?.length > 0 && (
        <div className="grid grid-cols-3 gap-3">
          {analysis.photoViews.map((view) => (
            <figure key={view} className="overflow-hidden rounded-xl border border-line bg-surface-2">
              <img src={aiService.bodyAnalysisPhotoUrl(analysis._id, view)} alt={`${view} body photo`} className="aspect-[3/4] w-full object-cover" loading="lazy" />
              <figcaption className="px-3 py-1.5 text-xs text-muted capitalize">{view}</figcaption>
            </figure>
          ))}
        </div>
      )}

      {/* Physique */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Physique assessment">
          <dl className="space-y-3 text-sm">
            {physiqueRows.map(([label, value]) => (
              <div key={label}>
                <dt className="font-medium text-fg">{label}</dt>
                <dd className="text-fg-soft">{value}</dd>
              </div>
            ))}
          </dl>
        </Card>
        <Card title="Strengths & focus areas">
          {analysis.strengths.length > 0 && (
            <>
              <p className="mb-2 flex items-center gap-1.5 text-sm font-medium text-fg">
                <CheckCircle2 className="size-4 text-emerald-500" aria-hidden="true" /> What’s going well
              </p>
              <BulletList items={analysis.strengths} />
            </>
          )}
          {analysis.focusAreas.length > 0 && (
            <>
              <p className="mt-4 mb-2 flex items-center gap-1.5 text-sm font-medium text-fg">
                <Target className="size-4 text-brand-500" aria-hidden="true" /> Areas to focus on
              </p>
              <BulletList items={analysis.focusAreas} />
            </>
          )}
        </Card>
      </div>

      {/* Recommended plan */}
      <Card
        title="Your recommended plan"
        description={plan.timeline || undefined}
        actions={
          analysis.appliedAt ? (
            <Badge tone="success" icon={CheckCircle2}>Applied to profile</Badge>
          ) : (
            <Button size="sm" icon={Sparkles} loading={apply.isPending} onClick={() => apply.mutate()}>
              Use this plan
            </Button>
          )
        }
      >
        <div className="space-y-5">
          <div className="rounded-xl bg-brand-400/10 p-4">
            <p className="text-xs font-semibold tracking-wide text-brand-600 uppercase">Recommended goal</p>
            <p className="mt-0.5 text-lg font-semibold text-fg">{GOAL_LABELS[plan.goal]}</p>
            {plan.goalReason && <p className="mt-1 text-sm text-fg-soft">{plan.goalReason}</p>}
          </div>

          {plan.targets?.calories && (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                ['Calories', `${plan.targets.calories.toLocaleString()} kcal`],
                ['Protein', `${plan.targets.protein} g`],
                ['Carbs', `${plan.targets.carbs} g`],
                ['Fat', `${plan.targets.fat} g`],
              ].map(([label, value]) => (
                <div key={label} className="rounded-xl bg-surface-2 p-3">
                  <p className="text-xs text-muted">{label} / day</p>
                  <p className="text-lg font-semibold text-fg tabular-nums">{value}</p>
                </div>
              ))}
            </div>
          )}

          <div className="grid gap-6 md:grid-cols-2">
            {plan.training.length > 0 && (
              <div>
                <p className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-fg">
                  <Dumbbell className="size-4 text-brand-500" aria-hidden="true" /> Training
                </p>
                <BulletList items={plan.training} />
                {plan.cardio && (
                  <p className="mt-3 flex gap-1.5 text-sm text-fg-soft">
                    <Flame className="mt-0.5 size-4 shrink-0 text-orange-500" aria-hidden="true" />
                    <span>
                      <span className="font-medium text-fg">Cardio: </span>
                      {plan.cardio}
                    </span>
                  </p>
                )}
              </div>
            )}
            {plan.nutrition.length > 0 && (
              <div>
                <p className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-fg">
                  <Salad className="size-4 text-brand-500" aria-hidden="true" /> Nutrition
                </p>
                <BulletList items={plan.nutrition} />
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3 border-t border-line pt-4">
            <p className="mr-auto text-sm text-muted">
              {analysis.appliedAt ? 'Now build your full weekly plans — they will use this analysis.' : 'Tip: press “Use this plan” first so your calorie targets match the recommended goal.'}
            </p>
            <Button to="/account/coach/diet" variant="secondary" size="sm" icon={Salad}>
              Create meal plan
            </Button>
            <Button to="/account/coach/workouts" variant="secondary" size="sm" icon={Dumbbell}>
              Create workout plan
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}

/* ---------------- History ---------------- */

function History({ analyses, selectedId, onSelect }) {
  return (
    <Card title="History" padded={false}>
      <ul className="divide-y divide-line">
        {analyses.map((a) => (
          <li key={a._id}>
            <button
              type="button"
              onClick={() => onSelect(a._id)}
              className={clsx('flex w-full items-center justify-between gap-3 px-5 py-3 text-left text-sm transition-colors hover:bg-surface-2', a._id === selectedId && 'bg-surface-2')}
            >
              <span>
                <span className="block font-medium text-fg">{formatDate(a.createdAt)}</span>
                <span className="text-xs text-muted">{GOAL_LABELS[a.plan.goal]}</span>
              </span>
              <span className="text-right">
                <span className="block font-semibold text-fg tabular-nums">
                  {a.bodyFat.low}–{a.bodyFat.high}%
                </span>
                <Badge tone={CATEGORY[a.bodyFat.category].tone}>{CATEGORY[a.bodyFat.category].label}</Badge>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </Card>
  );
}

function BodyAnalysis() {
  const [adding, setAdding] = useState(false);
  const [selectedId, setSelectedId] = useState(null);
  const { data: status } = useAIStatus();
  const { data = [], isLoading } = useQuery({ queryKey: ['ai', 'body-analysis'], queryFn: aiService.bodyAnalyses });
  if (isLoading) return <PageLoader />;

  const selected = data.find((a) => a._id === selectedId) ?? data[0];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted">{data.length ? `${data.length} ${data.length === 1 ? 'analysis' : 'analyses'} so far` : 'No analyses yet.'}</p>
        <Button icon={Plus} onClick={() => setAdding(true)} disabled={!status?.hasProfile}>
          New body analysis
        </Button>
      </div>

      {!status?.hasProfile && (
        <Alert tone="warning" icon={UserRoundCog} title="Fitness profile needed" action={<Button to="/account/coach/profile" size="sm" variant="dark">Complete profile</Button>}>
          Your sex, age, height and weight are needed for an accurate body-fat estimate.
        </Alert>
      )}

      {!selected ? (
        <Card>
          <EmptyState
            icon={ScanEye}
            title="Find out where you stand"
            description="Upload a photo and the AI coach will estimate your body-fat percentage, assess your physique and recommend the best plan for you."
          />
        </Card>
      ) : (
        <div className="grid gap-6 xl:grid-cols-[1fr_300px]">
          <AnalysisResult key={selected._id} analysis={selected} />
          {data.length > 1 && (
            <div>
              <History analyses={data} selectedId={selected._id} onSelect={setSelectedId} />
            </div>
          )}
        </div>
      )}

      <AIDisclaimer>
        Body-fat estimates from photos are approximate (typically within ±3–5%) and are for fitness guidance only, not a medical assessment. For a precise measurement, use a DEXA scan or calipers by a professional.
      </AIDisclaimer>

      <Modal open={adding} onClose={() => setAdding(false)} title="New body analysis" size="lg">
        <NewAnalysisForm
          onDone={(analysis) => {
            setSelectedId(analysis._id);
            setAdding(false);
          }}
        />
      </Modal>
    </div>
  );
}

export default function BodyAnalysisPage() {
  return (
    <>
      <PageHeader title="Body analysis" description="AI body-fat estimate from your photos, with a plan recommended for your current physique." />
      <MemberGate title="AI body analysis" description="Members can upload private photos to get a body-fat estimate, physique assessment and a personalised plan.">
        <BodyAnalysis />
      </MemberGate>
    </>
  );
}
