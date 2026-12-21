import type { Metadata } from 'next';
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
const PICK = `(function(L){L=Object.assign(Object.create(null),L);var p=location.pathname.split('/')[1],n=(navigator.languages||[]).map(function(t){return t.slice(0,2)}).find(function(t){return L[t]});document.documentElement.lang=L[p]||L[n]||L.de})(${JSON.stringify(LANG)})`;
const SHOW_ONE = LOCALES.map(
	(l) => `html:not([lang="${LANGUAGES[l].lang}"]) [data-not-found="${l}"]`,
).join(',');

export default function NotFound() {
	return (
		<html lang="de" suppressHydrationWarning>
			<head>
				<style>{`${SHOW_ONE}{display:none}`}</style>
				{/* biome-ignore lint/security/noDangerouslySetInnerHtml: fixed inline script, no user input */}
				<script dangerouslySetInnerHTML={{ __html: PICK }} />
			</head>
			<body>
				<main className="min-h-dvh bg-(--paper) flex flex-col items-center justify-center px-4 text-center">
					<span className="mark mb-6 h-[60px]" />
					{LOCALES.map((l) => (
						<div
							key={l}
							lang={LANGUAGES[l].lang}
							data-not-found={l}
							className="flex flex-col items-center"
						>
							<h1 className="font-display font-normal text-[34px] leading-[1.08] tracking-[-0.015em] text-(--text) mb-3">
								{SYSTEM[l].notFound.title}
							</h1>
							<p className="text-(--text) mb-6 max-w-sm">{SYSTEM[l].notFound.text}</p>
							<a href={homePath(l)} className="btn">
								{SYSTEM[l].notFound.home}
							</a>
						</div>
					))}
				</main>
			</body>
		</html>
	);
}
