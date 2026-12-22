// The way down the column, as one function of the scroll: at(q) is the whole picture at the place q.
//
// q counts stations. At -1 the statue on top of the column stands in the clouds, at 0 to 5 the six things the app does
// pass by, at 6 the foot of the column is reached. The eye flies: it looks up the shaft, down it, stands far off and
// right in front of the stone, and never the same way twice. Nothing here keeps state: the same place in the page is
// always the same picture, forwards and backwards.

import { gaze, type Shot, type Stone, type Thing, type Vec3 } from './gl';
import { ART } from './sheets';
import { clamp, ease, flight, type Lang, NARROW, settle, stage, TAU } from './stage';
import { type Figure, FLOOD, lead, plate, SIDES, STATIONS, statue } from './stations';

const FIRST = -1.4;
const LAST = 6.6;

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
	foot: -(6.02 * DOWN),
	above: [
		[1.87, 0],
		[1.87, 1.02, 'leaves'],
		[1.61, 1.02],
		[1.61, 1.16],
		[1.47, 1.16],
		[1.47, 1.98, 'key'],
		[1.19, 1.98],
		[1.15, 1.9, 'leaves'],
		[1.06, 1.89, 'leaves'],
		[0.97, 1.86, 'leaves'],
		[0.88, 1.8, 'leaves'],
		[0.81, 1.73, 'leaves'],
		[0.74, 1.64, 'leaves'],
		[0.69, 1.56],
		[0.65, 1.44],
		[0.57, 1.44],
		[0.55, 1.5],
		[0.47, 1.5],
		[0.45, 1.34, 'flowers'],
		[0.1, 1.34],
		[0.08, 1.46],
		[0.0, 1.46],
	],
	below: [
		[0, 1.46],
		[-0.08, 1.5],
		[-0.16, 1.44],
		[-0.3, 1.46, 'flowers'],
		[-0.42, 1.62, 'flowers'],
		[-0.56, 1.72, 'flowers'],
		[-0.7, 1.7, 'flowers'],
		[-0.78, 1.6],
		[-0.86, 1.6, 'leaves'],
		[-0.94, 1.8, 'leaves'],
		[-1.1, 1.92, 'leaves'],
		[-1.26, 1.9, 'leaves'],
		[-1.34, 1.84],
		[-1.34, 2.1, 'key'],
		[-1.72, 2.1],
		[-1.72, 2.42, 'flutes'],
		[-6, 2.42],
	],
};

