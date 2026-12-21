import type { Metadata } from 'next';
import { PLATES } from '@/components/landing/film/plates';
import { SYSTEM } from '@/content/system';
import { homePath, LANGUAGES, LOCALES } from '@/lib/locale';
import './globals.css';

export const metadata: Metadata = {
	title: '404 | ManaWG',
	robots: { index: false, follow: false },
};

// One static page serves every language: it holds the text in all of them and shows one. Before the first paint
// the script picks the language of the address, or without one in it the language of the system.
const LANG = Object.fromEntries(LOCALES.map((l) => [l, LANGUAGES[l].lang]));
const PICK = `(function(L){L=Object.assign(Object.create(null),L);var p=location.pathname.split('/')[1],n=(navigator.languages||[]).map(function(t){return t.slice(0,2)}).find(function(t){return L[t]});document.documentElement.lang=L[p]||L[n]||L.de})(${JSON.stringify(LANG).replace(/</g, '\\u003c')})`;
const SHOW_ONE = LOCALES.map(
	(l) => `html:not([lang="${LANGUAGES[l].lang}"]) [data-not-found="${l}"]`,
).join(',');

export default function NotFound() {
	const [w, h, v] = PLATES.ship;
	return (
		<html lang="de" suppressHydrationWarning>
			<head>
				<style>{`${SHOW_ONE}{display:none}`}</style>
				{/* biome-ignore lint/security/noDangerouslySetInnerHtml: fixed inline script, no user input */}
				<script dangerouslySetInnerHTML={{ __html: PICK }} />
			</head>
			<body>
				<main className="min-h-dvh overflow-hidden flex flex-col items-center justify-between gap-6 pt-[clamp(32px,7vh,72px)] text-center">
					{LOCALES.map((l) => (
						<div
							key={l}
							lang={LANGUAGES[l].lang}
							data-not-found={l}
							className="flex flex-col items-center px-5"
						>
							<h1 className="font-display font-normal m-0 mb-5 text-[clamp(40px,7vw,112px)] leading-[0.96] tracking-[-0.02em] uppercase text-balance">
								{SYSTEM[l].notFound.title}
							</h1>
							<p className="m-0 mb-7 max-w-[44ch] text-[17px] leading-[1.5]">
								{SYSTEM[l].notFound.text}
							</p>
							<a href={homePath(l)} className="btn">
								{SYSTEM[l].notFound.home}
							</a>
						</div>
					))}
					<img
						src={`/film/ship-s.avif?v=${v}`}
						srcSet={`/film/ship-s.avif?v=${v} ${w / 2}w, /film/ship.avif?v=${v} ${w}w`}
						sizes="max(100vw, 90vh)"
						alt=""
						width={w}
						height={h}
						className="block h-auto w-[max(100vw,90vh)] max-w-none"
					/>
				</main>
			</body>
		</html>
	);
}
