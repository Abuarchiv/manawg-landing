'use client';

import { type CSSProperties, Fragment } from 'react';
import { LanguageLink } from '@/components/LanguageLink';
import { appUrl } from '@/lib/app-origin';
import { fullLocale, homePath, LANGUAGES, LOCALES } from '@/lib/locale';
import { letters, Split } from '../core/Split';
import { useDict } from '../dict';
import f from '../film/Film.module.css';
import { Art } from '../film/parts';
import s from './Closing.module.css';
import { Questions } from './Questions';

// The end of the page: the questions put to the sphinx (Questions.tsx). Then one last window: Nyx draws the night up,
// a star-strewn cloth in both hands, rising faster than the page does, and under her the night opens with an engraved
// band and holds the title, the button and the footer.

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

/** The word that starts the second row where a narrow window breaks the title: the two rows of about one length. */
function balanced(words: readonly string[]) {
	const row = (i: number) =>
		Math.max(words.slice(0, i).join(' ').length, words.slice(i).join(' ').length);
	let best = 1;
	for (let i = 2; i < words.length; i++) if (row(i) < row(best)) best = i;
	return { at: best, row: row(best) };
}

/** The title of the finale, set in two rows. A wide window breaks it where the text does, a
 *  narrow one into two rows of about one length, so that no short word stands alone (Closing.module.css). */
function Invite({ rows }: { rows: readonly string[] }) {
	const words = rows.join(' ').split(' ');
	const wide = (rows[0] ?? '').split(' ').length;
	const narrow = balanced(words);
	// The size follows the longest row, or the whole title where it takes one line
	const size = {
		'--row': Math.max(...rows.map((row) => row.length)),
		'--row-narrow': narrow.row,
		'--all': words.join(' ').length,
	} as CSSProperties;
	return (
		<h2
			className={`display display--caps ${s.invite}`}
			style={size}
			aria-label={words.join(' ')}
			data-cue="letters"
		>
			{words.map((word, i) => (
				<Fragment key={i}>
					{i > 0 && ' '}
					{i > 0 && (i === wide || i === narrow.at) && (
						<br
							className={i !== wide ? s.narrowBreak : i === narrow.at ? undefined : s.wideBreak}
						/>
					)}
					<Split
						text={word}
						by="letter"
						from={letters(words.slice(0, i).join(''))}
						of={letters(words.join(''))}
						spoken={false}
					/>
				</Fragment>
			))}
		</h2>
	);
}

export function Closing() {
	const { footer, links, finale, locale } = useDict();
	return (
		<div data-closing="" className={s.closing}>
			<Questions />

			<div className={s.end}>
				<div className={`${f.scene} ${s.nyx}`} data-p="" style={scene(64, 50, 1.4)}>
					<Art name="nyx" w={100} x={0} y={10} to={[0, 0]} span={[0.05, 0.42]} narrow={1.65} />
				</div>
				<div className={`night ${s.night}`}>
					<div className={`${f.scene} ${s.band}`} style={scene(22, 50, 2.6)}>
						<Art name="band" w={130} x={-15} y={0} night narrow={2.6} />
					</div>
					<section id="bild-5" tabIndex={-1} className={s.finale} data-reveal="92">
						<Invite rows={finale.title} />
						<div className={s.go} data-cue="rise" style={{ '--d': '0.25s' } as CSSProperties}>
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
							<div className={s.column}>
								<nav className={s.column} aria-label={footer.product}>
									<a href="#fragen">{footer.questions}</a>
									<SitePage href={links.guides}>{footer.guides}</SitePage>
								</nav>
								<nav className={s.column} aria-label={footer.account}>
									<a href={appUrl(links.login)} data-cta="footer_login">
										{footer.login}
									</a>
								</nav>
							</div>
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
				</div>
			</div>
		</div>
	);
}
