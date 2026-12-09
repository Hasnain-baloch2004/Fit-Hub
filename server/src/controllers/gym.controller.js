import { isAdmin } from '../middleware/auth.js';
import { Gym } from '../models/Gym.js';
import { Trainer } from '../models/Trainer.js';
import { ApiError } from '../utils/ApiError.js';
import { imageUrl, removeImage } from '../utils/files.js';
import { containsRegex, queryString } from '../utils/query.js';

/** GET /api/gyms?city=&search=&scope=all */
export async function listGyms(req, res) {
  const city = queryString(req.query.city);
  const search = queryString(req.query.search);
  const showAll = isAdmin(req) && req.query.scope === 'all';

  const filter = showAll ? {} : { isActive: true };
  if (city) filter.city = containsRegex(city);
  if (search) filter.$or = [{ name: containsRegex(search) }, { address: containsRegex(search) }];

  const [gyms, trainerCounts] = await Promise.all([
    Gym.find(filter).sort({ name: 1 }).lean(),
    Trainer.aggregate([
      { $match: { isApproved: true, gym: { $ne: null } } },
      { $group: { _id: '$gym', count: { $sum: 1 } } },
    ]),
  ]);

  const countByGym = Object.fromEntries(trainerCounts.map((t) => [String(t._id), t.count]));
  res.json({ gyms: gyms.map((gym) => ({ ...gym, trainerCount: countByGym[String(gym._id)] ?? 0 })) });
}

/** GET /api/gyms/cities — distinct cities for filter dropdowns. */
export async function listCities(_req, res) {
  const cities = await Gym.distinct('city', { isActive: true });
  res.json({ cities: cities.sort() });
}

/** GET /api/gyms/:id — gym details plus the approved trainers working there. */
export async function getGym(req, res) {
  const gym = await Gym.findById(req.params.id);
  if (!gym || (!gym.isActive && !isAdmin(req))) throw ApiError.notFound('Gym not found');

  const trainers = await Trainer.find({ gym: gym._id, isApproved: true })
    .populate('user', 'name')
    .sort({ 'rating.average': -1 });

  res.json({ gym, trainers });
}

export async function createGym(req, res) {
  const gym = await Gym.create({
    ...req.body,
    image: req.file ? imageUrl(req.file.filename) : '',
  });
  res.status(201).json({ gym });
}

export async function updateGym(req, res) {
  const gym = await Gym.findById(req.params.id);
  if (!gym) throw ApiError.notFound('Gym not found');

  Object.assign(gym, req.body);
  if (req.file) {
    await removeImage(gym.image);
    gym.image = imageUrl(req.file.filename);
  }
  await gym.save();
  res.json({ gym });
}

/** Deleting a gym keeps its trainers, they simply become "independent". */
export async function deleteGym(req, res) {
  const gym = await Gym.findById(req.params.id);
  if (!gym) throw ApiError.notFound('Gym not found');

  await Trainer.updateMany({ gym: gym._id }, { gym: null });
  await removeImage(gym.image);
  await gym.deleteOne();
  res.json({ message: 'Gym deleted' });
}
