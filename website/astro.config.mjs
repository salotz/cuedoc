// @ts-check

import { spawn } from 'node:child_process'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

import markdoc from '@astrojs/markdoc'
import starlight from '@astrojs/starlight'
import { defineConfig } from 'astro/config'
import starlightThemeFlexoki from 'starlight-theme-flexoki'
import codeblocks from 'starlight-codeblocks'
import starlightFullViewMode from 'starlight-fullview-mode'
import starlightChangelogs from 'starlight-changelogs'
import starlightLlmsTxt from 'starlight-llms-txt'
import starlightVersions from 'starlight-versions'

import { docsSidebar } from './src/sidebar.js'

/** Resolve a file: / node_modules package root (no ../packages here). */
function packageRoot(name) {
	return dirname(fileURLToPath(import.meta.resolve(`${name}/package.json`)))
}

const cuedocRoot = packageRoot('cuedoc')
const cuedocAstroRoot = packageRoot('cuedoc-astro')
const websiteRoot = fileURLToPath(new URL('.', import.meta.url))
const repoRoot = fileURLToPath(new URL('..', import.meta.url))
const sidebarFile = new URL('./src/sidebar.js', import.meta.url)
const cueWatchDirs = [join(repoRoot, 'examples'), join(repoRoot, 'schema')]
const catalogJson = join(websiteRoot, '.generated', 'catalog.json')

/** Astro only auto-restarts on astro.config.* ; watch the sidebar module too. */
function watchSidebar() {
	return {
		name: 'cuedoc-watch-sidebar',
		hooks: {
			'astro:config:setup': ({ addWatchFile }) => {
				addWatchFile(sidebarFile)
				addWatchFile(catalogJson)
			},
		},
	}
}

function isCueSource(file) {
	if (file.endsWith('~')) {
		return false
	}
	return file.endsWith('.cue')
}

function extractCatalog() {
	return new Promise((resolve, reject) => {
		const child = spawn('sh', ['./scripts/extract-catalog'], {
			cwd: websiteRoot,
			stdio: 'inherit',
		})
		child.on('error', reject)
		child.on('exit', (code) => {
			if (code === 0) {
				resolve(undefined)
			} else {
				reject(new Error(`extract-catalog exited ${code}`))
			}
		})
	})
}

/**
 * Vite does not watch files outside website/. Re-extract catalog JSON
 * when example or schema CUE changes, then reload.
 */
function watchCueCatalog() {
	return {
		name: 'cuedoc-watch-catalog',
		hooks: {
			'astro:server:setup': ({ server, logger }) => {
				for (const dir of cueWatchDirs) {
					server.watcher.add(dir)
				}
				let timer
				let running = false
				let queued = false
				const kick = (file) => {
					if (!isCueSource(file)) {
						return
					}
					clearTimeout(timer)
					timer = setTimeout(async () => {
						if (running) {
							queued = true
							return
						}
						running = true
						try {
							logger.info(`cuedoc: ${file} changed; extracting catalog`)
							await extractCatalog()
							server.moduleGraph.onFileChange(catalogJson)
							server.ws.send({ type: 'full-reload', path: '*' })
						} catch (err) {
							logger.error(
								`cuedoc: extract failed: ${err instanceof Error ? err.message : err}`,
							)
						} finally {
							running = false
							if (queued) {
								queued = false
								kick(file)
							}
						}
					}, 200)
				}
				server.watcher.on('change', kick)
				server.watcher.on('add', kick)
				server.watcher.on('unlink', kick)
			},
		},
	}
}

const pagesSite = process.env.ASTRO_SITE || 'https://cuedoc.salotz.info'
const pagesBase = process.env.ASTRO_BASE || '/'

export default defineConfig({
	site: pagesSite,
	base: pagesBase,
	trailingSlash: 'always',
	server: {
		host: '127.0.0.1',
		port: 61030,
	},
	integrations: [
		watchSidebar(),
		watchCueCatalog(),
		markdoc(),
		starlight({
			title: 'cuedoc',
			description: 'Documentation generator for CUE modules.',
			favicon: '/favicon.svg',
			credits: false,
			// starlight-fullview-mode 0.2.6 treats Starlight's default
			// component map as a user override and skips injecting
			// carets. Pin the overrides so the fold buttons render.
			components: {
				Sidebar: './src/components/FullviewSidebar.astro',
			},
			plugins: [
				starlightThemeFlexoki(),
				codeblocks({
					// CUE is not in the plugin's built-in comment map.
					notation: {
						comments: {
							cue: ['//'],
						},
					},
				}),
				starlightFullViewMode({ rightSidebarEnabled: false }),
				starlightChangelogs(),
				starlightVersions({
					current: { label: 'Latest' },
					versions: [
						{ slug: '0-0-1', label: '0.0.1', redirect: 'root' },
						{ slug: '0-0-0', label: '0.0.0', redirect: 'root' },
					],
				}),
				starlightLlmsTxt({
					projectName: 'cuedoc',
					description:
						'Documentation generator for CUE schema modules. A Go CLI extracts a JSON catalog; JavaScript and Astro packages render it.',
					details:
						'Authoring is CUE comments and `#Type` definitions. Schema catalog pages live under `/schema/` and `/examples/`; this file covers the user guide.',
					optionalLinks: [
						{
							label: 'cuedoc schema',
							url: `${pagesSite.replace(/\/$/, '')}/schema/module/salotz.info/cuedoc/`,
							description: 'Authoring schema for cuedoc itself',
						},
						{
							label: 'GitHub',
							url: 'https://github.com/salotz/cuedoc',
							description: 'Source repository',
						},
					],
					customSets: [
						{
							label: 'Getting started',
							description: 'install and first catalog',
							paths: ['docs', 'docs/getting-started/**', 'docs/tutorials/**'],
						},
						{
							label: 'Guides',
							description: 'hosting and authoring',
							paths: ['docs/guides/**', 'docs/design/**'],
						},
						{
							label: 'Reference',
							description: 'CLI, JavaScript, and Astro kit',
							paths: ['docs/reference/**'],
						},
					],
					promote: ['docs', 'docs/getting-started/**'],
					exclude: ['docs/changelog/**', '0-0-0/**', '0-0-1/**'],
					demote: ['docs/changelog/**', '0-0-0/**', '0-0-1/**'],
				}),
			],
			editLink: {
				baseUrl: 'https://github.com/salotz/cuedoc/edit/main/website/',
			},
			social: [
				{
					icon: 'document',
					label: 'llms.txt',
					href: '/llms.txt',
				},
				{
					icon: 'github',
					label: 'GitHub',
					href: 'https://github.com/salotz/cuedoc',
				},
			],
			customCss: ['./src/styles/catalog.css'],
			sidebar: docsSidebar,
		}),
	],
	vite: {
		server: {
			fs: {
				allow: [cuedocRoot, cuedocAstroRoot, repoRoot],
			},
		},
		resolve: {
			// cuedoc-astro imports 'cuedoc'; Vite bundles it from
			// node_modules, so the host must pin the same instance.
			alias: {
				cuedoc: cuedocRoot,
			},
		},
		ssr: {
			// Linked file: packages ship TypeScript; bundle them.
			noExternal: ['cuedoc', 'cuedoc-astro'],
		},
	},
})
