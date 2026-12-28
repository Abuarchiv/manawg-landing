import { fullLocale, type Locale, PATHS, SIGNUP_PATH } from '@/lib/locale';
import { LEGAL_PAGES } from '@/lib/page-metadata';

/** Where the buttons and footer links of the home page lead: paths in the app (for appUrl()) and pages of this site. */
export function homeLinks(locale: Locale) {
	const full = fullLocale(locale);
	return {
		create: SIGNUP_PATH,
		invite: '/signup',
		login: '/login',
		guides: PATHS[full].guides,
		android: PATHS[full].android,
		iphone: PATHS[full].iphone,
		legalNotice: LEGAL_PAGES.notice[full].path,
		privacy: LEGAL_PAGES.privacy[full].path,
		terms: LEGAL_PAGES.terms[full].path,
	};
}
