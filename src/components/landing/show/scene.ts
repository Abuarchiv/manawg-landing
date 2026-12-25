// The way down the column, as one function of the scroll: at(q) is the whole picture at the place q.
//
// q counts stations. At -1 the statue on top of the column stands in the clouds, at 0 to 5 the six things the app does
// pass by. The eye does one thing: it comes down from the statue, and from then on it keeps its place while the column
// turns and rises past it. The phone stands still and faces the visitor; only its screen changes. Nothing here keeps
// state: the same place in the page is always the same picture, forwards and backwards.

import { clamp, ease, mix } from '../core/math';
import type { Shot, Stone, Thing } from './gl';
import { ART } from './sheets';
import { NARROW, phone, stage, TAU } from './stage';
import { type Figure, plate, ROW, statue } from './stations';

/** Where the way begins: later in a narrow window, where the statue would take swipes without a word. */
const first = (aspect: number) => (aspect < NARROW ? -0.62 : -0.78);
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
/** The statue rises with the column as the way goes on: the eye on her looks this much higher, so that she stands in
 * the same place wherever the way begins. */
const raised = (aspect: number) => (first(aspect) + 1) * DOWN;
const WIDE: readonly [View, View] = [
	[4.8, 2.5 + raised(2), -0.12, -0.2, 0, 0.62],
	[3.6, 0.5, 0, 0, 0.42, FOV],
];
const TALL: readonly [View, View] = [
	[8.3, 1.9 + raised(0), -0.12, -0.2, 0, 0.62],
	[9.6, -0.8, 0, 0, 0, FOV],
];
/** In a narrow window the column takes this share of the width: less than all of it while the statue stands on top,
 * then more than all of it, so that the drum runs off both edges like every plate of the page. */
const BROAD = [0.85, 1.16] as const;
/** The lower edge of the base at the end of the way, and its radius. */
const BASE = [0.86 - 1.86, 1.62] as const;
/** From which place on the words stand: in a narrow window only once the statue has left, she is never covered. */
export const spoken = (aspect: number) => (aspect < NARROW ? -0.31 : -0.38);

// The way through the stations: at which scroll (window heights since the stage stuck) it is at which place q. Every
// station holds its words for about as long; between them the pace is higher. In a wide window the last station holds on
// while the stage leaves. Show.module.css gives .way the same length: one window more than the last scroll here.
const WIDE_PACE = [
	[0, -0.78],
	[0.2, -0.38],
	[0.75, 0.5],
	[1.3, 1.5],
	[1.85, 2.22],
	[2.3, 2.78],
	[2.85, 3.5],
	[3.4, 4.5],
	[3.68, END],
] as const;
const TALL_PACE = [
	[0, -0.62],
	[0.16, -0.31],
	[0.66, 0.5],
	[1.16, 1.5],
	[1.66, 2.32],
	[1.78, 2.68],
	[2.28, 3.5],
	[2.78, 4.32],
	[2.9, 4.68],
	[3.26, END],
] as const;

// Half way down, a wide window composes anew: the column crosses from the right of it to the left, the words from the
// left to the right. While it is under way there are no words and no phone: the eye goes up to the carving until it
// fills the window from edge to edge, seen through a longer lens: close up with a wide one, a frieze would be blown up
// past the window and show its bare ground. A narrow window takes the same breath at the same place: the paper with the
// words and the phone leave, and the drum stands alone. It does so a second time, before the last station.
const CROSS = [2.05, 2.95] as const;
/** From the first of these breaths of a narrow window to the second, in stations. */
const AGAIN = 2;
/** How wide the eye sees at the height of the crossing in a wide window. */
const LONG = 0.2;
/** The column stands between the words and their new place: none are shown. */
export const crossing = (q: number, aspect: number) =>
	aspect < NARROW ? [q, q - AGAIN].some((p) => p > 2.32 && p < 2.68) : q > 2.22 && q < 2.78;
