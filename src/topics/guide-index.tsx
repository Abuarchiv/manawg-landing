import type { Metadata } from 'next';
import Link from 'next/link';
import { JsonLd } from '@/components/JsonLd';
import { PLATES, type Plate } from '@/components/landing/film/plates';
import { type FullLocale, LANGUAGES, localiseHref, PATHS, toEnglishSlug } from '@/lib/locale';
import { pageMetadata } from '@/lib/page-metadata';
import { schemaIds } from '@/lib/schema-ids';
import { gutter, mono, TopicCta, TopicFooter, TopicHead, title } from './frame';
import { GROUPS } from './groups';
import { topics, ui } from './registry';

type ClusterId = 'money' | 'household' | 'together' | 'moving' | 'more';

// Topics of the overview; whatever is missing here lands under "More" so no guide disappears.
const CLUSTERS: Array<[ClusterId, string[]]> = [
	[
		'money',
		[
			'wg-kosten-aufteilen',
			'wg-miete-rechner',
			'wg-nebenkosten',
			'rundfunkbeitrag-wg',
			'wg-kaution',
			'wg-haushaltskasse',
			'schulden-mitbewohner',
			'wer-schuldet-wem-rechner',
			'nebenkosten-tagesgenau-rechner',
			'splitwise-splid-wechseln',
			'splitwise-kostenlos',
		],
	],
	['household', ['putzplan-erstellen', 'putzplan-vorlage', 'wg-einkauf-organisieren']],
	['together', ['wg-regeln', 'wg-streit-loesen', 'mitbewohner-kuendigen', 'wg-abwesenheit-urlaub']],
	[
		'moving',
		[
			'wg-gruenden-checkliste',
			'wg-mietvertrag',
			'wg-abkuerzungen',
			'mitbewohner-finden',
			'wg-casting-fragen',
			'wg-einzug-checkliste',
			'wg-anmeldung',
			'wg-zwischenmiete',
			'sachen-einlagern-auslandssemester',
			'wg-zimmer-kuendigen',
			'wg-auszug-checkliste',
		],
	],
];
/** The plate beside each group. */
const CLUSTER_ART: Record<ClusterId, Plate> = {
	money: 'scales',
	household: 'bath',
	together: 'banquet',
	moving: 'ship',
	more: 'messenger',
};
const allGuides = GROUPS.find((g) => g.id === 'guides')?.slugs ?? [];
const assigned = CLUSTERS.flatMap(([, slugs]) => slugs);
const unassigned = allGuides.filter((slug) => !assigned.includes(slug));
const CLUSTERS_DE: Array<[ClusterId, string[]]> =
	unassigned.length > 0 ? [...CLUSTERS, ['more', unassigned]] : CLUSTERS;

/** Clusters of a language as [name, slugs of that language, plate]; slugs without a page there are dropped. */
function clustersOf(locale: FullLocale): Array<[string, string[], Plate]> {
	const txt = ui(locale).guideIndex;
	const data = topics(locale);
	return CLUSTERS_DE.map(([id, slugs]): [string, string[], Plate] => [
		txt.clusters[id],
		slugs
			.map((s) => (locale === 'de' ? s : toEnglishSlug(s)))
			.filter((s): s is string => !!s && s in data),
		CLUSTER_ART[id],
	]).filter(([, slugs]) => slugs.length > 0);
}

export function guideIndexMetadata(locale: FullLocale): Metadata {
	const txt = ui(locale).guideIndex;
	return pageMetadata({
		locale,
		path: PATHS[locale].guides,
		title: txt.title,
		description: txt.description,
	});
}

