import { fullLocale, type Locale, PATHS } from '@/lib/locale';
import { LEGAL_PAGES } from '@/lib/page-metadata';

/** Where the buttons and footer links of the home page lead: paths in the app (for appUrl()) and pages of this site. */
export function homeLinks(locale: Locale) {
	const full = fullLocale(locale);
	return {
		create: PATHS[full].signup,
		invite: '/signup',
		login: '/login',
		/** The app itself, behind the button of the way onto a phone. */
		open: '/?source=landing-install',
		guides: PATHS[full].guides,
		legalNotice: LEGAL_PAGES.notice[full].path,
		privacy: LEGAL_PAGES.privacy[full].path,
		terms: LEGAL_PAGES.terms[full].path,
	};
}
