import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Fragment } from 'react';
import { AndroidSteps } from '@/components/android/AndroidSteps';
import { JsonLd } from '@/components/JsonLd';
import { HOME_COPY } from '@/content/home';
import { appUrl } from '@/lib/app-origin';
import { type FullLocale, LANGUAGES, localiseHref, PATHS, SIGNUP_PATH } from '@/lib/locale';
import { pageMetadata } from '@/lib/page-metadata';
import { schemaIds } from '@/lib/schema-ids';
import DaySplit from './DaySplit';
import { artOf, gutter, Interlude, mono, TextPage, TopicCta, TopicDownload, title } from './frame';
import { glue, glueNumber } from './glue-number';
import RentCalculator from './RentCalculator';
import RotaGenerator from './RotaGenerator';
import { germanSlug, groupOf, related, topics, ui } from './registry';
import SettleUp from './SettleUp';
import type { Topic } from './types';

/** Title of a section, in the left third beside its text. */
const sectionTitle =
	'font-display font-normal m-0 mb-4 md:mb-0 md:col-span-4 text-[22px] md:text-[25px] leading-[1.15] tracking-[-0.012em]';
// Anchor id from a heading (umlauts transliterated), for the table of contents and jump links.
const anchorId = (s: string) =>
	s
		.toLowerCase()
		.replace(/ä/g, 'ae')
		.replace(/ö/g, 'oe')
		.replace(/ü/g, 'ue')
		.replace(/ß/g, 'ss')
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-|-$/g, '');

// Reduce markdown links back to the link word, and `code` to its text, for machine text (schema).
const stripLinks = (text: string) =>
	text.replace(/\[([^\]]+)\]\((?:\/[a-z0-9-]*|https:\/\/[^)\s]+)\)/g, '$1').replaceAll('`', '');

// Links in running text as [word](/path): guides point at each other in the text, not only via the list at the end.
// Data links are written without the /en prefix; localiseHref adds it for English. [word](https://...) is an external link;
// a link to the guest's own site (`sponsored`) is part of the cooperation and gets rel="sponsored".
const withLinks = (text: string, locale: FullLocale, sponsored?: string) =>
	text.split(/(\[[^\]]+\]\((?:\/[a-z0-9-]*|https:\/\/[^)\s]+)\))/).map((part, i) => {
		const m = /^\[([^\]]+)\]\((\/[a-z0-9-]*|https:\/\/[^)\s]+)\)$/.exec(part);
		if (!m?.[1] || !m[2]) return markCode(part, locale);
		if (m[2].startsWith('https://')) {
			return (
				<a
					key={`${i}-${m[2]}`}
					href={m[2]}
					rel={m[2] === sponsored ? 'sponsored noopener' : undefined}
				>
					{m[1]}
				</a>
			);
		}
		return (
			<Link
				key={`${i}-${m[2]}`}
				href={localiseHref(locale, m[2])}
				prefetch={false}
				// Counted as demo_link_clicked, like the demo link under the headline.
				data-cta={m[2] === '/demo' ? 'topic_text_demo' : undefined}
			>
				{m[1]}
			</Link>
		);
	});

// `Commands` and addresses to type stand out and never break inside a word.
const markCode = (part: string, locale: FullLocale) =>
	part.split('`').map((piece, i) =>
		i % 2 === 1 ? (
			<code
				key={i}
				className="inline-block max-w-full rounded-[4px] text-[0.9em] bg-[rgb(var(--ink-rgb)/0.07)] px-[0.35em] font-[inherit] leading-[1.45] hyphens-none"
			>
				{piece}
			</code>
		) : (
			<Fragment key={i}>{markGerman(glue(piece), locale)}</Fragment>
		),
	);

// German form names and model sentences quoted inside English prose, marked lang="de" for screen readers.
const GERMAN_QUOTES =
	/(“Wohnung abmelden”|“Befreiung oder Ermäßigung beantragen”|„Hiermit kündige ich[^“”]*[“”])/;
const markGerman = (part: string, locale: FullLocale) =>
	locale === 'de'
		? part
		: part.split(GERMAN_QUOTES).map((piece, i) =>
				// split with one capture group puts the matches at odd indexes
				i % 2 === 1 ? (
					<span key={i} lang="de">
						{piece}
					</span>
				) : (
					piece
				),
			);

const widgetOf = (kind: NonNullable<Topic['widget']>['kind'], locale: FullLocale) =>
	kind === 'rota-generator' ? (
		<RotaGenerator locale={locale} />
	) : kind === 'settle-up' ? (
		<SettleUp locale={locale} />
	) : kind === 'day-split' ? (
		<DaySplit locale={locale} />
	) : (
		<RentCalculator locale={locale} />
	);

