#!/usr/bin/env node
/**
 * Create a new note.
 *
 *   npm run new -- "Attention" --topic llms
 *   npm run new -- "KV Cache" --topic llms --tags llms,inference
 *   npm run new -- "Random thought" --topic misc --no-day
 *
 * --topic   folder under src/content/docs (created, with an overview page, if new). Default: "daily".
 * --no-day  don't give it a "Day NN" number.
 * --tags    comma-separated tags.
 */
import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const flag = (name) => {
	const i = args.indexOf(`--${name}`);
	return i === -1 ? undefined : args[i + 1];
};
const title = args.find((a, i) => !a.startsWith('--') && !args[i - 1]?.startsWith('--'));
if (!title) {
	console.error('Usage: npm run new -- "Note title" [--topic <folder>] [--tags a,b] [--no-day]');
	process.exit(1);
}

const slugify = (s) =>
	s
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-|-$/g, '');

const docs = path.resolve('src/content/docs');
const topic = slugify(flag('topic') ?? 'daily');
const dir = path.join(docs, topic);
const today = new Date().toISOString().slice(0, 10);

// Highest existing day number across all notes.
const walk = (d) =>
	fs.readdirSync(d, { withFileTypes: true }).flatMap((e) =>
		e.isDirectory() ? walk(path.join(d, e.name)) : /\.mdx?$/.test(e.name) ? [path.join(d, e.name)] : [],
	);
const maxDay = Math.max(0, ...walk(docs).map((f) => Number(fs.readFileSync(f, 'utf8').match(/^day:\s*(\d+)/m)?.[1] ?? 0)));
const day = args.includes('--no-day') ? undefined : maxDay + 1;

if (!fs.existsSync(dir)) {
	fs.mkdirSync(dir, { recursive: true });
	const pretty = (flag('topic') ?? 'Daily').replace(/(^|[-_ ])(\w)/g, (_, sp, c) => (sp ? ' ' : '') + c.toUpperCase());
	fs.writeFileSync(
		path.join(dir, 'index.md'),
		`---\ntitle: ${pretty}\ndescription: Notes on ${pretty}.\nsidebar:\n  label: Overview\n  order: 0\n---\n\nNotes on ${pretty}.\n`,
	);
	console.log(`Created topic: ${path.relative(process.cwd(), dir)}/`);
}

const file = path.join(dir, `${slugify(title)}.md`);
if (fs.existsSync(file)) {
	console.error(`Already exists: ${path.relative(process.cwd(), file)}`);
	process.exit(1);
}

const tags = (flag('tags') ?? '')
	.split(',')
	.map((t) => t.trim())
	.filter(Boolean);
const dd = day ? String(day).padStart(2, '0') : '';
const q = (s) => JSON.stringify(s);

fs.writeFileSync(
	file,
	`---
title: ${q(title)}
description: ""
${day ? `day: ${day}\n` : ''}date: ${today}
tags: [${tags.join(', ')}]
${day ? `sidebar:\n  label: ${q(`Day ${dd} · ${title}`)}\n  order: ${day}\n` : ''}resources: []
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
console.log(`Created note: ${path.relative(process.cwd(), file)}${day ? ` (Day ${dd})` : ''}`);
