'use client';

// The night sky of the finale: an engraved star chart behind the rider (sky/chart.ts) with the constellations of a
// shared home on it (sky/figures.ts). The sky turns round its pole as the page is scrolled, and the scroll draws
// each constellation as it comes up; the pointer makes one near it draw its lines again. The goddess and the words
// are never crossed: under her plate lies a silhouette in the colour of the night, the circle of the chart ends
// above the title, and nothing outside it may come near the words.
// Everything is printed to canvases once; while the page moves they are only turned, and a constellation is redrawn
// only when its own picture changes.

import { useEffect, useRef } from 'react';
import { loop, onFrame } from '../core/loop';
import s from './Sky.module.css';
import { type Box, print } from './sky/chart';
import { draw, type State } from './sky/draw';
import { FIGURES, type Figure, type FigureName } from './sky/figures';
import { PAPER } from './sky/ink';

/** The widest turn of the sky to either side, in radians. */
const SWEEP = 0.055;
const NAMES = Object.keys(FIGURES) as FigureName[];

/** Where each constellation stands: its middle as shares of the window width and of the plate's height (from the
 *  top of the plate), or beside the button; its width as a share of the window width. */
type Spot = readonly [x: number, y: number | 'go', w: number];
const WIDE: Record<FigureName, Spot> = {
	key: [0.093, 0.89, 0.16],
	pot: [0.205, 'go', 0.175],
	broom: [0.805, 'go', 0.18],
	jug: [0.912, 0.87, 0.14],
	house: [0.885, 0.04, 0.12],
};
const NARROW: Record<FigureName, Spot> = {
	key: [0.8, -0.18, 0.3],
	pot: [0.13, 'go', 0.23],
	broom: [0.87, 'go', 0.24],
	jug: [0.5, -0.25, 0.22],
	house: [0.19, -0.14, 0.29],
};

interface Body {
	el: HTMLCanvasElement;
	c: CanvasRenderingContext2D;
	figure: Figure;
	x: number;
	y: number;
	/** Width of the figure's box. */
	w: number;
	dpr: number;
	shown: string;
	/** When the pointer last woke it, and when one of its stars last took a breath. */
	woken: number;
	breathed: number;
	near: boolean;
}

/** The plate's outline with the hollows inside it closed, a little wider than the lines, in the colour of the night. */
function shade(canvas: HTMLCanvasElement, img: HTMLImageElement, ground: string) {
	// Small is enough for an edge that only meets hairlines, and quick to flood
	const w = 640;
	const h = Math.round((w * img.naturalHeight) / img.naturalWidth);
	canvas.width = w;
	canvas.height = h;
	const c = canvas.getContext('2d', { willReadFrequently: true });
	if (!c) return;
	const margin = 8.5;
	// The plate is scaled down once; the copies that widen it are taken from that
	const small = document.createElement('canvas');
	small.width = w;
	small.height = h;
	small.getContext('2d', { willReadFrequently: true })?.drawImage(img, 0, 0, w, h);
	c.drawImage(small, 0, 0);
	for (let i = 0; i < 12; i++) {
		const a = (i / 12) * Math.PI * 2;
		c.drawImage(small, Math.cos(a) * margin, Math.sin(a) * margin);
	}
	const data = c.getImageData(0, 0, w, h);
	const solid = (i: number) => (data.data[i * 4 + 3] as number) > 40;
	// Flood the ground from the rim; whatever it does not reach belongs to the figure
	const outside = new Uint8Array(w * h);
	const queue = new Int32Array(w * h);
	let end = 0;
	const visit = (i: number) => {
		if (outside[i] || solid(i)) return;
		outside[i] = 1;
		queue[end++] = i;
	};
	for (let x = 0; x < w; x++) {
		visit(x);
		visit((h - 1) * w + x);
	}
	for (let y = 0; y < h; y++) {
		visit(y * w);
		visit(y * w + w - 1);
	}
	for (let k = 0; k < end; k++) {
		const i = queue[k] as number;
		if (i % w) visit(i - 1);
		if (i % w < w - 1) visit(i + 1);
		if (i >= w) visit(i - w);
		if (i < w * (h - 1)) visit(i + w);
	}
	for (let i = 0; i < w * h; i++) data.data[i * 4 + 3] = outside[i] ? 0 : 255;
	c.putImageData(data, 0, 0);
	c.globalCompositeOperation = 'source-in';
	c.fillStyle = ground;
	c.fillRect(0, 0, w, h);
}

