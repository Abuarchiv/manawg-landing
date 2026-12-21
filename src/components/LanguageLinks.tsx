import { type Locale, localeOfPath, pageLanguages } from '@/lib/locale';
import { LanguageLink } from './LanguageLink';

/** The page in every other language it exists in, each named in its own language. */
export function LanguageLinks({
	path,
	className,
}: {
	path: string;
	className?: string | undefined;
}) {
	const here = localeOfPath(path);
	return (Object.entries(pageLanguages(path)) as [Locale, string][])
		.filter(([locale]) => locale !== here)
		.map(([locale, href]) => (
			<LanguageLink key={locale} to={locale} href={href} className={className} />
		));
}
