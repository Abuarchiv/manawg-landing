// What happens on the way down: one phone in one long take, and at every station what is on its screen comes out of it.
//
// lead() is the phone itself, from its fall out of the sky to the foot of the column. It turns once round between two
// stations, and while the eye sees its back the screen changes. Each station gets the phone and the place t in its own
// stretch of the way, -0.5 to 0.5, and adds what floats, flies and falls round it.

import type { Face, Plate, Pose, Relief, Slab, Thing } from './gl';
import { ART, UI } from './sheets';
import {
	between,
	card,
	clamp,
	ease,
	flight,
	home,
	hover,
	type Lang,
	mix,
	type Phone,
	type Piece,
	PX,
	phone,
	type Screen,
	type Seen,
	type Stage,
	settle,
	stay,
	TAU,
} from './stage';

/** Which side of a wide window the words leave free: 1 the right one, -1 the left one. */
export const SIDES = [1, -1, 1, -1, 1, -1, 1] as const;
/** Where in the fifth station the day ends: a Saturday has grown over the whole window. */
export const FLOOD = 0.37;

export type Figure = keyof typeof ART;
export const plate = (name: Figure, w: number, pose: Pose, blur = 0): Plate => {
	const [l, t, width, height, ratio] = ART[name];
	return { kind: 'plate', w, h: w / ratio, art: [l, t, width, height], blur, ...pose };
};
/** The statue, carved in the round and as large as the plate of her would be. */
export const statue = (w: number, pose: Pose): Relief => {
	const [l, t, width, height, ratio] = ART.statue;
	return { kind: 'relief', w, h: w / ratio, art: [l, t, width, height], ...pose };
};
const COIN = 1.7;
function coin(name: Figure, pose: Seen, above = 0): Slab {
	const face = ([l, t, w, h]: readonly number[]): Face => ({ art: [l, t, w, h] as never });
	return {
		kind: 'slab',
		w: COIN,
		h: COIN,
		r: COIN / 2,
		d: 0.17,
		front: face(ART[name]),
		back: face(ART[name === 'muenze-1' ? 'muenze-4' : 'muenze-1']),
		above,
		...pose,
	};
}
const COINS = ['muenze-1', 'muenze-2', 'muenze-6', 'muenze-3'] as const;

