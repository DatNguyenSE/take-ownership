import { describe, expect, it } from 'vitest';
import { addToCart, cartKey, parseCart, removeFromCart } from '../src/lib/cart';

describe('cart', () => {
  it('holds each photo at most once', () => {
    expect(addToCart([1, 2], 3)).toEqual([1, 2, 3]);
    expect(addToCart([1, 2], 2)).toEqual([1, 2]);
  });

  it('removes a photo', () => {
    expect(removeFromCart([1, 2, 3], 2)).toEqual([1, 3]);
  });

  it('reads back only valid, unique ids from storage', () => {
    expect(parseCart('[1, 2, 2, "x", -1, 3.5]')).toEqual([1, 2]);
    expect(parseCart('not json')).toEqual([]);
    expect(parseCart(null)).toEqual([]);
    expect(parseCart('{"a":1}')).toEqual([]);
  });

  it('keeps a separate cart per account', () => {
    expect(cartKey('an@example.com')).not.toBe(cartKey('binh@example.com'));
  });
});
