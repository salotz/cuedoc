// @ts-check

import { fileURLToPath } from 'node:url';

import { defineConfig } from 'astro/config';

const cuedocRoot = fileURLToPath(new URL('../packages/js', import.meta.url));

export default defineConfig({
	trailingSlash: 'always',
	server: {
		host: '127.0.0.1',
		port: 61030,
	},
	vite: {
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
