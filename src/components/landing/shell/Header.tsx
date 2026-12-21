'use client';

import { useEffect, useRef } from 'react';
import { appUrl } from '@/lib/app-origin';
import { useDict } from '../dict';
import s from './Header.module.css';

// Header: the button, fixed to the window: a slip of paper with a line around it, so it reads on paper and
// on ink alike. Mark and name stand in the opening itself (film/Film.tsx).
export function Header() {
	const { header, links } = useDict();
	const cta = useRef<HTMLAnchorElement>(null);
	useEffect(() => {
		// The button comes forward on the way back up and rests on the way down, so nothing passes under it
		// while the page is read; it also rests while the page shows a button of its own.
		const seen = new Set<Element>();
		let up = false;
		let last = scrollY;
		const set = () => cta.current?.toggleAttribute('data-rest', !up || seen.size > 0);
		const watch = new IntersectionObserver((entries) => {
			for (const e of entries) e.isIntersecting ? seen.add(e.target) : seen.delete(e.target);
			set();
		});
		for (const el of document.querySelectorAll('.btn--big')) watch.observe(el);
		const onScroll = () => {
			const y = scrollY;
			if (Math.abs(y - last) < 6) return;
			up = y < last;
			last = y;
			set();
		};
		window.addEventListener('scroll', onScroll, { passive: true });
		return () => {
			watch.disconnect();
			window.removeEventListener('scroll', onScroll);
		};
	}, []);
	return (
		<header data-header="" className={s.header}>
			<a
				ref={cta}
				data-rest=""
				data-cta="header_create"
				href={appUrl(links.create)}
				className={`btn btn--line btn--small ${s.cta}`}
			>
				{header.cta}
			</a>
		</header>
	);
}
