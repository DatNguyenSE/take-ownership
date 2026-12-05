import { describe, expect, it } from 'vitest';
import { seatsLabel } from '../src/lib/labels';
import { registrationSchema, sessionSchema } from '../src/lib/validation';

describe('registration form', () => {
  it('needs name, phone and email', () => {
    const result = registrationSchema.safeParse({ name: ' ', phone: '', email: '' });
    expect(result.success).toBe(false);
    const fields = result.error!.issues.map((i) => i.path[0]);
    expect(new Set(fields)).toEqual(new Set(['name', 'phone', 'email']));
  });

  it('accepts a 10-digit phone starting with 0 and a normal email', () => {
    expect(registrationSchema.safeParse({ name: 'An', phone: '0901234567', email: 'an@example.com' }).success).toBe(true);
    expect(registrationSchema.safeParse({ name: 'An', phone: '901234567', email: 'an@example.com' }).success).toBe(false);
    expect(registrationSchema.safeParse({ name: 'An', phone: '0901234567', email: 'an.example.com' }).success).toBe(false);
  });
});

describe('session form', () => {
  const base = {
    title: 'Phiên mới',
    track: 'Workshop',
    start_time: '13:30',
    end_time: '15:00',
    room: 'Phòng B',
    host: 'Ban tổ chức',
    capacity: '3',
    description: '',
  };

  it('accepts a valid session', () => {
    expect(sessionSchema.safeParse(base).success).toBe(true);
  });

  it('rejects an end time before the start and a zero capacity', () => {
    expect(sessionSchema.safeParse({ ...base, end_time: '13:00' }).success).toBe(false);
    expect(sessionSchema.safeParse({ ...base, capacity: '0' }).success).toBe(false);
  });
});

describe('seats label', () => {
  it('shows the number left, or Hết chỗ when full', () => {
    expect(seatsLabel(3)).toBe('Còn 3 chỗ');
    expect(seatsLabel(0)).toBe('Hết chỗ');
  });
});
