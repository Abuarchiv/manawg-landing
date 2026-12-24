import { type FullLocale, toEnglishSlug, toGermanSlug } from '../lib/locale.ts';
import { TOPICS_DE } from './de/index.ts';
import { UI_DE } from './de/ui.ts';
import { TOPICS_EN } from './en/index.ts';
import { UI_EN } from './en/ui.ts';
import { GROUPS, relatedSlugs } from './groups.ts';
import type { Topic } from './types.ts';

type GroupId = (typeof GROUPS)[number]['id'];

export const ui = (locale: FullLocale) => (locale === 'de' ? UI_DE : UI_EN);

/** All topic pages of a language, keyed by that language's slug. */
export const topics = (locale: FullLocale): Record<string, Topic> =>
	locale === 'de' ? TOPICS_DE : TOPICS_EN;

export const germanSlug = (locale: FullLocale, slug: string) =>
	locale === 'de' ? slug : (toGermanSlug(slug) ?? slug);

/** Group of a topic (looked up through the German slug), or undefined. */
export const groupOf = (locale: FullLocale, slug: string) =>
	GROUPS.find((g) => g.slugs.includes(germanSlug(locale, slug)));

export const groupName = (locale: FullLocale, id: GroupId): string => ui(locale).groupNames[id];

/** Three related slugs. English mirrors German `relatedSlugs()` through the slug map. */
export function related(locale: FullLocale, slug: string): string[] {
	const de = relatedSlugs(germanSlug(locale, slug));
	return locale === 'de' ? de : de.map((s) => toEnglishSlug(s) ?? s);
}

/** Latest update date (YYYY-MM-DD) of a set of pages; ISO dates sort as strings. */
export const newestUpdate = (pages: Record<string, { updated: string }>): string =>
	Object.values(pages)
		.map((t) => t.updated)
		.sort()
		.at(-1) ?? '';
