import Link from 'next/link';
import { LanguageLinks } from '@/components/LanguageLinks';
import { PLATES, plate, plateSrcSet } from '@/components/landing/film/plates';
import { appUrl } from '@/lib/app-origin';
import { type FullLocale, localiseHref } from '@/lib/locale';
import { LEGAL_PAGES } from '@/lib/page-metadata';
import { ui } from '@/topics/registry';
import s from './DemoPage.module.css';

const TEXT = {
	de: {
		home: '/',
		frame: '/app-demo/de/index.html',
		heading: 'WG-App-Demo ohne Anmeldung',
		start: 'Erstellt eure WG in der App und ladet die anderen per Link ein.',
		cta: 'Starten & einladen',
		frameTitle: 'ManaWG-Demo mit Beispieldaten',
	},
	en: {
		home: '/en',
		frame: '/app-demo/en/index.html',
		heading: 'Try ManaWG without an account',
		start: 'Create your own flat in the app, then invite a flatmate with a link.',
		cta: 'Create & invite',
		frameTitle: 'ManaWG demo with sample data',
	},
} as const;

/** The app on sample data, without an account: the real app in public/app-demo (scripts/build-app-demo.mjs), in a phone beside the house. */
export function DemoPage({ locale }: { locale: FullLocale }) {
	const t = TEXT[locale];
	const [w, h] = PLATES.house;
	return (
		<div className={`night ${s.page}`}>
			<header className={s.home}>
				<Link href={t.home} prefetch={false} className={`wordmark ${s.brand}`}>
					<span className="mark h-5" />
					ManaWG
				</Link>
				<LanguageLinks path={localiseHref(locale, '/demo')} className="text-[12px]" />
			</header>
			<main className="contents">
				<section className={s.words}>
					<h1>{t.heading}</h1>
					<p className={s.start}>{t.start}</p>
				</section>
				{/* The one primary action of the page */}
				<a
					href={appUrl('/signup?action=create')}
					data-cta="demo_create"
					className={`btn ${s.action}`}
				>
					{t.cta}
				</a>
				<img
					src={plate('house', '-n-s')}
					srcSet={plateSrcSet('house', '-n')}
					sizes="74vw"
					alt=""
					width={w}
					height={h}
					loading="lazy"
					className={s.house}
				/>
				<iframe src={t.frame} title={t.frameTitle} className={s.app} />
			</main>
			<footer className={s.legal}>
				{(['notice', 'privacy'] as const).map((page) => (
					<Link key={page} href={LEGAL_PAGES[page][locale].path} prefetch={false}>
						{ui(locale).legal[page]}
					</Link>
				))}
			</footer>
		</div>
	);
}
