import type { Metadata } from 'next';
import { HOME_COPY } from '@/content/home';
import {
	type FullLocale,
	fullLocale,
	isLocale,
	LANGUAGES,
	type Locale,
	languageAlternates,
	PATHS,
} from '@/lib/locale';

/**
 * Title, description, alternates, Open Graph and Twitter card of a page. Next replaces these
 * objects instead of merging them with the layout's, so every page needs all of them: a missing
 * field falls back to the home page (og:url, twitter:title) or drops the feed link.
 */
export function pageMetadata({
	locale,
	path,
	title,
	description,
	// A still of the opening of the home page in this language
	image = { url: `/og-${locale}.jpg`, alt: HOME_COPY[locale].meta.imageAlt },
	article,
}: {
	locale: Locale;
	path: string;
	title: string;
	description: string;
	image?: { url: string; alt: string };
	/** Publication and update time; makes og:type "article". */
	article?: { publishedTime: string; modifiedTime: string };
}): Metadata {
	const languages = languageAlternates(path);
	return {
		title,
		description,
		alternates: {
			canonical: path,
			...(languages ? { languages } : {}),
			types: { 'application/atom+xml': PATHS[fullLocale(locale)].feed },
		},
		openGraph: {
			title,
			description,
			url: path,
			siteName: 'ManaWG',
			locale: LANGUAGES[locale].og,
			alternateLocale: Object.keys(languages ?? {})
				.filter(isLocale)
				.filter((l) => l !== locale)
				.map((l) => LANGUAGES[l].og),
			...(article ? { type: 'article', ...article } : { type: 'website' }),
			images: [{ url: image.url, width: 1200, height: 630, alt: image.alt }],
		},
		twitter: { title, description, images: [image.url] },
	};
}

export type LegalPageId = 'notice' | 'privacy' | 'terms';

/** The three legal pages per language: path and short name (footer links). */
export const LEGAL_PAGES: Record<
	LegalPageId,
	Record<FullLocale, { path: string; name: string }>
> = {
	notice: {
		de: { path: '/impressum', name: 'Impressum' },
		en: { path: '/en/legal-notice', name: 'Legal notice' },
	},
	privacy: {
		de: { path: '/datenschutz', name: 'Datenschutz' },
		en: { path: '/en/privacy', name: 'Privacy policy' },
	},
	terms: {
		de: { path: '/agb', name: 'AGB' },
		en: { path: '/en/terms', name: 'Terms' },
	},
};

/** Metadata of a legal page, with the page in the other language as alternate. */
export function legalMetadata({
	locale,
	page,
	title,
	description,
}: {
	locale: FullLocale;
	page: LegalPageId;
	title: string;
	description: string;
}): Metadata {
	const { path } = LEGAL_PAGES[page][locale];
	return pageMetadata({
		locale,
		path,
		title,
		description,
	});
}
