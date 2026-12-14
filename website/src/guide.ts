import { withBase } from './catalog.ts'

export const guideNav = [
	{ href: withBase('/guide/'), label: 'Overview' },
	{ href: withBase('/guide/tutorials/first-catalog/'), label: 'First catalog' },
	{ href: withBase('/guide/how-to/install/'), label: 'Install' },
	{ href: withBase('/guide/how-to/host-an-astro-site/'), label: 'Host an Astro site' },
	{ href: withBase('/guide/reference/cli/'), label: 'CLI' },
	{ href: withBase('/guide/reference/authoring/'), label: 'Authoring' },
	{ href: withBase('/guide/reference/javascript/'), label: 'JavaScript' },
]
