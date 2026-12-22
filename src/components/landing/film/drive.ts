// Scroll driver of the home page. Every element marked data-p gets one number, --p: how far it has travelled
// through the window (0 as its top edge enters at the bottom, 1 as its bottom edge leaves at the top),
// optionally cut to a part of that way with data-p="from to". A scene that stands still for a while (data-p="stand") counts
// from the moment it stands to the moment it is let go. The style sheet turns the number into
// everything that moves: letters that appear, pictures that lag behind the page, pictures that travel.
// Nothing here plays on its own; when the page stands, the picture stands.

import { onFrame } from '../core/loop';

interface Mark {
	el: HTMLElement;
	top: number;
	/** How far the page is scrolled from 0 to 1 */
	way: number;
	a: number;
	b: number;
	p: number;
}

/**
 * Loads the plates ahead of the window, three at a time and in the order of the page, so that on a slow line the
 * next one is there before the one after it. The way to the column is fetched while the visitor looks at the
 * opening, the column (show/Show.tsx) and what follows it once they start to scroll.
 */
function loadAhead(root: HTMLElement, signal: AbortSignal) {
	const load = async (queue: Element[]) => {
		const next = async () => {
			for (let el = queue.shift(); el && !signal.aborted; el = queue.shift()) {
				if (!(el instanceof HTMLImageElement)) el.dispatchEvent(new Event('ahead'));
				// A plate that is not shown at this width has no box and is not fetched
				else if (el.getClientRects().length > 0) {
					while (!el.src && !signal.aborted) await new Promise((done) => setTimeout(done, 50));
					if (el.complete) continue;
					el.loading = 'eager';
					await el.decode().catch(() => {});
				}
			}
		};
		await Promise.all([next(), next(), next()]);
	};
	const all = [...root.querySelectorAll('img[loading="lazy"], canvas')];
	const column = all.findIndex((el) => el instanceof HTMLCanvasElement);
	const later = all.splice(column < 0 ? all.length : column);
	const scrolled = new Promise((done) =>
		addEventListener('scroll', done, { once: true, passive: true, signal }),
	);
	const opened = new Promise<unknown>((done) => {
		if (document.readyState === 'complete') done(null);
		else addEventListener('load', done, { once: true, signal });
	});
	// The plates of the first scenes get their addresses one scene after the other (Film.tsx), the rest follows them
	const held = all.filter((el) => el instanceof HTMLImageElement && !el.src);
	const first = Promise.race([opened, scrolled])
		.then(() => load(held))
		.then(() => load(all.filter((el) => !held.includes(el))));
	void Promise.all([first, scrolled]).then(() => load(later));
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
			if (el.dataset.p === 'stand') {
				const stage = (el.parentElement as HTMLElement).getBoundingClientRect();
				// On a phone the scene already stands while its title comes in: nothing leaves before the title is read
				const act = (el.closest('section') as HTMLElement).getBoundingClientRect();
				const top = Math.max(stage.top + r.height, act.top + H) + y;
				return { el, top, way: Math.max(1, stage.bottom + y - top), a: 0, b: 1, p: -1 };
			}
			const [a, b] = (el.dataset.p || '0 1').split(' ').map(Number);
			return { el, top: r.top + y, way: H + r.height, a: a ?? 0, b: b ?? 1, p: -1 };
		});
		seen = -1;
	};

	const frame = () => {
		const y = scrollY;
		if (y === seen) return;
		seen = y;
		for (const m of marks) {
			const t = (y + H - m.top) / m.way;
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
	const gone = new AbortController();
	loadAhead(root, gone.signal);
	measure();
	const stop = onFrame(frame);
	return () => {
		stop();
		cancelAnimationFrame(queued);
		observer.disconnect();
		gone.abort();
	};
}
