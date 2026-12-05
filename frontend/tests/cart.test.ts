import { describe, expect, it } from 'vitest';

import { CART_KEY, cartReducer, countUnits, loadCart } from '../src/lib/cart';

describe('cartReducer', () => {
  it('adds and merges lines, capped at stock', () => {
    let s = cartReducer([], { type: 'add', productId: 'd01', quantity: 2, stock: 4 });
    s = cartReducer(s, { type: 'add', productId: 'd01', quantity: 5, stock: 4 });
    expect(s).toEqual([{ product_id: 'd01', quantity: 4 }]);
  });

  it('refuses sold-out products', () => {
    expect(cartReducer([], { type: 'add', productId: 'd03', quantity: 1, stock: 0 })).toEqual([]);
  });

  it('sets a quantity between 1 and stock', () => {
    const s = [{ product_id: 'd05', quantity: 2 }];
    expect(cartReducer(s, { type: 'set', productId: 'd05', quantity: 99, stock: 8 })[0].quantity).toBe(8);
    expect(cartReducer(s, { type: 'set', productId: 'd05', quantity: 0, stock: 8 })[0].quantity).toBe(1);
  });

  it('removes and clears', () => {
    const s = [
      { product_id: 'a', quantity: 1 },
      { product_id: 'b', quantity: 2 },
    ];
    expect(cartReducer(s, { type: 'remove', productId: 'a' })).toEqual([{ product_id: 'b', quantity: 2 }]);
    expect(cartReducer(s, { type: 'clear' })).toEqual([]);
  });

  it('counts every unit', () => {
    expect(countUnits([{ product_id: 'a', quantity: 2 }, { product_id: 'b', quantity: 3 }])).toBe(5);
  });
});

describe('loadCart', () => {
  const storage = (value: string | null) => ({ getItem: (k: string) => (k === CART_KEY ? value : null) });

  it('restores a saved cart', () => {
    expect(loadCart(storage('[{"product_id":"d01","quantity":2}]'))).toEqual([{ product_id: 'd01', quantity: 2 }]);
  });

  it('ignores broken data', () => {
    expect(loadCart(storage('not json'))).toEqual([]);
    expect(loadCart(storage('[{"product_id":"d01","quantity":-1}]'))).toEqual([]);
    expect(loadCart(undefined)).toEqual([]);
  });
});
