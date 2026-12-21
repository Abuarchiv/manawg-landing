import Link from 'next/link';
import { LanguageLinks } from '@/components/LanguageLinks';
import { appUrl } from '@/lib/app-origin';
import { type FullLocale, localiseHref } from '@/lib/locale';

const TEXT = {
	de: {
		home: '/',
		frame: '/app-demo/index.html',
		heading: 'WG-App-Demo ohne Anmeldung',
		example:
			'Seht an Beispieldaten, wer „Blumen für den Balkon“ bezahlt hat und wer wem etwas schuldet.',
		start: 'Erstellt eure WG in der App und ladet die anderen per Link ein.',
		cta: 'WG erstellen',
		frameTitle: 'ManaWG-Demo mit Beispieldaten',
	},
	en: {
		home: '/en',
		frame: '/app-demo-en/index.html',
		heading: 'Try ManaWG without an account',
		example: 'See with sample data who paid for “Flowers for the balcony” and who owes what.',
		start: 'Create your own flat in the app, then invite a flatmate with a link.',
		cta: 'Create your flat',
		frameTitle: 'ManaWG demo with sample data',
	},
} as const;

const LINK =
	'inline-flex min-h-[44px] items-center whitespace-nowrap px-2 text-[12px] text-(--text) hover:text-(--text)';

/** The app on sample data, without an account: the recorded app in public/app-demo, in a phone-sized frame. */
export function DemoPage({ locale }: { locale: FullLocale }) {
	const t = TEXT[locale];
	return (
		<main id="main" className="flex h-dvh flex-col items-center">
			<header className="box-border flex w-full max-w-[430px] flex-none items-center justify-between gap-2 pl-2 pr-4 pt-[max(0.5rem,env(safe-area-inset-top))]">
				<Link
					href={t.home}
					prefetch={false}
					className="inline-flex min-h-[44px] items-center gap-2.5 px-2 text-[16px] font-semibold tracking-[-0.02em] text-(--ink) no-underline"
				>
					<span className="mark h-5" />
					ManaWG
				</Link>
				<LanguageLinks path={localiseHref(locale, '/demo')} className={LINK} />
				{/* The one primary action of the page */}
				<a
					href={appUrl('/signup?action=create')}
					data-cta="demo_create"
					className="btn btn--small flex-none"
				>
					{t.cta}
				</a>
			</header>
			<section className="box-border w-full max-w-[430px] flex-none px-4 py-2">
				<h1 className="mb-2 font-display font-normal text-[26px] leading-[1.1] tracking-[-0.012em] text-(--text)">
					{t.heading}
				</h1>
				<p className="text-[13px] leading-snug text-(--text)">{t.example}</p>
				{/* On a phone the app needs the room more than this sentence does */}
				<p className="mt-1 text-[13px] leading-snug text-(--text) max-md:hidden">{t.start}</p>
			</section>
			<iframe
				src={t.frame}
				title={t.frameTitle}
				className="box-border min-h-[300px] w-full max-w-[430px] flex-1 border-0 border-t border-t-[rgb(var(--ink-rgb)/0.14)] md:mb-4 md:rounded-[28px] md:border md:border-(--text)"
			/>
		</main>
	);
}