/** How far the paper and the phone are out of a narrow window (0 to 1). */
const breath = (q: number) => {
	const one = (p: number) => ease(2.1, 2.35, p) * (1 - ease(2.65, 2.9, p));
	return Math.max(one(q), one(q - AGAIN));
};
/** How far the paper under the words has come down in a narrow window (0 to 1): it starts when the statue has gone and
 * lies before the first words are written. */
export const papered = (q: number, aspect: number) =>
	ease(-0.5, spoken(0), q) * (aspect < NARROW ? 1 - breath(q) : 1);

/** The two clouds beside the statue: figure, place in a wide window and in a narrow one (x from -1 to 1), height in the
 * window, width as a share of a wide window and of a narrow one. */
const ABOVE: readonly (readonly [Figure, number, number, number, number, number])[] = [
	['wolke', 1, 0.94, -0.3, 0.7, 0.84],
	['bank', -1, -0.8, 0.28, 0.85, 1.12],
];

/** The place q of the way and how far the statue has turned (0 to 1), at the scroll s of a way that is long window
 * heights. Until the stage sticks she comes in with the page, as every plate does. */
export const paced = (s: number, long: number, aspect: number) => {
	const pace: readonly (readonly [number, number])[] = aspect < NARROW ? TALL_PACE : WIDE_PACE;
	const last = pace.at(-1)?.[0] ?? long;
	const here = (s * last) / long;
	const next = pace.findIndex(([to]) => to > here);
	const [from, a] = pace[next < 0 ? pace.length - 1 : Math.max(0, next - 1)] ?? [0, END];
	const [to, b] = pace[next] ?? [from, a];
	return {
		q: mix(a, b, clamp((here - from) / (to - from || 1))),
		turned: ease(-0.3, 0.45, s),
	};
};

