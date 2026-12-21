// The way down the column, as one function of the scroll: at(q) is the whole picture at the place q.
//
// q counts stations. At -1 the statue on top of the column stands in the clouds, at 0 to 5 the six things the app does
// pass by, at 6 the foot of the column is reached. The eye flies: it looks up the shaft, down it, stands far off and
// right in front of the stone, and never the same way twice. Nothing here keeps state: the same place in the page is
// always the same picture, forwards and backwards.

import {
	type Face,
	gaze,
	type Plate,
	type Pose,
	type Rect,
	type Shot,
	type Slab,
	type Stone,
	type Thing,
	type Vec3,
} from './gl';
import { ART, UI } from './sheets';

export const FIRST = -1.4;
export const LAST = 6.35;

const TAU = Math.PI * 2;
const clamp = (x: number) => Math.min(1, Math.max(0, x));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
/** From 0 at a to 1 at b, with a soft start and a soft end. */
const ease = (a: number, b: number, x: number) => {
	const t = clamp((x - a) / (b - a));
	return t * t * t * (t * (6 * t - 15) + 10);
};
/** The same, quick at first and long in settling. */
const settle = (a: number, b: number, x: number) => 1 - (1 - clamp((x - a) / (b - a))) ** 3;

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

// ---- things ----
const PX = 2.55 / 352.8; // one pixel of the app in units
type Name = keyof typeof UI;
type Figure = keyof typeof ART;
const rect = (r: readonly number[]): Rect => [
	r[0] as number,
	r[1] as number,
	r[2] as number,
	r[3] as number,
];
const face = (name: Name): Face => ({ ui: rect(UI[name]) });

