import type { ImageMetadata } from 'astro';
import { getImage } from 'astro:assets';
import type { TextureView } from '../components/TexturePicker';
import { panelSizeLabel, textures } from '../data/catalog';

const photos = import.meta.glob<{ default: ImageMetadata }>('../assets/textures/*.jpg', { eager: true });
const renders = import.meta.glob<{ default: ImageMetadata }>('../assets/render/*.jpg', { eager: true });

/** Поверхность фактуры крупным планом */
export function textureImage(id: string): ImageMetadata | undefined {
  return photos[`../assets/textures/${id}.jpg`]?.default;
}
export function textureRender(id: string): ImageMetadata | undefined {
  return renders[`../assets/render/${id}.jpg`]?.default;
}
export function renderImage(id: string): ImageMetadata {
  const file = textureRender(id);
  if (!file) throw new Error(`Нет картинки src/assets/render/${id}.jpg`);
  return file;
}
/** Панель целиком, 4:3 */
const url = async (src: ImageMetadata, width: number) =>
  (await getImage({ src, width, height: width * 3 / 4, format: 'webp' })).src;

/** Картинки панелей для TexturePicker. Без ids — все. */
export function textureViews(ids?: string[]): Promise<TextureView[]> {
  return Promise.all(textures.filter((t) => !ids || ids.includes(t.id)).map(async (t) => {
    const src = textureRender(t.id) ?? textureImage(t.id);
    return {
      id: t.id,
      name: t.name,
      size: panelSizeLabel(t),
      image: src ? { thumb: await url(src, 320), full: await url(src, 960) } : undefined,
    };
  }));
}
