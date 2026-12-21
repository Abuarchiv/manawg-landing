// Which language a visitor sees. The German addresses are the site's default: whoever arrives there from outside
// with a system in another language is sent to the same page in that language, once, by the proxy. An address in
// a language of its own is never redirected; there the page offers the visitor's language instead
// (components/LanguageHint.tsx). A choice made by hand beats the system from then on.
// Same rule as app.manawg.com: the first supported language wins, English when the system only names languages
// we do not offer.

import { isLocale, type Locale, localeOfPath, pageLanguages } from './locale.ts';

export const LOCALE_COOKIE = 'manawg_locale';
export const LOCALE_COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

/** The cookie that stores a choice made in the browser. */
export function localeCookie(locale: Locale, secure: boolean): string {
	return `${LOCALE_COOKIE}=${locale}; Path=/; Max-Age=${LOCALE_COOKIE_MAX_AGE}; SameSite=Lax${secure ? '; Secure' : ''}`;
}

/** Crawlers and link previews keep the URL they asked for, so every page stays indexable in its language.
 *  "Googlebot/2.1" is one, a phone named "Cubot P50" is not. */
const BOT =
	/bot(?![\w ])|crawl|spider|slurp|preview|facebookexternalhit|whatsapp|telegram|lighthouse|headless/i;

/** The best of the languages on offer for an Accept-Language header (or navigator.languages, joined). */
export function preferredLocale(
	header: string | null | undefined,
	offered: readonly Locale[],
): Locale | null {
	if (!header) return null;
	const entries = header.split(',').map((part) => {
		const [tag = '', ...params] = part.trim().split(';');
		const q = params.map((p) => p.trim().toLowerCase()).find((p) => p.startsWith('q='));
		return {
			language: tag.trim().toLowerCase().split('-')[0] ?? '',
			q: q ? Number(q.slice(2)) : 1,
		};
	});
	const ranked = entries.filter(({ q }) => q > 0).sort((a, b) => b.q - a.q);
	const match = ranked.map(({ language }) => language).find((l) => offered.some((o) => o === l));
	if (isLocale(match)) return match;
	const namesLanguage = ranked.some(({ language }) => /^[a-z]{2,3}$/.test(language));
	const refusesEnglish = entries.some(({ language, q }) => language === 'en' && q === 0);
	return namesLanguage && !refusesEnglish && offered.includes('en') ? 'en' : null;
}

export function languageDecision(req: {
	path: string;
	cookie: string | undefined;
	acceptLanguage: string | null;
	userAgent: string | null;
	referer: string | null;
	origin: string;
}): { redirect?: string; remember?: Locale } {
	const pages = pageLanguages(req.path);
	const offered = Object.keys(pages) as Locale[];
	if (offered.length < 2) return {};
	const here = localeOfPath(req.path);

	let from: string | null = null;
	try {
		const ref = req.referer ? new URL(req.referer) : null;
		if (ref?.origin === req.origin) from = ref.pathname;
	} catch {}
	// Inside the site nothing moves; arriving from the same page in another language is the language menu.
	if (from !== null)
		return from !== req.path && Object.values(pages).includes(from) ? { remember: here } : {};

	if (here !== 'de') return {};
	if (req.userAgent && BOT.test(req.userAgent)) return {};
	const chosen = isLocale(req.cookie) ? req.cookie : null;
	// A page without the chosen language falls back to English, like the system language does
	const wanted = preferredLocale(chosen ?? req.acceptLanguage, offered);
	const to = wanted && wanted !== here ? pages[wanted] : undefined;
	return to ? { redirect: to } : {};
}