// ---- the eye ----
interface Key {
	q: number;
	/** Distance, height of the point looked at, angles, tilt, where the axis stands in the window, how wide the eye sees. */
	eye: readonly [
		dist: number,
		look: number,
		yaw: number,
		pitch: number,
		roll: number,
		x: number,
		y: number,
		fov: number,
	];
}
const WIDE: readonly Key[] = [
	{ q: -2.2, eye: [9, 0.6, 0.1, 0.12, 0, 0, -0.2, 0.62] },
	{ q: -1, eye: [5.6, 1.75, -0.12, -0.2, 0, 0, 0, 0.62] },
	{ q: 0, eye: [4.3, 0.6, 0.35, -0.72, -0.05, 0.36, -0.2, 0.86] },
	{ q: 1, eye: [6.4, -0.8, -0.4, 1.02, 0.1, -0.36, 0.1, 0.9] },
	{ q: 2, eye: [7.6, 0, 0.25, -0.4, -0.16, 0.45, 0, 0.88] },
	{ q: 3, eye: [3.05, 0, 0, 0.02, -0.07, -0.51, 0, 0.8] },
	{ q: 4, eye: [8.5, 0, 0.3, -0.12, 0, 0.36, 0, 0.62] },
	{ q: 5, eye: [6.4, 0, -0.2, 0.1, 0.62, -0.4, 0, 0.74] },
	{ q: 6, eye: [6.6, 0.4, 0.3, -0.3, 0, 0.36, -0.3, 0.8] },
	{ q: 7.2, eye: [6, 0.8, 0.34, -0.34, 0, 0.36, -0.3, 0.8] },
];
const TALL: readonly Key[] = [
	{ q: -2.2, eye: [15, 0.6, 0.1, 0.12, 0, 0, -0.2, 0.62] },
	{ q: -1, eye: [9.2, 1.9, -0.12, -0.2, 0, 0, -0.05, 0.62] },
	{ q: 0, eye: [8, 0.6, 0.35, -0.72, -0.05, 0.2, -0.35, 0.86] },
	{ q: 1, eye: [10.5, -0.6, -0.4, 0.86, 0.1, -0.1, -0.25, 0.9] },
	{ q: 2, eye: [10.5, 0, 0.25, -0.36, -0.14, 0, -0.3, 0.84] },
	{ q: 3, eye: [4.4, 0, 0, 0.02, -0.07, -0.1, -0.3, 0.8] },
	{ q: 4, eye: [14, 0, 0.3, -0.12, 0, 0, -0.3, 0.62] },
	{ q: 5, eye: [11, 0, -0.2, 0.1, 0.62, 0, -0.3, 0.74] },
	{ q: 6, eye: [11, 0.4, 0.3, -0.3, 0, 0, -0.4, 0.8] },
	{ q: 7.2, eye: [9, 0.8, 0.34, -0.34, 0, 0, -0.4, 0.8] },
];
/** One take through all the keys: a curve that lingers at the stations and stops at none of them. */
function flight(keys: readonly Key[], q: number): number[] {
	let i = 0;
	while (i < keys.length - 2 && q > (keys[i + 1] as Key).q) i++;
	const [a, b] = [keys[i] as Key, keys[i + 1] as Key];
	const before = keys[Math.max(0, i - 1)] as Key;
	const after = keys[Math.min(keys.length - 1, i + 2)] as Key;
	const span = b.q - a.q;
	const t = clamp((q - a.q) / span);
	const LINGER = 0.35;
	return a.eye.map((from, n) => {
		const to = b.eye[n] as number;
		const slope = (x: Key, y: Key, z: Key) => {
			const l = ((y.eye[n] as number) - (x.eye[n] as number)) / (y.q - x.q || 1);
			const r = ((z.eye[n] as number) - (y.eye[n] as number)) / (z.q - y.q || 1);
			return l * r > 0 ? (LINGER * 2 * l * r) / (l + r) : 0;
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

/** The window as the things see it: the part of it that the words leave free, and the way from there into the room. */
interface Stage {
	narrow: boolean;
	/** Half the free width, measured by half the height of the window. */
	wide: number;
	/** A pose at x, y (-1 to 1 within the free part) and so far from the eye, facing it. */
	put: (x: number, y: number, depth: number, pose?: Omit<Pose, 'at' | 'frame'>) => Pose;
	/** How large something this wide has to be drawn at that depth to take this share of the free width. */
	fit: (share: number, width: number, depth: number) => number;
	/** The same for the whole window, for what may pass in front of everything. */
	over: (x: number, y: number, depth: number, pose?: Omit<Pose, 'at' | 'frame'>) => Pose;
	fill: (share: number, width: number, depth: number) => number;
}
function stage(shot: Omit<Shot, 'things'>, aspect: number, side: number, low: number): Stage {
	const narrow = aspect < 0.9;
	const { frame, eye } = gaze(shot);
	const half = Math.tan(shot.fov / 2);
	const over: Stage['over'] = (x, y, depth, pose = {}) => {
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
		return { ...pose, at, frame };
	};
	const [cx, cy, w, h] = narrow ? [0, -0.3 - low, 0.92, 0.64 - low] : [0.36 * side, 0, 0.58, 0.86];
	const wide = Math.min(w * aspect, h * 1.1);
	return {
		narrow,
		wide,
		over,
		put: (x, y, depth, pose) => {
			// beyond the free part it is the window that counts: what waits outside has to be out of a very wide one too
			const out = Math.max(0, Math.abs(x) - 1) * Math.sign(x);
			return over(cx + ((x - out) * wide) / aspect + out * w, cy + y * h, depth, pose);
		},
		fit: (share, width, depth) => (share * 2 * wide * half * depth) / width,
		fill: (share, width, depth) => (share * 2 * aspect * half * depth) / width,
	};
}

// ---- things ----
const EDGE = 0.035;
/** A card of the app: `share` of the free width wide. */
function card(
	s: Stage,
	name: Name,
	share: number,
	at: readonly [number, number, number],
	pose: Omit<Pose, 'at' | 'frame'> = {},
	more: Partial<Slab> = {},
): Slab {
	const w = 352.8 * PX * (name.startsWith('teil') ? 150 / 352.8 : 1);
	const { size = 1, ...rest } = pose;
	return {
		kind: 'slab',
		w,
		h: w / UI[name][4],
		r: 12 * PX,
		d: EDGE,
		front: face(name),
		back: face(name),
		...s.put(...at, { ...rest, size: s.fit(share, w, at[2]) * size }),
		...more,
	};
}
function coin(
	s: Stage,
	heads: Figure,
	share: number,
	at: readonly [number, number, number],
	pose: Omit<Pose, 'at' | 'frame'> = {},
): Slab {
	const { size = 1, ...rest } = pose;
	return {
		kind: 'slab',
		w: 1.7,
		h: 1.7,
		r: 0.85,
		d: 0.17,
		front: { art: rect(ART[heads]) },
		back: { art: rect(ART[heads === 'muenze-1' ? 'muenze-4' : 'muenze-1']) },
		...s.put(...at, { ...rest, size: s.fit(share, 1.7, at[2]) * size }),
	};
}
const plate = (name: Figure, w: number, pose: Pose, blur = 0): Plate => ({
	kind: 'plate',
	w,
	h: w / ART[name][4],
	art: rect(ART[name]),
	blur,
	...pose,
});

type Station = (t: number, out: Thing[], s: Stage) => void;

/** One coin falls out of the sky, and before it is down it is four: to each a share of the wine. */
const expenses: Station = (t, out, s) => {
	const come = settle(-0.5, -0.12, t);
	const go = ease(0.24, 0.52, t);
	const apart = ease(-0.16, 0.08, t);
	const names = ['teil-di', 'teil-ze', 'teil-he', 'teil-at'] as const;
	const coins = ['muenze-1', 'muenze-2', 'muenze-6', 'muenze-3'] as const;
	const places = [
		[-0.8, -0.44],
		[-0.32, -0.2],
		[0.16, 0.04],
		[0.64, 0.28],
	] as const;
	coins.forEach((name, i) => {
		const [x, y] = places[i] as readonly [number, number];
		const own = settle(-0.02 + i * 0.03, 0.14 + i * 0.03, t);
		const depth = mix(1.6, 1.62 + i * 0.05, apart);
		const fall = 2.6 * (1 - come) - 2.8 * go * (1 + 0.25 * i);
		const cx = mix(0.12, x + (s.narrow ? 0.08 : 0), apart);
		const cy = mix(-0.08, y, apart) + fall;
		out.push(
			coin(s, name, mix(0.78, 0.35 - i * 0.01, apart), [cx, cy, depth - 0.075 * i * (1 - apart)], {
				ry: TAU * (1.5 * (1 - come) + 1 * (1 - apart) + 0.9 * go) + 0.5 * t - 0.25,
				rx: 0.5 * (1 - come) + 0.12,
			}),
		);
		if (own > 0)
			out.push(
				card(s, names[i] as Name, 0.36, [cx, cy - mix(0.1, s.narrow ? 0.3 : 0.4, own), 1.46], {
					rx: 1.4 * (1 - own) - 0.8 * go,
					size: ease(0, 0.5, own),
				}),
			);
	});
	const bill = settle(-0.34, -0.06, t);
	out.push(
		card(
			s,
			'geld-wein',
			0.86,
			[mix(2.4, -0.26, bill) + (s.narrow ? 2.6 * go : 0), 0.76 + (s.narrow ? 0 : 2.4 * go), 0.95], // before the coin that falls past it
			{
				ry: -1.2 * (1 - bill) - 0.16,
				rz: 0.02,
			},
		),
	);
};

/** The larder falls down the shaft, past the eye and into the clouds, and line by line the list is done. */
const shopping: Station = (t, out, s) => {
	const come = (i: number) => settle(-0.42 + i * 0.03, -0.12 + i * 0.03, t);
	(['nektar', 'ambrosia', 'olivenoel', 'feigen', 'honig'] as const).forEach((name, i) => {
		const done = ease(-0.14 + i * 0.075, -0.02 + i * 0.075, t);
		const go = ease(0.28 + i * 0.02, 0.6 + i * 0.02, t);
		out.push(
			card(
				s,
				`kauf-${name}`,
				0.98,
				[
					-2.8 * (1 - come(i)) - 0.045 * i + 0.17 - (s.narrow ? 2.8 * go : 0),
					0.56 - i * 0.28 + (s.narrow ? 0 : 2.2 * go),
					1.6 - 0.25 * Math.sin(Math.PI * done),
				],
				{
					rx: Math.PI * done - 1.2 * go,
					rz: done > 0.5 ? Math.PI : 0,
					ry: 0.9 * (1 - come(i)) + 0.12,
				},
				{ back: { ui: rect(UI[`kauf-${name}-ok`]) } },
			),
		);
	});
	const falls = [
		['amphore', 1.5, -0.62, -2.9, 0.9],
		['granatapfel', 1.7, -0.52, -0.5, 2.1],
		['trauben', 1.9, -0.38, -3.3, -0.4],
		['brot', 1.7, -0.27, -0.1, 1.5],
		['fisch', 2.1, -0.15, -2.8, 1.1],
		['feigen', 2.4, -0.05, 0, 0.9],
		['trauben', 1.7, 0.07, -3, 0.5],
		['amphore', 1.4, 0.16, -2.2, 1.8],
	] as const;
	const top = 6;
	falls.forEach(([name, w, from, x, z], i) => {
		const f = (t - from) / 0.75;
		if (f <= 0 || f >= 1) return;
		const fall = plate(name, w, {
			at: [x, mix(top, -16, f), z],
			frame: s.over(0, 0, 1).frame as Float32Array,
			rz: (i % 2 ? 1 : -1) * (2.4 * f - 0.6),
		});
		out.push({ ...fall, ends: s.narrow });
	});
};

/** The tasks stand round the column like a ring round a planet; every turn moves each of them one place on. */
const chores: Station = (t, out, s) => {
	const r = s.narrow ? 2.4 : 2.6;
	const step = ease(-0.22, -0.04, t) + ease(0.05, 0.23, t);
	const come = settle(-0.62, -0.22, t);
	const go = ease(0.3, 0.6, t);
	const names = ['putz-altglas', 'putz-kueche', 'putz-bad', 'putz-muell', 'putz-flur'] as const;
	for (let i = 0; i < 5; i++) {
		const name = names[i % 5] as Name;
		const a = ((i - 1) * TAU) / 5 - (TAU / 5) * step + 2.6 * (1 - come) - 1.6 * go + 0.25;
		const w = 352.8 * PX;
		const wide = r * (1 + 1.4 * (1 - come)); // it leaves by rising: a wider ring would cross the words
		out.push({
			kind: 'slab',
			w,
			h: w / UI[name][4],
			r: 12 * PX,
			d: 0.06,
			front: face(name),
			back: 'ink',
			at: [
				Math.sin(a) * wide,
				-0.3 + (s.narrow ? -9 : 9) * go ** 2 - 7 * (1 - come) ** 2 + 0.5 * Math.sin(a + 0.6),
				Math.cos(a) * wide,
			],
			ry: a,
			size: (s.narrow ? 1.05 : 1.38) * ease(-0.54, -0.34, t),
			bend: 1 / r,
			shade: 0.8,
		});
	}
};

/** Hermes crosses the whole window, and what he carries stays behind on the stone. */
const board: Station = (t, out, s) => {
	const f = (t + 0.56) / 0.62;
	if (f > 0 && f < 1) {
		// past the words: over them where they stand beside the stone, under them where they stand above it
		const y = s.narrow ? mix(-1.1, 0, f) : mix(-1.1, 2.5, f ** 1.5);
		const pose = {
			rz: s.narrow ? 0.1 : 0.1 + 0.5 * f,
			size: s.narrow ? s.fill(1.5, 3, 1.35) : Math.min(s.fill(0.82, 3, 1.35), s.fit(1.36, 3, 1.35)),
		};
		out.push(plate('bote', 3, s.over(mix(-2, s.narrow ? 2 : 1.3, f), y, 1.35, pose)));
	}
	const go = ease(0.27, 0.6, t);
	(['pin-paket', 'pin-symposion', 'pin-schluessel'] as const).forEach((name, i) => {
		const start = -0.25 + i * 0.05;
		const fly = settle(start, start + 0.18, t);
		if (fly <= 0) return;
		const [x, y] = [
			[-0.2, 0.6],
			[0.2, -0.04],
			[-0.16, -0.62],
		][i] as [number, number];
		out.push(
			card(
				s,
				name,
				0.8,
				[
					mix(-2, x, fly) - (s.narrow ? 2.6 * go : 0),
					mix(0.2, y, fly) + (s.narrow ? 0 : 2.4 * go * (1 + 0.2 * i)),
					mix(0.9, 1.4 - 0.04 * i, fly),
				],
				{
					rz: mix(-0.9, [0.045, -0.035, 0.03][i] as number, fly),
					ry: -1.1 * (1 - fly) + 0.08,
					size: ease(0, 0.4, fly),
				},
			),
		);
	});
};

/** The days come out of the sky and stand in line as a month; Saturday turns over and becomes everything. */
const FLOOD = 0.37;
const calendar: Station = (t, out, s) => {
	const [left, top, width, height] = UI.monat;
	const rows = [0, 0.128, 0.3024, 0.4768, 0.6512, 0.8256, 1];
	const depth = 5;
	const share = 0.96; // clear of the edges of the window
	const W = s.fit(share, 1, depth);
	const H = W / UI.monat[4];
	const unit = W / 7;
	const high = s.put(0, 1, depth).at;
	const low = s.put(0, -1, depth).at;
	const tall = Math.hypot(high[0] - low[0], high[1] - low[1], high[2] - low[2]) / 2;
	for (let j = 0; j < 6; j++) {
		const y0 = rows[j] as number;
		const y1 = rows[j + 1] as number;
		for (let c = 0; c < 7; c++) {
			const saturday = j === 4 && c === 5;
			const seed = Math.sin(c * 12.9 + j * 78.2) * 43758.5;
			const luck = seed - Math.floor(seed);
			const wait = luck * 0.12 + c * 0.012;
			const e = settle(-0.6 + wait, -0.2 + wait, t);
			const gone = saturday ? 0 : ease(0.2 + luck * 0.08, 0.5 + luck * 0.08, t);
			const x = ((c - 3) * 2 * share) / 7;
			const y = ((0.5 - (y0 + y1) / 2) * H) / tall;
			const off = 1 - e;
			const wave = Math.sin(Math.PI * e);
			const hollow = 0.34 * x; // the wall of days curves round whoever stands before it
			const pose = s.put(
				x + off * (3.2 * Math.cos(luck * TAU) + 0.6) + 0.4 * gone * (c - 3),
				y +
					off * 3 * (s.narrow ? -Math.abs(Math.sin(luck * TAU)) : Math.sin(luck * TAU)) -
					gone * 0.5 * (j - 2),
				depth + off * (luck * 9 - 3) + wave * 0.6 + 7 * gone - 0.7 * x * x,
				{
					ry: 5 * off + 2 * gone * (luck - 0.5) - hollow,
					rx: 4 * off * (luck - 0.5) + 2 * gone,
					size: 1,
				},
			);
			const picture: Face = {
				ui: [left + (width * c) / 7, top + height * y0, width / 7, height * (y1 - y0)],
			};
			const day: Slab = {
				kind: 'slab',
				w: unit * 0.965,
				h: (y1 - y0) * H * 0.955,
				r: unit * 0.12,
				d: unit * 0.12,
				front: picture,
				back: picture,
				...pose,
				shade: 0,
			};
			if (!saturday) {
				out.push(day);
				continue;
			}
			// Saturday: out of the month, over to its other side, and then over the whole window
			const step = ease(-0.1, 0.12, t);
			const over = ease(0.12, 0.62, t);
			const grow = (size: number) => size * (75 / size) ** over; // by the same factor at every step, so nothing bursts
			const wide = clamp(step * 2 - 1);
			const cardW = W * 0.98;
			const near = mix(depth, 3.4, step);
			out.push({
				...day,
				...(step > 0
					? s.put(mix(x, 0, step), mix(y, -0.02, step), near, {
							ry: Math.PI * step + Math.PI * ease(0, 0.36, over),
						})
					: {}),
				w: grow(mix(day.w, cardW * 0.72, wide)),
				h: grow(mix(day.h, (cardW * 0.72) / UI.termin[4], wide)),
				r: mix(unit * mix(0.12, 0.22, wide), 0.3, over),
				front: over > 0 ? 'ink' : day.front,
				back: face('termin'),
				shade: 0,
			});
		}
	}
};

/** Everything owed comes in out of the dark, and the four coins are one again. */
const settling: Station = (t, out, s) => {
	const come = settle(-0.54, -0.26, t);
	const together = ease(0.06, 0.24, t); // once the sum has been read
	const go = ease(0.3, 0.62, t);
	const away = ease(0.06, 0.2, t);
	out.push(
		card(s, 'saldo', 0.62, [mix(-2.4, 0.1, come) - 3 * away, 0.1, 1.6], {
			ry: 1 * (1 - come) + 1 * away + 0.12,
			rz: -0.04,
		}),
	);
	const coins = ['muenze-1', 'muenze-2', 'muenze-6', 'muenze-3'] as const;
	coins.forEach((name, i) => {
		const start = settle(-0.36 + i * 0.03, -0.1 + i * 0.03, t);
		const [x, y] = [
			[-0.95, 0.72],
			[0.92, 0.8],
			[-0.9, -0.72],
			[0.96, -0.66],
		][i] as [number, number];
		const spin = TAU * (1 - start) + TAU * together + TAU * 0.8 * go;
		out.push(
			coin(
				s,
				name,
				mix(0.34, 0.74, together),
				[
					mix(x * (1 + 1.6 * (1 - start)), 0, together),
					mix(y * (1 + 1.6 * (1 - start)), 0.16, together) - 2.6 * go,
					1.7 + 0.055 * i * together,
				],
				{ ry: spin + 0.3 * t, rx: 0.1 },
			),
		);
	});
	const paid = settle(0.18, 0.32, t);
	if (paid > 0)
		out.push(
			card(s, 'ausgeglichen', 0.92, [0, mix(-1.7, -0.72, paid) - 2.6 * go, 1.5], {
				rx: -1 * (1 - paid),
				ry: 0.06,
			}),
		);
};

/** At the foot of the column stands the phone, and all of it goes in. */
const arrival: Station = (t, out, s) => {
	const up = settle(-0.44, 0.02, t);
	const depth = mix(3.6, 2, ease(0.35, 0.8, t)); // out of the way of the drum that comes up while the window leaves
	const w = 390 * PX;
	const share = s.narrow ? Math.min(0.5, 0.26 / s.wide) : 0.45; // on a tablet its height is the limit
	const x = 0.02;
	const y = mix(-2.6, s.narrow ? -0.12 : -0.02, up);
	out.push({
		...card(
			s,
			'phone',
			share,
			[x, y, depth],
			{ ry: 1.6 * (1 - up) - 0.26 + 0.24 * ease(0, 0.4, t), rx: -0.04 },
			{ r: 58 * PX, d: 0.16, dark: true },
		),
		w,
		h: w / UI.phone[4],
		size: s.fit(share, w, depth),
	});
	(
		['geld-wein', 'kauf-honig-ok', 'putz-bad', 'pin-symposion', 'termin', 'ausgeglichen'] as const
	).forEach((name, i) => {
		const e = ease(-0.4 + i * 0.035, -0.12 + i * 0.035, t); // all in before the words have been read
		if (e <= 0 || e >= 1) return;
		const a = 1.5 - i * 0.56; // from everywhere but the side of the words
		const far = (1 - e) * 1.7;
		out.push(
			card(
				s,
				name,
				0.62 * (1 - e ** 2),
				[
					x + Math.cos(a) * far,
					y + Math.sin(a) * far * 0.9,
					depth - 0.5 * Math.sin(Math.PI * e) - 0.12 + 0.5 * ease(0.5, 0.75, e), // small only behind the phone
				],
				{
					ry: 0.7 * (1 - e),
					rz: 0.4 * (1 - e) * (i % 2 ? 1 : -1),
					size: ease(0, 0.2, e),
				},
			),
		);
	});
};

const STATIONS: readonly Station[] = [
	expenses,
	shopping,
	chores,
	board,
	calendar,
	settling,
	arrival,
];
/** Which side of a wide window the words leave free: 1 the right one, -1 the left one. */
export const SIDES = [1, -1, 1, -1, 1, -1, 1] as const;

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

/** head is the share of a narrow window that the words above the column take: the more, the lower the column. */
export function at(q: number, aspect: number, head = 0): Shot {
	const narrow = aspect < 0.9;
	const low = narrow ? Math.max(0, head - 0.28) : 0;
	const reach = ease(-0.8, -0.28, q); // before the first words the statue has the window to itself
	const [dist, look, yaw, pitch, roll, x, y, fov] = flight(narrow ? TALL : WIDE, q) as [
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
	const there = 1 - ease(0.42, 0.5, next === 6 ? Math.max(0, 6 - q) : Math.abs(q - next));
	const shot: Omit<Shot, 'things'> = {
		turn,
		dist: narrow ? dist : dist * Math.max(1, 1.6 / aspect), // as wide beside the words in every window
		fov,
		yaw,
		pitch,
		roll,
		look: [0, look, 0],
		shift: [x, y - 2 * low * reach],
		fade: narrow
			? [0.6 - low + (0.5 + low) * (1 - reach), 0.7 - low + (0.5 + low) * (1 - reach)]
			: [0, 0],
		night,
		dawn: night ? settle(4 + FLOOD, 4.6, q) : 1,
		words: narrow
			? [0.5, 0.84 - low / 2, 0.46, 0.12 + low / 2, there]
			: [0.5 - 0.335 * side, 0.5, 0.17, 0.22, there],
	};
	const things: Thing[] = [];
	const { frame } = gaze(shot);
	const foot = STONE.top + 1.87 + PITCH * turn;
	if (q < 1.6) {
		const w = 1.95;
		things.push({
			...plate('statue', w, { at: [0, foot + w / ART.statue[4] / 2 - 0.03, 0.05], ry: yaw }),
			ends: narrow,
		});
	}
	for (const [name, w, station, cx, cy, cz] of SKY)
		if (Math.abs(q - station) < 1.7 && night === station > 4) {
			const at: Vec3 = [cx * (narrow ? 0.7 : 1), cy + (q - station) * DOWN, cz];
			things.push({ ...plate(name, w, { at, frame }), ends: true });
		}
	STATIONS.forEach((station, i) => {
		const t = q - i;
		if (Math.abs(t) > 0.82 && !(i === 6 && t > 0)) return;
		if (night !== i > 4) return;
		station(t, things, stage(shot, aspect, SIDES[i] as number, low));
	});
	return { ...shot, things };
}
