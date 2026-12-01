import { getCollection, type CollectionEntry } from 'astro:content';

export type Entry = CollectionEntry<'docs'>;

export interface Section {
	id: string;
	title: string;
	shortTitle: string;
	description?: string;
	order: number;
	notes: Entry[];
}

/** Link to a page, respecting the configured base path. */
export function href(id: string) {
	const base = import.meta.env.BASE_URL.replace(/\/$/, '');
	return id === 'index' ? `${base}/` : `${base}/${id}/`;
}

const isSectionIndex = (e: Entry) => /\/index\.mdx?$/.test(e.filePath ?? '') && e.id.includes('/') === false && e.id !== 'index';
const isNote = (e: Entry) => e.id.includes('/');

export function sortNotes(a: Entry, b: Entry) {
	const da = a.data.day ?? Infinity;
	const db = b.data.day ?? Infinity;
	if (da !== db) return da - db;
	const ta = a.data.date?.getTime() ?? 0;
	const tb = b.data.date?.getTime() ?? 0;
	if (ta !== tb) return ta - tb;
	return a.data.title.localeCompare(b.data.title);
}

export async function getNotes() {
	const all = await getCollection('docs', (e) => !e.data.draft);
	return all.filter(isNote).sort(sortNotes);
}

export async function getSections(): Promise<Section[]> {
	const all = await getCollection('docs', (e) => !e.data.draft);
	const notes = all.filter(isNote);
	return all
		.filter(isSectionIndex)
		.map((s) => ({
			id: s.id,
			title: s.data.title,
			shortTitle: s.data.shortTitle ?? s.data.title.replace(/\s+Notes$/, ''),
			description: s.data.description,
			order: s.data.sectionOrder ?? 100,
			notes: notes.filter((n) => n.id.startsWith(s.id + '/')).sort(sortNotes),
		}))
		.sort((a, b) => a.order - b.order || a.title.localeCompare(b.title));
}

export function sectionOf(e: Entry) {
	return e.id.includes('/') ? e.id.split('/')[0] : undefined;
}

export function readingMinutes(body = '') {
	const words = body.replace(/```[\s\S]*?```/g, ' ').split(/\s+/).filter(Boolean).length;
	return Math.max(1, Math.round(words / 200));
}

export function dayLabel(day?: number) {
	return day ? `Day ${String(day).padStart(2, '0')}` : undefined;
}

export function formatDate(d?: Date) {
	return d?.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' });
}

export const resourceIcons: Record<string, string> = {
	video: '▶',
	article: '📝',
	paper: '📄',
	docs: '📘',
	course: '🎓',
	repo: '⌥',
	book: '📚',
	other: '🔗',
};
