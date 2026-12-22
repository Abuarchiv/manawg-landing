// How things are placed round the column: in the window as the eye sees it, on the phone, and on the way between them.

import {
	type Face,
	gaze,
	type Pose,
	type Rect,
	type Shot,
	type Slab,
	turned,
	type Vec3,
} from './gl';
import { SCREENS, type UI } from './sheets';

export const TAU = Math.PI * 2;
/** Below this width to height the words stand above the column, not beside it (Show.module.css says the same). */
export const NARROW = 1.2;
export const clamp = (x: number) => Math.min(1, Math.max(0, x));
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
/** From 0 at a to 1 at b, with a soft start and a soft end. */
export const ease = (a: number, b: number, x: number) => {
	const t = clamp((x - a) / (b - a));
	return t * t * t * (t * (6 * t - 15) + 10);
};
/** The same, quick at first and long in settling. */
export const settle = (a: number, b: number, x: number) => 1 - (1 - clamp((x - a) / (b - a))) ** 3;
/** Up from a to b, and down again from c to d. */
export const stay = (a: number, b: number, c: number, d: number, x: number) =>
	ease(a, b, x) * (1 - ease(c, d, x));

/** One take through all the keys (a place, and the values there): it lingers at the keys and stops at none of them. */
export function flight(keys: readonly (readonly number[])[], q: number, linger: number): number[] {
	let i = 0;
	while (i < keys.length - 2 && q > (keys[i + 1]?.[0] ?? 0)) i++;
	const a = keys[i] as readonly number[];
	const b = keys[i + 1] as readonly number[];
	const before = keys[Math.max(0, i - 1)] as readonly number[];
	const after = keys[Math.min(keys.length - 1, i + 2)] as readonly number[];
	const span = (b[0] as number) - (a[0] as number);
	const t = clamp((q - (a[0] as number)) / span);
	return a.slice(1).map((from, k) => {
		const n = k + 1;
		const to = b[n] as number;
		const slope = (x: readonly number[], y: readonly number[], z: readonly number[]) => {
			const [x0 = 0, y0 = 0, z0 = 0] = [x[0], y[0], z[0]];
			const l = ((y[n] as number) - (x[n] as number)) / (y0 - x0 || 1);
			const r = ((z[n] as number) - (y[n] as number)) / (z0 - y0 || 1);
			return l * r > 0 ? (linger * 2 * l * r) / (l + r) : 0;
		};
		const m0 = slope(before, a, b) * span;
		const m1 = slope(a, b, after) * span;
		return (
			from * (1 + 2 * t) * (1 - t) ** 2 +
			m0 * t * (1 - t) ** 2 +
			to * t * t * (3 - 2 * t) +
			m1 * t * t * (t - 1)
		);
	});
}

/** A pose in the frame of the eye: what it is turned by is always there. */
export interface Seen extends Pose {
	ry: number;
	rx: number;
	rz: number;
	size: number;
	frame: Float32Array;
}
type Turns = Partial<Pick<Seen, 'ry' | 'rx' | 'rz' | 'size'>>;

