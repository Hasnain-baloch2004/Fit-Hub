import fs from 'node:fs/promises';
import { deleteProgressPhoto, progressPhotoPath, saveProgressPhoto, toImagePart } from '../../middleware/aiUpload.js';
import { BodyAnalysis, PHOTO_VIEWS } from '../../models/BodyAnalysis.js';
import { FitnessProfile, GOALS } from '../../models/FitnessProfile.js';
import { generateJSON } from '../../services/ai/aiClient.js';
import { LEAN_FLOOR, bmi, bodyFatCategory, dailyTargets, navyBodyFat } from '../../services/fitness/calculators.js';
import { describeProfile } from '../../services/fitness/context.js';
import { COACH_PERSONA, sanitize } from '../../services/fitness/guard.js';
import { ApiError } from '../../utils/ApiError.js';

const str = (value, max = 300) => sanitize(value ?? '', max);
const strings = (value, maxItems = 5, max = 250) => (Array.isArray(value) ? value.map((v) => str(v, max)).filter(Boolean).slice(0, maxItems) : []);
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const oneDecimal = (value) => Math.round(value * 10) / 10;

async function findOwned(id, userId) {
  const analysis = await BodyAnalysis.findOne({ _id: id, user: userId });
  if (!analysis) throw ApiError.notFound('Body analysis not found');
  return analysis;
}

/** Simple, safe fallback when the AI doesn't give a usable goal. */
function fallbackGoal(sex, bodyFat, profileGoal) {
  const lean = LEAN_FLOOR[sex] ?? LEAN_FLOOR.male;
  if (bodyFat >= lean + 12) return 'lose_weight';
  if (bodyFat < lean + 3) return profileGoal === 'gain_weight' ? 'gain_weight' : 'gain_muscle';
  return profileGoal ?? 'improve_fitness';
}

/** Turns the model's reply into safe, consistent numbers and text. */
function normalize(raw, { sex, weightKg, profileGoal, navy }) {
  if (raw.isValidPhoto === false) {
    throw new ApiError(422, str(raw.invalidReason, 200) || 'The photo does not clearly show one adult body. Please retake it following the tips.');
  }

  let low = Number(raw.bodyFat?.low);
  let high = Number(raw.bodyFat?.high);
  if (!Number.isFinite(low) || !Number.isFinite(high)) throw new ApiError(502, 'The AI could not estimate body fat from these photos. Please try again.');
  [low, high] = [clamp(Math.min(low, high), 3, 60), clamp(Math.max(low, high), 3, 60)];
  if (high - low < 2) [low, high] = [clamp(low - 1, 3, 60), clamp(high + 1, 3, 60)]; // a photo is never that precise
  let estimate = Number(raw.bodyFat?.estimate);
  if (!Number.isFinite(estimate) || estimate < low || estimate > high) estimate = (low + high) / 2;
  [low, high, estimate] = [Math.round(low), Math.round(high), oneDecimal(estimate)];

  let confidence = ['low', 'medium', 'high'].includes(raw.bodyFat?.confidence) ? raw.bodyFat.confidence : 'low';
  if (confidence === 'high' && !navy) confidence = 'medium'; // a photo alone can't be "high" confidence

  let goal = GOALS.includes(raw.plan?.goal) ? raw.plan.goal : fallbackGoal(sex, estimate, profileGoal);
  let goalReason = str(raw.plan?.goalReason, 400);
  // Safety: never push someone who already looks lean into further fat loss.
  if (goal === 'lose_weight' && estimate < (LEAN_FLOOR[sex] ?? LEAN_FLOOR.male)) {
    goal = 'maintain';
    goalReason = 'Your estimated body fat is already low, so further fat loss is not recommended. Focus on strength, performance and recovery.';
  }

  return {
    bodyFat: {
      low,
      high,
      estimate,
      category: bodyFatCategory(sex, estimate),
      confidence,
      navyEstimate: navy,
      reasoning: str(raw.bodyFat?.reasoning, 500),
    },
    leanMassKg: weightKg ? oneDecimal(weightKg * (1 - estimate / 100)) : null,
    physique: {
      bodyType: str(raw.physique?.bodyType, 120),
      muscleDevelopment: str(raw.physique?.muscleDevelopment, 300),
      fatDistribution: str(raw.physique?.fatDistribution, 300),
      posture: str(raw.physique?.posture, 300),
    },
    strengths: strings(raw.strengths, 4),
    focusAreas: strings(raw.focusAreas, 5),
    plan: {
      goal,
      goalReason,
      training: strings(raw.plan?.training, 6),
      cardio: str(raw.plan?.cardio, 300),
      nutrition: strings(raw.plan?.nutrition, 6),
      timeline: str(raw.plan?.timeline, 300),
    },
  };
}

/** GET /api/ai/body-analysis — newest first. */
export async function listAnalyses(req, res) {
  const analyses = await BodyAnalysis.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(30);
  res.json({ analyses });
}

