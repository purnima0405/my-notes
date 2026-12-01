#!/usr/bin/env node
/**
 * Create a Markdown note, or import a standalone HTML note.
 *
 *   npm run new -- "KV Cache" --notebook engineering --tags llms,inference
 *   npm run new -- "My first note" --notebook electric-sheep
 *   npm run new -- ~/Documents/Design\ Notes/Colour.html --notebook design
 *   npm run new -- "Random thought" --notebook articles --no-day
 *
 * --notebook  engineering | electric-sheep | design | articles (or any folder in src/content/docs)
 * --tags      comma-separated tags
 * --no-day    don't number it "Day NN"
 */
import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const flag = (...names) => {
	for (const name of names) {
		const i = args.indexOf(`--${name}`);
		if (i !== -1) return args[i + 1];
	}
};
const input = args.find((a, i) => !a.startsWith('--') && !args[i - 1]?.match(/^--(notebook|topic|tags)$/));
const notebook = flag('notebook', 'topic');
if (!input || !notebook) {
	console.error('Usage: npm run new -- "Note title" --notebook <engineering|electric-sheep|design|articles> [--tags a,b] [--no-day]');
	console.error('       npm run new -- path/to/note.html --notebook design');
	process.exit(1);
}

const slugify = (s) =>
	s
		.normalize('NFKD')
		.toLowerCase()
		.replace(/&/g, ' and ')
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-|-$/g, '');

const docs = path.resolve('src/content/docs');
const dir = path.join(docs, slugify(notebook));
const today = new Date().toISOString().slice(0, 10);
const rel = (p) => path.relative(process.cwd(), p);

if (!fs.existsSync(dir)) {
	const title = notebook.replace(/(^|[-_ ])(\w)/g, (_, sp, c) => (sp ? ' ' : '') + c.toUpperCase()) + ' Notes';
	fs.mkdirSync(dir, { recursive: true });
	fs.writeFileSync(
		path.join(dir, 'index.mdx'),
		`---\ntitle: ${title}\ndescription: ""\nsectionOrder: 50\ntableOfContents: false\nsidebar:\n  label: Overview\n  order: 0\n---\n\nimport NotebookIndex from '../../../components/NotebookIndex.astro';\n\n<NotebookIndex />\n`,
	);
	console.log(`Created notebook: ${rel(dir)}/`);
}

// Next day number within this notebook (Markdown `day:` or HTML <meta name="note:day">).
const existing = fs
	.readdirSync(dir)
	.filter((f) => /\.(mdx?|html)$/.test(f))
	.map((f) => fs.readFileSync(path.join(dir, f), 'utf8'));
const maxDay = Math.max(
	0,
	...existing.map((s) => Number(s.match(/^day:\s*(\d+)/m)?.[1] ?? s.match(/name="note:day"\s+content="(\d+)"/)?.[1] ?? 0)),
);
const day = args.includes('--no-day') ? undefined : maxDay + 1;
const dd = day ? String(day).padStart(2, '0') : '';
const tags = (flag('tags') ?? '')
	.split(',')
	.map((t) => t.trim())
	.filter(Boolean);

// ── Import an HTML note ───────────────────────────────────────────────
if (input.endsWith('.html')) {
	const src = path.resolve(input.replace(/^~(?=\/)/, process.env.HOME ?? '~'));
	if (!fs.existsSync(src)) {
		console.error(`File not found: ${src}`);
		process.exit(1);
	}
	let html = fs.readFileSync(src, 'utf8');
	const title = (html.match(/<title>([\s\S]*?)<\/title>/i)?.[1] ?? path.basename(src, '.html')).replace(/&amp;/g, '&').trim();
	const dest = path.join(dir, `${slugify(title.replace(/\s+notes?$/i, '')) || slugify(path.basename(src, '.html'))}.html`);
	if (fs.existsSync(dest)) {
		console.error(`Already exists: ${rel(dest)}`);
		process.exit(1);
	}
	const has = (name) => new RegExp(`name="${name}"`).test(html);
	const add = [
		day && !has('note:day') && `<meta name="note:day" content="${day}">`,
		!has('note:date') && `<meta name="note:date" content="${today}">`,
		tags.length && !has('note:tags') && `<meta name="note:tags" content="${tags.join(', ')}">`,
	].filter(Boolean);
	if (add.length) html = html.replace(/<title>/i, add.join('\n') + '\n<title>');
	fs.writeFileSync(dest, html);
	console.log(`Imported HTML note: ${rel(dest)}${day && !has('note:day') ? ` (Day ${dd})` : ''}`);
	console.log('Tip: add <meta name="description"> and <meta name="note:resource" content="video | Title | URL"> in its <head>.');
	process.exit(0);
}

// ── Create a Markdown note ────────────────────────────────────────────
const file = path.join(dir, `${slugify(input)}.md`);
if (fs.existsSync(file)) {
	console.error(`Already exists: ${rel(file)}`);
	process.exit(1);
}
const q = (s) => JSON.stringify(s);
fs.writeFileSync(
	file,
	`---
title: ${q(input)}
description: ""
${day ? `day: ${day}\n` : ''}date: ${today}
tags: [${tags.join(', ')}]
resources: []
# resources:
#   - title: ""
#     url: https://
#     type: article   # video | article | paper | docs | course | repo | book | other
#     note: ""
---

## What problem does it solve?


## Intuition


## How it works


## Example


## Gotchas


## Revise

<details>
<summary>Question for future me?</summary>

Answer.
</details>
`,
);
console.log(`Created note: ${rel(file)}${day ? ` (Day ${dd})` : ''}`);
