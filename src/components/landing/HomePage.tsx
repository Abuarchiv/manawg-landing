import { HOME_COPY } from '@/content/home';
import { homeLinks } from '@/content/home/links';
import type { HomeCopy } from '@/content/home/types';
import type { Locale } from '@/lib/locale';
import { HomeSchemas } from './home-schemas';
import { Landing } from './Landing';

/** Keeps on one line what belongs together: "e-mail", and in Polish a word of one letter with the word after it. */
const typeset = (copy: HomeCopy, locale: Locale): HomeCopy =>
	JSON.parse(JSON.stringify(copy), (_, value) => {
		if (typeof value !== 'string') return value;
		const text = value.replace(/\b(e)-(?=mail|posta)/gi, '$1-\u2060');
		return locale === 'pl' ? text.replace(/(?<![\p{L}\d])([aiouwz]) /giu, '$1\u00a0') : text;
	});

/** The home page in one language. Only that language's copy travels to the browser. */
export function HomePage({ locale }: { locale: Locale }) {
	return (
		<>
			<HomeSchemas locale={locale} />
			<Landing home={{ ...typeset(HOME_COPY[locale], locale), locale, links: homeLinks(locale) }} />
		</>
	);
}
