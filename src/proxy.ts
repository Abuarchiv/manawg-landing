import { type NextRequest, NextResponse } from 'next/server';
import { LOCALE_COOKIE, LOCALE_COOKIE_MAX_AGE, languageDecision } from '@/lib/language';
import { contentSecurityPolicy } from '@/lib/security-headers';

/**
 * CSP for pages this site actually renders itself. /wg, /neu and
 * /offline redirect to app.manawg.com (see next.config.ts), and
 * /.well-known is rewritten there — the matcher below excludes all of
 * these so this proxy never sets a landing-only CSP header on a
 * response that's about to leave this origin anyway.
 *
 * It also picks the language on arrival (src/lib/language.ts): a visitor from outside whose
 * system prefers another language is sent to that language's page, and the language menu stores the choice.
 * Next writes the Vary header of a prerendered page itself, so a shared cache in front of the site has to be
 * told that the German addresses vary by Accept-Language and Cookie.
 */
export function proxy(req: NextRequest): NextResponse {
	const language =
		req.method === 'GET'
			? languageDecision({
					path: req.nextUrl.pathname,
					cookie: req.cookies.get(LOCALE_COOKIE)?.value,
					acceptLanguage: req.headers.get('accept-language'),
					userAgent: req.headers.get('user-agent'),
					referer: req.headers.get('referer'),
					origin: req.nextUrl.origin,
				})
			: {};
	if (language.redirect) {
		const url = req.nextUrl.clone();
		url.pathname = language.redirect;
		const res = NextResponse.redirect(url, 307);
		res.headers.set('Cache-Control', 'private, no-store');
		res.headers.set('Vary', 'Accept-Language, Cookie');
		return res;
	}

	const csp = contentSecurityPolicy();
	const requestHeaders = new Headers(req.headers);
	requestHeaders.set('Content-Security-Policy', csp);

	const res = NextResponse.next({
		request: {
			headers: requestHeaders,
		},
	});
	res.headers.set('Content-Security-Policy', csp);
	if (language.remember) {
		res.cookies.set(LOCALE_COOKIE, language.remember, {
			path: '/',
			maxAge: LOCALE_COOKIE_MAX_AGE,
			sameSite: 'lax',
			secure: req.nextUrl.protocol === 'https:',
		});
	}
	return res;
}

export const config = {
	matcher: [
		// Segment-exact: /wg-app, /wg-kasse etc. are pages of their own and get the CSP; only /wg, /neu, /offline and their subpaths do not.
		'/((?!(?:wg|neu|offline)(?:/|$)|\\.well-known|_next/static|_next/image|.*\\..*).*)',
	],
};
