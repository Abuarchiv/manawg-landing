// The one register of languages. Detection (language.ts), addresses, hreflang, sitemap, metadata and the language
// menu all read it. To add a language: one entry in LANGUAGES, its copy in src/content/home and
// src/content/system.ts, and its preview picture public/og-<locale>.jpg.

/** name: in the language itself. lang: <html lang>. tag: full BCP 47 tag for Intl and JSON-LD. og: og:locale. */
export const LANGUAGES = {
	de: { name: 'Deutsch', lang: 'de', tag: 'de-DE', og: 'de_DE' },
	en: { name: 'English', lang: 'en-GB', tag: 'en-GB', og: 'en_GB' },
	es: { name: 'Español', lang: 'es', tag: 'es-ES', og: 'es_ES' },
	fr: { name: 'Français', lang: 'fr', tag: 'fr-FR', og: 'fr_FR' },
	it: { name: 'Italiano', lang: 'it', tag: 'it-IT', og: 'it_IT' },
	nl: { name: 'Nederlands', lang: 'nl', tag: 'nl-NL', og: 'nl_NL' },
	pl: { name: 'Polski', lang: 'pl', tag: 'pl-PL', og: 'pl_PL' },
	pt: { name: 'Português', lang: 'pt-PT', tag: 'pt-PT', og: 'pt_PT' },
	tr: { name: 'Türkçe', lang: 'tr', tag: 'tr-TR', og: 'tr_TR' },
} as const;

export type Locale = keyof typeof LANGUAGES;
export const LOCALES = Object.keys(LANGUAGES) as Locale[];
export const isLocale = (value: unknown): value is Locale =>
	typeof value === 'string' && Object.hasOwn(LANGUAGES, value);

/** Languages with guides, calculators, demo and legal pages. The others have the home page and link to English for the rest. */
export type FullLocale = 'de' | 'en';
/** The language of everything beyond the home page. */
export const fullLocale = (locale: Locale): FullLocale => (locale === 'de' ? 'de' : 'en');

/** Languages that have the home page only; it is rendered by app/(intl). */
export const HOME_ONLY = LOCALES.filter((l) => l !== 'de' && l !== 'en');

/** Languages of the app demo in public/app-demo. The app itself has every language in LANGUAGES. */
export const DEMO_LOCALES: readonly Locale[] = ['de', 'en', 'es'];

/** German is the site's default and has no prefix. */
export const homePath = (locale: Locale): string => (locale === 'de' ? '/' : `/${locale}`);

/** Language of an address: its first segment if that names one, else German. */
export function localeOfPath(path: string): Locale {
	const first = path.split('/')[1];
	return isLocale(first) ? first : 'de';
}

/** Path in the app, for appUrl(). */
export const SIGNUP_PATH = '/signup?action=create';

/** Paths of this site linked from several places. */
export const PATHS = {
	de: {
		guides: '/ratgeber',
		about: '/ueber-manawg',
		android: '/android',
		/** The page that describes the way onto the home screen. */
		iphone: '/wg-app',
		feed: '/feed.xml',
	},
	en: {
		guides: '/en/guides',
		about: '/en/about-manawg',
		android: '/en/android',
		iphone: '/en/flat-share-app',
		feed: '/en/feed.xml',
	},
} as const;

/** Pages besides the home page and the topics, as [German path, English path]. */
export const STATIC_PAIRS: ReadonlyArray<readonly [de: string, en: string]> = [
	['/demo', '/en/demo'],
	['/ratgeber', '/en/guides'],
	['/impressum', '/en/legal-notice'],
	['/datenschutz', '/en/privacy'],
	['/agb', '/en/terms'],
];

