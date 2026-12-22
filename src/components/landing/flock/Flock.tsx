'use client';

// Swallows go with the visitor through the whole page: they come out of the opening, fly in the margins and the empty
// sky of the plates (roosts.ts), are left behind by a quick scroll and catch up, scatter from a hand, and at the end
// climb into the star chart and become stars of it. One canvas over the page draws them (gl.ts); their flight is in
// sim.ts, and what they keep clear of in survey.ts. When nobody stirs for a while they leave the window and nothing is
// drawn until someone does. With reduced motion and without WebGL the page is as it is without them.

import { useEffect, useRef } from 'react';
import { loop, onFrame } from '../core/loop';
import { cl } from '../core/math';
import { plate } from '../film/parts';
import s from './Flock.module.css';
import { FLOATS, renderer } from './gl';
import { flock, STEP } from './sim';
import { type Survey, survey } from './survey';

/** How long they stay when nobody stirs, in milliseconds. */
const BREATH = 20_000;
/** Largest area the canvas draws in pixels. */
const MOST_PIXELS = 8e6;
/** Distance of the eye from the page, in pixels: the perspective the birds are seen in. */
const EYE = 1400;
/** How much of its back, at least, a bird turns to the eye. */
const EDGE = 0.5;
/** Where they fly off to then: over the edges of the window. */
const AWAY = [-0.3, 0.1, 1.3, 0.05, 0.6, -0.5] as const;

const smooth = (x: number) => {
	const t = cl(x);
	return t * t * (3 - 2 * t);
};
const part = (x: number) => x - Math.floor(x);

/** The opening is complete: the page has loaded and its print has run. */
async function opened(gone: AbortSignal) {
	if (document.readyState !== 'complete')
		await new Promise((done) => addEventListener('load', done, { once: true, signal: gone }));
	const print = document.querySelector('#film [data-p]')?.getAnimations() ?? [];
	await Promise.allSettled(print.map((a) => a.finished));
}