/** How far the phone is down (0 to 1): all the way where one station gives way to the next. */
const dipped = (q: number) =>
	ease(0, 1, Math.max(0, ...[0.5, 1.5, 2.5, 3.5, 4.5].map((at) => 1 - Math.abs(q - at) / 0.22)));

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
	const start = first(aspect);
	// 0 to 1 and back over the middle of the way, and nothing while words are shown
	const swing = (p: number) => ease(0.2, 0.9, Math.sin(Math.PI * ease(...CROSS, p)));
	const half = narrow ? Math.max(swing(q), swing(q - AGAIN)) : swing(q);
	const [before, way] = narrow ? TALL : WIDE;
	const broad = mix(BROAD[0], BROAD[1], ease(-0.65, -0.33, q)); // it widens as the phone comes up
	const far = narrow
		? Math.max(5, Math.hypot(RADIUS / (broad * Math.tan(FOV / 2) * aspect), RADIUS))
		: way[0] * Math.max(1, 1.6 / aspect); // as wide beside the words in every window
	// at the end the eye settles so that the base stands whole on the foot of the window
	const rest = BASE[0] + 0.94 * Math.tan(FOV / 2) * (far - BASE[1]);
	// 1 while the column stands right of the words, -1 once it has crossed to their left
	const side = narrow ? 1 : 1 - 2 * ease(...CROSS, q);
	// The base is wider than the shaft: beside the words the column steps aside as it comes, so that it never reaches them
	const aside = narrow ? 0 : (way[4] + 0.11 * ease(3.6, 4.8, q)) * side * (1 - half);
	// a wide window takes the drum from the share of its width it has to both its edges
	const lens = narrow ? way[5] : mix(way[5], LONG, half);
	const edge = Math.tan(lens / 2) * aspect;
	const has = Math.tan(Math.asin(RADIUS / far)) / (Math.tan(way[5] / 2) * aspect);
	const fills = Math.tan(Math.asin(Math.sin(Math.atan(edge)) / 0.97)) / edge;
	const near = narrow
		? far * (1 + 0.2 * half)
		: RADIUS / Math.sin(Math.atan(mix(has, fills, half) * edge));
	const down = [near, mix(way[1], rest, ease(3.8, END, q)), way[2], way[3], aside, lens];
	// in a narrow window the eye comes down sooner: the statue has to make room for the paper and the words
	const t = ease(start, narrow ? -0.4 : -0.05, q);
	// sideways it is quicker: the column is out of the way before the first words are written
	const early = ease(start, narrow ? -0.4 : -0.42, q);
	const [dist, look, yaw, pitch, x, fov] = before.map((v, i) =>
		mix(v, down[i] as number, i === 4 ? early : t),
	) as [number, number, number, number, number, number];
	// The column does not turn at one speed: it lingers at a station and hurries to the next one
	const beat = q > 0 && q < 5 ? q - (0.6 * Math.sin(TAU * q)) / TAU : q;
	const shot: Omit<Shot, 'things'> = {
		// In a narrow window the column also climbs a little ahead of the scroll while it leaves the statue behind, and
		// gives the start back on the way down, so that the base still ends on the foot of the window
		turn: (beat + (narrow ? 0.4 * ease(start, -0.4, q) * (1 - ease(0.5, 4.5, q)) : 0)) * SPIN,
		dist,
		fov,
		yaw,
		pitch,
		// close up, the eye drops to the figures, so that they stand in the middle of the window
		look: [0, look - (narrow ? 0 : 0.52 * half), 0],
		shift: [x, 0],
	};
	const view = stage(shot, aspect);
	const things: Thing[] = [];
	/** A cloud: centred at x, y in the window, so wide, behind the column or in front of it. */
	const cloud = (name: Figure, cx: number, cy: number, share: number, depth: number) => {
		const w = view.tall(share * aspect, 1, depth); // a share of the width, in units
		things.push(plate(name, w, view.over(cx, cy, depth)));
	};
	const gone = (q - start) * 3;
	if (gone < 2)
		for (const [name, wideX, narrowX, cy, wide, slim] of ABOVE)
			cloud(name, narrow ? narrowX : wideX, cy + gone, narrow ? slim : wide, shot.dist + 4);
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
	const rise = narrow ? ease(-0.52, -0.31, q) : ease(-0.6, -0.2, q);
	if (rise > 0) {
		const top = narrow ? cut : 0;
		// in a narrow window it is as large as it can be and still be told apart from the window: its text is read
		// at the last station it is whole, down to the foot of the base: it leaves with the column, nothing slices it
		const whole = mix(1.08, 0.967, ease(4.5, 4.9, q)) - top;
		const share = narrow ? Math.min(whole, (0.72 * aspect * 866) / 412) : 0.8;
		// beside the words the phone is an inlay: its centre lies 0.3 half-windows inside the drum's centre, so carving
		// shows on both sides of it and no edge runs parallel to the drum's (Show.module.css keeps the words clear)
		const x = narrow ? 0 : (way[4] + 0.11 * ease(3.6, 4.8, q) - 0.3) * side * (1 - half);
		// in a narrow window its head stays under the meander: what does not fit on the way is cut by the foot of the window
		const y = narrow ? Math.min(-top, 1 - 2 * top - 0.016 - share) : 0;
		// In a narrow window it covers most of the drum. Between two stations it goes down and grows smaller, the frieze
		// stands free, and it comes back with the next screen. Half way down it leaves the window altogether, in a wide
		// window too: the carving stands alone, and the phone comes back on the other side. In a narrow window it
		// leaves once more before the last station
		// never fully risen: it rests partly sunk, cut by the foot like the frames in between
		const dip = narrow ? Math.max(dipped(q), 0.3) : 0;
		const out = narrow ? 1.6 * breath(q) : 2.2 * half;
		const up = view.over(x, y - 2.2 * (1 - rise) - 0.55 * dip - out, 1.5);
		const one = phone(up, ROW, screen);
		things.push({ ...one, size: view.tall(share * (1 - 0.1 * dip), one.h, 1.5) });
	}
	return { ...shot, things };
}
