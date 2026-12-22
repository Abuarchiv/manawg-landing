'use client';

import { type CSSProperties, useEffect, useRef, useState } from 'react';
import { LanguageLink } from '@/components/LanguageLink';
import { appUrl } from '@/lib/app-origin';
import { fullLocale, homePath, LANGUAGES, LOCALES } from '@/lib/locale';
import { useDict } from '../dict';
import f from '../film/Film.module.css';
import { Art, Type } from '../film/parts';
import type { Plate } from '../film/plates';
import s from './Closing.module.css';
import { Sky } from './Sky';

// The end of the page. The questions stand in the colours of the page as rows of large type under the
// sphinx, each with its answer in a few words beside it; an open row adds the full answer and a plate of its
// own. Then Nyx draws the night up over the page, a star-strewn cloth in both hands. In it the rider before an engraved star chart (Sky.tsx), the title and the button, and in the same block of ink the footer.
// The page ends on an engraved band.
// Questions: one button per question with aria-expanded and aria-controls, the answer is a region; the height
// runs via grid-template-rows. Every row opens and closes on its own, so no row moves away under the pointer.

/** The plate of each question, and their width in hundredths. */
const PLATES: readonly Plate[] = ['messenger', 'pegasus', 'cornucopia', 'bath', 'scales'];
const PLATE = 54;
/** The horse looks into the page, its tail is cut by the edge. */
const TURNED: readonly Plate[] = ['pegasus'];
const scene = (h: number, focus: number, narrow: number) =>
	({ '--h': h, '--focus': focus, '--narrow': narrow }) as CSSProperties;

/** A link to another page of the site; it says so when that page is in English and this one is not. */
function SitePage({ href, children }: { href: string; children: string }) {
	const { locale } = useDict();
	const foreign = fullLocale(locale) !== locale;
	return (
		<a href={href} hrefLang={foreign ? LANGUAGES.en.lang : undefined}>
			{children}
			{foreign && '\u00a0(EN)'}
		</a>
	);
}

