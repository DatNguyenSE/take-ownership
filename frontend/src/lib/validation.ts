import { z } from 'zod';

export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;

export const credentialsSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, 'Vui lòng nhập email')
    .regex(/^[^@\s]+@[^@\s]+\.[^@\s]+$/, 'Email theo dạng ten@domain.com'),
  password: z.string().refine((v) => v.trim().length > 0, 'Vui lòng nhập mật khẩu'),
});
export type CredentialsForm = z.infer<typeof credentialsSchema>;

export const photoSchema = z.object({
  title: z.string().trim().min(1, 'Vui lòng nhập tên ảnh'),
  category: z.enum(['vo-tri', 'thien-nhien', 'van-phong', 'do-an'], 'Chọn một thể loại'),
  description: z.string(),
});
export type PhotoForm = z.infer<typeof photoSchema>;

/** Same checks as the server: a JPG or PNG of at most 5 MB. Returns an error message or null. */
export function checkImageFile(file: File | undefined | null): string | null {
  if (!file) return 'Vui lòng chọn một file ảnh.';
  if (!['image/jpeg', 'image/png'].includes(file.type)) return 'Chỉ nhận ảnh JPG hoặc PNG.';
  if (file.size > MAX_UPLOAD_BYTES) return 'Ảnh tối đa 5 MB.';
  return null;
}
