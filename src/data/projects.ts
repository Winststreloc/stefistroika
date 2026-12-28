import type { InsulationId, Thickness } from './catalog';

/**
 * Подробные карточки выполненных домов: /raboty/<slug>/.
 * Пока сведения об объектах не заполнены, /raboty/ показывает подтверждённые фотографии наших работ из data/portfolio.ts.
 * Добавляйте только свои объекты и с разрешения хозяина.
 *
 * Пример:
 * {
 *   slug: 'dom-v-polotske-2026',
 *   town: 'Полоцк',
 *   title: 'Дом 9×10 м под кирпич',
 *   year: 2026,
 *   area: 180,
 *   insulation: 'penoplast',
 *   thickness: 50,
 *   texture: 'kladka-koroed',
 *   price: 9000,
 *   text: 'Что было, что сделали, сколько заняло.',
 *   photos: ['polotsk-1.jpg'], // файлы из src/assets/raboty/
 * }
 */
export interface Project {
  slug: string;
  town: string;
  title: string;
  year: number;
  area: number;
  insulation: InsulationId;
  thickness: Thickness;
  texture: string;
  /** Цена панелей, руб */
  price?: number;
  text: string;
  photos: string[];
}

export const projects: Project[] = [];
