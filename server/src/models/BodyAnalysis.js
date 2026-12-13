import mongoose from 'mongoose';
import { GOALS } from './FitnessProfile.js';

export const PHOTO_VIEWS = ['front', 'side', 'back'];
export const BODY_FAT_CATEGORIES = ['essential', 'athletic', 'fit', 'average', 'above_average'];

/**
 * An AI body analysis: private photos (optional to keep), an estimated body-fat range,
 * physique observations and the plan recommended from them.
 */
const bodyAnalysisSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    photos: [
      {
        _id: false,
        view: { type: String, enum: PHOTO_VIEWS, required: true },
        file: { type: String, required: true }, // private file name in uploads/progress
      },
    ],
    // Body details used for this analysis (snapshot, so history stays meaningful).
    inputs: {
      sex: { type: String, enum: ['male', 'female'] },
      age: Number,
      heightCm: Number,
      weightKg: Number,
      waistCm: { type: Number, default: null },
      neckCm: { type: Number, default: null },
      hipsCm: { type: Number, default: null },
    },
    bodyFat: {
      low: { type: Number, required: true },
      high: { type: Number, required: true },
      estimate: { type: Number, required: true },
      category: { type: String, enum: BODY_FAT_CATEGORIES, required: true },
      confidence: { type: String, enum: ['low', 'medium', 'high'], default: 'low' },
      navyEstimate: { type: Number, default: null }, // tape-measure formula, when measurements were given
      reasoning: { type: String, default: '' },
    },
    leanMassKg: { type: Number, default: null },
    physique: {
      bodyType: { type: String, default: '' },
      muscleDevelopment: { type: String, default: '' },
      fatDistribution: { type: String, default: '' },
      posture: { type: String, default: '' },
    },
    strengths: { type: [String], default: [] },
    focusAreas: { type: [String], default: [] },
    plan: {
      goal: { type: String, enum: GOALS, required: true },
      goalReason: { type: String, default: '' },
      targets: { calories: Number, protein: Number, carbs: Number, fat: Number },
      training: { type: [String], default: [] },
      cardio: { type: String, default: '' },
      nutrition: { type: [String], default: [] },
      timeline: { type: String, default: '' },
    },
    appliedAt: { type: Date, default: null }, // when the member adopted the recommended goal
    provider: { type: String, default: '' },
  },
  { timestamps: true },
);

bodyAnalysisSchema.index({ user: 1, createdAt: -1 });

bodyAnalysisSchema.set('toJSON', {
  transform: (_doc, ret) => {
    ret.photoViews = (ret.photos ?? []).map((p) => p.view);
    delete ret.photos; // never expose the private file names
    delete ret.__v;
    return ret;
  },
});

export const BodyAnalysis = mongoose.model('BodyAnalysis', bodyAnalysisSchema);
