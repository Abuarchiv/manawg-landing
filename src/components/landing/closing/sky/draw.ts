// One constellation at a moment of its making: the lines run from star to star (lines, 0..1), then the figure is cut
// around them (figure, 0..1): first its contour, then the hatching swells from a hairline to full weight.

import type { Figure } from './figures';
import { dist, hatch, lens, PAPER, type Pt, partial, star, TAU } from './ink';

export interface State {
	lines: number;
	figure: number;
	/** How far the stars are swollen beyond their size, 0..1. */
	swell: number;
}

const clamp = (x: number) => Math.min(1, Math.max(0, x));
const RAYS = [8, 6, 4] as const;
const SIZE = [7.6, 5.4, 3.9] as const;

/** c is scaled to the figure's box; px is one pixel of the page in its units. */
export function draw(
	c: CanvasRenderingContext2D,
	f: Figure,
	{ lines, figure, swell }: State,
	ground: string,
	px: number,
) {
	c.lineJoin = 'round';
	c.lineCap = 'round';
	c.strokeStyle = PAPER;
	if (figure > 0) {
		const contour = clamp(figure / 0.55);
		const shade = clamp((figure - 0.25) / 0.75);
		// The figure hides the grid behind it, as the contour closes
		c.fillStyle = ground;
		c.beginPath();
		for (const poly of f.body) {
			for (const [i, [x, y]] of poly.entries()) c[i ? 'lineTo' : 'moveTo'](x, y);
			c.closePath();
		}
		c.globalAlpha = 1;
		if (contour > 0.6) c.fill('evenodd');
		c.fillStyle = PAPER;
		if (shade > 0) {
			// Shade gathers to the lower right; a second set of strokes crosses the darkest part
			const dark = (x: number, y: number) => clamp((x * 0.75 + y * 0.65 + 14) / 56);
			const full = Math.max(1.35 * px, 0.7) * shade;
			hatch(c, f.body, -0.72, Math.max(2.4, 3.4 * px), (x, y) => full * (0.2 + dark(x, y) * 1.05));
			hatch(c, f.body, 0.5, Math.max(2.9, 4.2 * px), (x, y) => full * (dark(x, y) - 0.55) * 1.3);
		}
		c.lineWidth = 2 * px;
		for (const poly of f.body) partial(c, poly, contour);
		c.lineWidth = 1.15 * px;
		for (const s of f.strokes) partial(c, s, contour);
		if (f.cuts) {
			c.beginPath();
			f.cuts.forEach(([a, b, w], i) => {
				const k = clamp(contour * 1.6 - (i % 7) * 0.08);
				if (k > 0)
					lens(c, a, [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k], w * (0.4 + 0.6 * shade));
			});
			c.fill();
		}
	}

	// The lines of the constellation, one segment after the other; they stop short of every star
	const radius = (i: number) => SIZE[(f.stars[i] as Figure['stars'][number])[2] - 1] as number;
	const segments = f.links.flatMap((row) => row.slice(1).map((to, i) => [row[i] as number, to]));
	const reached = new Set<number>();
	const run = lines * segments.length;
	segments.forEach(([from, to], n) => {
		const k = clamp(run - n);
		if (k <= 0) return;
		const a = f.stars[from as number] as Figure['stars'][number];
		const b = f.stars[to as number] as Figure['stars'][number];
		reached.add(from as number);
		if (k >= 1) reached.add(to as number);
		const d = dist([a[0], a[1]], [b[0], b[1]]) || 1;
		const short = (i: number) => (radius(i) * 0.62 + 1.2) / d;
		const p = (t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
		const t0 = short(from as number);
		const t1 = 1 - short(to as number);
		if (t1 <= t0) return;
		// Dotted, as an atlas sets them apart from the contour of the figure; each dot on a little bare ground
		const gap = 6.2 * px;
		const count = Math.max(2, Math.round(((t1 - t0) * d) / gap));
		const dots = (r: number) => {
			c.beginPath();
			for (let i = 0; i <= count * k; i++) {
				const [x, y] = p(t0 + ((t1 - t0) * i) / count);
				c.moveTo(x + r, y);
				c.arc(x, y, r, 0, TAU);
			}
			c.fill();
		};
		c.fillStyle = ground;
		dots(2.9 * px);
		c.fillStyle = PAPER;
		dots(1.45 * px);
	});

	f.stars.forEach(([x, y, mag], i) => {
		const r = (SIZE[mag - 1] as number) * (reached.has(i) ? 1 : 0.7) * (1 + swell * 0.45);
		c.fillStyle = ground;
		c.beginPath();
		c.arc(x, y, r * 0.6, 0, TAU);
		c.fill();
		c.fillStyle = PAPER;
		star(c, x, y, r, RAYS[mag - 1] as number, 0, mag === 1);
	});
}
