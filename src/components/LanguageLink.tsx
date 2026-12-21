'use client';

import type { ReactNode } from 'react';
import { localeCookie } from '@/lib/language';
import { LANGUAGES, type Locale } from '@/lib/locale';

/**
 * Link to the same page in another language. A plain anchor on purpose: every language has a root layout of its
 * own, so a full document load is intended. The click stores the choice, so the proxy keeps the visitor on the
 * chosen language even when the browser sends no Referer.
 */
export function LanguageLink({
	to,
	href,
	className,
	children = LANGUAGES[to].name,
}: {
	/** Language the link leads to. */
	to: Locale;
	href: string;
	className?: string | undefined;
	children?: ReactNode;
}) {
	return (
		<a
			href={href}
			hrefLang={LANGUAGES[to].lang}
			lang={LANGUAGES[to].lang}
			data-lang-link=""
			onClick={() => chooseLocale(to)}
			className={className}
		>
			{children}
		</a>
	);
}

/** Stores the language as the visitor's own choice. */
function chooseLocale(locale: Locale) {
	// biome-ignore lint/suspicious/noDocumentCookie: Firefox has no Cookie Store API.
	document.cookie = localeCookie(locale, location.protocol === 'https:');
}
