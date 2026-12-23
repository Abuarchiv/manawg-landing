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

// The end of the page: the questions put to the sphinx (Questions.tsx). Then Nyx draws the night up over the page, a
// star-strewn cloth in both hands, rising faster than the page does. In it the title and the button, and in the same block of ink the footer. The page ends
// on an engraved band.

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

/** The title of the finale, its letters numbered through both rows. */
function Invite({ rows }: { rows: readonly string[] }) {
	const all = rows.join(' ');
	// The size follows the longest row, on every window
	const size = { '--row': Math.max(...rows.map((row) => row.length)) } as CSSProperties;
	return (
		<h2 className={`display display--caps ${s.invite}`} style={size} data-cue="letters">
			{rows.map((row, i) => (
				<Fragment key={row}>
					{i > 0 && ' '}
					<span className={s.row}>
						<Split
							text={row}
							by="letter"
							from={letters(rows.slice(0, i).join(' '))}
							of={letters(all)}
						/>
					</span>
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

			<div className={`${f.scene} ${s.nyx}`} data-p="" style={scene(64, 50, 1.4)}>
				<Art name="nyx" w={100} x={0} y={20} to={[0, -2]} span={[0.05, 0.55]} narrow={1.4} />
			</div>
			<div className={`night ${s.night}`}>
				<section id="bild-5" tabIndex={-1} className={s.finale} data-reveal="92">
					<Invite rows={finale.title} />
					<div className={s.go} data-cue="rise" style={{ '--d': '0.3s' } as CSSProperties}>
						<a href={appUrl(links.create)} data-cta="finale_create" className="btn btn--big">
							{finale.create}
						</a>
						<a href={appUrl(links.invite)} data-cta="finale_invite" className={s.join}>
							{finale.invite}
						</a>
					</div>
				</section>
				<footer id="fusszeile" data-sec="fusszeile" tabIndex={-1} className={s.foot}>
					<div className={s.columns} data-reveal="95">
						<p className={s.brand} data-cue="rise">
							<span className="mark" />
							ManaWG
						</p>
						<div className={s.column} data-cue="rise" style={{ '--d': '0.04s' } as CSSProperties}>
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
						<nav
							className={s.column}
							aria-label={footer.legal}
							data-cue="rise"
							style={{ '--d': '0.08s' } as CSSProperties}
						>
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
