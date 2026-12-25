import type { ImageMetadata } from 'astro';
import { getImage } from 'astro:assets';
import type { TextureView } from '../components/TexturePicker';
import type { Tile } from '../components/FittingRoom';
import { textures } from '../data/catalog';

const photos = import.meta.glob<{ default: ImageMetadata }>('../assets/textures/*.jpg', { eager: true });
const renders = import.meta.glob<{ default: ImageMetadata }>('../assets/render/*.jpg', { eager: true });

/** Поверхность фактуры крупным планом */
export function textureImage(id: string): ImageMetadata {
  return photos[`../assets/textures/${id}.jpg`].default;
}
/** Панель целиком, 4:3 */
const url = async (id: string, width: number) =>
  (await getImage({ src: renders[`../assets/render/${id}.jpg`].default, width, height: width * 3 / 4, format: 'webp' })).src;

/** Картинки панелей для TexturePicker. Без ids — все. */
export function textureViews(ids?: string[]): Promise<TextureView[]> {
  return Promise.all(textures.filter((t) => !ids || ids.includes(t.id)).map(async (t) => ({
    id: t.id, name: t.name, size: t.panelSize, thumb: await url(t.id, 320), full: await url(t.id, 960),
  })));
}

/** Обрезанные по шву фактуры, у которых полное фото обрывает камень на краю. Остальные стыкуются как есть. */
const trimmed = import.meta.glob<{ default: ImageMetadata }>('../assets/tiles/*.jpg', { eager: true });
/** Сколько метров стены на фото фактуры (1600 px). На фото кремлёвского две плиты по 60 см в ряд, на остальных около полуметра. */
const PHOTO_PX = 1600;
const photoMetres = (id: string) => (id === 'kamen-kremlevskij' ? 1.2 : 0.5);

/** Повторяющиеся фрагменты стены для примерки */
export function wallTiles(): Promise<Tile[]> {
  return Promise.all(textures.map(async ({ id, name }) => {
    const src = trimmed[`../assets/tiles/${id}.jpg`]?.default ?? textureImage(id);
    const at = async (width: number) =>
      (await getImage({ src, width, height: Math.round(width * src.height / src.width), format: 'webp', quality: 75 })).src;
    const metres = photoMetres(id);
    return { id, name, url: await at(480 * metres), thumb: await at(120), width: src.width / PHOTO_PX * metres, height: src.height / PHOTO_PX * metres };
  }));
}
