import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { docsSchema } from '@astrojs/starlight/schema';
import { notesLoader } from './lib/html-notes-loader';

const resource = z.object({
	title: z.string(),
	url: z.string(),
	/** video | article | paper | docs | course | repo | book | other */
	type: z.enum(['video', 'article', 'paper', 'docs', 'course', 'repo', 'book', 'other']).catch('other').default('article'),
	note: z.string().optional(),
});

export const collections = {
	docs: defineCollection({
		loader: notesLoader(),
		schema: docsSchema({
			extend: z.object({
				/** Optional "Day N" number (counted per notebook). */
				day: z.number().int().positive().optional(),
				/** Date you learned / wrote it. */
				date: z.coerce.date().optional(),
				tags: z.array(z.string()).default([]),
				resources: z.array(resource).default([]),
				/** Only used on a notebook's index page to order notebooks. */
				sectionOrder: z.number().optional(),
				/** Short name shown on the home page tile (defaults to the title without "Notes"). */
				shortTitle: z.string().optional(),
				/** Set automatically for standalone .html notes. */
				htmlSrc: z.string().optional(),
			}),
		}),
	}),
};