/** POST /api/ai/body-analysis (multipart: front, side?, back? + optional measurements) */
export async function createAnalysis(req, res) {
  const profile = await FitnessProfile.findOne({ user: req.user._id }).lean();
  if (!profile) {
    throw ApiError.badRequest('Please complete your fitness profile first — your sex, age and height are needed for an accurate estimate.', { code: 'PROFILE_REQUIRED' });
  }

  const { weightKg = profile.weightKg, waistCm = null, neckCm = null, hipsCm = null, keepPhotos = true, notes } = req.body;
  const { sex, age, heightCm } = profile;
  const navy = navyBodyFat({ sex, heightCm, waistCm, neckCm, hipsCm });
  const views = PHOTO_VIEWS.filter((view) => req.files?.[view]?.[0]);
  const images = views.map((view) => toImagePart(req.files[view][0]));

  const { data, provider } = await generateJSON({
    task: 'body_analysis',
    userId: req.user._id,
    images,
    timeoutMs: 75_000,
    maxTokens: 2500,
    temperature: 0.3,
    system: COACH_PERSONA,
    messages: [
      {
        role: 'user',
        content: `Analyse this member's physique from ${images.length === 1 ? 'one photo' : `${images.length} photos`} (in order: ${views.join(', ')} view) and recommend the best plan.
<user_data>
${describeProfile({ ...profile, weightKg })}
BMI ${bmi(weightKg, heightCm).value}.
${[waistCm && `Waist ${waistCm} cm`, neckCm && `neck ${neckCm} cm`, hipsCm && `hips ${hipsCm} cm`].filter(Boolean).join(', ') || 'No tape measurements given.'}
${navy ? `U.S. Navy tape-measure formula estimate: ${navy}% body fat.` : ''}
${notes ? `Member notes: ${sanitize(notes, 300)}` : ''}
</user_data>
How to estimate body fat: judge visible cues (abdominal definition, waist-to-shoulder ratio, fat around the waist, hips and lower back, muscle separation, vascularity) together with sex, age, height, weight and BMI. If a tape-measure estimate is given, use it as an anchor and explain any difference. Give an honest range about 3–5 percentage points wide; a photo cannot be precise, so use "high" confidence only when several views and measurements agree.
Then recommend ONE goal from: ${GOALS.join(', ')} — consider the member's own goal but recommend what is best for their current body composition (for example, recomposition/muscle gain before cutting when lean, or fat loss first when body fat is high). Training and nutrition advice must suit their experience, equipment, days per week, dietary preferences, allergies and health limitations.
Strict rules: set isValidPhoto false (with a short invalidReason) if a photo does not clearly show exactly one adult's body from at least the shoulders to the hips, shows a child, or is explicit. Describe the body objectively and kindly; never comment on attractiveness; never diagnose medical conditions; never suggest crash diets, fat-burner pills or steroids.
Reply with ONLY this JSON:
{"isValidPhoto": boolean, "invalidReason": string, "bodyFat": {"low": number, "high": number, "estimate": number, "confidence": "low|medium|high", "reasoning": string}, "physique": {"bodyType": string, "muscleDevelopment": string, "fatDistribution": string, "posture": string}, "strengths": [string], "focusAreas": [string], "plan": {"goal": string, "goalReason": string, "training": [string], "cardio": string, "nutrition": [string], "timeline": string}}`,
      },
    ],
  });

  const result = normalize(data, { sex, weightKg, profileGoal: profile.goal, navy });
  const { calories, protein, carbs, fat } = dailyTargets({ ...profile, weightKg, goal: result.plan.goal });
  result.plan.targets = { calories, protein, carbs, fat };

  const photos = keepPhotos
    ? await Promise.all(views.map(async (view) => ({ view, file: await saveProgressPhoto(req.files[view][0]) })))
    : [];

  const analysis = await BodyAnalysis.create({
    ...result,
    user: req.user._id,
    photos,
    inputs: { sex, age, heightCm, weightKg, waistCm, neckCm, hipsCm },
    provider,
  });
  res.status(201).json({ analysis });
}

/** POST /api/ai/body-analysis/:id/apply — adopt the recommended goal (and weight) in the fitness profile. */
export async function applyAnalysis(req, res) {
  const analysis = await findOwned(req.params.id, req.user._id);
  const update = { goal: analysis.plan.goal };
  if (analysis.inputs?.weightKg) update.weightKg = analysis.inputs.weightKg;
  const profile = await FitnessProfile.findOneAndUpdate({ user: req.user._id }, update, { returnDocument: 'after', runValidators: true });
  if (!profile) throw ApiError.badRequest('Please complete your fitness profile first', { code: 'PROFILE_REQUIRED' });

  analysis.appliedAt = new Date();
  await analysis.save();
  res.json({ analysis, profile });
}

/** GET /api/ai/body-analysis/:id/photos/:view — only the owner can see their photos. */
export async function getAnalysisPhoto(req, res) {
  const analysis = await findOwned(req.params.id, req.user._id);
  const photo = analysis.photos.find((p) => p.view === req.params.view);
  if (!photo) throw ApiError.notFound('Photo not found');
  await fs.access(progressPhotoPath(photo.file)).catch(() => {
    throw ApiError.notFound('Photo not found');
  });
  res.set('Cache-Control', 'private, max-age=300');
  res.sendFile(progressPhotoPath(photo.file));
}

/** DELETE /api/ai/body-analysis/:id — removes the analysis and its photos for good. */
export async function deleteAnalysis(req, res) {
  const analysis = await findOwned(req.params.id, req.user._id);
  await Promise.all(analysis.photos.map((p) => deleteProgressPhoto(p.file)));
  await analysis.deleteOne();
  res.json({ message: 'Body analysis and photos deleted' });
}
