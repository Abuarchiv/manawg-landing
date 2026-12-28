'use client';

import { useEffect } from 'react';
import './landing.css';
import { AndroidDialog } from '../android/AndroidApp';
import { Closing } from './closing/Closing';
import { start } from './core/loop';
import { reveal } from './core/reveal';
import { initScroll } from './core/scroll';
import { DictContext, type Home, useDict } from './dict';
import { Film } from './film/Film';
import { Header } from './shell/Header';

// Root of the landing: the header is fixed to the window, the content follows in the normal document flow.
// The pictures (film/) and the closing block follow one another in the document; film/drive.ts turns the
// scroll position into everything that moves.

function LandingInner() {
	const dict = useDict();
	useEffect(() => {
		const root = document.getElementById('final') as HTMLElement;
		const stopScroll = initScroll(root);
		const stop = start();
		const stopReveal = reveal(root);
		return () => {
			stopScroll();
			stop();
			stopReveal();
		};
	}, []);

	return (
		<div id="final">
			{/* Skip link as the first tab stop, visible only on focus (landing.css .skip-link) */}
			<a className="skip-link" href="#content">
				{dict.skip}
			</a>
			<Header />
			<main id="content" tabIndex={-1}>
				<Film />
				<Closing />
			</main>
			<AndroidDialog />
		</div>
	);
}

export function Landing({ home }: { home: Home }) {
	return (
		<DictContext value={home}>
			<LandingInner />
		</DictContext>
	);
}