export function GuideIndex({ locale }: { locale: FullLocale }) {
	const { site, website } = schemaIds();
	const txt = ui(locale).guideIndex;
	const data = topics(locale);
	const path = PATHS[locale].guides;
	const clusters = clustersOf(locale);
	const slugs = clusters.flatMap(([, s]) => s);
	const collection = {
		'@context': 'https://schema.org',
		'@type': 'CollectionPage',
		'@id': `${site}${path}#seite`,
		name: txt.collectionName,
		description: txt.description,
		url: `${site}${path}`,
		inLanguage: LANGUAGES[locale].tag,
		isPartOf: { '@id': website },
		mainEntity: {
			'@type': 'ItemList',
			itemListElement: slugs.map((slug, i) => ({
				'@type': 'ListItem',
				position: i + 1,
				url: `${site}${localiseHref(locale, `/${slug}`)}`,
				name: data[slug]?.h1,
			})),
		},
	};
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
			{ '@type': 'ListItem', position: 2, name: txt.crumb, item: `${site}${path}` },
		],
	};

	return (
		<main
			id="main"
			tabIndex={-1}
			className="topic-page min-h-screen flex flex-col bg-(--paper) text-(--text) focus:outline-hidden"
		>
			<JsonLd data={breadcrumb} />
			<JsonLd data={collection} />

			<TopicHead locale={locale} art="labyrinth">
				<nav
					aria-label={ui(locale).breadcrumbLabel}
					className={`${gutter} ${mono} pb-8 md:pb-12 relative`}
				>
					<ol className="flex flex-wrap gap-x-2 m-0 p-0 list-none">
						<li>
							<Link href={localiseHref(locale, '/')} prefetch={false}>
								ManaWG
							</Link>
						</li>
						<li aria-current="page">/ {txt.crumb}</li>
					</ol>
				</nav>
				<div className={`${gutter} relative`}>
					<h1 className={`${title} ${locale === 'de' ? 'hyphens-auto' : 'hyphens-manual'}`}>
						{txt.h1}
					</h1>
				</div>
			</TopicHead>

			<div className={`${gutter} flex-1`}>
				<TopicCta locale={locale} />
				<p className="mt-10 md:mt-16 md:ml-[calc((100%+2rem)*5/12)] max-w-[60ch] text-[clamp(18px,1.5vw,22px)] leading-[1.5] text-(--text)">
					{txt.intro}
				</p>

				<div className="mt-20 md:mt-32">
					{clusters.map(([name, list, art]) => (
						<section key={name} className="divider py-10 md:py-14 md:grid md:grid-cols-12 md:gap-8">
							{/* The plate stays beside its group while the list runs past */}
							<div className="mb-8 md:mb-0 md:col-span-5 md:sticky md:top-10 md:self-start">
								<h2 className="font-display font-normal m-0 text-[clamp(30px,3.3vw,50px)] leading-[1.04] tracking-[-0.018em]">
									{name}
								</h2>
								<img
									src={`/film/${art}-s.avif?v=${PLATES[art][2]}`}
									alt=""
									width={PLATES[art][0] / 2}
									height={PLATES[art][1] / 2}
									loading="lazy"
									className="pointer-events-none block h-auto w-[calc(100%+2.5rem)] max-w-none -ml-5 mt-4 md:w-[calc(100%+4rem)] md:-ml-16 md:mt-6"
								/>
							</div>
							<ul className="list-none m-0 p-0 md:col-start-7 md:col-span-6 flex flex-col">
								{list.map((slug) => {
									const t = data[slug];
									if (!t) return null;
									return (
										<li key={slug} className="py-4 first:pt-0">
											<Link
												href={localiseHref(locale, `/${slug}`)}
												prefetch={false}
												className="font-display font-normal text-[19px] md:text-[21px] leading-[1.25] tracking-[-0.01em] no-underline underline-offset-4 decoration-1 hover:underline"
											>
												{t.h1}
											</Link>
											<p className="m-0 mt-2 text-[16px] leading-[1.55] text-(--text) max-w-[62ch]">
												{t.description}
											</p>
										</li>
									);
								})}
							</ul>
						</section>
					))}
				</div>
			</div>

			<TopicFooter locale={locale} path={path} />
		</main>
	);
}