// ---- the eye ----
// Place; distance, height of the point looked at, angles, tilt, where the axis stands in the window, how wide the eye sees
const WIDE: readonly (readonly number[])[] = [
	[-2.2, 9, 0.6, 0.1, 0.12, 0, 0, -0.2, 0.62],
	[-1, 5.6, 1.75, -0.12, -0.2, 0, 0, 0, 0.62],
	[0, 4.3, 0.6, 0.35, -0.72, -0.05, 0.36, -0.2, 0.86],
	[1, 6.4, -0.8, -0.4, 1.02, 0.1, -0.36, 0.1, 0.9],
	[2, 7.6, 0, 0.25, -0.4, -0.16, 0.45, 0, 0.88],
	[3, 3.05, 0, 0, 0.02, -0.07, -0.51, 0, 0.8],
	[4, 8.5, 0, 0.3, -0.12, 0, 0.36, 0, 0.62],
	[5, 6.4, 0, -0.2, 0.1, 0.62, -0.4, 0, 0.74],
	[6, 6.6, 0.4, 0.3, -0.3, 0, 0.36, -0.3, 0.8],
	[7.2, 6, 0.8, 0.34, -0.34, 0, 0.36, -0.3, 0.8],
];
const TALL: readonly (readonly number[])[] = [
	[-2.2, 15, 0.6, 0.1, 0.12, 0, 0, -0.2, 0.62],
	[-1, 9.2, 1.9, -0.12, -0.2, 0, 0, -0.05, 0.62],
	[0, 8, 0.6, 0.35, -0.72, -0.05, 0.2, -0.35, 0.86],
	[1, 10.5, -0.6, -0.4, 0.86, 0.1, -0.1, -0.25, 0.9],
	[2, 10.5, 0, 0.25, -0.36, -0.14, 0, -0.3, 0.84],
	[3, 4.4, 0, 0, 0.02, -0.07, -0.1, -0.3, 0.8],
	[4, 14, 0, 0.3, -0.12, 0, 0, -0.3, 0.62],
	[5, 11, 0, -0.2, 0.1, 0.62, 0, -0.3, 0.74],
	[6, 11, 0.4, 0.3, -0.3, 0, 0, -0.4, 0.8],
	[7.2, 9, 0.8, 0.34, -0.34, 0, 0, -0.4, 0.8],
];
/** The sky: figure, width, station at whose height it hangs, place across, height, depth. */
const SKY: readonly (readonly [Figure, number, number, number, number, number])[] = [
	['wolke', 9, -1, -5.4, -2.7, -4],
	['wolke', 10, -1, 5.6, -0.5, -5],
	['bank', 9, -1, -2.8, -0.9, -2.4],
	['flocke', 2.4, -1, -3.4, 3.7, -3],
	['flocke', 2, -1, 3, 4.2, -3.4],
	['wolke', 9, 0, 7, 4.5, -8],
	['flocke', 3.4, 0, -4.4, 5.2, -5],
	['bank', 11, 0, 5, 1.4, -6],
	['wolke', 13, 1, -5, -13, 4],
	['wolke', 12, 1, 5.5, -14, 5.5],
	['bank', 14, 1, 0, -10, 5],
	['wolke', 9, 2, 7.6, 1.4, -5],
	['wolke', 11, 2, -6.4, -3.6, -5],
	['flocke', 3.4, 2, -5.6, 6.4, -4],
	['bank', 11, 2, 3.4, 6.6, -6],
	['wolke', 7, 3, -6.6, -1.4, -6],
	['wolke', 9, 4, 7.6, -2.6, -6],
	['flocke', 3.4, 4, 5.2, 2.7, -5],
	['bank', 12, 4, 0, -3.6, -4.5],
	['wolke', 10, 5, -7.5, -2.2, -6],
	['flocke', 3.4, 5, 1.8, 3.8, -5],
	['bank', 11, 5, 5.6, -4.4, -5],
	['wolke', 11, 6, -7.4, 0.4, -7],
	['wolke', 10, 6, 7.2, 0.6, -6],
	['bank', 6, 6, -2.9, -1.75, 1.5],
	['bank', 5, 6, 2.6, -1.9, 1.7],
];

// ---- the held beat ----
// The way is not walked at one pace: once the statue stands whole in the window the column all but stops, for as long
// as she takes to turn. Measured in window heights scrolled since the stage stuck: the pace falls over RAMP, stays at
// CREEP for FLAT and comes back over RAMP. Show.module.css makes the way longer by what is held.
const RAMP = 0.2;
const FLAT = 0.45;
const CREEP = 0.1;
const HELD = (1 - CREEP) * (RAMP + FLAT);

/** How much of a ramp of the pace lies behind, x from 0 to 1 along it, as the share of its length. */
const ramped = (x: number) => x * x * x * (1 - x / 2);
/** What of the scroll s has not moved the column, in window heights. */
const held = (s: number) => {
	const lag =
		RAMP * ramped(clamp(s / RAMP)) +
		Math.min(FLAT, Math.max(0, s - RAMP)) +
		RAMP * (clamp((s - RAMP - FLAT) / RAMP) - ramped(clamp((s - RAMP - FLAT) / RAMP)));
	return (1 - CREEP) * lag;
};

/** The place q of the way and how far the statue has turned (0 to 1), at the scroll s of a way that is long window
 * heights. */
export const paced = (s: number, long: number) => ({
	q: FIRST + ((s - held(s)) / (long - HELD)) * (LAST - FIRST),
	turned: ease(-0.2, 0.78, s),
});

/** Where the words stand beside the column the sky draws aside: a cloud on their side goes out of the window as they come
 * up, one behind the stone goes further behind it. What hangs above or below the words stays where it is. */
function aside(
	shot: Omit<Shot, 'things'>,
	aspect: number,
	q: number,
	w: number,
	h: number,
	at: Vec3,
) {
	const { frame, eye } = gaze(shot);
	const along = (from: number) =>
		at.reduce((sum, v, i) => sum + (v - (eye[i] as number)) * (frame[from + i] as number), 0);
	const high = -along(6) * Math.tan(shot.fov / 2); // half the height of the window at that depth
	if (high <= 0) return at;
	const wide = high * aspect;
	const x = along(0) / wide + shot.shift[0];
	const y = along(3) / high + shot.shift[1];
	let by = 0;
	SIDES.forEach((side, i) => {
		const there = ease(-0.72, -0.42, q - i) * (i === 6 ? 1 : 1 - ease(0.4, 0.7, q - i));
		const level = 1 - ease(0, 0.4, Math.abs(y) - (0.4 * h) / high - 0.17 * aspect);
		const [near, far] = [side * x - w / 2 / wide, side * x + w / 2 / wide]; // the words stand from -1 to -0.3
		const room = at[0] * side < 0 ? Math.min(0, -1.05 - far) : Math.max(0, -0.3 - near);
		by += side * room * there * level;
	});
	return at.map((v, i) => v + by * wide * (frame[i] as number)) as Vec3;
}

