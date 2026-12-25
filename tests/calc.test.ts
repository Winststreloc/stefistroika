import { describe, expect, it } from 'vitest';
import { estimate, isPhone, parseNumber, wallArea } from '../src/lib/calc';

describe('estimate', () => {
  const base = { insulation: 'penoplast', thickness: 50 } as const;
  it('multiplies the catalog price by area', () => {
    expect(estimate({ ...base, area: 120 })).toMatchObject({ perMeter: 50, total: 6000 });
  });
  it('uses the price of the chosen insulation and thickness', () => {
    expect(estimate({ area: 10, insulation: 'kamennaya-vata', thickness: 100 })).toMatchObject({ perMeter: 85, total: 850 });
  });
  it('adds the surcharge for colored panels', () => {
    expect(estimate({ ...base, area: 120, colored: true })).toMatchObject({ perMeter: 70, total: 8400 });
  });
  it.each([
    [100, 'покупатель'], [100.5, 'пополам'], [101, 'пополам'], [300, 'пополам'], [301, 'бесплатно'],
  ])('picks the delivery terms for %s m²', (area, text) => {
    expect(estimate({ ...base, area }).delivery).toContain(text);
  });
});

it('computes wall area without openings', () => {
  expect(wallArea({ length: 10, width: 8, height: 3, openings: 15 })).toBe(93);
  expect(wallArea({ length: 10, width: 0, height: 3, openings: 0 })).toBe(0);
  expect(wallArea({ length: 1, width: 1, height: 1, openings: 50 })).toBe(0);
});

it('parses user input', () => {
  expect(parseNumber('12,5')).toBe(12.5);
  for (const bad of ['', '-5', 'abc', 'Infinity']) expect(parseNumber(bad)).toBe(0);
});

it('validates phones', () => {
  for (const ok of ['+375 29 904-54-87', '80299045487', '(29) 904 54 87']) expect(isPhone(ok)).toBe(true);
  for (const bad of ['', '12345', 'позвоните мне 299045487', '1234567890123456']) expect(isPhone(bad)).toBe(false);
});
