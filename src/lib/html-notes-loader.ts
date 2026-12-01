/**
 * Content loader = Starlight's normal Markdown loader + support for standalone .html notes.
 *
 * Drop any self-contained HTML page into a notebook folder (e.g. src/content/docs/design/foo.html)
 * and it becomes a note: it gets a sidebar entry, a page inside the site (the HTML is shown in
 * an auto-sizing frame so its own styles stay intact), search indexing, prev/next, revision, etc.
 *
 * Optional <meta> tags in the HTML <head> control the details:
 *   <title>Note title</title>
 *   <meta name="description" content="One line summary">
 *   <meta name="note:day" content="3">
 *   <meta name="note:date" content="2026-12-01">
 *   <meta name="note:tags" content="layout, grids">
 *   <meta name="note:resource" content="video | Title | https://...">   (repeatable)
 */
import type { Loader, LoaderContext } from 'astro/loaders';
import { docsLoader } from '@astrojs/starlight/loaders';
import GithubSlugger from 'github-slugger';
import fs from 'node:fs';
import path from 'node:path';

const DOCS_DIR = 'src/content/docs';
const ROUTE_PREFIX = '_html';

const decode = (s: string) =>
	s
		.replace(/&amp;/g, '&')
		.replace(/&lt;/g, '<')
		.replace(/&gt;/g, '>')
		.replace(/&quot;/g, '"')
		.replace(/&#39;|&apos;/g, "'")
		.replace(/&nbsp;/g, ' ')
		.replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)));

const escapeAttr = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

function metas(html: string, name: string) {
	const out: string[] = [];
	const re = /<meta\s+[^>]*>/gi;
	for (const tag of html.match(re) ?? []) {
		const n = tag.match(/name\s*=\s*"([^"]*)"/i)?.[1];
		const c = tag.match(/content\s*=\s*"([^"]*)"/i)?.[1];
		if (n?.toLowerCase() === name && c != null) out.push(decode(c));
	}
	return out;
}

function textOf(html: string) {
	return decode(
		html
			.replace(/<head[\s\S]*?<\/head>/i, ' ')
			.replace(/<(script|style|svg)[\s\S]*?<\/\1>/gi, ' ')
			.replace(/<[^>]+>/g, ' '),
	)
		.replace(/\s+/g, ' ')
		.trim();
}

function walk(dir: string): string[] {
	if (!fs.existsSync(dir)) return [];
	return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
		const p = path.join(dir, e.name);
		return e.isDirectory() ? walk(p) : e.name.endsWith('.html') ? [p] : [];
	});
}

function idFor(rel: string) {
	const slugger = new GithubSlugger();
	return rel
		.replace(/\.html$/, '')
		.split('/')
		.map((seg) => slugger.slug(seg))
		.join('/');
}

async function syncHtml(ctx: LoaderContext, root: string, known: Set<string>) {
	const seen = new Set<string>();
	for (const file of walk(path.join(root, DOCS_DIR))) {
		const rel = path.relative(path.join(root, DOCS_DIR), file).split(path.sep).join('/');
		const id = idFor(rel);
		seen.add(id);
		const html = fs.readFileSync(file, 'utf8');
		const digest = ctx.generateDigest(html);
		if (ctx.store.get(id)?.digest === digest) continue;

		const title = decode(html.match(/<title>([\s\S]*?)<\/title>/i)?.[1]?.trim() ?? '') || path.basename(rel, '.html');
		const text = textOf(html);
		const lede = decode(html.match(/<p[^>]*class="[^"]*lede[^"]*"[^>]*>([\s\S]*?)<\/p>/i)?.[1]?.replace(/<[^>]+>/g, '') ?? '').trim();
		const description = metas(html, 'description')[0] ?? (lede || undefined);
		const day = metas(html, 'note:day')[0];
		const date = metas(html, 'note:date')[0] ?? fs.statSync(file).mtime.toISOString().slice(0, 10);
		const tags = (metas(html, 'note:tags')[0] ?? '')
			.split(',')
			.map((t) => t.trim())
			.filter(Boolean);
		const resources = metas(html, 'note:resource').flatMap((r) => {
			const [type, t, url] = r.split('|').map((x) => x.trim());
			return url ? [{ type, title: t, url }] : [];
		});

		const data = await ctx.parseData({
			id,
			data: {
				title,
				description,
				day: day ? Number(day) : undefined,
				date,
				tags,
				resources,
				htmlSrc: `${ROUTE_PREFIX}/${rel}`,
				tableOfContents: false,
				pagefind: true,
			},
		});

		const src = `${ROUTE_PREFIX}/${rel.split('/').map(encodeURIComponent).join('/')}`;
		ctx.store.set({
			id,
			data,
			digest,
			filePath: path.join(DOCS_DIR, rel),
			body: text,
			rendered: {
				html:
					`<div class="html-note not-content" data-src="${escapeAttr(src)}">` +
					`<iframe title="${escapeAttr(title)}" loading="eager" scrolling="no"></iframe>` +
					`<noscript><p><a href="${escapeAttr(src)}">Open this note</a></p></noscript></div>` +
					// Plain text copy so the site search can find words inside the HTML note.
					`<div class="sr-only" aria-hidden="true" data-pagefind-weight="0.5">${escapeAttr(text)}</div>`,
				metadata: { headings: [] },
			},
		});
		known.add(id);
	}
	for (const id of known) {
		if (!seen.has(id)) {
			ctx.store.delete(id);
			known.delete(id);
		}
	}
}

export function notesLoader(): Loader {
	const docs = docsLoader();
	return {
		name: 'my-notes-loader',
		async load(ctx) {
			await docs.load(ctx);
			const root = process.cwd();
			const known = new Set<string>();
			await syncHtml(ctx, root, known);
			ctx.watcher?.on('all', (_event, file) => {
				if (file.endsWith('.html') && file.includes(path.join(DOCS_DIR))) {
					syncHtml(ctx, root, known).catch((e) => ctx.logger.error(String(e)));
				}
			});
		},
	};
}
