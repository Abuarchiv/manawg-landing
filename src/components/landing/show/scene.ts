// The way down the column, as one function of the scroll: at(q) is the whole picture at the place q.
//
// q counts stations. At -1 the statue on top of the column stands in the clouds, at 0 to 5 the six things the app does
// pass by. The eye does one thing: it comes down from the statue, and from then on it keeps its place while the column
// turns and rises past it. The phone stands still and faces the visitor; only its screen changes. Nothing here keeps
// state: the same place in the page is always the same picture, forwards and backwards.

import type { Shot, Stone, Thing } from './gl';
import { ART } from './sheets';
import { clamp, ease, mix, NARROW, phone, stage, TAU } from './stage';
import { type Figure, plate, ROW, statue } from './stations';

const FIRST = -1;
const END = 5.3;

// ---- the stone ----
const RADIUS = 1.42;
const FIGURES = 1.62; // height of a frieze
const PITCH = FIGURES / 0.75;
const PER = (TAU * RADIUS) / (FIGURES * (3072 / 832));
const SPIN = 1.6 / PER; // turns of the column from one station to the next
const DOWN = PITCH * SPIN; // and how far it climbs
export const STONE: Stone = {
	pitch: PITCH,
	radius: RADIUS,
	per: PER,
	top: 1.35,
	// at the end of the way the lower edge of the last carved band lies at the foot of the window
	foot: 0.86 - END * DOWN,
	above: [
		[1.87, 0],
		[1.87, 1.02, 'leaves'],
		[1.61, 1.02],
		[1.61, 1.16],
		[1.47, 1.16],
		[1.47, 1.728, 'key'],
		[1.19, 1.728],
		[1.15, 1.684, 'leaves'],
		[1.06, 1.678, 'leaves'],
		[0.97, 1.662, 'leaves'],
		[0.88, 1.629, 'leaves'],
		[0.81, 1.591, 'leaves'],
		[0.74, 1.541, 'leaves'],
		[0.69, 1.497],
		[0.65, 1.431],
		[0.57, 1.431],
		[0.55, 1.464],
		[0.47, 1.464],
		[0.45, 1.34, 'flowers'],
		[0.1, 1.34],
		[0.08, 1.44],
		[0.0, 1.44],
	],
	below: [
		[0, 1.432],
		[-0.08, 1.444],
		[-0.16, 1.426],
		[-0.3, 1.432, 'flowers'],
		[-0.42, 1.48, 'flowers'],
		[-0.56, 1.51, 'flowers'],
		[-0.7, 1.504, 'flowers'],
		[-0.78, 1.474],
		[-0.86, 1.474, 'leaves'],
		[-0.94, 1.534, 'leaves'],
		[-1.1, 1.57, 'leaves'],
		[-1.26, 1.564, 'leaves'],
		[-1.34, 1.546],
		[-1.34, 1.624, 'key'],
		[-1.72, 1.624],
		// the base ends in a step of its own, not in a cut
		[-1.8, 1.624],
		[-1.86, 1.5],
	],
};

// ---- the eye ----
// Distance, height of the point looked at, angle to the side and from above, where the axis stands in the window, how
// wide the eye sees: before the statue, and on the way down.
type View = readonly [number, number, number, number, number, number];
const FOV = 0.72;
const WIDE: readonly [View, View] = [
	[5.9, 2.2, -0.12, -0.2, 0, 0.62],
	[4.35, 0.5, 0, 0, 0.34, FOV],
];
const TALL: readonly [View, View] = [
	[8.3, 1.9, -0.12, -0.2, 0, 0.62],
	[9.6, -0.8, 0, 0, 0, FOV],
];
/** In a narrow window the column takes this share of the width, whatever its height. */
const BROAD = 0.85;
/** The lower edge of the base at the end of the way, and its radius. */
const BASE = [0.86 - 1.86, 1.62] as const;
/** From which place on the words stand: in a narrow window only once the statue has left, she is never covered. */
export const spoken = (aspect: number) => (aspect < NARROW ? -0.15 : -0.5);

