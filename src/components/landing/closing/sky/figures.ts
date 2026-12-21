// The constellations of a shared home: a key, a pot, a broom, a jug and a house. Each is a figure cut as in an old
// atlas (contour and hatching) with its stars on it and the lines that join them. A figure lives in a box from
// -50 to 50, y downwards; light falls from the upper left.

import { arc, bez, type Line, type Pt } from './ink';

/** A star of a figure: where it stands, and its magnitude (1 is the brightest). */
export type Star = readonly [x: number, y: number, mag: 1 | 2 | 3];

export interface Figure {
	/** Closed outlines that carry the ground of the figure: hatched, even-odd, and hiding the grid behind. */
	body: readonly Line[];
	/** Further contours, drawn over the hatching. */
	strokes: readonly Line[];
	/** Single burin strokes (bristles, steam): from, to, width. */
	cuts?: readonly (readonly [Pt, Pt, number])[];
	stars: readonly Star[];
	/** Rows of stars joined by the lines of the constellation. */
	links: readonly (readonly number[])[];
}

const rect = (x: number, y: number, w: number, h: number): Line => [
	[x, y],
	[x + w, y],
	[x + w, y + h],
	[x, y + h],
	[x, y],
];

const turn = (line: Line, a: number): Line =>
	line.map(([x, y]) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)]);

/** The key lies aslant, its bow up and to the left. */
function key(): Figure {
	const a = 0.62;
	const t = (l: Line) => turn(l, a);
	const at = (x: number, y: number): Pt => t([[x, y]])[0] as Pt;
	// The bow: a ring with a knob at its far end
	const bow: Line = [...arc(-31, 0, 16, 16), [-15, 0]];
	const knob = arc(-49.5, 0, 3.8, 3.8);
	const eye = arc(-31, 0, 8, 8);
	const shaft: Line = [
		[-15, -3.6],
		[41, -3.6],
		[45, 0],
		[41, 3.6],
		[40, 3.6],
		[40, 19],
		[34, 19],
		[34, 11],
		[30, 11],
		[30, 19],
		[23, 19],
		[23, 3.6],
		[-15, 3.6],
		[-15, -3.6],
	];
	return {
		body: [t(bow), t(eye), t(knob), t(shaft)],
		strokes: [
			t(rect(-10, -6, 3.4, 12)),
			t(rect(-4.6, -5, 2, 10)),
			t(arc(-31, 0, 13.6, 13.6)),
			t(arc(-31, 0, 10.4, 10.4)),
			t([
				[-2, -1],
				[38, -1],
			]),
		],
		stars: [
			[...at(-43, 0), 1],
			[...at(-31, -12), 2],
			[...at(-19, 0), 3],
			[...at(-31, 12), 2],
			[...at(43, 0), 2],
			[...at(37, 17), 3],
			[...at(26, 17), 3],
			[...at(26, 1), 3],
		],
		links: [
			[0, 1, 2, 3, 0],
			[2, 7, 4],
			[7, 6, 5, 4],
		],
	};
}

/** A cooking pot with its lid and the steam over it. */
function pot(): Figure {
	const belly: Line = [
		[-31, -7],
		[31, -7],
		...bez([31, -7], [40, 6], [39, 26], [24, 34], 24),
		...bez([24, 34], [10, 38], [-10, 38], [-24, 34], 16),
		...bez([-24, 34], [-39, 26], [-40, 6], [-31, -7], 24),
	];
	const rim = rect(-34, -12, 68, 5);
	const lid: Line = [...bez([-30, -12], [-26, -28], [26, -28], [30, -12], 30), [-30, -12]];
	const knob = arc(0, -27.5, 5, 3.6);
	const ear = (s: number): Line =>
		bez([s * 34.5, 0], [s * 52, -2], [s * 51, 16], [s * 35.5, 14], 20);
	const steam = (x: number, y: number, s: number): Line => [
		...bez([x, y], [x - 6 * s, y - 5], [x + 6 * s, y - 9], [x, y - 14], 14),
		...bez([x, y - 14], [x - 4 * s, y - 17], [x + 1, y - 21], [x + 4 * s, y - 19], 8),
	];
	return {
		body: [belly, rim, lid, knob],
		strokes: [
			ear(1),
			ear(-1),
			// The pot is turned: its belly has a highlight on the side of the light, rivets hold the rim
			bez([-28, -2], [-33, 8], [-32, 18], [-27, 26], 12),
			bez([-24, 2], [-27, 9], [-27, 16], [-24, 22], 10),
			...[-27, -18, -9, 0, 9, 18, 27].map((x) => arc(x, -9.5, 0.9, 0.9)),
			bez([-37, 13], [-20, 19], [20, 19], [37, 13], 24),
			steam(-13, -29, 1),
			steam(14, -31, -1),
		],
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
	};
}

