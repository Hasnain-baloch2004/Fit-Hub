import { clsx } from 'clsx';
import { ImageUp } from 'lucide-react';
import { useEffect, useId, useState } from 'react';

const MAX_SIZE_MB = 5;
const ACCEPT = 'image/jpeg,image/png,image/webp';

/**
 * Image picker with preview. Shows `currentUrl` until a new file is chosen,
 * then calls `onChange(file)`. Validates type and size before accepting.
 */
export function ImageUpload({ label = 'Image', currentUrl, onChange, error, hint, shape = 'rect', required }) {
  const id = useId();
  const [preview, setPreview] = useState(null);
  const [localError, setLocalError] = useState('');

  useEffect(() => () => preview && URL.revokeObjectURL(preview), [preview]);

  const handleFile = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!ACCEPT.split(',').includes(file.type)) {
      setLocalError('Please choose a JPG, PNG or WEBP image');
      return;
    }
    if (file.size > MAX_SIZE_MB * 1024 * 1024) {
      setLocalError(`Image must be smaller than ${MAX_SIZE_MB} MB`);
      return;
    }
    setLocalError('');
    setPreview(URL.createObjectURL(file));
    onChange(file);
  };

  const shown = preview || currentUrl;
  const message = localError || error;

  return (
    <div>
      <span className="mb-1.5 block text-sm font-medium text-ink-800">
        {label}
        {required && <span className="ml-0.5 text-red-600" aria-hidden="true">*</span>}
      </span>
      <label
        htmlFor={id}
        className={clsx(
          'group relative flex cursor-pointer items-center justify-center overflow-hidden border-2 border-dashed bg-ink-50 transition-colors hover:border-brand-500 hover:bg-brand-50',
          shape === 'circle' ? 'size-32 rounded-full' : 'h-48 w-full rounded-xl',
          message ? 'border-red-400' : 'border-ink-300',
        )}
      >
        {shown ? (
          <>
            <img src={shown} alt="Selected preview" className="absolute inset-0 size-full object-cover" />
            <span className="absolute inset-0 flex items-center justify-center bg-ink-950/50 text-sm font-medium text-white opacity-0 transition-opacity group-hover:opacity-100">
              Change image
            </span>
          </>
        ) : (
          <span className="flex flex-col items-center gap-1.5 p-4 text-center text-ink-500">
            <ImageUp className="size-7" aria-hidden="true" />
            <span className="text-sm font-medium text-ink-700">Click to upload</span>
            <span className="text-xs">JPG, PNG or WEBP · max {MAX_SIZE_MB} MB</span>
          </span>
        )}
        <input id={id} type="file" accept={ACCEPT} className="sr-only" onChange={handleFile} />
      </label>
      {message ? (
        <p className="mt-1.5 text-sm text-red-600" role="alert">
          {message}
        </p>
      ) : (
        hint && <p className="mt-1.5 text-xs text-ink-500">{hint}</p>
      )}
    </div>
  );
}
