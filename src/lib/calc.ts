import {
  COLOR_SURCHARGE,
  deliveryTiers,
  insulations,
  type InsulationId,
  type Thickness,
} from '../data/catalog';

/** Читает число из поля ввода; запятая допустима. Пустое, отрицательное и мусор → 0. */
export function parseNumber(value: string): number {
  const n = Number(value.trim().replace(',', '.'));
  return Number.isFinite(n) && n > 0 ? n : 0;
}

/** Площадь стен прямоугольного дома без фронтонов, за вычетом окон и дверей. */
export function wallArea(h: { length: number; width: number; height: number; openings: number }): number {
  if (!h.length || !h.width || !h.height) return 0;
  return Math.max(0, Math.round((2 * (h.length + h.width) * h.height - h.openings) * 10) / 10);
}

export function estimate(input: {
  area: number;
  insulation: InsulationId;
  thickness: Thickness;
  colored: boolean;
}) {
  const item = insulations.find((i) => i.id === input.insulation)!;
  const perMeter = item.prices[input.thickness] + (input.colored ? COLOR_SURCHARGE : 0);
  return {
    perMeter,
    total: Math.round(perMeter * input.area),
    delivery: deliveryTiers.find((t) => input.area <= t.upTo)!.text,
  };
}

/** От 9 до 15 цифр: проходит и «29 904-54-87», и «+375 29 904-54-87». */
export function isPhone(value: string): boolean {
  const digits = value.replace(/\D/g, '');
  return /^[\d\s()+.-]+$/.test(value.trim()) && digits.length >= 9 && digits.length <= 15;
}