/** A broom of birch twigs, leaning. */
function broom(): Figure {
	const top: Pt = [34, -46];
	const tie: Pt = [-4, 2];
	const dx = tie[0] - top[0];
	const dy = tie[1] - top[1];
	const len = Math.hypot(dx, dy);
	const u: Pt = [dx / len, dy / len];
	const n: Pt = [-u[1], u[0]];
	const at = (s: number, w: number): Pt => [
		top[0] + u[0] * s + n[0] * w,
		top[1] + u[1] * s + n[1] * w,
	];
	const handle: Line = [at(0, -2), at(len, -2.6), at(len, 2.6), at(0, 2), at(0, -2)];
	const collar: Line = [
		at(len - 1, -5.5),
		at(len + 14, -8.5),
		at(len + 14, 8.5),
		at(len - 1, 5.5),
		at(len - 1, -5.5),
	];
	const cuts: [Pt, Pt, number][] = [];
	const N = 30;
	for (let i = 0; i <= N; i++) {
		const f = i / N - 0.5;
		const from = at(len + 14, f * 16);
		const reach = 34 + 7 * Math.sin(i * 2.4) * 0.6 - Math.abs(f) * 8;
		const to = at(len + 14 + reach, f * 52 + 2.5 * Math.sin(i * 1.7));
		cuts.push([from, to, 0.95]);
	}
	const bands = [2, 6, 10].flatMap((s): Line[] => [
		[at(len + s, -6.6 - s * 0.14), at(len + s + 1.4, 6.6 + s * 0.14)],
	]);
	return {
		body: [handle, collar],
		strokes: [...bands, bez(at(1, -1), at(14, 0), at(30, -1), at(len - 2, -1), 10)],
		cuts,
		stars: [
			[...at(0, 0), 2],
			[...at(len, 0), 3],
			[...at(len + 14, -8), 3],
			[...at(len + 46, -24), 2],
			[...at(len + 50, 0), 3],
			[...at(len + 46, 24), 1],
			[...at(len + 14, 8), 3],
		],
		links: [
			[0, 1],
			[1, 2, 3, 4, 5, 6, 1],
		],
	};
}

/** A wine jug: round belly, narrow neck, a spout to the left and a high handle. */
function jug(): Figure {
	const side: Line = [
		[-12, -38],
		...bez([-12, -38], [-8, -30], [-7, -24], [-8, -18], 12),
		...bez([-8, -18], [-28, -10], [-34, 16], [-14, 34], 28),
		...bez([-14, 34], [-11, 37], [-10, 39], [-14, 43], 8),
		[18, 43],
		...bez([18, 43], [14, 39], [15, 37], [18, 34], 8),
		...bez([18, 34], [38, 16], [32, -10], [12, -18], 28),
		...bez([12, -18], [11, -24], [12, -30], [16, -38], 12),
	];
	const lip: Line = [
		...bez([-12, -38], [-18, -40], [-22, -44], [-26, -47], 10),
		...bez([-26, -47], [-12, -43], [4, -47], [18, -44], 14),
		[16, -38],
		[-12, -38],
	];
	return {
		body: [[...side, [-12, -38]], lip],
		strokes: [
			bez([17, -41], [42, -46], [46, -8], [28, -2], 30),
			bez([16, -37], [34, -41], [40, -12], [27, -6], 30),
			bez([-25, 0], [-6, 5], [10, 5], [28, 0], 20),
			bez([-25.5, 8], [-6, 13], [10, 13], [28.5, 8], 20),
			// A meander runs round the belly between the two rules
			...[-23, -16.5, -10, -3.5, 3, 9.5, 16].map((x): Line => {
				const y = 1.6 + 3.6 * (1 - ((x - 0.5) / 27) ** 2);
				return [
					[x, y + 5],
					[x, y],
					[x + 5, y],
					[x + 5, y + 3.4],
					[x + 2.4, y + 3.4],
					[x + 2.4, y + 1.7],
				];
			}),
			bez([-7, -20], [0, -18], [5, -18], [11, -20], 8),
			[
				[-14, 40],
				[18, 40],
			],
		],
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
	};
}

/** The house the others belong to. */
function house(): Figure {
	const walls = rect(-28, -4, 56, 40);
	const roof: Line = [
		[-37, -3],
		[0, -34],
		[37, -3],
		[-37, -3],
	];
	const chimney: Line = [
		[14, -22.3],
		[14, -37],
		[24, -37],
		[24, -13.9],
		[14, -22.3],
	];
	const door: Line = [[-7, 36], [-7, 19], ...arc(0, 19, 7, 7, Math.PI, Math.PI * 2), [7, 36]];
	const pane = (x: number): Line[] => [
		rect(x, 6, 12, 14),
		[
			[x + 6, 6],
			[x + 6, 20],
		],
		[
			[x, 13],
			[x + 12, 13],
		],
	];
	return {
		body: [walls, roof, chimney],
		strokes: [
			door,
			...pane(-23),
			...pane(11),
			rect(12.5, -40, 13, 3),
			[
				[-33, -3],
				[0, -30.5],
				[33, -3],
			],
			[
				[-40, 39],
				[40, 39],
			],
			arc(0, -15, 5, 5),
			// Rows of round shingles on the roof, a stone under the door
			...[-17.5, -12.5, -7.5].flatMap((y, row) => {
				const half = ((y + 30) / 27.5) * 33;
				const n = Math.floor((half * 2) / 6);
				return Array.from({ length: n }, (_, i) => -half + 3 + i * 6 + (row % 2))
					.filter((x) => Math.abs(y + 15) > 8 || Math.abs(x) > 9)
					.map((x) => arc(x, y, 3, 2.6, 0, Math.PI));
			}),
			rect(-10, 36, 20, 3),
			[...bez([19, -42], [12, -47], [28, -52], [21, -58], 16)],
		],
		stars: [
			[0, -34, 1],
			[37, -3, 2],
			[28, 36, 2],
			[-28, 36, 3],
			[-37, -3, 2],
			[19, -39, 3],
		],
		links: [
			[0, 1, 2, 3, 4, 0],
			[4, 1],
		],
	};
}

export const FIGURES = { key, pot, broom, jug, house };
export type FigureName = keyof typeof FIGURES;