export function Sky() {
	const root = useRef<HTMLDivElement>(null);

	useEffect(() => {
		const layer = root.current;
		const section = layer?.parentElement;
		if (!layer || !section) return;
		// The canvases are made here and not in the markup: the page takes the first canvas it finds for the column's
		// (film/drive.ts)
		const sky = document.createElement('canvas');
		const rest = NAMES.map(() => document.createElement('canvas'));
		const under = document.createElement('canvas');
		const img = section.querySelector<HTMLImageElement>('[data-art="selene"]');
		const title = section.querySelector('h2');
		const go = section.querySelector<HTMLElement>('[data-go]');
		if (!img || !title || !go) return;
		const still = matchMedia('(prefers-reduced-motion: reduce)');
		let ground = '';
		let bodies: Body[] = [];
		let top = 0;
		let left = 0;
		let height = 0;
		let visible = false;
		let turned = Number.NaN;
		let sizeKey = '';

		// In a task of its own, so the chart and the silhouette do not add up to one long stall
		let later = 0;
		const shadow = () => {
			clearTimeout(later);
			later = window.setTimeout(() => {
				if (!img.complete || !img.naturalWidth) return;
				under.className = img.className;
				under.style.cssText = img.style.cssText;
				shade(under, img, ground);
			}, 60);
		};

		const place = () => {
			const frame = section.getBoundingClientRect();
			top = frame.top + scrollY;
			left = frame.left + scrollX;
			const W = Math.round(frame.width);
			const H = Math.round(frame.height);
			const key = `${W} ${H}`;
			if (key === sizeKey || !W || !H) return;
			sizeKey = key;
			height = H;
			turned = Number.NaN;
			ground = getComputedStyle(section.closest('.night') as Element).backgroundColor;
			const box = (el: Element): Box => {
				const r = el.getBoundingClientRect();
				return { x: r.left - frame.left, y: r.top - frame.top, w: r.width, h: r.height };
			};
			const words = [box(title), box(go)];
			const narrow = matchMedia('(max-aspect-ratio: 4/5)').matches;
			const plateTop =
				(img.offsetParent === section ? 0 : (img.offsetParent as HTMLElement).offsetTop) +
				img.offsetTop;
			const plateH = img.offsetWidth * (img.naturalHeight / img.naturalWidth || 0.667);
			const u = Math.min(1.8, Math.max(0.78, W / 1440));
			// The pole stands at her crescent, the circle reaches down to just above the words
			const px = W / 2;
			const py = plateTop + plateH * 0.1;
			const reach = (b: Box) =>
				Math.hypot(Math.max(b.x - px, 0, px - b.x - b.w), Math.max(b.y - py, 0));
			const r = Math.min(...words.map(reach)) - 30 * u;
			const far = Math.hypot(Math.max(px, W - px), H - py);
			const m = Math.ceil(far * SWEEP) + 4;
			const cw = W + m * 2;
			const chTop = Math.max(-m, py - r - 40 * u);
			const ch = H + m - chTop;
			const dpr = Math.min(devicePixelRatio || 1, 2, Math.sqrt(9e6 / (cw * ch)));
			Object.assign(sky.style, {
				left: `${-m}px`,
				top: `${chTop}px`,
				width: `${cw}px`,
				height: `${ch}px`,
				transformOrigin: `${px + m}px ${py - chTop}px`,
			});
			sky.width = Math.round(cw * dpr);
			sky.height = Math.round(ch * dpr);
			const c = sky.getContext('2d');
			if (!c) return;
			c.scale(dpr, dpr);
			c.fillStyle = PAPER;
			c.strokeStyle = PAPER;
			const spots = narrow ? NARROW : WIDE;
			const bodyDpr = Math.min(devicePixelRatio || 1, 2);
			bodies = NAMES.map((name, i) => {
				const [sx, sy, sw] = spots[name];
				let w = Math.min(sw * W, 330 * u);
				let x = sx * W;
				let y = plateTop + plateH * (typeof sy === 'number' ? sy : 0);
				// Beside the button, as far out as its words need in this language, below the title
				if (sy === 'go') {
					const b = words[1] as Box;
					const side = sx < 0.5 ? b.x : W - b.x - b.w;
					w = Math.min(w, side * 0.9);
					x = sx < 0.5 ? Math.min(x, b.x - w * 0.6) : Math.max(x, b.x + b.w + w * 0.6);
					y = b.y + (narrow ? 34 : 64 * u);
				}
				const el = rest[i] as HTMLCanvasElement;
				const size = w * 1.4;
				Object.assign(el.style, {
					left: `${x - size / 2}px`,
					top: `${y - size / 2}px`,
					width: `${size}px`,
					height: `${size}px`,
					transformOrigin: `${px - x + size / 2}px ${py - y + size / 2}px`,
				});
				el.width = el.height = Math.round(size * bodyDpr);
				const ctx = el.getContext('2d') as CanvasRenderingContext2D;
				return {
					el,
					c: ctx,
					figure: FIGURES[name](),
					x,
					y,
					w,
					dpr: bodyDpr,
					shown: '',
					woken: -1e9,
					breathed: -1e9,
					near: false,
				};
			});
			// The field of stars keeps away from the constellations as it does from the words
			const keep = [
				...words,
				...bodies.map((b) => ({
					x: b.x - b.w * 0.55,
					y: b.y - b.w * 0.55,
					w: b.w * 1.1,
					h: b.w * 1.1,
				})),
			];
			print(c, {
				px: px + m,
				py: py - chTop,
				r,
				w: cw,
				h: ch,
				u,
				sweep: SWEEP,
				keep: keep.map((b) => ({ ...b, x: b.x + m, y: b.y - chTop })),
			});
			shadow();
		};

		const paint = (b: Body, state: State) => {
			const key = `${state.lines.toFixed(3)} ${state.figure.toFixed(3)} ${state.swell.toFixed(2)}`;
			if (key === b.shown) return;
			b.shown = key;
			const { c, el } = b;
			c.setTransform(1, 0, 0, 1, 0, 0);
			c.clearRect(0, 0, el.width, el.height);
			const k = (b.w / 100) * b.dpr;
			c.setTransform(k, 0, 0, k, el.width / 2, el.height / 2);
			draw(c, b.figure, state, ground, Math.max(0.78, Math.min(1.6, b.w / 210)) * (100 / b.w));
		};

		const cl = (x: number) => Math.min(1, Math.max(0, x));
		let glint = 0;
		let turn = 0;
		const frame = (now: number) => {
			if (!visible || !bodies.length) return;
			const y = top - scrollY;
			const calm = still.matches;
			const angle = calm
				? 0
				: Math.round((cl((loop.vh - y) / (loop.vh + height)) - 0.5) * 2 * SWEEP * 5000) / 5000;
			if (angle !== turned) {
				turned = angle;
				const t = `rotate(${angle}rad)`;
				sky.style.transform = t;
				for (const b of bodies) b.el.style.transform = t;
			}
			// Now and then one of the stars takes a breath
			if (!calm && now > glint) {
				glint = now + 4200;
				(bodies[turn++ % bodies.length] as Body).breathed = now;
			}
			for (const b of bodies) {
				const q = calm ? 1 : cl((loop.vh * 1.02 - (y + b.y)) / (loop.vh * 0.34));
				const since = (now - b.woken) / 1500;
				const breath = (now - b.breathed) / 1800;
				const again = !calm && since < 1;
				paint(b, {
					lines: again ? Math.min(cl(q / 0.5), since * since * (3 - 2 * since)) : cl(q / 0.5),
					figure: cl((q - 0.3) / 0.7),
					swell: again
						? Math.sin(Math.PI * since)
						: !calm && breath < 1
							? Math.sin(Math.PI * breath) * 0.55
							: 0,
				});
			}
		};

		const point = (e: PointerEvent) => {
			const x = e.pageX - left;
			const y = e.pageY - top;
			for (const b of bodies) {
				const near = Math.hypot(x - b.x, y - b.y) < b.w * 0.7;
				if (near && !b.near && !still.matches) b.woken = performance.now();
				b.near = near;
			}
		};

		let queued = 0;
		const resized = new ResizeObserver(() => {
			cancelAnimationFrame(queued);
			queued = requestAnimationFrame(place);
		});
		let stop = () => {};
		let started = false;
		let gone = false;
		// Nothing is printed before the finale comes near
		const near = new IntersectionObserver(
			([entry]) => {
				visible = !!entry?.isIntersecting;
				if (!visible || started) return;
				started = true;
				layer.append(sky, ...rest);
				img.before(under);
				img.addEventListener('load', shadow);
				section.addEventListener('pointermove', point, { passive: true });
				// The words are measured as they will stand, in their own face
				document.fonts.ready.then(() => {
					if (gone) return;
					resized.observe(section);
					// The page above may still grow (questions opening)
					resized.observe(document.body);
					stop = onFrame(frame);
				});
			},
			{ rootMargin: '60% 0px' },
		);
		near.observe(section);
		return () => {
			gone = true;
			near.disconnect();
			resized.disconnect();
			cancelAnimationFrame(queued);
			clearTimeout(later);
			img.removeEventListener('load', shadow);
			section.removeEventListener('pointermove', point);
			stop();
			under.remove();
			layer.replaceChildren();
		};
	}, []);

	return <div ref={root} className={s.sky} aria-hidden="true" />;
}
