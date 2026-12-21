// Scroll driver of the home page. Every element marked data-p gets one number, --p: how far it has travelled
// through the window (0 as its top edge enters at the bottom, 1 as its bottom edge leaves at the top),
// optionally cut to a part of that way with data-p="from to". The style sheet turns the number into
// everything that moves: letters that appear, pictures that lag behind the page, pictures that travel.
// Nothing here plays on its own; when the page stands, the picture stands.

import { onFrame } from '../core/loop';

interface Mark {
	el: HTMLElement;
	top: number;
	h: number;
	a: number;
	b: number;
	p: number;
}

/** Three at a time and in the order of the page: on a slow line the next plate is there before the one after it. */
async function loadAhead(root: HTMLElement, signal: AbortSignal) {
	// A plate that is not shown at this width has no box and is not fetched
	const queue = [...root.querySelectorAll<HTMLImageElement>('img[loading="lazy"]')].filter(
		(img) => !img.complete && img.getClientRects().length > 0,
	);
	const next = async () => {
		for (let img = queue.shift(); img && !signal.aborted; img = queue.shift()) {
			img.loading = 'eager';
			await img.decode().catch(() => {});
		}
	};
	await Promise.all([next(), next(), next()]);
}

export function drive(root: HTMLElement): () => void {
	let marks: Mark[] = [];
	let H = innerHeight;
	let seen = -1;

	const measure = () => {
		H = innerHeight;
		const y = scrollY;
		marks = [...root.querySelectorAll<HTMLElement>('[data-p]')].map((el) => {
			const r = el.getBoundingClientRect();
			const [a, b] = (el.dataset.p || '0 1').split(' ').map(Number);
			return { el, top: r.top + y, h: r.height, a: a ?? 0, b: b ?? 1, p: -1 };
		});
		seen = -1;
	};

	const frame = () => {
		const y = scrollY;
		if (y === seen) return;
		seen = y;
		for (const m of marks) {
			const t = (y + H - m.top) / (H + m.h);
			const p = Math.round(Math.min(1, Math.max(0, (t - m.a) / (m.b - m.a))) * 1000) / 1000;
			if (p === m.p) continue;
			m.p = p;
			m.el.style.setProperty('--p', String(p));
		}
	};

	let queued = 0;
	const observer = new ResizeObserver(() => {
		cancelAnimationFrame(queued);
		queued = requestAnimationFrame(measure);
	});
	observer.observe(root);
	// Whoever starts to scroll will see the rest: from then on the plates load ahead of the window
	const gone = new AbortController();
	addEventListener('scroll', () => void loadAhead(root, gone.signal), {
		once: true,
		passive: true,
		signal: gone.signal,
	});
	measure();
	const stop = onFrame(frame);
	return () => {
		stop();
		cancelAnimationFrame(queued);
		observer.disconnect();
		gone.abort();
	};
}
