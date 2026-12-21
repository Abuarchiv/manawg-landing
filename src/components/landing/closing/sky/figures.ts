// The constellations of a shared home, and one of them at a moment of its making: the lines run from star to star.

import { dist, PAPER, type Pt, star, TAU } from './ink';

/** A star: where it stands in a box from -50 to 50, y downwards, and its magnitude (1 is the brightest). */
type Star = readonly [x: number, y: number, mag: 1 | 2 | 3];

export interface Figure {
	stars: readonly Star[];
	/** Rows of stars joined by the lines of the constellation. */
	links: readonly (readonly number[])[];
}

export const FIGURES = {
	key: {
		stars: [
			[-35, -25, 1],
			[-18.3, -27.8, 2],
			[-15.5, -11, 3],
			[-32.2, -8.2, 2],
			[35, 25, 2],
			[20.2, 35.3, 3],
			[11.3, 28.9, 3],
			[20.6, 15.9, 3],
		],
		links: [
			[0, 1, 2, 3, 0],
			[2, 7, 4],
			[7, 6, 5, 4],
		],
	},
	pot: {
		stars: [
			[-34, -10, 2],
			[34, -10, 2],
			[48, 7, 3],
			[24, 34, 2],
			[-24, 34, 1],
			[-48, 7, 3],
			[0, -28, 2],
		],
		links: [
			[0, 6, 1, 2, 3, 4, 5, 0],
			[0, 1],
		],
	},
	broom: {
		stars: [
			[34, -46, 2],
			[-4, 2, 3],
			[-6.4, 17.9, 3],
			[-13.7, 53, 2],
			[-35, 41.2, 3],
			[-51.4, 23.2, 1],
			[-19, 8, 3],
		],
		links: [
			[0, 1],
			[1, 2, 3, 4, 5, 6, 1],
		],
	},
	jug: {
		stars: [
			[-26, -47, 2],
			[18, -44, 3],
			[39, -24, 3],
			[28, -2, 3],
			[18, 34, 2],
			[-14, 34, 3],
			[-25, 8, 1],
			[-8, -20, 3],
		],
		links: [[0, 1, 2, 3, 4, 5, 6, 7, 0]],
	},
	house: {
		stars: [
			[0, -34, 1],
			[37, -3, 2],
			[28, 36, 2],
			[-28, 36, 3],
			[-37, -3, 2],
		],
		links: [
			[0, 1, 2, 3, 4, 0],
			[4, 1],
		],
	},
} satisfies Record<string, Figure>;
export type FigureName = keyof typeof FIGURES;

export interface State {
	/** How far the lines have run, 0..1. */
	lines: number;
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
	{ lines, swell }: State,
	ground: string,
	px: number,
) {
	c.strokeStyle = PAPER;
	// The lines of the constellation, one segment after the other; they stop short of every star
	const radius = (i: number) => SIZE[(f.stars[i] as Star)[2] - 1] as number;
	const segments = f.links.flatMap((row) => row.slice(1).map((to, i) => [row[i] as number, to]));
	const reached = new Set<number>();
	const run = lines * segments.length;
	segments.forEach(([from, to], n) => {
		const k = clamp(run - n);
		if (k <= 0) return;
		const a = f.stars[from as number] as Star;
		const b = f.stars[to as number] as Star;
		reached.add(from as number);
		if (k >= 1) reached.add(to as number);
		const d = dist([a[0], a[1]], [b[0], b[1]]) || 1;
		const short = (i: number) => (radius(i) * 0.62 + 1.2) / d;
		const p = (t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
		const t0 = short(from as number);
		const t1 = 1 - short(to as number);
		if (t1 <= t0) return;
		// Dotted, as an atlas sets them apart from its grid; each dot on a little bare ground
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
