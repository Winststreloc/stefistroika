import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://stefistroika.by',
  trailingSlash: 'always',
  integrations: [react(), sitemap()],
});