const cellCls = 'pl-0 pr-6 py-2 border-b border-[rgb(var(--ink-rgb)/0.14)]';

type TableData = NonNullable<Topic['tables']>[number];

// Table as data: scrollable, labelled region with column headers and a row header in the first column.
function Table({ t }: { t: TableData }) {
	// Up to three columns, or more with short cells, fit a phone; only long cells in many columns scroll sideways.
	const fits =
		t.header.length <= 3 || t.rows.every((row) => row.slice(1).every((cell) => cell.length <= 24));
	// "nicht geprüft" stays on one line where the columns have room for it
	const short = t.header.length <= 5 ? 'md:whitespace-nowrap' : 'xl:whitespace-nowrap';
	const id = `tabelle-${anchorId(t.title)}`;
	return (
		<div className="py-7 md:py-9">
			<h2
				id={id}
				className="font-display font-normal m-0 mb-5 text-[21px] leading-[1.2] tracking-[-0.01em]"
			>
				{t.title}
			</h2>
			{/* biome-ignore lint/a11y/useSemanticElements: scrollable table needs a labelled region instead of a section */}
			<div
				className="table-scroll min-w-0"
				role="region"
				aria-label={t.title}
				// biome-ignore lint/a11y/noNoninteractiveTabindex: scrollable region must be reachable by keyboard
				tabIndex={0}
			>
				<table className={`w-full ${fits ? 'fits' : 'min-w-[540px]'} border-collapse text-left`}>
					<caption className="sr-only">{t.title}</caption>
					<thead>
						<tr>
							{t.header.map((k) => (
								<th key={k} scope="col" className={`${cellCls} text-left font-normal`}>
									{k}
								</th>
							))}
						</tr>
					</thead>
					<tbody>
						{t.rows.map((row) => (
							<tr key={row.join('|')}>
								{row.map((cell, j) =>
									j === 0 ? (
										<th key="name" scope="row" className={`${cellCls} text-left font-normal`}>
											{glueNumber(cell)}
										</th>
									) : (
										<td
											key={j}
											className={`${cellCls} ${cell.includes('://') ? 'hyphens-none' : ''} ${cell.length <= 14 ? short : ''}`}
										>
											{glue(cell)}
										</td>
									),
								)}
							</tr>
						))}
					</tbody>
				</table>
			</div>
			{t.note && <p className={`${mono} mt-4 mb-0`}>{t.note}</p>}
		</div>
	);
}

/** Google requires a date with time and time zone (Rich Results Test: "time zone missing"). */
const isoDateTime = (tag: string) => `${tag}T00:00:00+00:00`;

/** Slugs to prerender for a language. */
export const topicStaticParams = (locale: FullLocale): string[] => Object.keys(topics(locale));

const pathOf = (locale: FullLocale, slug: string) => localiseHref(locale, `/${slug}`);

export function topicMetadata(locale: FullLocale, slug: string): Metadata {
	const t = topics(locale)[slug];
	if (!t) return {};
	const path = pathOf(locale, slug);
	return pageMetadata({
		locale,
		path,
		title: t.title,
		description: t.description,
		image: { url: `${path}/opengraph-image`, alt: t.h1 },
		article: { publishedTime: isoDateTime(t.published), modifiedTime: isoDateTime(t.updated) },
	});
}

