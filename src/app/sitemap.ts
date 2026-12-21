import type { MetadataRoute } from 'next';
import { getAppUrl } from '@/lib/app-url';
import {
	type FullLocale,
	homePath,
	LOCALES,
	languageAlternates,
	localiseHref,
	PATHS,
	STATIC_PAIRS,
} from '@/lib/locale';
import { newestUpdate, topics } from '@/topics/registry';

const FULL: readonly FullLocale[] = ['de', 'en'];

// Every address in every language, each with its counterparts. Only the topics and the guide indexes carry the
// date of their last update; the other pages have no known date. No priority or changefreq: Google ignores them.
export default function sitemap(): MetadataRoute.Sitemap {
	const site = getAppUrl();
	const entry = (path: string, updated?: string): MetadataRoute.Sitemap[number] => {
		const languages = Object.entries(languageAlternates(path) ?? {});
		return {
			url: `${site}${path}`,
			...(updated ? { lastModified: new Date(updated) } : {}),
			...(languages.length > 0
				? {
						alternates: {
							languages: Object.fromEntries(languages.map(([l, p]) => [l, `${site}${p}`])),
						},
					}
				: {}),
		};
	};
	return [
		...LOCALES.map((locale) => entry(homePath(locale))),
		...FULL.flatMap((locale, i) => [
			...STATIC_PAIRS.map((pair) => pair[i] as string).map((path) =>
				entry(path, path === PATHS[locale].guides ? newestUpdate(topics(locale)) : undefined),
			),
			...Object.entries(topics(locale)).map(([slug, { updated }]) =>
				entry(localiseHref(locale, `/${slug}`), updated),
			),
		]),
	];
}
