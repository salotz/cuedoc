// @ts-check

import { fileURLToPath } from 'node:url';

import { defineConfig } from 'astro/config';

const cuedocRoot = fileURLToPath(new URL('../packages/js', import.meta.url));

const pagesSite = process.env.ASTRO_SITE || undefined
const pagesBase = process.env.ASTRO_BASE || '/'

export default defineConfig({
	site: pagesSite,
	base: pagesBase,
	trailingSlash: 'always',
	server: {
		host: '127.0.0.1',
		port: 61030,
	},
	vite: {
		server: {
			fs: {
				allow: ['..'],
			},
		},
		resolve: {
			alias: {
				cuedoc: cuedocRoot,
			},
		},
		ssr: {
			noExternal: ['cuedoc', 'cuedoc-astro'],
		},
	},
});