export function TopicPage({ locale, slug: topicSlug }: { locale: FullLocale; slug: string }) {
	const t = topics(locale)[topicSlug];
	if (!t) notFound();
	const txt = ui(locale);
	const deSlug = germanSlug(locale, topicSlug);
	const groupId = groupOf(locale, topicSlug)?.id;
	const path = pathOf(locale, topicSlug);

	const faqSchema = t.faq && {
		'@context': 'https://schema.org',
		'@type': 'FAQPage',
		mainEntity: t.faq.map(([question, answer]) => ({
			'@type': 'Question',
			name: question,
			acceptedAnswer: { '@type': 'Answer', text: stripLinks(answer) },
		})),
	};

	const ids = schemaIds();
	const { site } = ids;
	const sources = (t.sources ?? []).map(([name, url]): [string, string] => [
		name,
		url.startsWith('/') ? `${site}${url}` : url,
	]);

	const article = {
		'@context': 'https://schema.org',
		'@type': 'Article',
		'@id': `${site}${path}#artikel`,
		headline: t.h1,
		description: t.description,
		image: `${site}${path}/opengraph-image`,
		inLanguage: LANGUAGES[locale].tag,
		datePublished: isoDateTime(t.published),
		dateModified: isoDateTime(t.updated),
		mainEntityOfPage: { '@type': 'WebPage', '@id': `${site}${path}` },
		isAccessibleForFree: true,
		// The author is the operator (name is in the legal notice), or the guest; the publisher stays the organisation.
		author: t.guest
			? { '@type': 'Organization', name: t.guest.name, url: t.guest.url }
			: {
					'@type': 'Person',
					name: 'Abubakar Abdi Tube',
					url: `${site}${PATHS[locale].about}`,
				},
		// Name and URL included directly so the article is complete even without a resolved @id (Rich Results Test).
		publisher: { '@type': 'Organization', '@id': ids.organisation, name: 'ManaWG', url: site },
		isPartOf: { '@id': ids.website },
		// Product pages and the switching guide are about the app; legal and everyday guides are not.
		...(groupId !== 'guides' || deSlug === 'splitwise-splid-wechseln'
			? { about: { '@id': ids.app } }
			: {}),
		...(sources.length > 0 ? { citation: sources.map(([, url]) => url) } : {}),
	};

	// Guides hang under the guide index, comparisons under the best-app page, features under the app page (three-level breadcrumb).
	const isGuide = groupId === 'guides';
	const parentCrumb: [string, string] | null = isGuide
		? txt.parentCrumbs.guides
		: groupId === 'compare' && deSlug !== 'beste-wg-app'
			? txt.parentCrumbs.compare
			: groupId === 'features' && deSlug !== 'wg-app'
				? txt.parentCrumbs.features
				: null;
	const breadcrumb = {
		'@context': 'https://schema.org',
		'@type': 'BreadcrumbList',
		itemListElement: [
			{
				'@type': 'ListItem',
				position: 1,
				name: 'ManaWG',
				item: `${site}${localiseHref(locale, '/')}`,
			},
			...(parentCrumb
				? [
						{
							'@type': 'ListItem',
							position: 2,
							name: parentCrumb[0],
							item: `${site}${parentCrumb[1]}`,
						},
					]
				: []),
			{
				'@type': 'ListItem',
				position: parentCrumb ? 3 : 2,
				name: t.link,
				item: `${site}${path}`,
			},
		],
	};

	const faqHeading = txt.faqHeading(t.link);
	const formatDate = (tag: string) =>
		new Intl.DateTimeFormat(LANGUAGES[locale].tag, {
			timeZone: 'UTC',
			day: 'numeric',
			month: 'long',
			year: 'numeric',
		}).format(new Date(`${tag}T00:00:00Z`));
	const updatedDate = formatDate(t.updated);

	// Provider comparison: notice from the provider, above the content.
	const isComparison = groupId === 'compare';

	// A calculator that opens its page stands above the table of contents: it is what people come for
	const toolFirst = t.widget !== undefined && t.widget.after === t.sections[0]?.[0];
	const contents = t.sections.length >= 4 && (
		<nav
			aria-labelledby="contents"
			className={`py-7 md:py-9 md:grid md:grid-cols-12 md:gap-8 ${toolFirst || t.tables?.some((tab) => tab.after === 'intro') ? '' : 'mt-10 md:mt-16'}`}
		>
			<h2 id="contents" className={sectionTitle}>
				{txt.contents}
			</h2>
			<ol className="list-none m-0 p-0 md:col-start-6 md:col-span-6 text-[17px]">
				{[
					...t.sections.slice(toolFirst ? 1 : 0).map(([heading]) => heading),
					...(t.faq ? [faqHeading] : []),
				].map((heading) => (
					<li key={heading}>
						<a
							className="block py-1.5"
							href={`#${heading === faqHeading ? 'fragen' : anchorId(heading)}`}
						>
							{heading}
						</a>
					</li>
				))}
			</ol>
		</nav>
	);
	const middle = Math.ceil((t.sections.length + 1) / 2);
	const section = ([heading, text]: Topic['sections'][number]) => {
		// Only lines that all start with "1. " form a numbered list; otherwise it is a bullet list.
		const lines = text.split('\n');
		const numbered = lines.length > 1 && lines.every((z) => /^\d+\.\s/.test(z));
		const ListTag = numbered ? 'ol' : 'ul';
		return (
			<Fragment key={heading}>
				<section
					id={anchorId(heading)}
					className="py-7 md:py-9 md:grid md:grid-cols-12 md:gap-8 scroll-mt-6"
				>
					<h2 className={sectionTitle}>{heading}</h2>
					{t.download && heading === t.sections[0]?.[0] ? (
						<div className="md:col-start-6 md:col-span-6 max-w-[62ch] [overflow-wrap:anywhere]">
							<AndroidSteps copy={HOME_COPY[locale].android} />
						</div>
					) : lines.length > 1 ? (
						<ListTag
							className={`m-0 pl-5 md:col-start-6 md:col-span-6 max-w-[62ch] [overflow-wrap:anywhere] text-[17px] md:text-[18px] leading-[1.65] text-(--text) flex flex-col gap-2 ${numbered ? '' : 'list-disc'}`}
						>
							{lines.map((line) => (
								<li key={line}>{withLinks(line.replace(/^\d+\.\s*/, ''), locale, t.guest?.url)}</li>
							))}
						</ListTag>
					) : (
						<p className="m-0 md:col-start-6 md:col-span-6 max-w-[62ch] [overflow-wrap:anywhere] text-[17px] md:text-[18px] leading-[1.65] text-(--text)">
							{withLinks(text, locale, t.guest?.url)}
						</p>
					)}
				</section>
				{t.tables
					?.filter((tab) => tab.after === heading)
					.map((tab) => (
						<Table key={tab.title} t={tab} />
					))}
				{t.widget?.after === heading && widgetOf(t.widget.kind, locale)}
			</Fragment>
		);
	};

	return (
		<TextPage
			locale={locale}
			art={artOf(deSlug)}
			path={path}
			active={topicSlug}
			head={
				<>
					<nav
						aria-label={txt.breadcrumbLabel}
						className={`${gutter} ${mono} pb-8 md:pb-12 relative`}
					>
						<ol className="flex flex-wrap gap-x-2 m-0 p-0 list-none">
							<li>
								<Link
									href={localiseHref(locale, '/')}
									prefetch={false}
									className="inline-block py-1.5 -my-1.5"
								>
									ManaWG
								</Link>
							</li>
							{parentCrumb && (
								<li>
									/{' '}
									<Link
										href={parentCrumb[1]}
										prefetch={false}
										className="inline-block py-1.5 -my-1.5"
									>
										{parentCrumb[0]}
									</Link>
								</li>
							)}
							<li aria-current="page">/ {t.link}</li>
						</ol>
					</nav>
					<div className={`${gutter} relative`}>
						<h1 className={`${title} ${locale === 'de' ? 'hyphens-auto' : 'hyphens-manual'}`}>
							{glue(t.h1)}
						</h1>
					</div>
				</>
			}
		>
			<JsonLd data={breadcrumb} />
			<JsonLd data={article} />
			{faqSchema && <JsonLd data={faqSchema} />}

			<div className={`${gutter} flex-1`}>
				{t.download ? (
					<TopicDownload {...t.download} />
				) : (
					<TopicCta locale={locale} createLabel={t.createCtaLabel} />
				)}
				{t.guest && (
					<p className={`${mono} mt-10 md:mt-16 mb-0 md:ml-[calc((100%+2rem)*5/12)] max-w-[60ch]`}>
						Gastbeitrag von {t.guest.name} im Rahmen einer Kooperation.
					</p>
				)}
				<p className="mt-10 md:mt-16 md:ml-[calc((100%+2rem)*5/12)] max-w-[60ch] text-[clamp(18px,1.5vw,22px)] leading-[1.5] text-(--text)">
					{withLinks(t.intro, locale, t.guest?.url)}
				</p>
				<p className={`${mono} mt-6 mb-0 md:ml-[calc((100%+2rem)*5/12)] flex flex-wrap gap-x-5`}>
					<span>
						{txt.by}{' '}
						{t.guest ? (
							t.guest.name
						) : (
							<Link href={PATHS[locale].about} prefetch={false}>
								{txt.authorName}
							</Link>
						)}
					</span>
					<span>
						{txt.published} <time dateTime={t.published}>{formatDate(t.published)}</time>
					</span>
					<span>
						{txt.updated} <time dateTime={t.updated}>{updatedDate}</time>
					</span>
				</p>
				{t.widget?.csv && (
					<p className={`${mono} mt-6 mb-0 md:ml-[calc((100%+2rem)*5/12)] flex flex-wrap gap-x-5`}>
						<a href={t.widget.csv} download>
							{txt.csvDownload}
						</a>
						<a href={`#${anchorId(t.widget.after)}`}>{txt.printLabel}</a>
					</p>
				)}
				{isComparison && (
					<p className={`${mono} mt-6 mb-0 md:ml-[calc((100%+2rem)*5/12)]`}>
						{txt.comparisonNotice}
					</p>
				)}

				{/* Tables with after: 'intro' sit directly below the intro text. */}
				{t.tables
					?.filter((tab) => tab.after === 'intro')
					.map((tab) => (
						<div key={tab.title} className="mt-10 md:mt-16">
							<Table t={tab} />
						</div>
					))}

				{!toolFirst && contents}
				<div className={toolFirst || t.sections.length < 4 ? 'mt-10 md:mt-16' : ''}>
					{t.sections.slice(0, 1).map(section)}
					{toolFirst && contents}
					{t.sections.slice(1, middle).map(section)}
					{t.sections.length >= 4 && <Interlude slug={deSlug} locale={locale} />}
					{t.sections.slice(middle).map(section)}
				</div>

				{t.faq && (
					<section aria-labelledby="fragen" className="py-7 md:py-9">
						{/* On a page of nothing but questions the headline has said it already */}
						<h2
							id="fragen"
							className={t.sections.length > 0 ? `${sectionTitle} pb-4 md:pb-6` : 'sr-only'}
						>
							{faqHeading}
						</h2>
						{t.faq.map(([question, answer]) => (
							<div
								key={question}
								id={anchorId(question)}
								className="py-5 md:py-6 scroll-mt-6 md:grid md:grid-cols-12 md:gap-8 md:items-baseline"
							>
								<h3 className="font-display font-normal m-0 mb-3 md:mb-0 md:col-span-4 text-[21px] leading-[1.2] tracking-[-0.01em]">
									{question}
								</h3>
								<p className="m-0 md:col-start-6 md:col-span-6 max-w-[62ch] [overflow-wrap:anywhere] text-[17px] leading-[1.65] text-(--text)">
									{withLinks(answer, locale, t.guest?.url)}
								</p>
							</div>
						))}
					</section>
				)}

				{sources.length > 0 && (
					<section
						aria-labelledby="quellen"
						className="py-7 md:py-9 md:grid md:grid-cols-12 md:gap-8"
					>
						<h2 id="quellen" className={sectionTitle}>
							{txt.sources(updatedDate)}
						</h2>
						<ul className="list-none m-0 p-0 md:col-start-6 md:col-span-6">
							{sources.map(([name, url]) => (
								<li key={url} className="py-1.5">
									<a href={url}>{name}</a>
								</li>
							))}
						</ul>
					</section>
				)}

				{isGuide && (
					<aside aria-label={txt.guideNoteLabel} className="pt-7 md:pt-9">
						<p className={`${mono} m-0`}>
							{t.guest ? `${t.guest.note} Fehler gefunden? Schreibt an` : txt.guideNote}{' '}
							<a href="mailto:info@manawg.com">info@manawg.com</a>.
						</p>
					</aside>
				)}

				<div className="mt-20 md:mt-32 lg:grid lg:grid-cols-12 lg:gap-8 items-end">
					<p className="m-0 lg:col-span-5 font-display font-normal text-[clamp(28px,3.3vw,50px)] leading-[1.04] tracking-[-0.018em] text-balance">
						{txt.ctaTagline}
					</p>
					<div className="mt-8 lg:mt-0 lg:col-start-6 lg:col-span-6">
						<a href={appUrl(SIGNUP_PATH)} data-cta="topic_bottom_create" className="btn btn--big">
							{t.createCtaLabel ?? txt.ctaTopCreate}
						</a>
						<p className={`${mono} mt-4 mb-0`}>{txt.ctaNote}</p>
					</div>
				</div>

				<nav aria-labelledby="weiter" className="mt-20 md:mt-32 md:grid md:grid-cols-12 md:gap-8">
					<h2 id="weiter" className={sectionTitle}>
						{txt.readNext}
					</h2>
					<ul className="list-none m-0 p-0 md:col-start-6 md:col-span-7">
						{related(locale, topicSlug).map((relSlug) => {
							const rel = topics(locale)[relSlug];
							return (
								rel && (
									<li key={relSlug} className="pb-4">
										<Link
											href={pathOf(locale, relSlug)}
											prefetch={false}
											className="inline-block py-1 font-display font-normal text-[21px] md:text-[25px] leading-[1.15] tracking-[-0.012em] no-underline underline-offset-4 decoration-1 hover:underline"
										>
											{rel.h1}
										</Link>
									</li>
								)
							);
						})}
					</ul>
				</nav>
			</div>
		</TextPage>
	);
}
