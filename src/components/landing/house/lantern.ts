// The oil lamp the visitor carries through the night house: where it stands and how far it reaches. It follows the
// mouse or a finger; without either it walks through the rooms that have just gone dark, drawn on by the scroll.
// At the end it goes back to the kitchen, into the last fire.

import { loop } from '../core/loop';
import { cl } from '../core/math';
import { createLamp, type Frame, ROOMS } from './lamp';

/** The walk of the lamp: the way through the house, then the point of the plate in percent. */
const WALK: readonly (readonly [number, number, number])[] = [
	[0, 52, 14], // the doves on the roof
	[0.34, 62, 42],
	[0.49, 79, 72], // the woman who scrubs
	[0.55, 80, 73],
	[0.61, 76, 52], // the man who counts
	[0.68, 49, 64], // the well and the washing
	[0.74, 70, 31], // the table
	[0.8, 46, 29], // the two on the loggia
	[0.86, 34, 56], // the cat on the stairs
	[0.91, 27, 32], // the loom
	[0.97, 15.6, 61], // the fire
];

/** A narrow window looks at a part of the house only and walks along it (House.module.css): its own way. */
const NARROW: typeof WALK = [
	[0, 50, 14],
	[0.34, 56, 30],
	[0.49, 62, 66],
	[0.58, 60, 72],
	[0.68, 50, 66], // the well and the washing
	[0.76, 45, 62],
	[0.83, 46, 29], // the two on the loggia
	[0.89, 34, 55], // the cat
	[0.93, 29, 32], // the loom
	[0.97, 15.6, 61],
];

/** The point of a way at q: a smooth curve through its stations. */
function walk(way: typeof WALK, q: number): [number, number] {
	let i = 0;
	while (i < way.length - 2 && q > (way[i + 1] as (typeof WALK)[number])[0]) i++;
	const at = (k: number) => way[Math.min(way.length - 1, Math.max(0, k))] as (typeof WALK)[number];
	const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
	const t = cl((q - b[0]) / (c[0] - b[0]));
	const curve = (n: 1 | 2) =>
		0.5 *
		(2 * b[n] +
			(c[n] - a[n]) * t +
			(2 * a[n] - 5 * b[n] + 4 * c[n] - d[n]) * t * t +
			(3 * b[n] - a[n] - 3 * c[n] + d[n]) * t * t * t);
	return [curve(1), curve(2)];
}

const smooth = (a: number, b: number, v: number) => {
	const t = cl((v - a) / (b - a));
	return t * t * (3 - 2 * t);
};

/** How long a touch holds the lamp before it walks on, in milliseconds. */
const HELD = 2600;

/**
 * Lays the canvas over the night house, once both printings of the house are there, and returns what moves it.
 * lights is the layer with the lit rooms; it and the dark house stay as they are until the canvas has drawn.
 */
