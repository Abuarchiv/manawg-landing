// Daybreak. The stage stands still while the scroll drives Helios in from the left over the ink of the night, and
// from the halo round his head the day breaks (rays.ts). The style sheet lays the stage out with everything at
// the end of its way; this moves him there, drifts the clouds off and lets the title be written once the paper is
// whole. He himself is drawn and stirred by the wind like any plate (live.ts).
// Without WebGL2 and with reduced motion the style sheet, or data-off, leaves the page without a stage.

import { loop, onFrame } from '../../core/loop';
import { cl } from '../../core/math';
import { BANKS } from './rays';
import { type Frame, type Sky, sky } from './sky';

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
 *  the morning wind takes it. Three of very different size, each where the rays will strike it. */
type Bank = readonly [
	x: number,
	y: number,
	width: number,
	rise: number,
	driftX: number,
	driftY: number,
];
const BROAD: readonly Bank[] = [
	[0.1, 0.15, 0.44, 0.8, -0.8, -0.2],
	[0.68, 0.1, 0.3, 0.62, 0.3, -0.5],
	[0.62, 0.98, 0.56, 0.45, 0.5, 0.3],
];
const NARROW: readonly Bank[] = [
	[0.12, 0.2, 0.9, 0.9, -1.2, -0.1],
	[0.98, 0.5, 0.8, 0.6, 1, -0.1],
	[0.25, 1, 1.3, 0.45, -1, 0.2],
];

const smooth = (from: number, to: number, x: number) => {
	const t = cl((x - from) / (to - from));
	return t * t * (3 - 2 * t);
};

/** How far the light reaches, in shares of the way to the farthest corner, at every part of the day. It goes the
 *  same share further with every step, so that the paper wins evenly, and leaves fast at the end. */
const LIGHT: readonly (readonly [day: number, reach: number])[] = [
	[0, 0],
	[0.1, 0.11],
	[0.3, 0.36],
	[0.5, 0.78],
	[0.66, 1.35],
	[0.78, 2.6],
	[0.92, 16],
];
function light(day: number): number {
	let i = 1;
	while (i < LIGHT.length - 1 && day > (LIGHT[i] as (typeof LIGHT)[number])[0]) i++;
	const [from, low] = LIGHT[i - 1] as (typeof LIGHT)[number];
	const [to, high] = LIGHT[i] as (typeof LIGHT)[number];
	const t = cl((day - from) / (to - from));
	return low ? low * (high / low) ** t : high * t;
}

/** Where the parts of the stage lie, read when the layout changes. */
interface Layout {
	/** Top of the way in the document, and how far the stage stays pinned. */
	top: number;
	pin: number;
}

