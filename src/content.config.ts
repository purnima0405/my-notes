import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { docsLoader } from '@astrojs/starlight/loaders';
import { docsSchema } from '@astrojs/starlight/schema';

const resource = z.object({
	title: z.string(),
	url: z.string(),
	/** video | article | paper | docs | course | repo | book | other */
	type: z.enum(['video', 'article', 'paper', 'docs', 'course', 'repo', 'book', 'other']).default('article'),
	note: z.string().optional(),
});

export const collections = {
	docs: defineCollection({
		loader: docsLoader(),
		schema: docsSchema({
			extend: z.object({
				/** Optional "Day N" number. */
				day: z.number().int().positive().optional(),
				/** Date you learned / wrote it. */
				date: z.coerce.date().optional(),
				tags: z.array(z.string()).default([]),
				resources: z.array(resource).default([]),
				/** Only used on a section's index.md to order sections in the sidebar. */
				sectionOrder: z.number().optional(),
			}),
		}),
	}),
};
