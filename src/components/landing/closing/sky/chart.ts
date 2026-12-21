// The sky itself, printed once: the graduated circle of the atlas, the circles and hour lines around the pole, the
// ecliptic, the Milky Way in stipple and the field of stars. It turns as a whole (Sky.tsx), so it is never redrawn
// while the page moves.

import { dist, lens, type Pt, rng, star, TAU } from './ink';

export interface Box {
	x: number;
	y: number;
	w: number;
	h: number;
}

export interface Chart {
	/** The pole, in the coordinates of the canvas, and the radius of the outer circle. */
	px: number;
	py: number;
	r: number;
	/** Size of the canvas. */
	w: number;
	h: number;
	/** Size of one atlas unit: line weights and stars grow with the window. */
	u: number;
	/** Words that no star may cross, however far the sky turns. */
	keep: readonly Box[];
	/** The widest turn of the sky to either side, in radians. */
	sweep: number;
}

/** Does a star at x, y come near one of the boxes while the sky turns? */
function crosses({ px, py, keep, sweep }: Chart, x: number, y: number, m: number) {
	const d = Math.hypot(x - px, y - py);
	const a = Math.atan2(y - py, x - px);
	for (let k = -1; k <= 1.001; k += 0.25) {
		const tx = px + Math.cos(a + k * sweep) * d;
		const ty = py + Math.sin(a + k * sweep) * d;
		if (keep.some((b) => tx > b.x - m && tx < b.x + b.w + m && ty > b.y - m && ty < b.y + b.h + m))
			return true;
	}
	return false;
}