/** German topic slug to English topic slug. A bijection; the keys are the German topics with an English page (guest posts are German only). */
export const TOPIC_SLUG_EN: Readonly<Record<string, string>> = {
	'wg-app': 'flat-share-app',
	putzplan: 'cleaning-rota',
	'wg-kasse': 'shared-expenses',
	einkaufsliste: 'shopping-list',
	'beste-wg-app': 'best-flat-share-app',
	'splitwise-alternative': 'splitwise-alternative',
	'splid-alternative': 'splid-alternative',
	'flatastic-alternative': 'flatastic-alternative',
	'tricount-alternative': 'tricount-alternative',
	'ourhome-alternative': 'ourhome-alternative',
	faq: 'faq',
	'ueber-manawg': 'about-manawg',
	'wg-kosten-aufteilen': 'split-flat-costs',
	'wg-miete-rechner': 'rent-split-calculator',
	'wg-nebenkosten': 'utilities-and-internet',
	'rundfunkbeitrag-wg': 'rundfunkbeitrag-shared-flat',
	'wg-haushaltskasse': 'household-kitty',
	'schulden-mitbewohner': 'flatmate-debts',
	'wer-schuldet-wem-rechner': 'who-owes-whom-calculator',
	'nebenkosten-tagesgenau-rechner': 'split-bill-by-days-calculator',
	'splitwise-splid-wechseln': 'switch-from-splitwise-or-splid',
	'splitwise-kostenlos': 'splitwise-free-limit',
	'wg-einkauf-organisieren': 'organise-flat-shopping',
	'mitbewohner-finden': 'find-a-flatmate',
	'putzplan-erstellen': 'make-a-cleaning-rota',
	'putzplan-vorlage': 'cleaning-rota-template',
	'wg-regeln': 'house-rules',
	'wg-streit-loesen': 'flatmate-conflict',
	'wg-abwesenheit-urlaub': 'holidays-and-time-away',
	'wg-casting-fragen': 'wg-casting-questions',
	'wg-zwischenmiete': 'subletting-a-room',
	'wg-gruenden-checkliste': 'start-a-flat-share',
	'wg-mietvertrag': 'flat-share-tenancy-agreement',
	'wg-einzug-checkliste': 'moving-in-checklist',
	'wg-anmeldung': 'anmeldung-shared-flat',
	'wg-kaution': 'flat-share-deposit',
	'wg-abkuerzungen': 'german-flat-share-glossary',
	'mitbewohner-kuendigen': 'asking-a-flatmate-to-leave',
	'wg-zimmer-kuendigen': 'give-notice-on-a-room',
	'wg-auszug-checkliste': 'moving-out-checklist',
	'open-source-wg-app': 'open-source-flat-share-app',
	'open-source-splitwise-alternativen': 'open-source-splitwise-alternatives',
	'putzplan-selbst-hosten': 'self-hosted-chore-tracker',
	'ki-assistent': 'ai-assistant',
	android: 'android',
	'wg-kosten-teilen-app': 'app-to-split-flat-costs',
	'putzplan-wg-app-kostenlos': 'free-cleaning-rota-app',
};

const EN_TO_DE: Readonly<Record<string, string>> = Object.fromEntries(
	Object.entries(TOPIC_SLUG_EN).map(([de, en]) => [en, de]),
);

export const toEnglishSlug = (de: string): string | undefined => TOPIC_SLUG_EN[de];
export const toGermanSlug = (en: string): string | undefined => EN_TO_DE[en];

/** Prefix an internal data link: de unchanged, en '/' -> '/en', '/x' -> '/en/x'. */
export function localiseHref(locale: FullLocale, href: string): string {
	if (locale === 'de') return href;
	return href === '/' ? '/en' : `/en${href}`;
}

/** The same page in every language it exists in, keyed by language; empty for an unknown path. */
export function pageLanguages(path: string): Partial<Record<Locale, string>> {
	if (LOCALES.some((l) => homePath(l) === path))
		return Object.fromEntries(LOCALES.map((l) => [l, homePath(l)]));
	const pair = STATIC_PAIRS.find((p) => p.includes(path));
	if (pair) return { de: pair[0], en: pair[1] };
	const de = path.startsWith('/en/') ? toGermanSlug(path.slice(4)) : path.slice(1);
	const en = de && toEnglishSlug(de);
	return en ? { de: `/${de}`, en: `/en/${en}` } : {};
}

/** alternates.languages (hreflang) of a page; undefined if it exists in one language only. The default is the
 *  German address, which sends a visitor on to their own language. */
export function languageAlternates(path: string): Record<string, string> | undefined {
	const pages = pageLanguages(path);
	return pages.de && pages.en ? { ...pages, 'x-default': pages.de } : undefined;
}
