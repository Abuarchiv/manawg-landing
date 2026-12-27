import type { NextConfig } from 'next';
import { APP_ORIGIN } from './src/lib/app-origin';
import { HOME_ONLY } from './src/lib/locale';

// HSTS and upgrade-insecure-requests only on Vercel (https). A local production start over http would
// otherwise be unreachable for WebKit/Chrome on devices (subresources get upgraded to https).
const hsts = process.env.VERCEL
	? [{ key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' }]
	: [];
const securityHeaders = [
	...hsts,
	{ key: 'X-Content-Type-Options', value: 'nosniff' },
	{ key: 'X-Frame-Options', value: 'DENY' },
	{ key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
	{
		key: 'Permissions-Policy',
		value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
	},
	{ key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
	{ key: 'X-DNS-Prefetch-Control', value: 'on' },
];

const demoCsp = [
	"default-src 'self'",
	"script-src 'self' 'unsafe-inline'",
	"style-src 'self' 'unsafe-inline'",
	"img-src 'self' data: blob:",
	"font-src 'self' data:",
	"connect-src 'self'",
	"frame-ancestors 'self'",
	"base-uri 'self'",
	"form-action 'none'",
	"object-src 'none'",
].join('; ');
const publicCache = 'public, max-age=86400, stale-while-revalidate=604800';

// manawg.com is the marketing site only. The app lives on its own origin
// (app.manawg.com) so that installing the PWA opens the app, not this site.
// Old app paths redirect (308) instead of returning 404, so existing links and
// bookmarks keep working and search engines drop the old URLs.
// The origin lives in src/lib/app-origin.ts so the redirects, the sitemap and
// the in-page links cannot drift apart.

const nextConfig: NextConfig = {
	env: { NEXT_PUBLIC_RELEASE: process.env.VERCEL_GIT_COMMIT_SHA ?? 'local' },
	// The site is open source, so public source maps reveal nothing new; Sentry reads them to resolve stack traces.
	productionBrowserSourceMaps: true,
	distDir: process.env.NEXT_DIST_DIR ?? '.next',
	// no generated AGENTS.md in the repo root on dev start
	agentRules: false,
	devIndicators: false,
	async headers() {
		// The last rule with the same key wins: only the app's demo document may be embedded, by /demo.
		return [
			{ source: '/:path*', headers: securityHeaders },
			{
				source: '/app-demo/:path*',
				headers: [
					{ key: 'X-Frame-Options', value: 'SAMEORIGIN' },
					{ key: 'X-Robots-Tag', value: 'noindex' },
					// No hash in the names: always revalidate so the pages, demo.js and the chunks match.
					{ key: 'Cache-Control', value: 'public, max-age=0, must-revalidate' },
				],
			},
			{
				source: '/app-demo/_next/:path*',
				headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }],
			},
			...['/app-demo/things/:path*', '/app-demo/entry/:path*'].map((source) => ({
				source,
				headers: [{ key: 'Cache-Control', value: publicCache }],
			})),
			// The demo document sits outside the proxy (dot in the path), so it gets its own CSP here.
			{
				source: '/app-demo/:lang/index.html',
				headers: [{ key: 'Content-Security-Policy', value: demoCsp }],
			},
			// Files from public without a hash in the name: fresh for one day, then revalidated in the background.
			...[
				'/icon-512.png',
				'/og-:locale.jpg',
				'/apple-touch-icon.png',
				'/show/:path*',
				'/manawg-mark-white-240.webp',
				'/manawg-mark-white.png',
				'/favicon-96.png',
				'/icon-192.png',
			].map((source) => ({ source, headers: [{ key: 'Cache-Control', value: publicCache }] })),
			// The plates carry a hash of their file in the address (film/plates.ts).
			{
				source: '/film/:path*',
				headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }],
			},
			// Fonts never change under the same name: cache for one year. A new font file means a new file name.
			{
				source: '/fonts/:path*',
				headers: [
					{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' },
					// Google listed the font files as "pages" in the index report; they must never enter search.
					{ key: 'X-Robots-Tag', value: 'noindex' },
				],
			},
		];
	},
	experimental: {
		// Has its own switch next to agentRules, else next dev still writes an AGENTS.md.
		agentUpgrade: false,
		globalNotFound: true,
		inlineCss: true,
	},
	async redirects() {
		return [
			{ source: `/home/:locale(${HOME_ONLY.join('|')})`, destination: '/:locale', permanent: true },
			// A frame reloaded inside the demo starts over; the address in it belongs to the app's router.
			{ source: '/app-demo/wg/:path*', destination: '/app-demo/de/index.html', permanent: false },
			{ source: '/wg', destination: `${APP_ORIGIN}/login`, permanent: true },
			{ source: '/wg/:path*', destination: `${APP_ORIGIN}/wg/:path*`, permanent: true },
			{ source: '/neu', destination: `${APP_ORIGIN}/login`, permanent: true },
			{ source: '/offline', destination: `${APP_ORIGIN}/offline`, permanent: true },
		];
	},
	async rewrites() {
		return [
			// The home page in the languages without further pages, see src/app/(intl)
			{ source: `/:locale(${HOME_ONLY.join('|')})`, destination: '/home/:locale' },
			// Domain-association files must be served from the apex domain the
			// native apps claim, so these stay proxied rather than redirected —
			// a redirect would break association.
			{ source: '/.well-known/:path*', destination: `${APP_ORIGIN}/.well-known/:path*` },
		];
	},
};

export default nextConfig;