export function Closing() {
	const { faq, questions, footer, links, finale, locale } = useDict();
	const [open, setOpen] = useState<readonly number[]>([0]);
	// The plates of the closed rows are clipped away, so lazy loading never sees them: fetch them as the
	// questions come near the window
	const list = useRef<HTMLDivElement>(null);
	const [near, setNear] = useState(false);
	useEffect(() => {
		const seen = new IntersectionObserver(
			([entry]) => {
				if (!entry?.isIntersecting) return;
				setNear(true);
				seen.disconnect();
			},
			{ rootMargin: '100% 0px' },
		);
		if (list.current) seen.observe(list.current);
		return () => seen.disconnect();
	}, []);
	const title = finale.title.join(' ');
	return (
		<div data-closing="" className={s.closing}>
			<section
				id="fragen"
				data-sec="fragen"
				tabIndex={-1}
				aria-labelledby="faq-title"
				className={s.faq}
			>
				<div className={s.top}>
					<h2
						id="faq-title"
						className={`display ${s.title}`}
						data-p="0.04 0.3"
						aria-label={questions.title}
					>
						<Type text={questions.title} />
					</h2>
					<div className={`${f.scene} ${s.sphinx}`} data-live="" style={scene(45, 50, 1)}>
						<Art name="sphinx" w={30} x={0} y={0} narrow={1} />
					</div>
				</div>
				<div ref={list} className={s.list}>
					{faq.map(([question, answer], i) => {
						const short = questions.short[i] as string;
						return (
							<div key={question} className={s.item}>
								<h3 className={s.heading}>
									<button
										type="button"
										id={`faq-frage-${i}`}
										className={s.question}
										aria-expanded={open.includes(i)}
										aria-controls={`faq-antwort-${i}`}
										onClick={() =>
											setOpen((o) => (o.includes(i) ? o.filter((n) => n !== i) : [...o, i]))
										}
									>
										<span>{question}</span> <span className={s.short}>{short}</span>
									</button>
								</h3>
								<section
									id={`faq-antwort-${i}`}
									aria-labelledby={`faq-frage-${i}`}
									className={s.answer}
									data-open={open.includes(i)}
								>
									<div>
										<div className={s.reply}>
											<p className={s.rest}>
												{answer.startsWith(short) ? answer.slice(short.length).trim() : answer}
											</p>
											<div className={`${f.scene} ${s.plate}`} style={scene(PLATE / 1.5, 50, 1.5)}>
												<Art
													name={PLATES[i] as Plate}
													w={PLATE}
													x={0}
													y={0}
													soon={near}
													narrow={1.5}
													flip={TURNED.includes(PLATES[i] as Plate)}
												/>
											</div>
										</div>
									</div>
								</section>
							</div>
						);
					})}
				</div>
			</section>

			<div className={`${f.scene} ${s.nyx}`} data-p="" data-live="" style={scene(64, 50, 1.4)}>
				<Art name="nyx" w={100} x={0} y={20} to={[0, 0]} span={[0, 0.5]} narrow={1.4} />
			</div>
			<div className={`night ${s.night}`}>
				<section id="bild-6" tabIndex={-1} className={s.finale}>
					<Sky />
					<div
						className={`${f.scene} ${s.stage}`}
						data-p=""
						data-live=""
						style={scene(54, 50, 1.6)}
					>
						<Art name="lion" w={19} x={1} y={3} wide night />
						<Art name="comet" w={20} x={82} y={7} wide night />
						<Art
							name="selene"
							w={80}
							x={24}
							y={0}
							to={[10, 0]}
							span={[0.08, 0.55]}
							night
							narrow={1.6}
						/>
					</div>
					<h2 className={`display ${s.invite}`} data-p="0.04 0.3" aria-label={title}>
						<Type text={title} />
					</h2>
					<div className={s.go} data-go="">
						<a href={appUrl(links.create)} data-cta="finale_create" className="btn btn--big">
							{finale.create}
						</a>
						<a href={appUrl(links.invite)} data-cta="finale_invite" className={s.join}>
							{finale.invite}
						</a>
					</div>
				</section>
				<footer id="fusszeile" data-sec="fusszeile" tabIndex={-1} className={s.foot}>
					<div className={s.columns}>
						<p className={s.brand}>
							<span className="mark" />
							ManaWG
						</p>
						<nav className={s.column} aria-label={footer.product}>
							<a href="#fragen">{footer.questions}</a>
							<SitePage href={links.guides}>{footer.guides}</SitePage>
						</nav>
						<nav className={s.column} aria-label={footer.account}>
							<a href={appUrl(links.invite)} data-cta="footer_invite">
								{footer.invite}
							</a>
							<a href={appUrl(links.login)} data-cta="footer_login">
								{footer.login}
							</a>
						</nav>
						<nav className={s.column} aria-label={footer.legal}>
							<SitePage href={links.legalNotice}>{footer.legalNotice}</SitePage>
							<SitePage href={links.privacy}>{footer.privacy}</SitePage>
							<SitePage href={links.terms}>{footer.terms}</SitePage>
						</nav>
					</div>
					<div className={s.base}>
						<span>{footer.copyright}</span>
						<nav className={s.languages} aria-label={footer.languages}>
							{LOCALES.map((l) =>
								l === locale ? (
									<span key={l} aria-current="true">
										{LANGUAGES[l].name}
									</span>
								) : (
									<LanguageLink key={l} to={l} href={homePath(l)} />
								),
							)}
						</nav>
					</div>
				</footer>
				<div className={`${f.scene} ${s.band}`} style={scene(22, 50, 2.6)}>
					<Art name="band" w={130} x={-15} y={0} night narrow={2.6} />
				</div>
			</div>
		</div>
	);
}
