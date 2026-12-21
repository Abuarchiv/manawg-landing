'use client';

import { useEffect, useSyncExternalStore } from 'react';
import { SYSTEM } from '@/content/system';
import { LANGUAGES, type Locale, localeOfPath } from '@/lib/locale';
import { reportError } from '@/lib/telemetry';

const noSubscription = () => () => {};

export default function GlobalError({
	error,
	reset,
}: {
	error: Error & { digest?: string };
	reset: () => void;
}) {
	useEffect(() => {
		console.error('[error]', error, { boundary: 'global' });
		reportError(error);
	}, [error]);

	// The root layouts are gone when this renders, so the language comes from the path. The server
	// snapshot is German, which keeps hydration consistent; the client switches right after.
	const locale = useSyncExternalStore<Locale>(
		noSubscription,
		() => localeOfPath(location.pathname),
		() => 'de',
	);
	const t = SYSTEM[locale].error;
	return (
		<html lang={LANGUAGES[locale].lang} suppressHydrationWarning>
			<body
				style={{
					fontFamily: 'system-ui',
					padding: 32,
					textAlign: 'center',
					minHeight: '100dvh',
					display: 'flex',
					flexDirection: 'column',
					alignItems: 'center',
					justifyContent: 'center',
				}}
			>
				<h2 style={{ fontSize: 24, fontWeight: 600 }}>{t.title}</h2>
				<p style={{ marginTop: 8, opacity: 0.7 }}>{t.text}</p>
				<button
					type="button"
					onClick={() => reset()}
					style={{
						marginTop: 24,
						padding: '8px 16px',
						borderRadius: 8,
						border: '1px solid currentColor',
						cursor: 'pointer',
					}}
				>
					{t.retry}
				</button>
			</body>
		</html>
	);
}
