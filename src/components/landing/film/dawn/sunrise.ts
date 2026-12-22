// Daybreak. The stage stands still while the scroll drives Helios up from the left over the ink of the night, and
// from the halo round his head the day breaks (rays.ts). The style sheet lays the stage out with everything at
// the end of its way; this moves him there, drifts the night clouds off and lets the title be written once the
// paper is whole. He himself is drawn and stirred by the wind like any plate (live.ts).
// Without WebGL2 and with reduced motion the style sheet, or data-off, leaves the page without a stage.

import { loop, onFrame } from '../../core/loop';
import { cl } from '../../core/math';
import { BANKS } from './rays';
import { type Rect, type Sky, sky } from './sky';

/** The middle of the halo in the plate, in shares of its width and height, and how far its long spikes reach, in
 *  shares of the width. */
const HEAD = [0.2551, 0.2072] as const;
const SPIKE = 0.107;
/** The rays begin when the top of the stage is this share of the window below its top. */
const EARLY = 0.35;
/** Shares of the pinned way: the day is whole at DAY, and the title is written over TITLE. */
const DAY = 0.92;
const TITLE = [0.76, 0.9] as const;
/** How long the wind blows on by itself, in milliseconds. */
const BREATH = 20_000;

/** A cloud of the night: its middle and width, in shares of the stage, how high it stands to its width, and where
 *  the morning wind takes it. Laid over each other they make long banks, and no two look alike. */
type Bank = readonly [
	x: number,
	y: number,
	width: number,
	rise: number,
	driftX: number,
	driftY: number,
];
const BROAD: readonly Bank[] = [
	[0.04, 0.2, 0.46, 1, -0.55, -0.1],
	[0.27, 0.25, 0.3, 0.55, -0.7, -0.12],
	[0.66, 0.02, 0.5, 0.6, 0.1, -0.4],
	[0.53, 0.05, 0.28, 0.6, -0.1, -0.45],
	[0.6, 0.99, 0.62, 0.42, 0.55, 0.22],
];
const NARROW: readonly Bank[] = [
	[0.08, 0.17, 0.9, 1, -1, -0.1],
	[0.5, 0.23, 0.6, 0.55, -1.2, -0.05],
	[0.9, 0.05, 0.9, 0.6, 0.6, -0.4],
	[0.98, 0.5, 0.7, 0.6, 0.9, -0.05],
	[0.2, 1, 1.4, 0.45, -0.9, 0.2],
];

const smooth = (from: number, to: number, x: number) => {
	const t = cl((x - from) / (to - from));
	return t * t * (3 - 2 * t);
};

/** Where the parts of the stage lie, read when the layout changes. */
interface Layout {
	/** Top of the way in the document, and how far the stage stays pinned. */
	top: number;
	pin: number;
	w: number;
	h: number;
	/** The plate of the god at the end of his way, and the mountain. */
	sun: Rect;
	mount: Rect;
}