export function sunrise(way: HTMLElement): () => void {
	if (matchMedia('(prefers-reduced-motion: reduce)').matches) return () => {};
	const stage = way.firstElementChild as HTMLElement;
	const sun = stage.querySelector('img[data-art="helios"]') as HTMLImageElement;
	const mount = stage.querySelector('img[data-art="olympus"]') as HTMLImageElement;
	const title = stage.querySelector('h2') as HTMLElement;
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

	// Filled anew for every picture, never made anew. rects holds the clouds, then the mountain.
	const frame: Frame = {
		w: 0,
		h: 0,
		hx: 0,
		hy: 0,
		reach: 0,
		day: 0,
		halo: 0,
		spike: 0,
		spikeWide: 0,
		rects: new Float32Array((BANKS + 1) * 4),
		god: new Float32Array(4),
		crown: 1,
		breath: 0,
		time: 0,
	};
	let at: Layout | null = null;
	// What the sky and the page show now, so that nothing is drawn or written twice
	let drawn = false;
	let drawnGrow = -1;
	let drawnQuality = 0;
	let drawnAt = 0;
	let written = -1;
	let shiftX = Number.NaN;
	let shiftY = Number.NaN;
	const sunAt = new Float32Array(4);
	const mountAt = new Float32Array(4);
	const box = (img: HTMLImageElement, into: Float32Array) => {
		into[0] = img.offsetLeft;
		into[1] = img.offsetTop;
		into[2] = img.offsetWidth;
		into[3] = img.offsetHeight;
	};
	const measure = () => {
		drawn = false;
		shiftX = Number.NaN;
		// The style sheet decides whether there is a stage at all
		if (getComputedStyle(stage).position !== 'sticky') {
			at = null;
			sun.style.transform = '';
			return;
		}
		at = {
			top: way.getBoundingClientRect().top + scrollY,
			pin: way.offsetHeight - stage.offsetHeight,
		};
		frame.w = stage.clientWidth;
		frame.h = stage.clientHeight;
		box(sun, sunAt);
		box(mount, mountAt);
		// Where the letters of the title end: the crown of the sun stays under them
		const ground = stage.getBoundingClientRect();
		const letters = document.createRange();
		letters.selectNodeContents(title);
		const halo = (sunAt[2] as number) * SPIKE;
		const room = (sunAt[1] as number) + (sunAt[3] as number) * HEAD[1];
		const under = letters.getBoundingClientRect().bottom - ground.top + 20;
		frame.crown = Math.min(1, Math.max(0.35, (room - under - halo * 1.2) / (halo * 2.2)));
	};
	const resized = new ResizeObserver(measure);
	resized.observe(way.closest('#final') as HTMLElement);
	resized.observe(stage);
	sun.addEventListener('load', measure);
	mount.addEventListener('load', measure);
	void document.fonts.ready.then(measure);

	let lit: Sky | null = null;
	let gone: AbortController | null = null;
	let wanted = false;
	const dark = () => {
		gone?.abort();
		gone = null;
		lit?.canvas.remove();
		lit?.free();
		lit = null;
	};
	const rise = () => {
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
				drawn = false;
				// A context the browser takes away is made anew
				made.canvas.addEventListener('webglcontextlost', () => {
					if (lit !== made) return;
					dark();
					if (wanted) rise();
				});
			})
			.catch((error) => {
				if (!signal.aborted) console.error(error);
			});
	};
	const near = new IntersectionObserver(
		([entry]) => {
			wanted = entry?.isIntersecting ?? false;
			if (wanted) rise();
			else dark();
		},
		{ rootMargin: '150% 0px' },
	);
	near.observe(way);

	let stirred = performance.now();
	const stir = () => {
		stirred = performance.now();
	};
	addEventListener('pointermove', stir, { passive: true });

	let last = 0;
	let was = -1;
	const stop = onFrame((now) => {
		if (!at) return;
		const y = scrollY;
		const begin = at.top - loop.vh;
		if (y < begin - 200 || y > at.top + at.pin + frame.h + 200) {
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
		frame.breath += ((calm || grow >= 1 ? 0 : 1) - frame.breath) * (1 - Math.exp(-dt * 1.5));
		if (frame.breath < 0.01) frame.breath = 0;
		if (frame.breath) frame.time += dt;

		// He drives in from the left, all the way until the day is whole, and is already there as the night comes up
		const travel = cl((y - begin) / (loop.vh + at.pin * DAY));
		const behind = (1 - travel) ** 1.7;
		const [left = 0, top = 0, width = 0, height = 0] = sunAt;
		const narrow = frame.w / frame.h <= 0.8;
		const dx = -behind * (left + width * (narrow ? 0.34 : 0.4));
		const lift = Math.min(top * 0.8, Math.max(0, at.top - y) * 0.45);
		const dy = behind * frame.h * 0.14 - lift;
		const tx = Math.round(dx * 10) / 10;
		const ty = Math.round(dy * 10) / 10;
		const moved = tx !== shiftX || ty !== shiftY;
		if (moved) {
			shiftX = tx;
			shiftY = ty;
			sun.style.transform = `translate3d(${tx}px,${ty}px,0)`;
		}
		const writing = Math.round(cl((q - TITLE[0]) / (TITLE[1] - TITLE[0])) * 1000) / 1000;
		if (writing !== written) {
			written = writing;
			way.style.setProperty('--title', String(writing));
		}
		// Without a sky yet (after a jump) the paper comes sooner, so that the stage is never a bare wall of ink
		way.toggleAttribute('data-day', grow > (lit ? 0.85 : 0.5));

		if (!lit) return;
		if (drawn && !moved && grow === drawnGrow && loop.quality === drawnQuality) {
			// only the breath moves, once there are rays: half as often is enough for it
			if (!frame.breath || !grow || now - drawnAt < 30) return;
		}
		drawn = true;
		drawnGrow = grow;
		drawnQuality = loop.quality;
		drawnAt = now;

		const hx = left + dx + width * HEAD[0];
		const hy = top + dy + height * HEAD[1];
		const halo = width * SPIKE;
		const far = Math.hypot(Math.max(hx, frame.w - hx), Math.max(hy, frame.h - hy));
		frame.hx = hx;
		frame.hy = hy;
		frame.halo = halo;
		frame.day = grow;
		frame.reach = far * light(grow);
		// First the spikes of the halo run out into the night; the flames take them up
		frame.spike = halo + far * 1.25 * smooth(0, 0.46, grow);
		frame.spikeWide = width * 0.0075 * smooth(0, 0.1, grow) * (1 - smooth(0.46, 0.7, grow));
		const banks = narrow ? NARROW : BROAD;
		const blown = smooth(0.34, 0.86, grow);
		const rects = frame.rects;
		for (let i = 0; i < BANKS; i++) {
			const [bx, by, share, rise, driftX, driftY] = banks[i] as Bank;
			const wide = share * frame.w;
			const high = wide * lit.bank * rise;
			rects[i * 4] = (bx + driftX * blown) * frame.w - wide / 2;
			// none is cut by the top of the stage, which is seen while it comes up
			rects[i * 4 + 1] =
				Math.max(8, by * frame.h - high / 2) + (driftY * blown + behind * 0.04) * frame.h;
			rects[i * 4 + 2] = wide;
			rects[i * 4 + 3] = high;
		}
		rects.set(mountAt, BANKS * 4);
		frame.god[0] = left + dx;
		frame.god[1] = top + dy;
		frame.god[2] = width;
		frame.god[3] = height;
		lit.draw(frame);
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
