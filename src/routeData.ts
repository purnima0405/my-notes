/**
 * Runs for every page: labels notes in the sidebar as "Day 01 · Title", orders them by day,
 * and recomputes Previous/Next so they follow that order.
 */
import { defineRouteMiddleware } from '@astrojs/starlight/route-data';
import { getCollection } from 'astro:content';
import { href, dayLabel, type Entry } from './lib/notes';

type SidebarEntry = App.Locals['starlightRoute']['sidebar'][number];
type Link = Extract<SidebarEntry, { type: 'link' }>;

let cache: Map<string, Entry> | undefined;

export const onRequest = defineRouteMiddleware(async (context) => {
	const route = context.locals.starlightRoute;
	if (!cache || import.meta.env.DEV) {
		const all = await getCollection('docs');
		cache = new Map(all.map((e) => [href(e.id), e]));
	}
	const byHref = cache;

	const key = (l: Link) => {
		const e = byHref.get(l.href);
		if (!e) return [0, 0, l.label] as const;
		if (e.data.sidebar?.order === 0) return [-1, 0, ''] as const; // Overview first
		return [e.data.day ?? Infinity, e.data.date?.getTime() ?? 0, e.data.title] as const;
	};

	const visit = (entries: SidebarEntry[]) => {
		for (const item of entries) {
			if (item.type === 'group') visit(item.entries);
			else {
				const e = byHref.get(item.href);
				const day = dayLabel(e?.data.day);
				if (e && day && !item.label.startsWith('Day ')) item.label = `${day} · ${item.label}`;
			}
		}
		const links = entries.filter((x): x is Link => x.type === 'link');
		if (links.length > 1 && links.some((l) => byHref.get(l.href)?.data.day)) {
			const sorted = [...links].sort((a, b) => {
				const ka = key(a);
				const kb = key(b);
				return ka[0] - kb[0] || ka[1] - kb[1] || String(ka[2]).localeCompare(String(kb[2]));
			});
			let i = 0;
			for (let j = 0; j < entries.length; j++) if (entries[j].type === 'link') entries[j] = sorted[i++];
		}
	};
	visit(route.sidebar);

	// Previous / Next follow the (re-ordered) sidebar.
	const flat: Link[] = [];
	const flatten = (entries: SidebarEntry[]) =>
		entries.forEach((x) => (x.type === 'group' ? flatten(x.entries) : flat.push(x)));
	flatten(route.sidebar);
	const i = flat.findIndex((l) => l.isCurrent);
	if (i !== -1) {
		const { prev, next } = route.entry.data;
		route.pagination = {
			prev: prev === false ? undefined : flat[i - 1],
			next: next === false ? undefined : flat[i + 1],
		};
	}
});
