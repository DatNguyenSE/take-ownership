import { describe, expect, it } from 'vitest';
import { coins, votesLabel } from '../src/lib/labels';
import { checkImageFile, credentialsSchema, MAX_UPLOAD_BYTES, photoSchema } from '../src/lib/validation';

describe('sign-in and sign-up form', () => {
  it('needs an email and a password', () => {
    const result = credentialsSchema.safeParse({ email: ' ', password: ' ' });
    expect(result.success).toBe(false);
    const fields = result.error!.issues.map((issue) => issue.path[0]);
    expect(new Set(fields)).toEqual(new Set(['email', 'password']));
  });

  it('checks the email format only loosely', () => {
    expect(credentialsSchema.safeParse({ email: 'an@example.com', password: 'x' }).success).toBe(true);
    expect(credentialsSchema.safeParse({ email: 'an.example.com', password: 'x' }).success).toBe(false);
  });
});

describe('share form', () => {
  it('needs a title and a known category', () => {
    expect(photoSchema.safeParse({ title: 'Pho', category: 'do-an', description: '' }).success).toBe(true);
    expect(photoSchema.safeParse({ title: ' ', category: 'do-an', description: '' }).success).toBe(false);
    expect(photoSchema.safeParse({ title: 'Pho', category: 'other', description: '' }).success).toBe(false);
  });

  it('accepts a JPG or PNG of at most 5 MB', () => {
    expect(checkImageFile(new File(['x'], 'a.jpg', { type: 'image/jpeg' }))).toBeNull();
    expect(checkImageFile(new File(['x'], 'a.png', { type: 'image/png' }))).toBeNull();
    expect(checkImageFile(new File(['x'], 'a.gif', { type: 'image/gif' }))).toMatch('JPG or PNG');
    expect(checkImageFile(new File([new Uint8Array(MAX_UPLOAD_BYTES + 1)], 'a.jpg', { type: 'image/jpeg' }))).toMatch('5 MB');
    expect(checkImageFile(null)).toMatch('choose');
  });
});

describe('labels', () => {
  it('always shows ShareCoin with its unit', () => {
    expect(coins(1)).toBe('1 ShareCoin');
  });

  it('counts votes in plain English', () => {
    expect(votesLabel(0)).toBe('No votes yet');
    expect(votesLabel(1)).toBe('1 vote');
    expect(votesLabel(3)).toBe('3 votes');
  });
});
