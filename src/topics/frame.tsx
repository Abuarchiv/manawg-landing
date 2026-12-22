import Link from 'next/link';
import { LanguageLinks } from '@/components/LanguageLinks';
import { PLATES, type Plate } from '@/components/landing/film/plates';
import { appUrl } from '@/lib/app-origin';
import { type FullLocale, localiseHref, PATHS, TOPIC_SLUG_EN } from '@/lib/locale';
import { LEGAL_PAGES } from '@/lib/page-metadata';
import { GROUPS } from './groups';
import { groupName, topics, ui } from './registry';

// Header and footer of the text pages (topics, guides, guide index).
export const mono = 'text-[12px] leading-[1.5] tracking-[0.01em] text-(--text)';
export const gutter = 'px-5 md:px-8 lg:px-16 mx-auto w-full max-w-[1440px]';

/** The title of a text page, white on the block of ink. */
export const title =
	'font-display font-normal m-0 text-[clamp(30px,3.7vw,56px)] leading-[1.04] tracking-[-0.018em] max-w-[22ch] md:max-w-[52%] [hyphenate-limit-chars:10_4_4] wrap-break-word';

/** The plate at the head of a text page, chosen by what the page is about (German slug). */
const ART: Array<[RegExp, Plate]> = [
	[/putz/, 'bath'],
	[/einkauf/, 'kitchen'],
	[/wechseln|assistent/, 'loom'],
	[/alternative|beste|kostenlos/, 'scales'],
	[/zwischen|auszug|kuendigen|einlagern|urlaub/, 'ship'],
	[/einzug|gruenden|anmeldung|finden/, 'house'],
	[/kosten|miete|kaution|rundfunk|rechner|schuld|kasse/, 'market'],
	[/streit|casting|regeln/, 'theatre'],
	[/app|open-source|hosten/, 'messenger'],
	[/ueber/, 'lyre'],
];
export const artOf = (slug: string): Plate => ART.find(([re]) => re.test(slug))?.[1] ?? 'loom';

/** The plate in the middle of a long text: another one than at its head, printed on paper. */
const SECOND: Partial<Record<Plate, Plate>> = {
	bath: 'house',
	kitchen: 'cornucopia',
	scales: 'messenger',
	market: 'scales',
	ship: 'house',
	messenger: 'pegasus',
};
export function Interlude({ after }: { after: Plate }) {
	const name = SECOND[after] ?? 'banquet';
	const [w, h, v] = PLATES[name];
	return (
		<div className="no-print pointer-events-none overflow-x-clip my-4 md:my-8 max-md:-mx-5">
			<img
				src={`/film/${name}-s.avif?v=${v}`}
				srcSet={`/film/${name}-s.avif?v=${v} ${w / 2}w, /film/${name}.avif?v=${v} ${w}w`}
				sizes="(min-width: 768px) min(76vw, 1120px), 116vw"
				alt=""
				width={w}
				height={h}
				loading="lazy"
				className="block h-auto max-w-none w-[116vw] -ml-[8vw] md:w-[min(76vw,1120px)] md:mx-auto"
			/>
		</div>
	);
}

/**
 * The frame of a text page. Its head is a block of ink with the header, the breadcrumb and the title in white,
 * and one plate at its right edge; on a phone the plate stands under the title. The header lies on that block
 * but outside main, so that header, main and footer are landmarks of their own.
 */
export function TextPage({
	locale,
	art,
	path,
	active,
	head,
	children,
}: {
	locale: FullLocale;
	art: Plate;
	/** Address of the page, for the link to it in the other language. */
	path: string;
	/** Slug of the page in the footer's list. */
	active?: string;
	/** Breadcrumb and title. */
	head: React.ReactNode;
	children: React.ReactNode;
}) {
	const [w, h, v] = PLATES[art];
	return (
		<div className="topic-page relative min-h-screen flex flex-col bg-(--paper) text-(--text)">
			<a
				href="#content"
				className="sr-only focus-visible:not-sr-only focus-visible:absolute focus-visible:left-5 focus-visible:top-3 focus-visible:z-20 focus-visible:bg-(--paper) focus-visible:px-4 focus-visible:py-3 focus-visible:text-[14px] focus-visible:text-(--ink) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--paper)"
			>
				{ui(locale).skip}
			</a>
			<TopicHeader locale={locale} />
			<main id="content" tabIndex={-1} className="flex-1 flex flex-col focus:outline-hidden">
				{/* From a tablet on the head is as high as its plate, so that no picture loses its top */}
				<div
					data-hint
					className="night relative overflow-hidden pt-[calc(max(1.25rem,env(safe-area-inset-top))+68px)] md:min-h-[min(31vw,540px)] md:pb-14"
				>
					{head}
					<img
						src={`/film/${art}-n-s.avif?v=${v}`}
						srcSet={`/film/${art}-n-s.avif?v=${v} ${w / 2}w, /film/${art}-n.avif?v=${v} ${w}w`}
						sizes="(min-width: 768px) min(46vw, 800px), 84vw"
						alt=""
						width={w}
						height={h}
						fetchPriority="high"
						className="pointer-events-none block h-auto w-[84vw] max-w-none ml-auto -mr-[10vw] -mb-[9vw] mt-4 md:absolute md:m-0 md:-right-[2vw] md:-bottom-[2vw] md:w-[min(46vw,800px)]"
					/>
				</div>
				{children}
			</main>
			<TopicFooter locale={locale} active={active} path={path} />
		</div>
	);
}

