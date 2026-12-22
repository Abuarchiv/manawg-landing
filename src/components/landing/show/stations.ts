// What happens on the way down: one phone in one long take, and at every station what is on its screen comes out of it.
//
// lead() is the phone itself, from its fall out of the sky to the foot of the column. It turns once round between two
// stations, and while the eye sees its back the screen changes. Each station gets the phone and the place t in its own
// stretch of the way, -0.5 to 0.5, and lets one thing happen: a piece of the screen comes straight out of its place towards
// the eye, so it never hides what stands beside it.

import type { Plate, Pose, Relief, Slab, Thing } from './gl';
import { ART, UI } from './sheets';
import {
	between,
	card,
	clamp,
	ease,
	flight,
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
	stay,
	TAU,
} from './stage';

/** Which side of a wide window the words leave free: 1 the right one, -1 the left one. */
export const SIDES = [1, -1, 1, -1, 1, -1] as const;

export type Figure = keyof typeof ART;
export const plate = (name: Figure, w: number, pose: Pose): Plate => {
	const [l, t, width, height, ratio] = ART[name];
	return { kind: 'plate', w, h: w / ratio, art: [l, t, width, height], ...pose };
};
/** The statue, carved in the round and as large as the plate of her would be. */
export const statue = (w: number, pose: Pose): Relief => {
	const [l, t, width, height, ratio] = ART.statue;
	return { kind: 'relief', w, h: w / ratio, art: [l, t, width, height], ...pose };
};
// ---- the phone ----
// Place; across and up in the window, share of its height, distance from the eye, turns about the upright, the level and the line of sight
type Keys = readonly (readonly number[])[];
const BESIDE: Keys = [
	[-0.86, 0.7, 3, 1.8, 1.1, -2.6 * TAU, 1.5, -1],
	[-0.24, 0.36, 0, 0.92, 1.5, -0.6, -0.5, 0.24],
	[0.36, 0.36, 0, 0.9, 1.5, -0.4, -0.34, 0.16],
	[0.68, -0.42, 0, 0.92, 1.5, TAU + 0.5, -0.1, -0.08],
	[1.36, -0.42, 0, 0.92, 1.5, TAU + 0.34, 0, -0.03],
	[1.8, 0.3, 0, 0.8, 2.2, 2 * TAU - 0.2, 0, 0],
	[2.3, 0.3, 0, 0.8, 2.2, 2 * TAU + 0.2, 0, 0],
	[2.76, -0.36, 0, 0.92, 1.25, 3 * TAU + 0.42, -0.16, -0.1],
	[3.36, -0.36, 0, 0.92, 1.25, 3 * TAU + 0.2, -0.05, 0.05],
	[3.7, 0.36, 0, 0.9, 4.5, 4 * TAU - 0.3, -0.3, 0.1],
	[4.4, 0.36, -0.1, 0.86, 4.7, 4 * TAU - 0.5, -0.3, 0.14],
	[4.76, -0.36, 0, 0.9, 1.5, 5 * TAU + 0.5, -0.3, -0.2],
	[5.3, -0.36, 0, 0.9, 1.5, 5 * TAU + 0.3, -0.1, -0.1],
	[5.6, -0.36, 0, 0.9, 1.5, 5 * TAU + 0.24, -0.06, -0.06],
];
const BELOW: Keys = [
	[-0.96, 0.4, 3, 1.5, 1.1, -2.6 * TAU, 1.5, -1],
	[-0.4, 0, -0.32, 0.62, 1.5, -0.6, -0.5, 0.24],
	[0.36, 0, -0.32, 0.62, 1.5, -0.4, -0.34, 0.16],
	[0.68, 0, -0.32, 0.62, 1.5, TAU + 0.5, -0.1, -0.08],
	[1.36, 0, -0.32, 0.62, 1.5, TAU + 0.3, 0, -0.03],
	[1.8, 0, -0.32, 0.6, 2.2, 2 * TAU - 0.2, 0, 0],
	[2.3, 0, -0.32, 0.6, 2.2, 2 * TAU + 0.2, 0, 0],
	[2.76, 0, -0.32, 0.62, 1.4, 3 * TAU + 0.42, -0.16, -0.1],
	[3.36, 0, -0.32, 0.62, 1.4, 3 * TAU + 0.2, -0.05, 0.05],
	[3.7, 0, -0.32, 0.6, 4.5, 4 * TAU - 0.3, -0.3, 0.1],
	[4.4, 0, -0.34, 0.6, 4.7, 4 * TAU - 0.5, -0.3, 0.14],
	[4.76, 0, -0.32, 0.62, 1.5, 5 * TAU + 0.5, -0.3, -0.2],
	[5.3, 0, -0.32, 0.62, 1.5, 5 * TAU + 0.3, -0.1, -0.1],
	[5.6, 0, -0.32, 0.62, 1.5, 5 * TAU + 0.24, -0.06, -0.06],
];
/** On its how many-eth turn it shows what, what pushes that aside, and from where to where on the way. */
const SHOWS: readonly (readonly [Screen, Screen?, number?, number?])[] = [
	['expenses', 'recurring', 0.1, 0.2],
	['shopping'],
	['chores'],
	['pinboard', 'chat', 3.11, 3.2],
	['calendar'],
	['statement', 'settled', 5.1, 5.2],
];
/** The phone at a place of the way, seen by the eye that s stands for. */
export function lead(q: number, s: Stage): Phone {
	const [x, y, share, depth, ry, rx, rz] = flight(s.narrow ? BELOW : BESIDE, q, 0.5) as [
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
/** Out of the screen: e is how far, z how high over its own place it floats then, grow how much larger. */
function lift(
	out: Thing[],
	ui: Ui,
	on: Phone,
	name: Piece,
	e: number,
	z: number,
	grow = 1.1,
	more: Partial<Slab & Seen> = {},
) {
	const [, , , , w, h, x, y, screen] = ui[name];
	if (e <= 0 || (on.front.screen !== screen && on.front.next !== screen)) return;
	on.gone?.push([x, y, w, h, screen]);
	out.push(card(ui, name, hover(on, x, y, 0.03 + z * e, 1 + (grow - 1) * e), more));
}

/** A place on the way round the column, in the part of the window that the words leave free. Whoever is on it turns the
 * screen to the eye for longer than a wheel would, and slips round behind the stone. */
function ring(s: Stage, angle: number, share: number, axis: number, reach: number, y = 0): Seen {
	const a = angle - TAU * Math.round(angle / TAU);
	const depth = axis - reach * Math.cos(a);
	const near = (axis - reach) / depth;
	const x = s.narrow ? 0.95 * Math.sin(a) * near : 0.36 + 0.68 * Math.sin(a) * near;
	const size = s.tall(share * (s.narrow ? 0.72 : 1) - 0.7 * s.low, 866 * PX, axis - reach);
	return s.over(x, (s.narrow ? -0.32 - 0.7 * s.low : 0) + y * near, depth, { ry: 0.62 * a, size });
}

type Station = (t: number, out: Thing[], s: Stage, on: Phone, lang: Lang) => void;

/** What the drinks have done to the balance. Then the fixed costs. */
const expenses: Station = (t, out, _, on, lang) =>
	lift(out, UI[lang], on, 'balance', stay(-0.28, -0.1, 0, 0.09, t), 0.4, 1.04);

/** Line by line the list turns over and is done. So it stays. */
const shopping: Station = (t, out, _, on, lang) => {
	const ui = UI[lang];
	([1, 2, 3, 4, 5] as const).forEach((line, i) => {
		const done = clamp((t + 0.24 - i * 0.07) / 0.2);
		const turn = ease(0, 1, done);
		const [l, top, w, h] = ui[`buy-${line}-done`];
		lift(out, ui, on, `buy-${line}`, t > -0.5 ? 1 : 0, 0.7 * Math.sin(Math.PI * turn), 1, {
			rx: on.rx * (1 - 2 * turn) + Math.PI * turn,
			rz: turn > 0.5 ? on.rz + Math.PI : on.rz,
			back: { ui: [l, top, w, h] },
		});
	});
};

/** Everyone in the flat has the plan: one phone becomes four, they go round the column, and each brings its own task. */
const chores: Station = (t, out, s, on, lang) => {
	const join = stay(-0.42, -0.2, 0.3, 0.5, t);
	if (join <= 0) return;
	const spread = stay(-0.26, -0.06, 0.2, 0.36, t);
	const p = clamp((t + 0.3) / 0.68) * 4;
	const step = Math.floor(p) + ease(0, 1, p - Math.floor(p)) * 0.7 + (p - Math.floor(p)) * 0.3;
	const tasks = ['chore-kitchen', 'chore-hall', 'chore-bin', 'chore-bath'] as const;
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
		lift(out, UI[lang], one, name, front, 0.9, 1.12, { shade: 0.6 });
	});
};