export function print(c: CanvasRenderingContext2D, ch: Chart) {
	const { px, py, r, u, w, h } = ch;
	const random = rng(1603);
	const at = (a: number, d: number): Pt => [px + Math.cos(a) * d, py + Math.sin(a) * d];
	const circle = (d: number, width: number, dash: number[] = [], cx = px, cy = py) => {
		c.lineWidth = width;
		c.setLineDash(dash);
		c.beginPath();
		c.arc(cx, cy, d, 0, TAU);
		c.stroke();
		c.setLineDash([]);
	};

	// The Milky Way: two shores of stipple along a great arc, with a dark rift between them. It passes
	// the rider on the side of the horse's head
	c.save();
	c.beginPath();
	c.arc(px, py, r - 18 * u, 0, TAU);
	c.clip();
	const via = { x: px + r * 1.05, y: py - r * 0.45, d: r * 1.52 };
	const bump = (a: number, k: number) =>
		Math.sin(a * 7 + k) * 0.5 + Math.sin(a * 17 + k * 2.3) * 0.3 + Math.sin(a * 41 + k * 5) * 0.2;
	const dots = Math.round(Math.min(16000, via.d * 13));
	c.beginPath();
	for (let i = 0; i < dots; i++) {
		const a = 1.35 + random() * 2.3;
		const shore = random() < 0.56 ? -1 : 1;
		const spread = (random() + random() + random()) / 3 - 0.5;
		const off =
			shore * r * (0.045 + 0.018 * bump(a, shore)) + spread * r * (0.1 + 0.05 * bump(a, 4));
		const d = via.d + off + r * 0.02 * bump(a, 9);
		const x = via.x + Math.cos(a) * d;
		const y = via.y + Math.sin(a) * d;
		if (x < 0 || y < 0 || x > w || y > h) continue;
		const s = (0.45 + random() ** 3 * 1) * u;
		c.moveTo(x + s, y);
		c.arc(x, y, s, 0, TAU);
	}
	c.fill();
	c.restore();

	// Circles of declination and the tropic
	circle(r * 0.2, 0.9 * u);
	circle(r * 0.212, 0.45 * u);
	for (const k of [0.4, 0.8]) circle(r * k, 0.5 * u);
	circle(r * 0.6, 0.9 * u, [1.2 * u, 4 * u]);

	// Hour lines, whole and dotted in turn
	for (let i = 0; i < 24; i++) {
		const a = (i / 24) * TAU + 0.065;
		c.lineWidth = i % 2 ? 0.9 * u : 0.55 * u;
		c.setLineDash(i % 2 ? [1.1 * u, 4.5 * u] : []);
		c.beginPath();
		c.moveTo(...(at(a, r * (i % 2 ? 0.4 : 0.212)) as [number, number]));
		c.lineTo(...(at(a, r - 17 * u) as [number, number]));
		c.stroke();
	}
	c.setLineDash([]);

	// The ecliptic: a band off the pole, graduated on one side
	const ex = px + r * 0.17;
	const ey = py + r * 0.12;
	const er = r * 0.7;
	circle(er, 1.1 * u, [], ex, ey);
	circle(er - 7 * u, 0.5 * u, [], ex, ey);
	c.lineWidth = 0.6 * u;
	c.beginPath();
	for (let i = 0; i < 360; i += 2) {
		const a = (i / 360) * TAU;
		const len = i % 30 === 0 ? 7 : i % 10 === 0 ? 5 : 2.6;
		c.moveTo(ex + Math.cos(a) * er, ey + Math.sin(a) * er);
		c.lineTo(ex + Math.cos(a) * (er - len * u), ey + Math.sin(a) * (er - len * u));
	}
	c.stroke();

	// The frame: a double circle around a scale of black and white degrees, and ticks inside it
	circle(r, 2 * u);
	circle(r - 4 * u, 0.6 * u);
	circle(r - 11 * u, 0.6 * u);
	circle(r - 16.5 * u, 0.9 * u);
	const step = TAU / 180;
	c.lineWidth = 7 * u;
	for (let i = 0; i < 180; i += 2) {
		c.beginPath();
		c.arc(px, py, r - 7.5 * u, i * step, (i + 1) * step);
		c.stroke();
	}
	c.lineWidth = 0.6 * u;
	c.beginPath();
	for (let i = 0; i < 720; i++) {
		const a = (i / 720) * TAU;
		const len = i % 20 === 0 ? 11 : i % 4 === 0 ? 6.5 : 3.5;
		c.moveTo(...(at(a, r - 16.5 * u) as [number, number]));
		c.lineTo(...(at(a, r - (16.5 + len) * u) as [number, number]));
	}
	c.stroke();
	circle(r + 5 * u, 0.5 * u);

	// The pole
	star(c, px, py, 17 * u, 8, 0, true);
	circle(12 * u, 0.6 * u);

	// The field: few bright stars, many small ones, none close to another
	const taken: Pt[] = [];
	const count = Math.round((w * h) / (7200 * u * u));
	for (let i = 0; i < count * 3 && taken.length < count; i++) {
		const x = random() * w;
		const y = random() * (h - 12 * u);
		const rank = random();
		const size = rank > 0.965 ? 11 : rank > 0.88 ? 7 : rank > 0.62 ? 4.2 : 0;
		if (taken.some((p) => dist(p, [x, y]) < (size + 18) * u) || crosses(ch, x, y, (size + 26) * u))
			continue;
		taken.push([x, y]);
		if (size) {
			// The grid stops short of a star
			c.save();
			c.globalCompositeOperation = 'destination-out';
			c.beginPath();
			c.arc(x, y, size * u * 0.75, 0, TAU);
			c.fill();
			c.restore();
			if (size > 10) star(c, x, y, size * u, 8, random() * 0.2, false);
			else star(c, x, y, size * u, size > 5 ? 6 : 4, random() * 0.3);
		} else {
			c.beginPath();
			c.arc(x, y, (0.7 + random() * 0.9) * u, 0, TAU);
			c.fill();
		}
	}

	// Short burin strokes around the brightest places of the frame, one at every hour
	c.beginPath();
	for (let i = 0; i < 24; i++) {
		const a = (i / 24) * TAU + 0.065;
		lens(c, at(a, r + 8 * u), at(a, r + (i % 2 ? 17 : 27) * u), 2.2 * u);
	}
	c.fill();
}
