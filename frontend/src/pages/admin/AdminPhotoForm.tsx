import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate, useParams } from 'react-router';
import { api, ApiError } from '../../api';
import { CATEGORIES } from '../../lib/labels';
import { photoSchema, type PhotoForm } from '../../lib/validation';

export function AdminPhotoForm() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { data: list, isPending } = useQuery({ queryKey: ['admin', 'photos'], queryFn: api.admin.photos });
  const photo = list?.find((p) => String(p.id) === id);
  const [hidden, setHidden] = useState(false);
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<PhotoForm>({ resolver: zodResolver(photoSchema), defaultValues: { title: '', category: 'vo-tri', description: '' } });

  useEffect(() => {
    if (photo) {
      reset({ title: photo.title, category: photo.category, description: photo.description });
      setHidden(photo.hidden);
    }
  }, [photo, reset]);

  const mutation = useMutation({
    mutationFn: (v: PhotoForm) => api.admin.update(Number(id), { ...v, hidden }),
    onSuccess: () => {
      void queryClient.invalidateQueries();
      navigate('/admin');
    },
    onError: (error) => {
      if (error instanceof ApiError) {
        for (const [field, message] of Object.entries(error.fields)) {
          if (field === 'title' || field === 'category') setError(field, { message });
        }
      }
    },
  });

  if (isPending) return <p className="text-ink-soft">Loading...</p>;
  if (!photo) return <p className="panel p-6">This photo was not found.</p>;

  return (
    <section className="panel mx-auto w-full max-w-2xl p-8">
      <Link to="/admin" className="text-sm font-semibold text-cerulean-ink">
        ← Photos
      </Link>
      <h1 className="mt-3 text-2xl font-bold">Edit photo</h1>
      <img src={photo.image_url} alt="" className="mt-4 max-h-64 rounded-2xl object-cover" />
      <form className="mt-6 grid gap-4" noValidate onSubmit={handleSubmit((v) => mutation.mutate(v))}>
        <div>
          <label htmlFor="edit-title" className="field-label">
            Title
          </label>
          <input id="edit-title" className="input" aria-invalid={errors.title ? true : undefined} {...register('title')} />
          {errors.title && <p className="field-error">{errors.title.message}</p>}
        </div>
        <div>
          <label htmlFor="edit-category" className="field-label">
            Category
          </label>
          <select id="edit-category" className="select min-h-12 w-full" {...register('category')}>
            {CATEGORIES.map((c) => (
              <option key={c.id} value={c.id}>
                {c.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="edit-description" className="field-label">
            Description
          </label>
          <textarea id="edit-description" className="input min-h-24" {...register('description')} />
        </div>
        <label className="flex items-center gap-3 text-sm font-semibold">
          <input type="checkbox" className="size-5" checked={hidden} onChange={(e) => setHidden(e.target.checked)} data-testid="edit-hidden-checkbox" />
          Hide from Explore and the leaderboard (voters can still download it)
        </label>
        <div className="flex gap-3">
          <button type="submit" className="btn btn-primary" disabled={mutation.isPending} data-testid="edit-submit-button">
            Save changes
          </button>
          <Link to="/admin" className="btn btn-soft">
            Cancel
          </Link>
        </div>
      </form>
    </section>
  );
}
