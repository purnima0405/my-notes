// Serves the raw .html notes from src/content/docs at /<base>/_html/... (dev) and copies them into the build.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const DOCS_DIR = 'src/content/docs';

function walk(dir) {
	if (!fs.existsSync(dir)) return [];
	return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
		const p = path.join(dir, e.name);
		return e.isDirectory() ? walk(p) : e.name.endsWith('.html') ? [p] : [];
	});
}

export default function htmlNotes() {
	let base = '/';
	return {
		name: 'html-notes',
		hooks: {
			'astro:config:setup': ({ config, updateConfig }) => {
				base = config.base.endsWith('/') ? config.base : config.base + '/';
				const docsRoot = path.resolve(fileURLToPath(config.root), DOCS_DIR);
				updateConfig({
					vite: {
						plugins: [
							{
								name: 'html-notes-dev',
								configureServer(server) {
									server.middlewares.use((req, res, next) => {
										const prefix = `${base}_html/`;
										if (!req.url?.startsWith(prefix)) return next();
										const rel = decodeURIComponent(req.url.slice(prefix.length).split('?')[0]);
										const file = path.resolve(docsRoot, rel);
										if (!file.startsWith(docsRoot) || !fs.existsSync(file)) return next();
										res.setHeader('Content-Type', 'text/html; charset=utf-8');
										res.end(fs.readFileSync(file));
									});
								},
							},
						],
					},
				});
			},
			'astro:build:done': ({ dir }) => {
				const docsRoot = path.resolve(DOCS_DIR);
				const out = path.join(fileURLToPath(dir), '_html');
				for (const file of walk(docsRoot)) {
					const dest = path.join(out, path.relative(docsRoot, file));
					fs.mkdirSync(path.dirname(dest), { recursive: true });
					fs.copyFileSync(file, dest);
				}
			},
		},
	};
}
