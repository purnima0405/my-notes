/**
 * Lightweight spaced-repetition tracking, stored in this browser's localStorage.
 * Each time you mark a note as revised, the next review is pushed further out.
 */
const KEY = 'my-notes:revisions';
const INTERVALS = [1, 3, 7, 14, 30, 60, 120]; // days until next review, by revision count
const DAY = 86_400_000;

interface Stored {
	count: number;
	last: number; // epoch ms
}

export interface Revision extends Stored {
	next: number;
	due: boolean;
}

function load(): Record<string, Stored> {
	try {
		return JSON.parse(localStorage.getItem(KEY) || '{}');
	} catch {
		return {};
	}
}

function save(data: Record<string, Stored>) {
	try {
		localStorage.setItem(KEY, JSON.stringify(data));
	} catch {
		/* storage unavailable (private mode) — ignore */
	}
}

export function getRevision(id: string): Revision | undefined {
	const s = load()[id];
	if (!s) return undefined;
	const next = s.last + INTERVALS[Math.min(s.count - 1, INTERVALS.length - 1)] * DAY;
	return { ...s, next, due: Date.now() >= next };
}

export function markRevised(id: string) {
	const data = load();
	const prev = data[id];
	data[id] = { count: (prev?.count ?? 0) + 1, last: Date.now() };
	save(data);
}

export function resetRevision(id: string) {
	const data = load();
	delete data[id];
	save(data);
}

const rel = (ms: number) => {
	const days = Math.round(ms / DAY);
	if (days === 0) return 'today';
	if (days === 1) return 'tomorrow';
	if (days === -1) return 'yesterday';
	return days > 0 ? `in ${days} days` : `${-days} days ago`;
};

export function describe(r?: Revision) {
	if (!r) return 'Not revised yet on this device.';
	const times = r.count === 1 ? 'once' : `${r.count} times`;
	return r.due
		? `Revised ${times}, last ${rel(r.last - Date.now())}. Due for review now.`
		: `Revised ${times}, last ${rel(r.last - Date.now())}. Next review ${rel(r.next - Date.now())}.`;
}
