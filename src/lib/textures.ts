import type { ImageMetadata } from 'astro';
import { getImage } from 'astro:assets';
import type { TextureView } from '../components/TexturePicker';
import { textures } from '../data/catalog';

const files = import.meta.glob<{ default: ImageMetadata }>('../assets/textures/*.jpg', { eager: true });
export function textureImage(id: string): ImageMetadata {
  return files[`../assets/textures/${id}.jpg`].default;
}
const url = async (id: string, size: number) =>
  (await getImage({ src: textureImage(id), width: size, height: size, format: 'webp' })).src;

/** Фото фактур для TexturePicker. Без ids — все. */
export function textureViews(ids?: string[]): Promise<TextureView[]> {
  return Promise.all(textures.filter((t) => !ids || ids.includes(t.id)).map(async (t) => ({
    id: t.id, name: t.name, thumb: await url(t.id, 200), full: await url(t.id, 720),
    fullColored: t.colored ? await url(`${t.id}-cvet`, 720) : undefined,
  })));
}
