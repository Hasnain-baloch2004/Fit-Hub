import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import multer from 'multer';
import { ApiError } from '../utils/ApiError.js';
import { PROGRESS_DIR } from '../utils/files.js';

const MAX_BYTES = 6 * 1024 * 1024;
const TYPES = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp' };

/** Checks the file's real signature, not just the browser-supplied MIME type. */
function looksLikeImage(buffer, mimeType) {
  if (!buffer || buffer.length < 12) return false;
  if (mimeType === 'image/jpeg') return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  if (mimeType === 'image/png') return buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
  if (mimeType === 'image/webp') return buffer.subarray(0, 4).toString() === 'RIFF' && buffer.subarray(8, 12).toString() === 'WEBP';
  return false;
}

const imagesOnly = (_req, file, cb) =>
  TYPES[file.mimetype] ? cb(null, true) : cb(ApiError.badRequest('Please upload a JPG, PNG or WEBP photo'));

const memoryUpload = multer({ storage: multer.memoryStorage(), limits: { fileSize: MAX_BYTES, files: 1 }, fileFilter: imagesOnly });

/** Keeps the uploaded image in memory only after verifying it's a real image. */
function verifyImage(required) {
  return (req, _res, next) => {
    if (!req.file) {
      if (required) throw ApiError.badRequest('Please choose a photo to upload', { image: 'Photo is required' });
      return next();
    }
    if (!looksLikeImage(req.file.buffer, req.file.mimetype)) {
      throw ApiError.badRequest('That file is not a valid image');
    }
    next();
  };
}

/** Food photos: analysed in memory and never stored on disk. */
export const foodImageUpload = [memoryUpload.single('image'), verifyImage(true)];

/** Progress photos: optional; verified in memory, then saved privately by `saveProgressPhoto`. */
export const progressPhotoUpload = [memoryUpload.single('photo'), verifyImage(false)];

/** Body analysis: a required front photo plus optional side and back photos, all verified. */
export const bodyPhotosUpload = [
  multer({ storage: multer.memoryStorage(), limits: { fileSize: MAX_BYTES, files: 3 }, fileFilter: imagesOnly }).fields([
    { name: 'front', maxCount: 1 },
    { name: 'side', maxCount: 1 },
    { name: 'back', maxCount: 1 },
  ]),
  (req, _res, next) => {
    const files = Object.values(req.files ?? {}).flat();
    if (!req.files?.front?.length) throw ApiError.badRequest('Please add a front photo', { front: 'Front photo is required' });
    for (const file of files) {
      if (!looksLikeImage(file.buffer, file.mimetype)) {
        throw ApiError.badRequest(`The ${file.fieldname} photo is not a valid JPG, PNG or WEBP image`);
      }
    }
    next();
  },
];

/** Writes a verified progress photo to the private folder with a random name. */
export async function saveProgressPhoto(file) {
  const filename = crypto.randomUUID() + TYPES[file.mimetype];
  await fs.writeFile(path.join(PROGRESS_DIR, filename), file.buffer);
  return filename;
}

export const progressPhotoPath = (filename) => path.join(PROGRESS_DIR, path.basename(filename));

export async function deleteProgressPhoto(filename) {
  if (filename) await fs.unlink(progressPhotoPath(filename)).catch(() => {});
}

export const toImagePart = (file) => ({ mimeType: file.mimetype, base64: file.buffer.toString('base64') });