function TopicHeader({ locale }: { locale: FullLocale }) {
	const t = ui(locale);
	return (
		<header
			className={`night bg-transparent! ${gutter} absolute inset-x-0 top-0 z-10 flex items-center justify-between pt-[max(1.25rem,env(safe-area-inset-top))] pb-6`}
		>
			{/* No prefetch: the home page brings ~100 KB of scene JS that text pages should not preload. */}
			<Link
				href={localiseHref(locale, '/')}
				prefetch={false}
				aria-label={t.homeLabel}
				className="inline-flex items-center gap-3 min-h-[44px] no-underline"
			>
				<span className="mark h-5" />
				<span className="text-[16px] font-semibold tracking-[-0.02em] text-(--ink)">ManaWG</span>
			</Link>
			<a href={appUrl('/')} data-cta="topic_header_open" className="btn btn--small">
				{t.openApp}
			</a>
		</header>
	);
}

/**
 * Call to action under the headline of the text pages, so it stays above the fold on small
 * phones: create a flat (app sign-up) and look at the demo first. One component for every topic, guide, calculator and comparison page. The ids in data-cta
 * are what the click telemetry sends.
 */
export function TopicCta({ locale }: { locale: FullLocale }) {
	const t = ui(locale);
	return (
		<div className="no-print mt-8 md:mt-12 md:ml-[calc((100%+2rem)*5/12)] flex flex-wrap items-center gap-x-6 gap-y-1">
			<a href={appUrl(PATHS[locale].signup)} data-cta="topic_create" className="btn">
				{t.ctaTopCreate}
			</a>
			<Link
				href={locale === 'de' ? '/demo' : '/en/demo'}
				prefetch={false}
				data-cta="topic_demo"
				className="inline-flex items-center min-h-[44px] text-[14px] text-(--text) underline underline-offset-4 hover:decoration-2"
			>
				{t.ctaTopDemo}
			</Link>
		</div>
	);
}

/** Footer: a block of ink that ends on the frieze, like the home page. path is the address of the page, for the link
 *  to it in the other language. */
function TopicFooter({
	locale,
	active,
	path,
}: {
	locale: FullLocale;
	active: string | undefined;
	path: string;
}) {
	const t = ui(locale);
	const data = topics(locale);
	const localSlug = (slug: string) => (locale === 'de' ? slug : TOPIC_SLUG_EN[slug]);
	const [w, h, v] = PLATES.frieze;
	return (
		<footer className="night mt-24 md:mt-32 overflow-hidden">
			<div className={`${gutter} pt-14 md:pt-20`}>
				<div className="grid grid-cols-2 md:grid-cols-4 md:grid-rows-[auto_1fr] gap-x-6 gap-y-10">
					{GROUPS.map((g) => {
						// Slugs without data in this language are skipped; a group left empty is dropped.
						const slugs = g.slugs.map(localSlug).filter((s): s is string => !!s && s in data);
						if (slugs.length === 0) return null;
						const name = groupName(locale, g.id);
						return (
							<nav
								key={g.id}
								aria-label={name}
								// The guides are the long list: they run in two columns, across two of the grid
								className={g.id === 'guides' ? 'max-md:order-last col-span-2 md:row-span-2' : ''}
							>
								<p className={`${mono} m-0 mb-4`}>
									{g.id === 'guides' ? (
										<Link href={PATHS[locale].guides} prefetch={false}>
											{name}
										</Link>
									) : (
										name
									)}
								</p>
								<ul className={`list-none m-0 p-0 ${g.id === 'guides' ? 'columns-2 gap-x-6' : ''}`}>
									{slugs.map((slug) => (
										<li key={slug} className="break-inside-avoid">
											<Link
												href={localiseHref(locale, `/${slug}`)}
												prefetch={false}
												aria-current={slug === active ? 'page' : undefined}
												className="inline-block py-[7px] text-[14px] text-(--text) no-underline underline-offset-4 hover:underline aria-[current=page]:underline"
											>
												{data[slug]?.link}
											</Link>
										</li>
									))}
								</ul>
							</nav>
						);
					})}
				</div>
				{/* py-1 lifts each link to a 24 px target (WCAG 2.5.8); on a phone the row wraps and the lines would touch */}
				<p
					className={`${mono} mt-12 mb-0 flex flex-wrap items-center gap-x-3 md:gap-x-5 [&_a]:inline-block [&_a]:py-1`}
				>
					<span>{t.footerNote}</span>
					<Link href={LEGAL_PAGES.notice[locale].path} prefetch={false}>
						{t.legal.notice}
					</Link>
					<Link href={LEGAL_PAGES.privacy[locale].path} prefetch={false}>
						{t.legal.privacy}
					</Link>
					<Link href={LEGAL_PAGES.terms[locale].path} prefetch={false}>
						{t.legal.terms}
					</Link>
					<LanguageLinks path={path} />
				</p>
			</div>
			<img
				src={`/film/frieze-n-s.avif?v=${v}`}
				srcSet={`/film/frieze-n-s.avif?v=${v} ${w / 2}w, /film/frieze-n.avif?v=${v} ${w}w`}
				sizes="(min-width: 768px) 100vw, 200vw"
				alt=""
				width={w}
				height={h}
				loading="lazy"
				className="block h-auto w-[200vw] max-w-none mt-10 md:mt-14 md:w-full"
			/>
		</footer>
	);
}
