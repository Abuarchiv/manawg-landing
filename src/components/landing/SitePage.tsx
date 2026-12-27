import { fullLocale, LANGUAGES } from '@/lib/locale';
import { useDict } from './dict';

/** A link to another page of the site; it says so when that page is in English and this one is not. */
export function SitePage({
	href,
	className,
	children,
}: {
	href: string;
	className?: string | undefined;
	children: string;
}) {
	const { locale } = useDict();
	const foreign = fullLocale(locale) !== locale;
	return (
		<a href={href} className={className} hrefLang={foreign ? LANGUAGES.en.lang : undefined}>
			{children}
			{foreign && '\u00a0(EN)'}
		</a>
	);
}
