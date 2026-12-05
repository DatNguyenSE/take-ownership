import { z } from 'zod';

export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;

export const credentialsSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, 'Please enter your email')
    .regex(/^[^@\s]+@[^@\s]+\.[^@\s]+$/, 'Use an email like name@domain.com'),
  password: z.string().refine((v) => v.trim().length > 0, 'Please enter a password'),
});
export type CredentialsForm = z.infer<typeof credentialsSchema>;

export const photoSchema = z.object({
  title: z.string().trim().min(1, 'Please enter a title'),
  category: z.enum(['vo-tri', 'thien-nhien', 'van-phong', 'do-an'], 'Choose a category'),
  description: z.string(),
});
export type PhotoForm = z.infer<typeof photoSchema>;

/** Same checks as the server: a JPG or PNG of at most 5 MB. Returns an error message or null. */
export function checkImageFile(file: File | undefined | null): string | null {
  if (!file) return 'Please choose an image file.';
  if (!['image/jpeg', 'image/png'].includes(file.type)) return 'Only JPG or PNG images are accepted.';
  if (file.size > MAX_UPLOAD_BYTES) return 'Images can be 5 MB at most.';
  return null;
}
