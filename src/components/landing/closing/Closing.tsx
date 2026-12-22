'use client';

import type { CSSProperties } from 'react';
import { LanguageLink } from '@/components/LanguageLink';
import { appUrl } from '@/lib/app-origin';
import { fullLocale, homePath, LANGUAGES, LOCALES } from '@/lib/locale';
import { useDict } from '../dict';
import f from '../film/Film.module.css';
import { Art, Type } from '../film/parts';
import s from './Closing.module.css';
import { Riddles } from './Riddles';
import { Sky } from './Sky';

// The end of the page: the riddles of the sphinx (Riddles.tsx). Then Nyx draws the night up over the page, a star-strewn
// cloth in both hands. In it the rider before an engraved star chart (Sky.tsx), the title and the button, and in the
// same block of ink the footer. The page ends on an engraved band.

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
	const { footer, links, finale, locale } = useDict();
	const title = finale.title.join(' ');
	return (
		<div data-closing="" className={s.closing}>
			<Riddles />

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