// ---- the phone ----
// Place; across and up in the window, share of its height, distance from the eye, turns about the upright, the level and the line of sight
type Keys = readonly (readonly number[])[];
const DAY: Keys = [
	[-1.2, 0.7, 3, 1.8, 1.1, -2.6 * TAU, 1.5, -1],
	[-0.24, 0.36, 0, 0.92, 1.5, -0.6, -0.5, 0.24],
	[0.3, 0.36, 0, 0.9, 1.5, -0.4, -0.34, 0.16],
	[0.74, -0.42, 0, 0.92, 1.5, TAU + 0.5, -0.1, -0.08],
	[1.36, -0.42, 0, 0.92, 1.5, TAU + 0.34, 0, -0.03],
	[1.8, 0.3, 0, 0.8, 2.2, 2 * TAU - 0.2, 0, 0],
	[2.3, 0.3, 0, 0.8, 2.2, 2 * TAU + 0.2, 0, 0],
	[2.76, -0.36, 0, 0.92, 1.25, 3 * TAU + 0.42, -0.16, -0.1],
	[3.36, -0.36, 0, 0.92, 1.25, 3 * TAU + 0.2, -0.05, 0.05],
	[3.7, 0.36, 0, 0.9, 4.5, 4 * TAU - 0.3, -0.3, 0.1],
	[4.4, 0.36, -0.1, 0.86, 4.7, 4 * TAU - 0.5, -0.3, 0.14],
];
const NIGHT: Keys = [
	[4.36, -0.1, -2.1, 1.3, 1.5, 3.6 * TAU, 0.9, 0.8],
	[4.76, -0.36, 0, 0.9, 1.5, 5 * TAU + 0.5, -0.3, -0.2],
	[5.3, -0.36, 0, 0.9, 1.5, 5 * TAU + 0.3, -0.1, -0.1],
	[5.74, 0.36, 0.02, 0.54, 3.4, 6 * TAU - 0.5, 0, 0],
	[6.2, 0.36, 0, 0.92, 1.9, 6 * TAU - 0.26, 0, 0],
	[6.6, 0.36, 0, 0.92, 1.9, 6 * TAU - 0.12, 0, 0],
];
const HAND_DAY: Keys = [
	[-1.2, 0.4, 3, 1.5, 1.1, -2.6 * TAU, 1.5, -1],
	[-0.24, 0, -0.32, 0.62, 1.5, -0.6, -0.5, 0.24],
	[0.3, 0, -0.32, 0.62, 1.5, -0.4, -0.34, 0.16],
	[0.74, 0, -0.32, 0.62, 1.5, TAU + 0.5, -0.1, -0.08],
	[1.36, 0, -0.32, 0.62, 1.5, TAU + 0.3, 0, -0.03],
	[1.8, 0, -0.32, 0.6, 2.2, 2 * TAU - 0.2, 0, 0],
	[2.3, 0, -0.32, 0.6, 2.2, 2 * TAU + 0.2, 0, 0],
	[2.76, 0, -0.32, 0.62, 1.4, 3 * TAU + 0.42, -0.16, -0.1],
	[3.36, 0, -0.32, 0.62, 1.4, 3 * TAU + 0.2, -0.05, 0.05],
	[3.7, 0, -0.32, 0.6, 4.5, 4 * TAU - 0.3, -0.3, 0.1],
	[4.4, 0, -0.34, 0.6, 4.7, 4 * TAU - 0.5, -0.3, 0.14],
];
const HAND_NIGHT: Keys = [
	[4.36, 0.3, -2.1, 1.1, 1.5, 3.6 * TAU, 0.9, 0.8],
	[4.76, 0, -0.32, 0.62, 1.5, 5 * TAU + 0.5, -0.3, -0.2],
	[5.3, 0, -0.32, 0.62, 1.5, 5 * TAU + 0.3, -0.1, -0.1],
	[5.74, 0, -0.34, 0.4, 3.4, 6 * TAU - 0.5, 0, 0],
	[6.2, 0, -0.32, 0.62, 1.9, 6 * TAU - 0.26, 0, 0],
	[6.6, 0, -0.32, 0.62, 1.9, 6 * TAU - 0.12, 0, 0],
];
/** On its how many-eth turn it shows what, what pushes that aside, and from where to where on the way. */
const SHOWS: readonly (readonly [Screen, Screen?, number?, number?])[] = [
	['expenses', 'recurring', 0.1, 0.2],
	['shopping', 'supplies', 1.16, 1.26],
	['chores'],
	['pinboard', 'chat', 3.11, 3.2],
	['calendar'],
	['statement', 'settled', 5.1, 5.2],
	['start'],
];
/** The phone at a place of the way, seen by the eye that s stands for. */
export function lead(q: number, s: Stage): Phone {
	const night = q >= 4 + FLOOD;
	const keys = s.narrow ? (night ? HAND_NIGHT : HAND_DAY) : night ? NIGHT : DAY;
	const [x, y, share, depth, ry, rx, rz] = flight(keys, q, 0.5) as [
		number,
		number,
		number,
		number,
		number,
		number,
		number,
	];
	const turn = Math.round(ry / TAU);
	const [screen, next, from = 0, to = 1] =
		SHOWS[Math.max(0, turn)] ?? (SHOWS[0] as (typeof SHOWS)[number]);
	const pose = s.over(x, y - 0.7 * s.low, depth, { ry: ry - TAU * turn, rx, rz });
	const at = phone(pose, screen, next, next ? ease(from, to, q) : 0);
	return { ...at, size: s.tall(share - 0.7 * s.low, at.h, depth) };
}

