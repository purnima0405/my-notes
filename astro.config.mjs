// @ts-check
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import fs from 'node:fs';
import path from 'node:path';

// SITE_URL / BASE_PATH are set by the GitHub Pages workflow. Locally they default to "/".
const site = process.env.SITE_URL || undefined;
const base = process.env.BASE_PATH || '/';

/**
 * Build the sidebar from folders in src/content/docs.
 * Every folder with an index.md(x) becomes a section; its notes are listed automatically.
 * Add `sectionOrder: <number>` to a section's index frontmatter to control its position.
 */
function sections() {
	const root = path.resolve('src/content/docs');
	return fs
		.readdirSync(root, { withFileTypes: true })
		.filter((d) => d.isDirectory())
		.map((d) => {
			const index = ['index.md', 'index.mdx']
				.map((f) => path.join(root, d.name, f))
				.find((f) => fs.existsSync(f));
			const fm = index ? fs.readFileSync(index, 'utf8') : '';
			const title = fm.match(/^title:\s*['"]?(.+?)['"]?\s*$/m)?.[1] ?? d.name;
			const order = Number(fm.match(/^sectionOrder:\s*(\d+)/m)?.[1] ?? 100);
			return { label: title, order, collapsed: false, items: [{ autogenerate: { directory: d.name } }] };
		})
		.sort((a, b) => a.order - b.order || a.label.localeCompare(b.label))
		.map(({ order, ...group }) => group);
}

export default defineConfig({
	site,
	base,
	integrations: [
		starlight({
			title: 'My Notes',
			description: 'What I learn, one day at a time.',
			logo: { src: './assets/icon.svg', replacesTitle: false },
			favicon: '/favicon.svg',
			customCss: ['./src/styles/custom.css'],
			lastUpdated: true,
			head: [
				{ tag: 'link', attrs: { rel: 'manifest', href: `${base.replace(/\/$/, '')}/manifest.webmanifest` } },
				{ tag: 'meta', attrs: { name: 'theme-color', content: '#dc2626' } },
				{ tag: 'meta', attrs: { name: 'mobile-web-app-capable', content: 'yes' } },
			],
			components: {
				PageTitle: './src/components/NoteTitle.astro',
				Footer: './src/components/NoteFooter.astro',
			},
			sidebar: [
				{
					label: 'Notebook',
					items: [
						{ label: 'Home', link: '/' },
						{ label: 'Revise', link: '/revise/' },
						{ label: 'All resources', link: '/resources/' },
					],
				},
				...sections(),
			],
		}),
	],
});
