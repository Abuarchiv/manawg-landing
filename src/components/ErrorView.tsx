'use client';

import { usePathname } from 'next/navigation';
import { useEffect } from 'react';
import { SYSTEM } from '@/content/system';
import { localeOfPath } from '@/lib/locale';
import { reportError } from '@/lib/telemetry';

/** Error boundary of the root layouts, in the language of the address. */
export default function ErrorView({
	error,
	reset,
}: {
	error: Error & { digest?: string };
	reset: () => void;
}) {
	const t = SYSTEM[localeOfPath(usePathname())].error;
	useEffect(() => {
		console.error('[error]', error, { boundary: 'root' });
		reportError(error);
	}, [error]);

	return (
		<div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-4">
			<h2 className="font-display font-normal text-[34px] leading-[1.08] tracking-[-0.015em] text-(--text)">
				{t.title}
			</h2>
			<p className="mt-2 text-(--text)">{t.text}</p>

			{process.env.NODE_ENV === 'development' && (
				<pre className="mt-4 text-xs text-(--text) max-w-2xl overflow-auto">{error.message}</pre>
			)}

			<button type="button" onClick={() => reset()} className="btn btn--line mt-6">
				{t.retry}
			</button>
		</div>
	);
}
