import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { JsonLd } from '@/components/JsonLd';
import { LanguageHint } from '@/components/LanguageHint';
import { Telemetry } from '@/components/Telemetry';
import { HOME_COPY } from '@/content/home';
import { getAppUrl } from '@/lib/app-url';
import { homePath, LANGUAGES, LOCALES, type Locale } from '@/lib/locale';
import { pageMetadata } from '@/lib/page-metadata';
import { schemaIds } from '@/lib/schema-ids';

// The root layout, one per language tree: German, English, and the languages with a home page only.

const appUrl = getAppUrl();
const ids = schemaIds();

function organizationSchema(locale: Locale) {
	return {
		'@context': 'https://schema.org',
		'@type': 'Organization',
		'@id': ids.organisation,
		name: 'ManaWG',
		url: ids.site,
		logo: { '@type': 'ImageObject', url: `${appUrl}/icon-512.png`, width: 512, height: 512 },
		image: `${appUrl}/og-de.jpg`,
		description: HOME_COPY[locale].meta.description,
		email: 'info@manawg.com',
		contactPoint: {
			'@type': 'ContactPoint',
			contactType: 'customer support',
			email: 'info@manawg.com',
			availableLanguage: ['de', 'en'],
		},
		// Operator named in the legal notice
		founder: { '@type': 'Person', name: 'Abubakar Abditube' },
		sameAs: ['https://github.com/Abuarchiv/manawg', 'https://github.com/Abuarchiv/manawg-landing'],
	};
}

const webSiteSchema = {
	'@context': 'https://schema.org',
	'@type': 'WebSite',
	'@id': ids.website,
	name: 'ManaWG',
	alternateName: ['Mana WG', 'ManaWG App'],
	url: ids.site,
	inLanguage: LOCALES.map((l) => LANGUAGES[l].tag),
	publisher: { '@id': ids.organisation },
};

export function siteMetadata(locale: Locale): Metadata {
	const { title, description } = HOME_COPY[locale].meta;
	const path = homePath(locale);
	return {
		metadataBase: new URL(appUrl),
		...pageMetadata({
			locale,
			path,
			title,
			description,
		}),
		authors: [{ name: 'ManaWG' }],
		applicationName: 'ManaWG',
		robots: { index: true, follow: true },
		// Deliberately no manifest: manawg.com is the marketing site, only app.manawg.com is installable.
		icons: {
			// ?v=2 forces search engines to reload the icons (Google keeps favicons for weeks)
			icon: [
				{ url: '/favicon.ico?v=2', sizes: '48x48' },
				{ url: '/favicon.svg?v=2', type: 'image/svg+xml' },
				{ url: '/favicon-96.png?v=2', sizes: '96x96', type: 'image/png' },
				{ url: '/icon-192.png?v=2', sizes: '192x192', type: 'image/png' },
				{ url: '/icon-512.png?v=2', sizes: '512x512', type: 'image/png' },
			],
			shortcut: '/favicon.ico?v=2',
			apple: { url: '/apple-touch-icon.png?v=2', sizes: '180x180' },
		},
		formatDetection: { telephone: false },
	};
}

export const siteViewport: Viewport = {
	width: 'device-width',
	initialScale: 1,
	viewportFit: 'cover',
	themeColor: '#fcfcfc',
	colorScheme: 'only light',
};

/** Preloads for the fonts of the first paint, then the two site-wide JSON-LD blocks. */
function SiteHead({ locale }: { locale: Locale }) {
	return (
		<head>
			{/* Request the fonts of the first paint (titles, running text) now, not after the CSS parse */}
			<link
				rel="preload"
				as="font"
				type="font/woff2"
				href="/fonts/newsreader-latin.woff2"
				crossOrigin="anonymous"
			/>
			<link
				rel="preload"
				as="font"
				type="font/woff2"
				href="/fonts/mona-sans-latin.woff2"
				crossOrigin="anonymous"
			/>
			<JsonLd data={organizationSchema(locale)} />
			<JsonLd data={webSiteSchema} />
		</head>
	);
}

export function SiteLayout({ locale, children }: { locale: Locale; children: ReactNode }) {
	return (
		<html lang={LANGUAGES[locale].lang} suppressHydrationWarning>
			<SiteHead locale={locale} />
			<body>
				{children}
				<LanguageHint />
				<Telemetry />
			</body>
		</html>
	);
}
