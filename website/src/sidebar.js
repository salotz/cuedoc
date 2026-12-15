/**
 * Starlight sidebar.
 *
 * Docs pages live in the `docs` collection (`src/content/docs/…`).
 * Use `slug` / `autogenerate` for those — Starlight resolves the route,
 * title, and current-page state. Adding a `.mdoc` under a Diátaxis
 * folder shows up without editing this file.
 *
 * `link` is only for routes that are *not* in the collection
 * (`src/pages` catalogs). That is the documented Starlight API, not a
 * substitute for `slug`.
 *
 * Catalog module/package nests are built from `.generated/catalog.json`.
 * Watched via addWatchFile in astro.config.mjs.
 */

import { existsSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

import { makeChangelogsSidebarLinks } from 'starlight-changelogs'

const catalogPath = join(dirname(fileURLToPath(import.meta.url)), '..', '.generated', 'catalog.json')

function loadCatalog() {
	if (!existsSync(catalogPath)) {
		return { packages: [], modules: [] }
	}
	return JSON.parse(readFileSync(catalogPath, 'utf8'))
}

function isProduct(path) {
	return path === 'salotz.info/cuedoc' || path.startsWith('salotz.info/cuedoc/')
}

function packageRel(pkg) {
	if (pkg.importPath === pkg.module) {
		return pkg.name
	}
	if (typeof pkg.importPath === 'string' && pkg.importPath.startsWith(`${pkg.module}/`)) {
		return pkg.importPath.slice(pkg.module.length + 1)
	}
	return pkg.name
}

function catalogModules(catalog) {
	if (Array.isArray(catalog.modules) && catalog.modules.length > 0) {
		return catalog.modules
	}
	const seen = new Set()
	const out = []
	for (const pkg of catalog.packages ?? []) {
		if (seen.has(pkg.module)) {
			continue
		}
		seen.add(pkg.module)
		out.push({ path: pkg.module })
	}
	return out
}

function nestModules(area) {
	const catalog = loadCatalog()
	const prefix = area === 'schema' ? '/schema' : '/examples'
	const wantProduct = area === 'schema'
	const mods = catalogModules(catalog).filter((mod) => isProduct(mod.path) === wantProduct)
	const pkgs = (catalog.packages ?? []).filter((pkg) => isProduct(pkg.module) === wantProduct)
	return mods.map((mod) => {
		const kids = pkgs.filter((pkg) => pkg.module === mod.path)
		return {
			label: mod.path,
			collapsed: false,
			items: [
				{ label: 'Overview', link: `${prefix}/module/${mod.path}/` },
				...kids.map((pkg) => ({
					label: packageRel(pkg),
					link: `${prefix}/${pkg.importPath}/`,
				})),
			],
		}
	})
}

export const docsSidebar = [
	{ label: 'Overview', slug: 'docs' },
	{
		label: 'Getting Started',
		items: [{ autogenerate: { directory: 'docs/getting-started' } }],
	},
	{
		label: 'Tutorials',
		items: [
			{ autogenerate: { directory: 'docs/tutorials' } },
			{
				label: 'Example Schemas',
				items: nestModules('examples'),
			},
		],
	},
	{
		label: 'Guides',
		items: [{ autogenerate: { directory: 'docs/guides' } }],
	},
	{
		label: 'Design',
		items: [{ autogenerate: { directory: 'docs/design' } }],
	},
	{
		label: 'Reference',
		items: [
			{
				label: 'cuedoc schema',
				items: nestModules('schema'),
			},
			{ autogenerate: { directory: 'docs/reference' } },
		],
	},
	{
		label: 'Project',
		items: [
			...makeChangelogsSidebarLinks([
				{ type: 'all', base: 'docs/changelog', label: 'Changelog' },
			]),
			{ label: 'llms.txt', link: '/llms.txt' },
		],
	},
]
