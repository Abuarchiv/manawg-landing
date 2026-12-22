'use client';

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { SYSTEM } from '@/content/system';
import { LOCALE_COOKIE, preferredLocale } from '@/lib/language';
import { LANGUAGES, type Locale, localeOfPath, pageLanguages } from '@/lib/locale';
import s from './LanguageHint.module.css';
import { LanguageLink } from './LanguageLink';

/** Set when the offer is closed, until the browser is. Not the language cookie: whoever closes the offer has not
 *  asked for the language of this page, and must not be sent to it from then on. */
const CLOSED = 'manawg_hint=closed';

/**
 * Offers the page in the visitor's own language, in that language. Only the German addresses redirect on arrival
 * (src/lib/language.ts); whoever follows a link to another language gets this slip of paper instead, until they
 * follow it, close it or choose a language in the footer. A text page says with data-hint where it may lie, so that it
 * covers no line of the text; anywhere else it lies at the foot of the window.
 */
export function LanguageHint() {
	const [offer, setOffer] = useState<{ to: Locale; href: string } | null>(null);
	useEffect(() => {
		if ([`${LOCALE_COOKIE}=`, CLOSED].some((c) => document.cookie.includes(c))) return;
		// The demo fills the window: the slip would lie on the app, and its header links the other language
		if (location.pathname.endsWith('/demo')) return;
		const pages = pageLanguages(location.pathname);
		const here = localeOfPath(location.pathname);
		const to = preferredLocale(navigator.languages.join(), Object.keys(pages) as Locale[]);
		const href = to && pages[to];
		if (href && to !== here) setOffer({ to, href });
	}, []);
	if (!offer) return null;
	const { text, go, close } = SYSTEM[offer.to].hint;
	return createPortal(
		<aside className={s.hint} lang={LANGUAGES[offer.to].lang} aria-label={text}>
			<p>{text}</p>
			<LanguageLink to={offer.to} href={offer.href} className="btn btn--small">
				{go}
			</LanguageLink>
			<button
				type="button"
				onClick={() => {
					// biome-ignore lint/suspicious/noDocumentCookie: Cookie Store is missing in older browsers
					document.cookie = `${CLOSED}; Path=/; SameSite=Lax`;
					setOffer(null);
				}}
			>
				{close}
			</button>
		</aside>,
		document.querySelector('[data-hint]') ?? document.body,
	);
}
