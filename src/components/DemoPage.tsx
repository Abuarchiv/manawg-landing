import Link from 'next/link';
import { LanguageLink } from '@/components/LanguageLink';
import { appUrl } from '@/lib/app-origin';
import type { Locale } from '@/lib/locale';

const TEXT = {
	de: {
		home: '/',
		frame: '/app-demo/index.html',
		other: '/en/demo',
		heading: 'WG-App-Demo ohne Anmeldung',
		example:
			'Sieh, wer „Blumen für den Balkon“ bezahlt hat und wer wem etwas schuldet – ohne Konto.',
		start:
			'Erstellt eure WG in der App und ladet eine Mitbewohnerin oder einen Mitbewohner per Link ein.',
		note: 'Beispieldaten',
		cta: 'WG erstellen',
		frameTitle: 'ManaWG-Demo mit Beispieldaten',
	},
	en: {
		home: '/en',
		frame: '/app-demo-en/index.html',
		other: '/demo',
		heading: 'Try the ManaWG demo',
		example: 'See who paid for “Flowers for the balcony” and who owes what, without an account.',
		start: 'Create your own flat in the app, then invite a flatmate with a link.',
		note: 'Sample data',
		cta: 'Create your flat',
		frameTitle: 'ManaWG demo with sample data',
	},
} as const;

const LINK =
	'inline-flex min-h-[44px] items-center whitespace-nowrap px-2 text-[12px] text-(--text-3) hover:text-(--text-2)';

/** The app on sample data, without an account: the recorded app in public/app-demo, in a phone-sized frame. */
export function DemoPage({ locale }: { locale: Locale }) {
	const t = TEXT[locale];
	return (
		<main id="main" className="flex h-dvh flex-col items-center">
			<header className="box-border flex w-full max-w-[430px] flex-none items-center justify-between gap-2 px-2">
				<Link href={t.home} prefetch={false} className={`${LINK} font-semibold text-(--text-1)`}>
					ManaWG
				</Link>
				<p className="min-w-0 truncate text-[12px] text-(--text-3)">{t.note}</p>
				<LanguageLink to={locale === 'de' ? 'en' : 'de'} href={t.other} className={LINK} />
				{/* Solid pill, the one primary action of the page; ::after keeps the 44 px touch target around the 32 px pill. */}
				<a
					href={appUrl(
						'/signup?action=create&utm_source=seo_demo&utm_medium=organic&utm_campaign=2026-12-14',
					)}
					data-cta="demo_create"
					className="relative inline-flex h-8 flex-none items-center whitespace-nowrap rounded-full bg-(--ink) px-2.5 text-[12px] font-semibold text-(--paper) no-underline after:absolute after:inset-x-0 after:-inset-y-[6px] after:content-['']"
				>
					{t.cta}
				</a>
			</header>
			<section className="box-border w-full max-w-[430px] flex-none px-4 py-2">
				<h1 className="mb-1 text-[20px] leading-tight font-semibold text-(--text-1)">
					{t.heading}
				</h1>
				<p className="text-[13px] leading-snug text-(--text-2)">{t.example}</p>
				<p className="mt-1 text-[13px] leading-snug text-(--text-2)">{t.start}</p>
			</section>
			<iframe
				src={t.frame}
				title={t.frameTitle}
				className="box-border min-h-0 w-full max-w-[430px] flex-1 border-0 md:mb-4 md:rounded-[28px] md:border md:border-(--text-3)"
			/>
		</main>
	);
}