/** The notes come off the board one after the other. Then the chat. */
const board: Station = (t, out, _, on, lang) =>
	(['pin-parcel', 'pin-question', 'pin-key'] as const).forEach((name, i) => {
		const e = stay(-0.26 + i * 0.07, -0.14 + i * 0.07, -0.08 + i * 0.07, 0.04 + i * 0.03, t);
		lift(out, UI[lang], on, name, e, 0.7);
	});

/** Saturday comes out of the month, turns over under it and says what is on. */
const calendar: Station = (t, out, _, on, lang) => {
	const ui = UI[lang];
	const e = stay(-0.2, 0.04, 0.24, 0.42, t);
	if (e <= 0) return;
	const [, , , , w, h, x, y, screen] = ui.day;
	const [l, top, share, tall, W, H] = ui.event;
	const turn = ease(0.2, 0.9, e);
	const ry = on.ry + Math.PI * turn;
	const [width, height] = ry > Math.PI / 2 ? [W, H] : [w, h]; // it changes its size on edge, where nobody sees it
	on.gone?.push([x, y, w, h, screen]);
	out.push(
		card(
			ui,
			'day',
			hover(on, x * (1 - e), mix(y, -190, e), 0.03 + 0.5 * e + Math.sin(Math.PI * e)),
			{
				w: width * PX,
				h: height * PX,
				ry,
				rx: on.rx * (1 - 2 * turn),
				rz: on.rz * (1 - 2 * turn),
				back: { ui: [l, top, share, tall] },
			},
		),
	);
};

/** The month is added up; then nobody owes anybody anything. So it stays: this is the end of the way. */
const settling: Station = (t, out, _, on, lang) =>
	lift(out, UI[lang], on, 'even', ease(0.2, 0.32, t), 0.8, 1.14);

export const STATIONS: readonly Station[] = [expenses, shopping, chores, board, calendar, settling];
