import type { ImageMetadata } from 'astro';
import { getImage } from 'astro:assets';
import type { TextureView } from '../components/TexturePicker';
import { textures } from '../data/catalog';

const photos = import.meta.glob<{ default: ImageMetadata }>('../assets/textures/*.jpg', { eager: true });
const renders = import.meta.glob<{ default: ImageMetadata }>('../assets/render/*.jpg', { eager: true });

/** Поверхность фактуры крупным планом */
export function textureImage(id: string): ImageMetadata {
  return photos[`../assets/textures/${id}.jpg`].default;
}
export function renderImage(id: string): ImageMetadata {
  const file = renders[`../assets/render/${id}.jpg`];
  if (!file) throw new Error(`Нет картинки src/assets/render/${id}.jpg`);
  return file.default;
}
/** Панель целиком, 4:3 */
const url = async (id: string, width: number) =>
  (await getImage({ src: renderImage(id), width, height: width * 3 / 4, format: 'webp' })).src;

/** Картинки панелей для TexturePicker. Без ids — все. */
export function textureViews(ids?: string[]): Promise<TextureView[]> {
  return Promise.all(textures.filter((t) => !ids || ids.includes(t.id)).map(async (t) => ({
    id: t.id, name: t.name, size: t.panelSize, thumb: await url(t.id, 320), full: await url(t.id, 960),
  })));
}
