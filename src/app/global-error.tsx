'use client';

import './globals.css';
import { useSyncExternalStore } from 'react';
import { ErrorPage, type ErrorProps } from '@/components/ErrorView';
import { LANGUAGES, type Locale, localeOfPath } from '@/lib/locale';

import { siteIcons } from '@/lib/site-icons';

const noSubscription = () => () => {};

export default function GlobalError(props: ErrorProps) {
	// The root layouts are gone when this renders, so the language comes from the path. The server
	// snapshot is German, which keeps hydration consistent; the client switches right after.
	const locale = useSyncExternalStore<Locale>(
		noSubscription,
		() => localeOfPath(location.pathname),
		() => 'de',
	);
	return (
		<html lang={LANGUAGES[locale].lang} suppressHydrationWarning>
			<head>
				<title>ManaWG</title>
				{siteIcons.icon.map(({ url, ...attributes }) => (
					<link key={url} rel="icon" href={url} {...attributes} />
				))}
				<link rel="apple-touch-icon" href={siteIcons.apple.url} sizes={siteIcons.apple.sizes} />
			</head>
			<body>
				<ErrorPage {...props} locale={locale} boundary="global" />
			</body>
		</html>
	);
}
