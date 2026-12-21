import { HOME_COPY } from '@/content/home';
import { homeLinks } from '@/content/home/links';
import type { Locale } from '@/lib/locale';
import { HomeSchemas } from './home-schemas';
import { Landing } from './Landing';

/** The home page in one language. Only that language's copy travels to the browser. */
export function HomePage({ locale }: { locale: Locale }) {
	return (
		<>
			<HomeSchemas locale={locale} />
			<Landing home={{ ...HOME_COPY[locale], locale, links: homeLinks(locale) }} />
		</>
	);
}