/** The window as the things see it: the part of it that the words leave free, and the way from there into the room. */
export interface Stage {
	narrow: boolean;
	/** How much lower things stand in a narrow window whose words take more than their share of it. */
	low: number;
	/** Half the free width, measured by half the height of the window. */
	wide: number;
	/** A pose at x, y (-1 to 1 within the free part) and so far from the eye, facing it. */
	put: (x: number, y: number, depth: number, turns?: Turns) => Seen;
	/** How large something this wide has to be drawn at that depth to take this share of the free width. */
	fit: (share: number, width: number, depth: number) => number;
	/** The same for the whole window, for what may pass in front of everything. */
	over: (x: number, y: number, depth: number, turns?: Turns) => Seen;
	fill: (share: number, width: number, depth: number) => number;
	/** How large something this high has to be drawn at that depth to take this share of the height of the window. */
	tall: (share: number, height: number, depth: number) => number;
}
export function stage(
	shot: Omit<Shot, 'things'>,
	aspect: number,
	side: number,
	low: number,
): Stage {
	const narrow = aspect < NARROW;
	const { frame, eye } = gaze(shot);
	const half = Math.tan(shot.fov / 2);
	const over: Stage['over'] = (x, y, depth, turns) => {
		const [u, v] = [
			(x - shot.shift[0]) * half * aspect * depth,
			(y - shot.shift[1]) * half * depth,
		];
		const at = eye.map(
			(e, i) =>
				e +
				(frame[i] as number) * u +
				(frame[3 + i] as number) * v -
				(frame[6 + i] as number) * depth,
		) as Vec3;
		return { ry: 0, rx: 0, rz: 0, size: 1, ...turns, at, frame };
	};
	const [cx, cy, w, h] = narrow ? [0, -0.3 - low, 0.92, 0.64 - low] : [0.36 * side, 0, 0.58, 0.86];
	const wide = Math.min(w * aspect, h * 1.1);
	return {
		narrow,
		low,
		wide,
		over,
		put: (x, y, depth, turns) => {
			// beyond the free part it is the window that counts: what waits outside has to be out of a very wide one too
			const out = Math.max(0, Math.abs(x) - 1) * Math.sign(x);
			return over(cx + ((x - out) * wide) / aspect + out * w, cy + y * h, depth, turns);
		},
		fit: (share, width, depth) => (share * 2 * wide * half * depth) / width,
		fill: (share, width, depth) => (share * 2 * aspect * half * depth) / width,
		tall: (share, height, depth) => (share * 2 * half * depth) / height,
	};
}

/** The shorter way round from one turn to another. */
const round = (from: number, to: number, t: number) => {
	const way = to - from;
	return from + (way - TAU * Math.round(way / TAU)) * t;
};
/** On the way from one pose to another. */
export const between = (a: Seen, b: Seen, t: number): Seen => ({
	at: a.at.map((v, i) => mix(v, b.at[i] as number, t)) as Vec3,
	ry: round(a.ry, b.ry, t),
	rx: round(a.rx, b.rx, t),
	rz: round(a.rz, b.rz, t),
	size: mix(a.size, b.size, t),
	frame: b.frame,
});

// ---- the app ----
export const PX = 2.55 / 352.8; // one pixel of the app in units
export type Lang = keyof typeof UI;
export type Piece = keyof (typeof UI)['de'];
export type Screen = (typeof SCREENS)[number];
const layer = (name: Screen) => SCREENS.indexOf(name);
const EDGE = 0.035;

export type Phone = Slab & Seen;
/** A phone: the screen of 390 by 844 in a frame of 11, and what comes after it when the screen is pushed aside. */
export const phone = (pose: Seen, screen: Screen, next: Screen = screen, slide = 0): Phone => ({
	kind: 'slab',
	w: 412 * PX,
	h: 866 * PX,
	r: 62 * PX,
	d: 0.3,
	phone: true,
	front: { screen: layer(screen), next: layer(next), slide },
	back: { screen: layer('back') },
	gone: [],
	...pose,
});
/** The pose of something that floats over the screen of a phone: x and y in pixels from its middle, z in units above it. */
export function hover(on: Phone, x: number, y: number, z: number, grow = 1): Seen {
	const m = turned(on);
	const [u, v, w] = [x * PX * on.size, y * PX * on.size, (on.d / 2 + z) * on.size];
	return {
		at: on.at.map(
			(p, i) => p + (m[i] as number) * u + (m[3 + i] as number) * v + (m[6 + i] as number) * w,
		) as Vec3,
		ry: on.ry,
		rx: on.rx,
		rz: on.rz,
		size: on.size * grow,
		frame: on.frame,
	};
}
export function card(
	ui: (typeof UI)[Lang],
	name: Piece,
	pose: Seen,
	more: Partial<Slab> = {},
): Slab {
	const [l, t, width, height, w, h] = ui[name];
	const face: Face = { ui: [l, t, width, height] as Rect };
	return {
		kind: 'slab',
		w: w * PX,
		h: h * PX,
		r: 12 * PX,
		d: EDGE,
		front: face,
		back: face,
		above: 1,
		...pose,
		...more,
	};
}
/** Where a piece lies on the screen it was cut from. */
export const home = (ui: (typeof UI)[Lang], on: Phone, name: Piece, z = 0.03): Seen => {
	const [, , , , , , x, y] = ui[name];
	return hover(on, x, y, z);
};