async function fly(host: HTMLElement, root: HTMLElement, gone: AbortSignal) {
	await opened(gone);
	const reply = await fetch(plate('swallow'), { priority: 'low', signal: gone });
	const art = await createImageBitmap(await reply.blob(), { colorSpaceConversion: 'none' });
	await document.fonts.ready;
	if (gone.aborted) {
		art.close();
		return;
	}

	const wide = innerWidth;
	const count = wide < 600 ? 12 : wide < 1100 ? 18 : 26;
	const scale = Math.min(1.25, Math.max(1, wide / 1440));
	// spans at the depth of the page; nearer and farther ones are seen from about 26 to 90 pixels
	const [small, large] = wide < 600 ? [34, 58] : wide < 1100 ? [38, 66] : [42 * scale, 76];
	const { birds, gather, startle, step, time } = flock(count, small, large);
	const canvas = document.createElement('canvas');
	let gl = renderer(canvas, art, count, EYE);
	if (!gl) return;
	host.append(canvas);

	/** How far each is turned into a star, in which order they turn, and the order from far to near. */
	const fold = new Float32Array(count);
	const rank = Array.from({ length: count }, (_, i) => (i * 11 + 5) % count);
	const order = Array.from({ length: count }, (_, i) => i);
	const turns = order.slice().sort((a, b) => (rank[a] as number) - (rank[b] as number));
	const data = new Float32Array(count * 2 * FLOATS);
	const sky = {
		w: 0,
		h: 0,
		scroll: scrollY,
		roost: new Float32Array(6),
		spread: 0,
		keep: new Float32Array(0),
		keeps: 0,
		still: 0,
	};
	let stirred = performance.now();
	let moved = stirred;
	let last = 0;
	let owed = 0;
	let drawn = false;

	const measure = () => {
		sky.w = host.clientWidth;
		sky.h = host.clientHeight;
		sky.spread = sky.w * (sky.w < sky.h ? 0.18 : 0.105);
		return survey(root);
	};
	let page: Survey = measure();
	// once the layout has come to rest: an opening question changes it in every frame of its way
	let queued = 0;
	const again = () => {
		clearTimeout(queued);
		queued = window.setTimeout(() => {
			page = measure();
		}, 120);
	};
	const resized = new ResizeObserver(again);
	resized.observe(root);
	resized.observe(host);
	sky.roost.set(page.look(sky.scroll, sky.w, sky.h).roost);
	gather(sky);

	const stir = () => {
		stirred = performance.now();
	};
	const point = (e: PointerEvent) => {
		stir();
		if (e.pointerType === 'mouse') startle(e.clientX, e.clientY, 120, 330, scrollY);
	};
	const tap = (e: MouseEvent) => {
		stir();
		if (e.detail) startle(e.clientX, e.clientY, 260, 940, scrollY);
	};
	const listen = { passive: true, signal: gone } as const;
	addEventListener('pointermove', point, listen);
	addEventListener('click', tap, listen);
	for (const type of ['keydown', 'touchstart', 'wheel']) addEventListener(type, stir, listen);

	/** One bird into the data, twice: its paper line, then itself. finale: where the chart begins and how high it is. */
	const write = (i: number, n: number, { finale, words }: ReturnType<Survey['look']>) => {
		const x = birds.x[i] as number;
		const y = (birds.y[i] as number) - sky.scroll;
		const s = fold[i] as number;
		if (s >= 1 || (s === 0 && (x < -90 || x > sky.w + 90 || y < -90 || y > sky.h + 90))) return n;
		let px = x - sky.w / 2;
		let py = sky.h / 2 - y;
		let pz = birds.z[i] as number;
		// Near words it draws off into the depth, so far that it never touches them, and comes back beyond
		const seen = EYE / (EYE - pz);
		const reach = (birds.size[i] as number) * seen;
		let room = 1;
		for (let k = 0; k < words && room > 0; k++) {
			const at = k * 4;
			const sx = sky.w / 2 + px * seen;
			const sy = sky.h / 2 - py * seen;
			const dx = Math.max((sky.keep[at] as number) - sx, 0, sx - (sky.keep[at + 2] as number));
			const dy = Math.max((sky.keep[at + 1] as number) - sy, 0, sy - (sky.keep[at + 3] as number));
			room = Math.min(room, cl((Math.hypot(dx, dy) / reach - 0.06) / 0.56));
		}
		const vx = birds.vx[i] as number;
		const vy = -(birds.vy[i] as number);
		const speed = Math.hypot(vx, vy);
		let fx = vx;
		let fy = vy;
		// climbing, it lifts its head towards the eye
		let fz = (birds.vz[i] as number) * 0.7 + vy * 0.3;
		const drive = birds.drive[i] as number;
		let span = (birds.size[i] as number) * smooth(room);
		let amp = drive * (0.8 + 0.25 * Math.min(1, birds.fright[i] as number));
		let sweep = Math.min(0.9, Math.max(0, (speed - 260) / 560)) + (1 - drive) * 0.3;
		let star = 0;
		if (s > 0 && finale) {
			// Its own place in the open sky of the chart, by turns left and right of the rider
			const k = rank[i] as number;
			const side = 0.035 + 0.19 * part(k * 0.618 + 0.08);
			const sx = k % 2 ? 1 - side : side;
			const tx = sx * sky.w - sky.w / 2;
			const ty =
				sky.h / 2 - (finale.top - sky.scroll + finale.h * (0.04 + 0.52 * part(k * 0.381 + 0.2)));
			const to = smooth(s / 0.66);
			// it climbs in a bow, not along a ruler
			const bow = Math.sin(Math.PI * to) * 0.14 * (k % 2 ? 1 : -1);
			const long = Math.hypot(tx - px, ty - py) || 1;
			const own = Math.hypot(fx, fy, fz) || 1;
			fx = fx / own + ((tx - px) / long - fx / own) * to;
			fy = fy / own + ((ty - py) / long - fy / own) * to;
			fz = (fz / own) * (1 - to);
			const lx = tx - px;
			const ly = ty - py;
			px += lx * to - ly * bow;
			py += ly * to + lx * bow;
			pz *= 1 - to;
			sweep = Math.max(sweep, smooth((s - 0.36) / 0.3) * 2.2);
			amp *= 1 - smooth((s - 0.45) / 0.2);
			span *= 1 - smooth((s - 0.46) / 0.24);
			const lit = Math.sin(Math.PI * cl((s - 0.56) / 0.44));
			star = lit * (10 + (birds.size[i] as number) * 0.2) * (1 + 0.25 * Math.sin(time() * 19 + i));
		}
		// never straight at the eye or away from it: the bird would shrink to a knot
		const flat = Math.hypot(fx, fy) || 1;
		fz = Math.max(-0.5 * flat, Math.min(0.5 * flat, fz));
		const fl = Math.hypot(flat, fz);
		fx /= fl;
		fy /= fl;
		fz /= fl;
		// Its back: towards the eye, tipped a little up or down so every bird is seen its own way, then rolled into the turn
		const tilt =
			(birds.tilt[i] as number) + 0.3 * Math.sin(time() * 0.37 + (birds.phase[i] as number));
		const ay = Math.sin(tilt);
		const az = Math.cos(tilt);
		const along = ay * fy + az * fz;
		let ux = -along * fx;
		let uy = ay - along * fy;
		let uz = az - along * fz;
		const ul = Math.hypot(ux, uy, uz) || 1;
		ux /= ul;
		uy /= ul;
		uz /= ul;
		const bank = birds.bank[i] as number;
		const c = Math.cos(bank);
		const sn = Math.sin(bank);
		let bx = ux * c + (fy * uz - fz * uy) * sn;
		let by = uy * c + (fz * ux - fx * uz) * sn;
		let bz = uz * c + (fx * uy - fy * ux) * sn;
		// nor edge on, a mere dash: it always shows the eye a good part of its wings
		if (bz < EDGE) {
			const lack = EDGE - bz;
			bx -= fz * fx * lack;
			by -= fz * fy * lack;
			bz += (1 - fz * fz) * lack;
			const bl = Math.hypot(bx, by, bz) || 1;
			bx /= bl;
			by /= bl;
			bz /= bl;
		}
		const fan = Math.min(0.55, Math.abs(bank) * 0.4 + (birds.fright[i] as number) * 0.3);
		for (let pass = 0; pass < 2; pass++) {
			let o = (n * 2 + pass) * FLOATS;
			data[o++] = px;
			data[o++] = py;
			data[o++] = pz;
			data[o++] = span;
			data[o++] = fx;
			data[o++] = fy;
			data[o++] = fz;
			data[o++] = pass;
			data[o++] = bx;
			data[o++] = by;
			data[o++] = bz;
			// a star wears no paper line: it shines on the night
			data[o++] = pass ? star : 0;
			data[o++] = birds.beat[i] as number;
			data[o++] = amp;
			data[o++] = sweep;
			data[o] = fan;
		}
		return n + 1;
	};

	const stop = onFrame((now) => {
		const dt = last ? Math.min(0.1, (now - last) / 1000) : STEP;
		last = now;
		if (!gl) return;
		const scroll = scrollY;
		if (Math.abs(scroll - sky.scroll) > 0.5) {
			stirred = now;
			moved = now;
		}
		sky.scroll = scroll;
		const calm = now - stirred > BREATH;
		// gone and nothing left on the canvas: nothing to do until someone stirs
		if (calm && !drawn) return;
		const found = page.look(scroll, sky.w, sky.h);
		sky.roost.set(found.roost);
		if (calm)
			for (let g = 0; g < 6; g++) sky.roost[g] = (AWAY[g] as number) * (g % 2 ? sky.h : sky.w);
		sky.keep = found.keep;
		sky.keeps = calm ? 0 : found.keeps;
		sky.still = (now - moved) / 1000;
		owed = Math.min(owed + dt, STEP * 6);
		while (owed >= STEP) {
			step(sky);
			owed -= STEP;
		}

		// One after another they climb into the chart, and come down again on the way back: from when the chart has
		// taken most of the window until its title stands there
		const { finale } = found;
		const from = finale ? finale.top - sky.h * 0.4 : 0;
		const up = finale ? (scroll - from) / Math.max(1, finale.top + finale.h - sky.h - from) : 0;
		for (let k = 0; k < count; k++) {
			const i = turns[k] as number;
			// never two at once, however far the page has leapt
			const free = k === 0 || (fold[turns[k - 1] as number] as number) > 0.09;
			const want = free && up > 0.2 + (0.65 * k) / count ? 1 : 0;
			const s = fold[i] as number;
			fold[i] = cl(s + Math.max(-dt * 0.9, Math.min(dt * 0.5, want - s)));
		}

		// nearly sorted from the frame before
		for (let k = 1; k < count; k++) {
			const i = order[k] as number;
			const z = birds.z[i] as number;
			let j = k - 1;
			for (; j >= 0 && (birds.z[order[j] as number] as number) > z; j--)
				order[j + 1] = order[j] as number;
			order[j + 1] = i;
		}
		const ratio =
			Math.min(devicePixelRatio || 1, 2, Math.sqrt(MOST_PIXELS / (sky.w * sky.h))) * loop.quality;
		let n = 0;
		for (let k = 0; k < count; k++) n = write(order[k] as number, n, found);
		if (!n && !drawn) return;
		gl.draw(data, n, sky.w, sky.h, ratio, found.ground);
		drawn = n > 0;
	});

	const lost = (e: Event) => {
		e.preventDefault();
		gl = null;
	};
	const restored = () => {
		gl = renderer(canvas, art, count, EYE);
		drawn = true;
	};
	canvas.addEventListener('webglcontextlost', lost);
	canvas.addEventListener('webglcontextrestored', restored);

	return () => {
		stop();
		resized.disconnect();
		clearTimeout(queued);
		canvas.removeEventListener('webglcontextlost', lost);
		canvas.removeEventListener('webglcontextrestored', restored);
		gl?.dispose();
		art.close();
		canvas.remove();
	};
}

export function Flock() {
	const host = useRef<HTMLDivElement>(null);

	useEffect(() => {
		const layer = host.current;
		const root = layer?.closest<HTMLElement>('#final');
		if (!layer || !root || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
		const gone = new AbortController();
		let off: (() => void) | undefined;
		fly(layer, root, gone.signal).then(
			(stop) => {
				if (gone.signal.aborted) stop?.();
				else off = stop;
			},
			(error) => {
				if (!gone.signal.aborted) console.error(error);
			},
		);
		return () => {
			gone.abort();
			off?.();
		};
	}, []);

	return <div ref={host} className={s.flock} aria-hidden="true" />;
}
