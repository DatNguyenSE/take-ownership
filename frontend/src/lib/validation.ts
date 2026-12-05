import { z } from 'zod';

const required = (message: string) => z.string().trim().min(1, message);
const time = z.string().trim().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Nhập giờ theo dạng HH:MM');

export const registrationSchema = z.object({
  name: required('Vui lòng nhập họ tên'),
  phone: required('Vui lòng nhập số điện thoại').regex(/^0\d{9}$/, 'Số điện thoại gồm 10 chữ số, bắt đầu bằng 0'),
  email: required('Vui lòng nhập email').regex(/^[^@\s]+@[^@\s]+\.[^@\s]+$/, 'Email theo dạng ten@domain.com'),
});
export type RegistrationForm = z.infer<typeof registrationSchema>;

export const sessionSchema = z
  .object({
    title: required('Vui lòng nhập tên phiên'),
    track: z.enum(['Keynote', 'Workshop', 'Build', 'Networking']),
    start_time: time,
    end_time: time,
    room: required('Vui lòng nhập phòng'),
    host: required('Vui lòng nhập người dẫn'),
    capacity: z
      .string()
      .trim()
      .regex(/^\d+$/, 'Nhập một số nguyên')
      .refine((v) => Number(v) >= 1, 'Sức chứa phải từ 1 trở lên'),
    description: z.string(),
  })
  .refine((v) => v.end_time > v.start_time, {
    message: 'Giờ kết thúc phải sau giờ bắt đầu',
    path: ['end_time'],
  });
export type SessionForm = z.infer<typeof sessionSchema>;