/** head is the share of a narrow window that the words above the column take: the more, the lower the column. turned
 * is how far the statue has come round, from looking past the visitor (0) to looking back at him (1). lean is where
 * the pointer stands, -1 at the left edge and 1 at the right one: she turns a little after it. */
export function at(q: number, aspect: number, lang: Lang, head = 0, turned = 1, lean = 0): Shot {
	const narrow = aspect < NARROW;
	const low = narrow ? Math.max(0, head - 0.28) : 0;
	const reach = ease(-0.8, -0.28, q); // before the first words the statue has the window to itself
	const early = narrow ? 0.3 * (1 - ease(-2.2, -1.42, q)) : 0; // on a tall window she comes up right under the title
	const [dist, look, yaw, pitch, roll, x, y, fov] = flight(narrow ? TALL : WIDE, q, 0.35) as [
		number,
		number,
		number,
		number,
		number,
		number,
		number,
		number,
	];
	const turn = q * SPIN;
	const night = q >= 4 + FLOOD;
	const next = Math.min(6, Math.max(0, Math.round(q)));
	const side = SIDES[next] as number;
	// The sky makes room as the words roll in, and closes as they roll out (Show.tsx)
	const there = ease(-0.5, -0.42, q - next) * (next === 6 ? 1 : 1 - ease(0.4, 0.5, q - next));
	const shot: Omit<Shot, 'things'> = {
		turn,
		dist: narrow ? dist : dist * Math.max(1, 1.6 / aspect), // as wide beside the words in every window
		fov,
		yaw,
		pitch,
		roll,
		look: [0, look, 0],
		shift: [x, y + early - 2 * low * reach],
		fade: narrow
			? [0.6 - low + (0.5 + low) * (1 - reach), 0.7 - low + (0.5 + low) * (1 - reach)]
			: [0, 0],
		night,
		dawn: night ? settle(4 + FLOOD, 4.6, q) : 1,
		words: narrow
			? [0.5, 0.84 - low / 2, 0.46, 0.12 + low / 2, there]
			: [0.5 - 0.325 * side, 0.5, 0.165, 0.085 * aspect, there],
	};
	const things: Thing[] = [];
	const { frame } = gaze(shot);
	const view = stage(shot, aspect, 1, low);
	const foot = STONE.top + 1.87 + PITCH * turn;
	if (q < 1.6) {
		const w = 1.95;
		const turn = 0.42 - 0.74 * turned + 0.14 * lean;
		things.push({
			...statue(w, { at: [0, foot + w / ART.statue[4] / 2 + 0.01, 0], ry: yaw + turn }),
			ends: narrow,
		});
	}
	if (night) {
		const size = 60 * Math.max(1, aspect);
		const sky = { w: size, h: size, r: 0, d: 0, front: 'stars', back: 'stars', shade: 0 } as const;
		things.push({ kind: 'slab', ...sky, ...view.over(0, 0, 60), ends: true });
	}
	for (const [name, w, station, cx, cy, cz] of SKY)
		if (Math.abs(q - station) < 1.7 && night === station > 4) {
			// as the night falls its clouds draw in from the sides
			const far = Math.sign(cx) * 14 * (1 - shot.dawn);
			const place: Vec3 = [cx * (narrow ? 0.7 : 1) + far, cy + (q - station) * DOWN, cz];
			const at = narrow ? place : aside(shot, aspect, q, w, w / ART[name][4], place);
			things.push({ ...plate(name, w, { at, frame }), ends: true });
		}
	const main = lead(q, view);
	STATIONS.forEach((station, i) => {
		const t = q - i;
		if (Math.abs(t) > 0.82 && !(i === 6 && t > 0)) return;
		if (night !== i > 4) return;
		station(t, things, stage(shot, aspect, SIDES[i] as number, low), main, lang);
	});
	things.push(main);
	return { ...shot, things };
}