export function sunrise(way: HTMLElement): () => void {
	if (matchMedia('(prefers-reduced-motion: reduce)').matches) return () => {};
	const stage = way.firstElementChild as HTMLElement;
	const sun = stage.querySelector('img[data-art="helios"]') as HTMLImageElement;
	const mount = stage.querySelector('img[data-art="olympus"]') as HTMLImageElement;
	/** No stage after all: the page stands as it is without one. */
	const off = () => {
		way.dataset.off = '';
		sun.style.transform = '';
	};
	if (!('WebGL2RenderingContext' in window)) {
		off();
		return () => {};
	}
	// The halo keeps still, so the rays stay on its spikes; the mountain is drawn with the sky, not by the wind
	sun.dataset.steady = '';
	mount.removeAttribute('data-art');

	const box = (img: HTMLImageElement): Rect => [
		img.offsetLeft,
		img.offsetTop,
		img.offsetWidth,
		img.offsetHeight,
	];
	let at: Layout | null = null;
	// What the sky and the page show now, so that nothing is drawn or written twice
	let drawn = '';
	let written = -1;
	let shifted = '';
	const measure = () => {
		drawn = '';
		shifted = '';
		// The style sheet decides whether there is a stage at all
		if (getComputedStyle(stage).position !== 'sticky') {
			at = null;
			sun.style.transform = '';
			return;
		}
		at = {
			top: way.getBoundingClientRect().top + scrollY,
			pin: way.offsetHeight - stage.offsetHeight,
			w: stage.clientWidth,
			h: stage.clientHeight,
			sun: box(sun),
			mount: box(mount),
		};
	};
	const resized = new ResizeObserver(measure);
	resized.observe(way.closest('#final') as HTMLElement);
	resized.observe(stage);
	sun.addEventListener('load', measure);
	mount.addEventListener('load', measure);

	let lit: Sky | null = null;
	let gone: AbortController | null = null;
	const dark = () => {
		gone?.abort();
		gone = null;
		lit?.canvas.remove();
		lit?.free();
		lit = null;
	};
	const near = new IntersectionObserver(
		([entry]) => {
			if (!entry?.isIntersecting) return dark();
			if (gone || !at) return;
			gone = new AbortController();
			const { signal } = gone;
			sky(mount, sun, signal)
				.then((made) => {
					if (signal.aborted) return made?.free();
					if (!made) {
						at = null;
						return off();
					}
					lit = made;
					drawn = '';
					made.canvas.addEventListener('webglcontextlost', () => {
						if (lit === made) dark();
					});
				})
				.catch((error) => {
					if (!signal.aborted) console.error(error);
				});
		},
		{ rootMargin: '150% 0px' },
	);
	near.observe(way);

	let stirred = performance.now();
	const stir = () => {
		stirred = performance.now();
	};
	addEventListener('pointermove', stir, { passive: true });

	// Filled anew for every picture, never made anew
	const rects: [number, number, number, number][] = Array.from({ length: BANKS + 1 }, () => [
		0, 0, 0, 0,
	]);
	let time = 0;
	let last = 0;
	let breath = 0;
	let was = -1;
	const stop = onFrame((now) => {
		if (!at) return;
		const y = scrollY;
		const begin = at.top - loop.vh;
		if (y < begin - 200 || y > at.top + at.pin + at.h + 200) {
			last = 0;
			return;
		}
		if (y !== was) stirred = now;
		was = y;
		const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
		last = now;

		const q = cl((y - at.top) / at.pin);
		const early = loop.vh * EARLY;
		const grow = cl((y - at.top + early) / (at.pin * DAY + early));
		// The wind stirs while somebody is there, and lies still once the day is whole
		const calm = now - stirred > BREATH;
		breath += ((calm || grow >= 1 ? 0 : 1) - breath) * (1 - Math.exp(-dt * 1.5));
		if (breath < 0.01) breath = 0;
		if (breath) time += dt;

		// He comes up in an arc from the lower left, fast at first, and settles where the day leaves him
		const behind = (1 - cl((y - begin) / (loop.vh + at.pin * 0.86))) ** 1.3;
		const [left, top, width, height] = at.sun;
		// From where his head is half hidden; in a narrow window it hardly has room to travel
		const narrow = at.w / at.h <= 0.8;
		const head = left + width * HEAD[0];
		const dx = -behind * (narrow ? head + at.w * 0.06 : head * 1.6);
		const dy = behind * at.h * 0.2 + breath * at.h * 0.004 * Math.sin(time * 1.7) * (1 - grow);
		const move = `translate3d(${dx.toFixed(1)}px,${dy.toFixed(1)}px,0)`;
		if (move !== shifted) {
			shifted = move;
			sun.style.transform = move;
		}
		const title = Math.round(cl((q - TITLE[0]) / (TITLE[1] - TITLE[0])) * 1000) / 1000;
		if (title !== written) {
			written = title;
			way.style.setProperty('--title', String(title));
		}
		way.toggleAttribute('data-day', grow > 0.8);

		if (!lit) return;
		// The quality only ever falls, so it can be counted in with the way of the day
		const state = `${move} ${grow} ${loop.quality}`;
		if (state === drawn && !breath) return;
		drawn = state;

		const hx = left + dx + width * HEAD[0];
		const hy = top + dy + height * HEAD[1];
		// The rays go out from the tips of the halo to far past the farthest corner, the same share further with
		// every step of the scroll; as they go they swell, from lines that stand apart to lines that touch
		const halo = width * SPIKE;
		const far = Math.hypot(Math.max(hx, at.w - hx), Math.max(hy, at.h - hy));
		const reach = halo * ((5.5 * far) / halo) ** grow;
		const swell =
			smooth(0, 0.06, grow) *
			(0.74 +
				0.26 * smooth(0.25, 0.65, grow) +
				0.55 * smooth(0.6, 0.9, grow) +
				2.2 * smooth(0.84, 1, grow));
		const banks = narrow ? NARROW : BROAD;
		const blown = smooth(0.34, 0.82, grow);
		for (let i = 0; i < BANKS; i++) {
			const [bx, by, share, rise, driftX, driftY] = banks[i] as Bank;
			const wide = share * at.w;
			const high = wide * lit.bank * rise;
			const rect = rects[i] as [number, number, number, number];
			rect[0] = (bx + driftX * blown) * at.w - wide / 2;
			// none is cut by the top of the stage, which is seen while it comes up
			rect[1] =
				Math.max(8, by * at.h - high / 2) + (driftY * blown + behind * 0.04 * (i + 1)) * at.h;
			rect[2] = wide;
			rect[3] = high;
		}
		const mountain = rects[BANKS] as [number, number, number, number];
		for (let i = 0; i < 4; i++) mountain[i] = at.mount[i] as number;
		lit.draw({
			w: at.w,
			h: at.h,
			sun: [hx, hy, reach, swell],
			day: [
				smooth(0.6, 1, grow),
				far * 1.3 * smooth(0.36, 0.8, grow),
				halo * (0.8 + 2.4 * smooth(0.3, 0.8, grow)) * smooth(0.12, 0.4, grow),
				smooth(0.55, 0.85, grow),
			],
			rects,
			god: [left + dx, top + dy, width, height],
			halo,
			time,
			breath,
		});
		if (!lit.canvas.isConnected) stage.prepend(lit.canvas);
	});

	measure();
	return () => {
		stop();
		near.disconnect();
		resized.disconnect();
		dark();
		removeEventListener('pointermove', stir);
		sun.removeEventListener('load', measure);
		mount.removeEventListener('load', measure);
		sun.style.transform = '';
		delete sun.dataset.steady;
		mount.dataset.art = 'olympus';
	};
}