/** The two clouds beside the statue: figure, place in the window (-1 to 1), width as a share of a wide window. */
const ABOVE: readonly (readonly [Figure, number, number, number])[] = [
	['wolke', 0.94, -0.3, 0.42],
	['bank', -0.8, 0.28, 0.56],
];

/** The place q of the way and how far the statue has turned (0 to 1), at the scroll s of a way that is long window
 * heights. Until the stage sticks she comes in with the page, as every plate does. */
export const paced = (s: number, long: number) => ({
	q: FIRST + clamp(s / long) * (END - FIRST),
	turned: ease(-0.3, 0.45, s),
});

/** aspect is that of the window. cut is the share of a narrow window that the words above the column take; screen is
 * where the phone stands in its row of screens. turned is how far the statue has come round, from looking past the
 * visitor (0) to looking back at him (1). lean is where the pointer stands, -1 at the left edge and 1 at the right one:
 * she turns a little after it. */
export function at(
	q: number,
	aspect: number,
	cut: number,
	screen: number,
	turned = 1,
	lean = 0,
): Shot {
	const narrow = aspect < NARROW;
	const [before, way] = narrow ? TALL : WIDE;
	const far = narrow
		? Math.max(7, Math.hypot(RADIUS / (BROAD * Math.tan(FOV / 2) * aspect), RADIUS))
		: way[0] * Math.max(1, 1.6 / aspect); // as wide beside the words in every window
	// at the end the eye settles so that the base stands whole on the foot of the window
	const rest = BASE[0] + 0.94 * Math.tan(FOV / 2) * (far - BASE[1]);
	const down = [far, mix(way[1], rest, ease(3.8, END, q)), ...way.slice(2)];
	const t = ease(FIRST, 0, q);
	const [dist, look, yaw, pitch, x, fov] = before.map((v, i) => mix(v, down[i] as number, t)) as [
		number,
		number,
		number,
		number,
		number,
		number,
	];
	const shot: Omit<Shot, 'things'> = {
		turn: q * SPIN,
		dist,
		fov,
		yaw,
		pitch,
		look: [0, look, 0],
		shift: [x, 0],
	};
	const view = stage(shot, aspect);
	const things: Thing[] = [];
	/** A cloud: centred at x, y in the window, so wide, behind the column or in front of it. */
	const cloud = (name: Figure, cx: number, cy: number, share: number, depth: number) => {
		const size = narrow ? share * 2 : share;
		const w = view.tall(size * aspect, 1, depth); // a share of the width, in units
		things.push(plate(name, w, view.over(cx, cy, depth)));
	};
	const gone = (q - FIRST) * 3;
	if (gone < 2)
		for (const [name, cx, cy, share] of ABOVE) cloud(name, cx, cy + gone, share, shot.dist + 4);
	if (q < 1.6) {
		const w = 1.95;
		const foot = STONE.top + 1.87 + PITCH * shot.turn;
		things.push(
			statue(w, {
				at: [0, foot + w / ART.statue[4] / 2 + 0.01, 0],
				ry: yaw + 0.42 - 0.74 * turned + 0.14 * lean,
			}),
		);
	}
	// The phone comes up from below once, before the first words
	const rise = narrow ? ease(-0.45, 0, q) : ease(-0.65, -0.15, q);
	if (rise > 0) {
		const top = narrow ? cut : 0;
		const share = narrow ? Math.min((1 - top) * 0.93, (0.64 * aspect * 866) / 412) : 0.8;
		// beside the words the phone stands left of the axis, so far right that the column shows on both its sides
		const column = RADIUS / Math.hypot(far, RADIUS) / Math.tan(FOV / 2) / aspect;
		const half = (share * 412) / 866 / aspect;
		const x = narrow ? 0 : Math.min(0.2, Math.max(-0.04, way[4] - column + 0.09 + half));
		const up = view.over(x, -top - 2.2 * (1 - rise), 1.5);
		const one = phone(up, ROW, screen);
		things.push({ ...one, size: view.tall(share, one.h, 1.5) });
	}
	return { ...shot, things };
}