type Ui = (typeof UI)[Lang];
/** Out of the screen and to another place: e is how far. In between it comes a little nearer to the eye. */
function lift(
	out: Thing[],
	ui: Ui,
	on: Phone,
	name: Piece,
	e: number,
	to: Seen,
	more: Partial<Slab> & { rx?: number; rz?: number } = {},
) {
	if (e <= 0) return;
	const [, , , , w, h, x, y, screen] = ui[name];
	// a bubble has a tail, and leaves no hollow
	const bubble = name.startsWith('chat');
	on.gone?.push([x, y, bubble ? w + 9 : w, h, bubble ? screen + 0.25 : screen]);
	const pose = between(home(ui, on, name), to, e);
	const { rx = 0, rz = 0, ...rest } = more;
	out.push(card(ui, name, { ...pose, rx: pose.rx + rx, rz: pose.rz + rz }, rest));
}

/** A place on the way round the column, in the part of the window that the words leave free. Whoever is on it turns the
 * screen to the eye for longer than a wheel would, and slips round behind the stone. */
function ring(s: Stage, angle: number, share: number, axis: number, reach: number, y = 0): Seen {
	const a = angle - TAU * Math.round(angle / TAU);
	const depth = axis - reach * Math.cos(a);
	const near = (axis - reach) / depth;
	const x = s.narrow ? 0.95 * Math.sin(a) * near : 0.36 + 0.68 * Math.sin(a) * near;
	const size = s.tall(share * (s.narrow ? 0.72 : 1), 866 * PX, axis - reach);
	return s.over(x, (s.narrow ? -0.32 : 0) + y * near, depth, { ry: 0.62 * a, size });
}

/** Where a piece floats over the phone; closer to it in a narrow window, where nothing may leave the picture. */
const afloat = (s: Stage, on: Phone, x: number, y: number, z: number, grow: number): Seen =>
	s.narrow ? hover(on, x * 0.2, y, z * 0.6, 1 + (grow - 1) * 0.35) : hover(on, x, y, z, grow);

type Station = (t: number, out: Thing[], s: Stage, on: Phone, lang: Lang) => void;

/** The bill rises off the screen in layers, and the money it is about runs round the phone. */
const expenses: Station = (t, out, s, on, lang) => {
	const ui = UI[lang];
	const open = stay(-0.3, -0.04, 0.02, 0.1, t);
	lift(out, ui, on, 'saldo', open, afloat(s, on, -14, 150, 0.75, 1.06));
	lift(out, ui, on, 'geld-wein', stay(-0.24, 0, 0.03, 0.11, t), afloat(s, on, 46, -240, 1.5, 1.24));
	(['fix-miete', 'fix-strom', 'fix-internet'] as const).forEach((name, i) => {
		const e = stay(0.2 + i * 0.03, 0.29 + i * 0.03, 0.42, 0.52, t);
		lift(out, ui, on, name, e, afloat(s, on, 40 - 34 * i, 176 - 92 * i, 1.4 - 0.36 * i, 1.2));
	});
	const come = settle(-0.34, 0, t);
	const go = ease(0.2, 0.5, t);
	COINS.forEach((name, i) => {
		const a = (i * TAU) / 4 + 6 * t - 2.4 * (1 - come);
		const r = 430 * come + 900 * go;
		const front = Math.sin(a);
		// before the phone they pass under its foot and not over the sums; behind it no higher than the words allow
		const up = (s.narrow && front < 0 ? 290 : 500) * front;
		const pose = hover(on, Math.cos(a) * r, 30 - up - 1300 * go, front * 2.5 * come);
		out.push(
			coin(
				name,
				{ ...pose, ry: 2 * a, rx: 0.2, rz: 0, size: on.size * 0.66 * ease(0, 0.4, come) },
				front > 0 ? 1 : 0,
			),
		);
	});
};