export function carry(root: HTMLElement, lights: HTMLElement) {
	const house = lights.parentElement as HTMLElement;
	const stage = house.closest<HTMLElement>('[data-p]') as HTMLElement;
	const images = [lights, lights.previousElementSibling as HTMLElement].map(
		(el) => el.querySelector('img') as HTMLImageElement,
	);
	const canvas = document.createElement('canvas');
	canvas.setAttribute('aria-hidden', 'true');
	canvas.dataset.lamp = '';

	let gl: Awaited<ReturnType<typeof createLamp>> = null;
	let asked = false;
	let gone = false;
	// Sizes of the layout, read when they change, never in a frame
	let size = { w: 0, h: 0, left: 0, top: 0, stage: 0, vw: 0, clear: 0, narrow: false, dpr: 1 };
	let dirty = true;
	const measure = () => {
		const title = stage.querySelector('h2') as HTMLElement;
		size = {
			w: house.offsetWidth,
			h: house.offsetHeight,
			left: house.offsetLeft,
			top: house.offsetTop,
			stage: stage.offsetHeight,
			vw: stage.offsetWidth,
			clear: title.offsetTop + title.offsetHeight,
			narrow: matchMedia('(max-aspect-ratio: 4/5)').matches,
			dpr: devicePixelRatio,
		};
		dirty = true;
	};
	const observer = new ResizeObserver(measure);
	observer.observe(stage);
	observer.observe(house);

	// The pointer, in the window's own measures
	let mouse: { x: number; y: number } | null = null;
	let touch = { x: 0, y: 0, until: 0 };
	// A finger that scrolls does not take the lamp: only a tap does, or a finger drawn sideways
	let down = { x: 0, y: 0 };
	const move = (e: PointerEvent) => {
		if (e.pointerType === 'mouse') {
			mouse = { x: e.clientX, y: e.clientY };
			return;
		}
		if (e.type === 'pointerdown') {
			down = { x: e.clientX, y: e.clientY };
			return;
		}
		const across = Math.abs(e.clientX - down.x);
		const along = Math.abs(e.clientY - down.y);
		const tap = e.type === 'pointerup' && across + along < 12;
		if (tap || across > along + 8)
			touch = { x: e.clientX, y: e.clientY, until: performance.now() + HELD };
	};
	const leave = () => {
		mouse = null;
	};
	addEventListener('pointermove', move, { passive: true });
	addEventListener('pointerdown', move, { passive: true });
	addEventListener('pointerup', move, { passive: true });
	document.documentElement.addEventListener('pointerleave', leave);

	const load = async () => {
		asked = true;
		try {
			// From the file and not from the picture, so they are unpacked beside the main thread
			const [day, night] = await Promise.all(
				images.map(async (img) => {
					const reply = await fetch(img.currentSrc, { cache: 'force-cache' });
					return createImageBitmap(await reply.blob());
				}),
			);
			if (gone || !day || !night) return;
			const made = await createLamp(canvas, day, night);
			day.close();
			night.close();
			if (gone || !made) return made?.destroy();
			gl = made;
			house.append(canvas);
			dirty = true;
		} catch {
			// The plates stay as they are
		}
	};

	// Where the browser takes the canvas back, the plates show again
	canvas.addEventListener('webglcontextlost', () => {
		gl = null;
		canvas.remove();
		delete root.dataset.lit;
	});

	const frame: Frame = {
		plate: [0, 0, 0, 0],
		levels: new Float32Array(ROOMS.length),
		lamp: { x: 0, y: 0, r: 0, lx: 0, ly: 0 },
		hearth: { x: 0, y: 0, r: 0, lx: 0, ly: 0 },
		px: 1,
		t: 0,
	};
	// Where the lamp stands, in pixels of the house
	let x = Number.NaN;
	let y = 0;
	let then = 0;
	let seen = -1;
	let quality = 1;

	return {
		/** Called while the house is still a few windows away, so that nothing is set up as it comes in. */
		prepare() {
			// Only when the plates have their addresses, and not before the opening is painted
			if (!asked && images.every((img) => img.src && img.complete)) void load();
		},
		frame(now: number, q: number, out: number, box: DOMRect) {
			if (!gl) return;
			const { w, h, vw, dpr } = size;
			if (!w) return;
			const bleed = Math.round(w * 0.12);
			const cssW = w + 2 * bleed;
			const cssH = h + 2 * bleed;
			// Never more than five million pixels, and less where frames come slowly
			const scale = Math.min(dpr, 2, Math.sqrt(5e6 / (cssW * cssH))) * loop.quality;
			let all = q !== seen;
			if (dirty || quality !== loop.quality) {
				quality = loop.quality;
				canvas.width = Math.round(cssW * scale);
				canvas.height = Math.round(cssH * scale);
				canvas.style.cssText = `position:absolute;left:${-bleed}px;top:${-bleed}px;width:${cssW}px;height:${cssH}px;max-width:none;pointer-events:none`;
				dirty = false;
				all = true;
			}
			seen = q;

			// Where the house stands in the window: the stage is pinned, or comes and goes with the page
			const stageTop = box.top > 0 ? box.top : Math.min(0, box.bottom - size.stage);
			const tx = size.narrow ? (1 - q) * (vw - w) : 0;
			const left = size.left + tx;
			const top = stageTop + size.top;

			const full = Math.min(w * 0.12, vw * 0.25);
			// The lamp is lit as the first room goes dark, for over a lit one only its rays would show, in splinters
			// on the walls. At the end it goes into the fire
			const home = smooth(0.9, 0.975, q);
			const r = full * smooth(0.2, 1, out) * (1 - home);
			const held = now < touch.until ? touch : mouse;
			let gx: number;
			let gy: number;
			if (held) {
				gx = held.x - left;
				gy = held.y - top;
			} else {
				const [px, py] = walk(size.narrow ? NARROW : WALK, q);
				gx = (px / 100) * w;
				gy = (py / 100) * h;
			}
			const [, , , , fx, fy] = ROOMS[ROOMS.length - 1] as (typeof ROOMS)[number];
			const fire = [(fx / 100) * w, (fy / 100) * h] as const;
			// It stays in the window, under the title and over the house or just beside it
			gx = Math.min(
				Math.max(gx, Math.max(0, -left + full * 0.3)),
				Math.min(w, vw - left - full * 0.3),
			);
			gy = Math.min(Math.max(gy, size.clear - size.top + full * 1.05, h * 0.06), h * 0.94);
			gx += (fire[0] - gx) * home;
			gy += (fire[1] - gy) * home;
			// It has a little weight
			if (Number.isNaN(x)) [x, y] = [gx, gy];
			const dt = Math.min(0.1, then ? (now - then) / 1000 : 0.016);
			then = now;
			const k = 1 - Math.exp(-dt / 0.14);
			x += (gx - x) * k;
			y += (gy - y) * k;

			for (let i = 0; i < ROOMS.length - 1; i++) frame.levels[i] = 1 - cl(out - i);
			// The kitchen is the last: its light draws back into the hearth, and there it burns on
			const last = smooth(0.9, 0.99, q);
			frame.levels[ROOMS.length - 1] = 1 - last;

			const lean = (d: number) => Math.max(-1, Math.min(1, -d / (full || 1)));
			frame.plate = [bleed * scale, bleed * scale, w * scale, h * scale];
			frame.lamp.x = (x + bleed) * scale;
			frame.lamp.y = (y + bleed) * scale;
			frame.lamp.r = r * scale;
			frame.lamp.lx = lean(gx - x);
			frame.lamp.ly = lean(gy - y);
			frame.hearth.x = (fire[0] + bleed) * scale;
			frame.hearth.y = (fire[1] + bleed) * scale;
			frame.hearth.r = w * 0.078 * smooth(0.91, 0.99, q) * scale;
			frame.px = scale;
			frame.t = now / 1000;
			gl.draw(frame, all);
			if (!root.dataset.lit) root.dataset.lit = '';
		},
		destroy() {
			gone = true;
			observer.disconnect();
			removeEventListener('pointermove', move);
			removeEventListener('pointerdown', move);
			removeEventListener('pointerup', move);
			document.documentElement.removeEventListener('pointerleave', leave);
			gl?.destroy();
			canvas.remove();
			delete root.dataset.lit;
		},
	};
}
