// How the words of the home page come in, after the engraved references: nothing is replaced or scrambled, letters
// and lines only gain their ink, and they lose it again when the page goes back up above them. The spans come from
// core/Split.tsx; the style sheet (landing.css, [data-cue]) holds the timing.
//
//   data-reveal   a block that is written once its top passes 92 % of the window (or the share it names, data-in),
//                 so that it stands whole when it has come a little way up, and taken back when it has gone down
//                 out of the window again
//   data-cue      what moves inside it: "letters" (opacity per letter), "lines" (words numbered by their line
//                 rise line by line), "rise" (the element as a whole)
//   data-scrub    a large statement whose letters follow the scroll itself, one after another, from a quarter of
//                 their ink: written from the moment its top enters the window and complete once about two thirds of
//                 it stand in the window, over no less than 12 % of the window's height, so that wherever the page
//                 comes to rest, a statement that can be read is whole. In an upright window it starts from a little
//                 more ink
//
// The hidden state only holds under data-reveal-ready, set here: without JavaScript every word simply stands.

import { onFrame } from './loop';

/** Numbers the words of a block by the line they stand on, again whenever the block changes its width. */
function number(el: HTMLElement) {
	const words = [...el.querySelectorAll<HTMLElement>('[data-shown] > span')];
	const count = () => {
		let line = -1;
		let top = Number.NEGATIVE_INFINITY;
		for (const word of words) {
			if (word.offsetTop > top + 2) {
				line++;
				top = word.offsetTop;
			}
			word.style.setProperty('--l', String(line));
		}
	};
	const observer = new ResizeObserver(count);
	observer.observe(el);
	return () => observer.disconnect();
}

/** The scrubbed statements: each letter fades over a twelfth of the way, the next starts a little later. */
function scrub(els: HTMLElement[]) {
	const items = els.map((el) => ({
		el,
		section: el.closest('section'),
		letters: [...el.querySelectorAll<HTMLElement>('[data-shown] span')],
		top: 0,
		h: 0,
		land: 0,
		shown: -1,
		last: [] as number[],
	}));
	const measure = () => {
		const y = scrollY;
		for (const item of items) {
			const r = item.el.getBoundingClientRect();
			item.top = r.top + y;
			item.h = r.height;
			// Where a link to the section brings the page: the statement is written by then, however low the window
			const section = item.section ?? item.el;
			const margin = Number.parseFloat(getComputedStyle(section).scrollMarginTop) || 0;
			item.land = section.getBoundingClientRect().top + y - margin;
		}
	};
	measure();
	// The page above can change its height without the statement changing its own, and so can the window
	const observer = new ResizeObserver(measure);
	for (const item of items) observer.observe(item.el);
	observer.observe(document.body);
	addEventListener('resize', measure);
	let then = 0;
	const stop = onFrame((now) => {
		const H = innerHeight;
		const y = scrollY;
		const upright = innerWidth < H;
		const faint = upright ? 0.28 : 0.24;
		// Like a scrub of half a second: the ink catches up with the scroll instead of jumping
		const dt = then ? Math.min(100, now - then) : 100;
		then = now;
		for (const item of items) {
			// From its top entering the window until about two thirds of it are in, or to where a link lands, if that
			// comes first: a statement that can be read is written
			const from = item.top - H;
			const to = Math.max(from + 1, Math.min(from + Math.max(item.h * 0.65, H * 0.12), item.land));
			const target = Math.min(1, Math.max(0, (y - from) / (to - from)));
			if (item.shown < 0) item.shown = target;
			item.shown += (target - item.shown) * (1 - Math.exp(-dt / 160));
			if (Math.abs(target - item.shown) < 0.0005) item.shown = target;
			const n = item.letters.length;
			const fade = 1 / 12;
			const step = n > 1 ? (1 - fade) / (n - 1) : 0;
			item.letters.forEach((letter, i) => {
				const t = Math.min(1, Math.max(0, (item.shown - i * step) / fade));
				const ink = Math.round((faint + (1 - faint) * (1 - (1 - t) ** 2)) * 100) / 100;
				if (item.last[i] === ink) return;
				item.last[i] = ink;
				letter.style.opacity = String(ink);
			});
		}
	});
	return () => {
		stop();
		observer.disconnect();
		removeEventListener('resize', measure);
		for (const item of items) for (const letter of item.letters) letter.style.opacity = '';
	};
}

export function reveal(root: HTMLElement): () => void {
	const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
	// A block is written once its top is above 92 % of the window (or the share given in data-reveal). It is taken
	// back only when it has gone down out of the window again; above the window it stays written.
	const H = innerHeight;
	const out = new IntersectionObserver((entries) => {
		for (const { target, isIntersecting, boundingClientRect } of entries) {
			if (!isIntersecting && boundingClientRect.top > 0) target.removeAttribute('data-in');
		}
	});
	const observers = new Map<string, IntersectionObserver>([['out', out]]);
	for (const el of root.querySelectorAll<HTMLElement>('[data-reveal]')) {
		const at = el.dataset.reveal || '92';
		// What the window shows when the page opens in the middle (a link, a reload) is written already
		if (el.getBoundingClientRect().top < H) el.setAttribute('data-in', '');
		let seen = observers.get(at);
		if (!seen) {
			seen = new IntersectionObserver(
				(entries) => {
					for (const { target, isIntersecting } of entries) {
						if (isIntersecting) target.setAttribute('data-in', '');
					}
				},
				{ rootMargin: `0px 0px -${100 - Number(at)}% 0px` },
			);
			observers.set(at, seen);
		}
		seen.observe(el);
		out.observe(el);
	}
	const stops = [...root.querySelectorAll<HTMLElement>('[data-cue="lines"]')].map(number);
	const scrubbed = [...root.querySelectorAll<HTMLElement>('[data-scrub]')];
	if (!calm && scrubbed.length) stops.push(scrub(scrubbed));
	root.setAttribute('data-reveal-ready', '');
	return () => {
		for (const seen of observers.values()) seen.disconnect();
		for (const stop of stops) stop();
		root.removeAttribute('data-reveal-ready');
	};
}