/** Line by line the list steps out, turns over and is done, while the larder falls down the shaft. */
const shopping: Station = (t, out, s, on, lang) => {
	const ui = UI[lang];
	(['nektar', 'ambrosia', 'olivenoel', 'feigen', 'honig'] as const).forEach((name, i) => {
		const e = stay(-0.3 + i * 0.025, -0.1 + i * 0.025, 0.03 + i * 0.01, 0.12 + i * 0.01, t);
		const done = ease(-0.16 + i * 0.05, -0.05 + i * 0.05, t);
		const [l, top, w, h] = ui[`kauf-${name}-ok`];
		lift(
			out,
			ui,
			on,
			`kauf-${name}`,
			e,
			afloat(s, on, 120 - 14 * i, 170 - 92 * i, 1.1 + 0.5 * Math.sin(Math.PI * done), 1.42),
			{ rx: Math.PI * done, rz: done > 0.5 ? Math.PI : 0, back: { ui: [l, top, w, h] } },
		);
	});
	(['vorrat-papier', 'vorrat-oel', 'vorrat-beutel'] as const).forEach((name, i) => {
		const e = stay(0.24 + i * 0.012, 0.32 + i * 0.012, 0.44, 0.54, t);
		lift(out, ui, on, name, e, afloat(s, on, 96, 150 - 80 * i, 1.3 - 0.3 * i, 1.3));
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
	falls.forEach(([name, w, from, x, z], i) => {
		const f = (t - from) / 0.75;
		if (f <= 0 || f >= 1) return;
		const pose: Pose = {
			at: [x, mix(6, -16, f), z],
			frame: on.frame,
			rz: (i % 2 ? 1 : -1) * (2.4 * f - 0.6),
		};
		out.push({ ...plate(name, w, pose), ends: s.narrow });
	});
};

/** Everyone in the flat has the plan: one phone becomes four, they go round the column, and each brings its own task. */
const chores: Station = (t, out, s, on, lang) => {
	const ui = UI[lang];
	const join = stay(-0.42, -0.2, 0.3, 0.5, t);
	if (join <= 0) return;
	const spread = stay(-0.26, -0.06, 0.2, 0.36, t);
	const p = clamp((t + 0.3) / 0.68) * 4;
	const step = Math.floor(p) + ease(0, 1, p - Math.floor(p)) * 0.7 + (p - Math.floor(p)) * 0.3;
	const tasks = ['putz-kueche', 'putz-flur', 'putz-muell', 'putz-bad'] as const;
	const lone: Seen = { ...on };
	tasks.forEach((name, i) => {
		const a = (TAU / 4) * (i * spread + step);
		const pose = between(
			lone,
			ring(s, a, 0.84, 7.2 + (0.08 + 4.4 * spread * (1 - spread)) * i, 3.2, 0.06),
			join,
		);
		const one = i === 0 ? Object.assign(on, pose) : phone(pose, 'chores');
		if (i > 0) {
			if (spread <= 0) return;
			out.push(one);
		}
		const front = ease(0.1, 0.8, Math.cos(a)) * ease(0.6, 1, i ? spread : join);
		lift(out, ui, one, name, front, afloat(s, one, 0, 40, 1, 1.3), { shade: 0.6 });
	});
};

/** Hermes crosses the window, and behind him the news jump off the screen. */
const board: Station = (t, out, s, on, lang) => {
	const ui = UI[lang];
	const f = (t + 0.6) / 0.46;
	if (f > 0 && f < 1) {
		// past the words: over them where they stand beside the stone, under them where they stand above it
		const y = s.narrow ? mix(-1.1, 0, f) : mix(-1.1, 2.5, f ** 1.5);
		const pose = {
			rz: s.narrow ? 0.1 : 0.1 + 0.5 * f,
			size: s.narrow ? s.fill(1.5, 3, 1) : Math.min(s.fill(0.82, 3, 1), s.fit(1.36, 3, 1)),
		};
		out.push(plate('bote', 3, s.over(mix(-2, s.narrow ? 2 : 1.3, f), y, 1, pose)));
	}
	(['pin-paket', 'pin-symposion', 'pin-schluessel'] as const).forEach((name, i) => {
		const e = stay(-0.24 + i * 0.05, -0.08 + i * 0.05, 0.01 + i * 0.01, 0.1 + i * 0.01, t);
		const [x, y, z, turn] = [
			[-70, 230, 0.9, 0.06],
			[90, 20, 1.4, -0.05],
			[-40, -170, 1.1, 0.04],
		][i] as [number, number, number, number];
		lift(out, ui, on, name, e, afloat(s, on, x, y, z, 1.3), { rz: turn * e });
	});
	(['chat-1', 'chat-2', 'chat-3', 'chat-4'] as const).forEach((name, i) => {
		const e = stay(0.19 + i * 0.03, 0.27 + i * 0.03, 0.42, 0.53, t);
		const spring = 1 + 0.25 * Math.sin(Math.PI * e);
		const mine = i > 1;
		lift(
			out,
			ui,
			on,
			name,
			e,
			afloat(s, on, mine ? 96 : -76, ui[name][7], 0.5 + 0.16 * i, 1.1 * spring), // beside its own line, so that no other is hidden
		);
	});
};

/** The days fly out of the phone and stand in line as a month; Saturday turns over and becomes everything. */
const calendar: Station = (t, out, s, on, lang) => {
	const ui = UI[lang];
	const [left, top, width, height, mw, mh, mx, my] = ui.monat;
	const rows = [0, 0.128, 0.3024, 0.4768, 0.6512, 0.8256, 1];
	const depth = 3.4;
	const share = 0.96; // clear of the edges of the window
	const W = s.fit(share, 1, depth);
	const H = (W * mh) / mw;
	const unit = W / 7;
	const high = s.put(0, 1, depth).at;
	const low = s.put(0, -1, depth).at;
	const tall = Math.hypot(high[0] - low[0], high[1] - low[1], high[2] - low[2]) / 2;
	const small = hover(on, 0, 0, 0).size * ((on.w / W) * (mw / 412)); // a day as large as on the screen
	for (let j = 0; j < 6; j++) {
		const y0 = rows[j] as number;
		const y1 = rows[j + 1] as number;
		for (let c = 0; c < 7; c++) {
			const saturday = j === 4 && c === 5;
			const seed = Math.sin(c * 12.9 + j * 78.2) * 43758.5;
			const luck = seed - Math.floor(seed);
			const wait = luck * 0.12 + c * 0.012;
			const e = settle(-0.3 + wait, -0.06 + wait, t);
			if (e <= 0) continue;
			const gone = saturday ? 0 : ease(0.2 + luck * 0.08, 0.5 + luck * 0.08, t);
			const x = ((c - 3) * 2 * share) / 7;
			const y = ((0.5 - (y0 + y1) / 2) * H) / tall;
			const arc = Math.sin(Math.PI * e);
			const place = s.put(
				x + arc * 0.9 * Math.cos(luck * TAU) + 0.4 * gone * (c - 3),
				y + arc * 0.8 * Math.sin(luck * TAU) - gone * 0.5 * (j - 2),
				depth - arc * 1.2 * luck + 7 * gone - 0.5 * x * x,
				{
					ry: TAU * (1 - e) * (luck > 0.5 ? 1 : -1) + 2 * gone * (luck - 0.5) - 0.34 * x, // the wall of days curves round whoever stands before it
					rx: 3 * arc * (luck - 0.5) + 2 * gone,
				},
			);
			const from = hover(
				on,
				mx + ((c + 0.5) / 7 - 0.5) * mw,
				my + (0.5 - (y0 + y1) / 2) * mh,
				0.05,
			);
			const pose = between({ ...from, size: small }, place, e);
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
				ry: place.ry,
				rx: mix(from.rx, place.rx, e),
				above: 1,
				shade: 0,
			};
			if (!saturday) {
				out.push(day);
				continue;
			}
			// Saturday: out of the month, over to its other side, and then over the whole window
			const step = ease(-0.02, 0.16, t);
			const over = ease(0.14, 0.62, t);
			const grow = (size: number) => size * (75 / size) ** over; // by the same factor at every step, so nothing bursts
			const wide = clamp(step * 2 - 1);
			const cardW = W * 0.98;
			const [l, u, w, h, tw, th] = ui.termin;
			out.push({
				...day,
				...(step > 0
					? s.put(mix(x, 0, step), mix(y, -0.02, step), mix(depth, 2.4, step), {
							ry: Math.PI * step + Math.PI * ease(0, 0.36, over),
						})
					: {}),
				w: grow(mix(day.w, cardW * 0.72, wide)),
				h: grow(mix(day.h, (cardW * 0.72 * th) / tw, wide)),
				r: mix(unit * mix(0.12, 0.22, wide), 0.3, over),
				front: over > 0 ? 'night' : day.front,
				back: { ui: [l, u, w, h] },
				above: 2,
			});
		}
	}
};

/** The month is added up, everything owed comes in out of the dark, and the four coins are one again. */
const settling: Station = (t, out, s, on, lang) => {
	const ui = UI[lang];
	const together = ease(0.04, 0.2, t); // once the sum has been read
	const go = ease(0.3, 0.6, t);
	lift(out, ui, on, 'summe', stay(-0.26, -0.04, 0.02, 0.1, t), afloat(s, on, 30, 120, 1.2, 1.22));
	COINS.forEach((name, i) => {
		const start = settle(-0.4 + i * 0.03, -0.12 + i * 0.03, t);
		const [x, y] = [
			[-0.95, 0.72],
			[0.92, 0.8],
			[-0.9, -0.72],
			[0.96, -0.66],
		][i] as [number, number];
		const spin = TAU * (1 - start) + TAU * together + TAU * 0.8 * go;
		const apart = s.put(x * (1 + 1.6 * (1 - start)), y * (1 + 1.6 * (1 - start)), 1.7);
		const one = hover(on, 128, -330, 1.1 + 0.17 * i); // over the corner of the phone: the bill stays legible
		const off = s.over(s.narrow ? 1.6 : -1.5, 2.6, 1.2 + 0.2 * i, { size: on.size });
		const pose = between(
			{ ...apart, size: s.fit(0.34, COIN, 1.7) },
			{ ...one, size: on.size * 0.95 },
			together,
		);
		out.push(
			coin(
				name,
				{ ...between(pose, off, go), ry: spin + 0.3 * t, rx: 0.1, rz: 0 },
				together > 0.5 ? 1 : 0,
			),
		);
	});
	lift(
		out,
		ui,
		on,
		'ausgeglichen',
		stay(0.19, 0.29, 0.36, 0.46, t),
		afloat(s, on, 0, 200, 1.6, 1.4),
	);
};

/** At the foot of the column the whole app comes up out of the ground, screen after screen, and goes into one phone. */
const PARADE: readonly Screen[] = [
	'expenses',
	'chores',
	'chat',
	'calendar',
	'shopping',
	'statement',
	'pinboard',
	'recurring',
	'agenda',
	'supplies',
	'settled',
];
const arrival: Station = (t, out, s, on) => {
	const rise = settle(-0.62, -0.05, t);
	PARADE.forEach((screen, i) => {
		const e = ease(0.02 + i * 0.014, 0.22 + i * 0.014, t);
		if (e >= 1) return;
		const y = ((i - 5) * 0.24 + 0.5 * t) * (s.narrow ? 0.2 : 1) - 3.4 * (1 - rise);
		const place = ring(s, (i * TAU) / 5.5 + 5 * t + 1, 0.62, 6.4, 2.7, y);
		const deck = { ...hover(on, 0, 0, -0.36 - 0.05 * i), size: on.size * 0.98 };
		out.push(phone(between(place, deck, e), screen));
	});
};

export const STATIONS: readonly Station[] = [
	expenses,
	shopping,
	chores,
	board,
	calendar,
	settling,
	arrival,
];
