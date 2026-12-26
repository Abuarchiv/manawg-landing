'use client';

import { usePathname } from 'next/navigation';
import { useEffect } from 'react';
import { PLATES, plate, plateSrcSet } from '@/components/landing/film/plates';
import { SYSTEM } from '@/content/system';
import { type Locale, localeOfPath } from '@/lib/locale';
import { reportError } from '@/lib/telemetry';

export interface ErrorProps {
	error: Error & { digest?: string };
	reset: () => void;
}

/** A page that failed, in the look of the 404 page. */
export function ErrorPage({
	error,
	reset,
	locale,
	boundary,
}: ErrorProps & { locale: Locale; boundary: 'root' | 'global' }) {
	const t = SYSTEM[locale].error;
	const [w, h] = PLATES.lyre;
	useEffect(() => {
		console.error('[error]', error, { boundary });
		reportError(error);
	}, [error, boundary]);

	return (
		<main className="night box-border h-dvh min-h-[600px] overflow-hidden flex flex-col items-center justify-between gap-6 pt-[max(1.25rem,env(safe-area-inset-top))] text-center">
			<p className="m-0 inline-flex items-center gap-2.5 min-h-[44px]">
				<span className="mark h-5" />
				<span className="wordmark text-[17px]">ManaWG</span>
			</p>
			<div className="flex flex-col items-center px-5">
				<h1 className="font-display font-normal m-0 mb-5 text-[clamp(34px,5vw,80px)] leading-[1.04] tracking-[-0.02em] text-balance">
					{t.title}
				</h1>
				<p className="m-0 mb-7 max-w-[44ch] text-[17px] leading-[1.5]">{t.text}</p>
				{process.env.NODE_ENV === 'development' && (
					<pre className="mt-0 mb-7 text-xs max-w-2xl overflow-auto">{error.message}</pre>
				)}
				<button type="button" onClick={() => reset()} className="btn">
					{t.retry}
				</button>
			</div>
			<img
				src={plate('lyre', '-n-s')}
				srcSet={plateSrcSet('lyre', '-n')}
				sizes="(max-aspect-ratio: 4/5) 110vw, min(70vw, 80vh)"
				alt=""
				width={w}
				height={h}
				className="block h-auto min-h-0 object-contain object-bottom w-[min(70vw,80vh)] max-w-none -mb-[2vw] max-md:portrait:w-[110vw]"
			/>
		</main>
	);
}

/** Error boundary of the root layouts, in the language of the address. */
export default function ErrorView(props: ErrorProps) {
	return <ErrorPage {...props} locale={localeOfPath(usePathname())} boundary="root" />;
}
