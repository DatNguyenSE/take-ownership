import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { ApiError, type PhotoUpload } from '../api';
import { CATEGORIES } from '../lib/labels';
import { checkImageFile, photoSchema, type PhotoForm } from '../lib/validation';
import type { Photo } from '../types';

/** Post a photo for sale: used in "Gian hàng của tôi" and in admin. */
export function UploadForm({ send }: { send: (p: PhotoUpload) => Promise<Photo> }) {
  const queryClient = useQueryClient();
  const [file, setFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const [inputKey, setInputKey] = useState(0);
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<PhotoForm>({
    resolver: zodResolver(photoSchema),
    defaultValues: { title: '', category: 'vo-tri', description: '' },
  });

  const mutation = useMutation({
    mutationFn: (v: PhotoForm) => send({ ...v, file: file! }),
    onSuccess: (photo) => {
      setDone(`Đã đăng "${photo.title}".`);
      reset();
      setFile(null);
      setInputKey((k) => k + 1);
      void queryClient.invalidateQueries();
    },
    onError: (error) => {
      if (error instanceof ApiError) {
        for (const [field, message] of Object.entries(error.fields)) {
          if (field === 'file') setFileError(message);
          else if (field === 'title' || field === 'category') setError(field, { message });
        }
      }
    },
  });

  const onSubmit = handleSubmit((v) => {
    const problem = checkImageFile(file);
    setFileError(problem);
    setDone(null);
    if (!problem) mutation.mutate(v);
  });

  return (
    <form className="grid gap-4 sm:grid-cols-2" noValidate onSubmit={onSubmit}>
      <div className="sm:col-span-2">
        <label htmlFor="upload-file" className="field-label">
          File ảnh (JPG hoặc PNG, tối đa 5 MB)
        </label>
        <input
          key={inputKey}
          id="upload-file"
          type="file"
          accept="image/jpeg,image/png"
          className="input"
          aria-invalid={fileError ? true : undefined}
          data-testid="upload-file-input"
          onChange={(e) => {
            setFile(e.target.files?.[0] ?? null);
            setFileError(null);
          }}
        />
        {fileError && <p className="field-error">{fileError}</p>}
      </div>
      <div>
        <label htmlFor="upload-title" className="field-label">
          Tên ảnh
        </label>
        <input id="upload-title" className="input" aria-invalid={errors.title ? true : undefined} data-testid="upload-title-input" {...register('title')} />
        {errors.title && <p className="field-error">{errors.title.message}</p>}
      </div>
      <div>
        <label htmlFor="upload-category" className="field-label">
          Thể loại
        </label>
        <select id="upload-category" className="select min-h-12 w-full" data-testid="upload-category-select" {...register('category')}>
          {CATEGORIES.map((c) => (
            <option key={c.id} value={c.id}>
              {c.label}
            </option>
          ))}
        </select>
        {errors.category && <p className="field-error">{errors.category.message}</p>}
      </div>
      <div className="sm:col-span-2">
        <label htmlFor="upload-description" className="field-label">
          Mô tả (không bắt buộc)
        </label>
        <textarea id="upload-description" className="input min-h-20" {...register('description')} />
      </div>
      <div className="flex flex-wrap items-center gap-4 sm:col-span-2">
        <button type="submit" className="btn btn-primary" disabled={mutation.isPending} data-testid="upload-submit-button">
          {mutation.isPending ? 'Đang đăng...' : 'Đăng bán với giá 1 ShareCoin'}
        </button>
        {done && <p className="text-sm font-medium text-sea-ink">{done}</p>}
      </div>
    </form>
  );
}
