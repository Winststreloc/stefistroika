import type { ImageMetadata } from 'astro';
import { getImage } from 'astro:assets';

const images = import.meta.glob<{ default: ImageMetadata }>('../assets/projects/*.jpg', { eager: true });

export function portfolioImage(name: string) {
  const file = images[`../assets/projects/${name}.jpg`];
  if (!file) throw new Error(`Нет фотографии работы: ${name}.jpg`);
  return file.default;
}

export function fullPortfolioImage(name: string) {
  return getImage({ src: portfolioImage(name), format: 'webp' });
}
