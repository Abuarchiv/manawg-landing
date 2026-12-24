// The way down the column, as one function of the scroll: at(q) is the whole picture at the place q.
//
// q counts stations. At -1 the statue on top of the column stands in the clouds, at 0 to 5 the six things the app does
// pass by, and the way ends on the base. The eye does one thing: it comes down from the statue, and from then on it
// keeps its place while the column turns and rises past it. The phone stands still and faces the visitor; only its
// screen changes. Nothing here keeps state: the same place in the page is always the same picture, forwards and backwards.

import type { Shot, Stone, Thing } from './gl';
import { ART } from './sheets';
import { clamp, ease, mix, NARROW, phone, stage, TAU } from './stage';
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
		[0.45, 1.34, 'key'],
		[0.1, 1.34],
		[0.08, 1.44],
		[0.0, 1.44],
	],
	below: [
		[0, 1.432],
		[-0.08, 1.444],
		[-0.16, 1.426],
		[-0.3, 1.432, 'base'],
		[-0.42, 1.48, 'base'],
		[-0.56, 1.51, 'base'],
		[-0.7, 1.504, 'base'],
		[-0.78, 1.474, 'base'],
		[-0.86, 1.474, 'base'],
		[-0.94, 1.534, 'base'],
		[-1.1, 1.57, 'base'],
		[-1.26, 1.564, 'base'],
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
	[5.9, 2.15 + raised(2), -0.12, -0.2, 0, 0.62],
	[3.6, 0.5, 0, 0, 0.55, FOV],
];
/** Beside the words the drum takes this share of the width it would have at the distance above: the window cuts only
 * its far flank, and its figures are cut no coarser than those of the plates. */
const STEPPED_BACK = 0.74;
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
// station holds its words for about as long; between them the pace is higher. Then the closing picture: the words and
// the phone leave, the eye draws back until the whole column stands in the window, and there it rests before the stage
// leaves. Show.module.css gives .way the same length: one window more than the last scroll here.
const WIDE_PACE = [
	[0, -0.78],
	// the statue stands whole for a moment
	[0.25, -0.72],
	[0.45, -0.38],
	[1.0, 0.5],
	[1.55, 1.5],
	[2.1, 2.22],
	// half way down the carving fills the window: long enough to be looked at
	[2.5, 2.78],
	[3.05, 3.5],
	[3.6, 4.5],
	[4.05, END],
	[4.65, END],
] as const;
/** In a narrow window the phone leaves twice, around the places 1.5 and 4.5, and the carving is seen: not for long, the
 * pace there is as high as anywhere. */
const TALL_PACE = [
	[0, -0.62],
	[0.12, -0.31],
	[0.45, 0.5],
	[0.77, 1.18],
	[1.07, 1.82],
	[1.45, 2.5],
	[1.95, 3.5],
	[2.29, 4.18],
	[2.59, 4.82],
	[2.95, END],
	[4.05, END],
] as const;
/** At which scroll of the way the words and the phone begin to leave, how soon after that the eye starts to draw back
 * and how long it takes, and after how much of the way behind it the clouds part (to its end, so that no stretch of the
 * page stands still). The words and the phone take 0.15 window heights to leave. A wide window has a short end. */
const CLOSE = {
	wide: { at: 4.1, after: 0.03, over: 0.42, part: 0.35 },
	tall: { at: 3.0, after: 0.05, over: 0.7, part: 0.6 },
};
/** How far the phone rises to leave a wide window, in halves of its height: the words rise as far (Show.module.css). */
const LIFT = 2.5;
/** How far the phone has left a narrow window (0 to 1) as the way passes the place c. */
const dip = (q: number, c: number) =>
	ease(c - 0.32, c - 0.13, q) * (1 - ease(c + 0.13, c + 0.32, q));
/** The same for either of the two places. The words and their paper leave and come back with it (Show.tsx). */
export const away = (q: number, aspect: number) =>
	aspect < NARROW ? Math.max(dip(q, 1.5), dip(q, 4.5)) : 0;

// Half way down, a wide window composes anew: the column crosses from the right of it to the left, the words from the
// left to the right. While it is under way there are no words and no phone: the eye goes up to the carving until it
// fills the window from edge to edge, seen through a longer lens: close up with a wide one, a frieze would be blown up
// past the window and show its bare ground. In a narrow window nothing crosses, so the words and the phone stay.
const CROSS = [2.05, 2.95] as const;
/** How wide the eye sees at the height of the crossing in a wide window. */
const LONG = 0.2;
/** The column stands between the words and their new place: none are shown. */
export const crossing = (q: number, aspect: number) => aspect >= NARROW && q > 2.18 && q < 2.82;
/** How far the paper under the words has come down in a narrow window (0 to 1): it starts when the statue has gone and
 * lies before the first words are written. */
export const papered = (q: number) => ease(-0.5, spoken(0), q);

/** The two clouds beside the statue: figure, place in a wide window and in a narrow one (x from -1 to 1), height in the
 * window, width as a share of a wide window and of a narrow one. */
type Sky = readonly (readonly [Figure, number, number, number, number, number])[];
const ABOVE: Sky = [
	['wolke', 0.94, 0.94, -0.3, 0.96, 0.84],
	['bank', -0.92, -0.8, 0.26, 1.15, 1.12],
];
/** The clouds of the closing picture: figure, side of the window in x (wide, narrow), where its lower edge lies, and
 * width as a share of a wide window and of a narrow one. Each one ends inside the window in its own engraved edge or
 * leaves it at the sides: the foot of the window never cuts one, so no ruled line comes up with the page below. */
const BEHIND: Sky = [
	['wolke', 0.93, 1.06, 0.02, 0.6, 0.92],
	['knaeuel', -0.86, -0.96, 0.36, 0.36, 0.7],
	['wolke', -0.93, -1.04, -0.92, 0.54, 0.86],
	['bank', 0.56, 0.5, -0.975, 0.96, 1.5],
];
/** A window wider than this gets no larger clouds: they would close over the column. */
const BROADEST = 1.6;

/** The place q of the way, how far the statue has turned, how far words and phone have left and how far the eye has
 * drawn back (all 0 to 1), at the scroll s of a way that is long window heights. Until the stage sticks the statue
 * comes in with the page, as every plate does. */
export const paced = (s: number, long: number, aspect: number) => {
	const pace: readonly (readonly [number, number])[] = aspect < NARROW ? TALL_PACE : WIDE_PACE;
	const here = (s * (pace.at(-1)?.[0] ?? long)) / long;
	const next = pace.findIndex(([to]) => to > here);
	const [from, a] = pace[next < 0 ? pace.length - 1 : Math.max(0, next - 1)] ?? [0, END];
	const [to, b] = pace[next] ?? [from, a];
	const close = aspect < NARROW ? CLOSE.tall : CLOSE.wide;
	const last = pace.at(-1)?.[0] ?? long;
	return {
		q: mix(a, b, clamp((here - from) / (to - from || 1))),
		turned: ease(-0.3, 0.45, s),
		out: clamp((here - close.at) / 0.15),
		back: clamp((here - close.at - close.after) / close.over),
		part: clamp((here - close.at - close.part) / (last - close.at - close.part)),
	};
};

/** Each station is composed for itself, with the one phone and the one column: how far the eye stands from the drum
 * (less than 1 is closer), how far it looks up the shaft, how large the phone is (its share of the height of a wide
 * window, a factor on its size in a narrow one), how high its middle stands in a wide window, how far it is turned
 * towards the words, how much further right the column stands, and how far the phone stands from the words. The last one
 * is the plain view the end begins with. */
interface Station {
	close: number;
	up: number;
	wide: number;
	narrow: number;
	y: number;
	turn: number;
	over: number;
	push: number;
}
const station = (
	close: number,
	up: number,
	wide: number,
	narrow: number,
	y: number,
	turn = 0,
	over = 0,
	push = 0,
): Station => ({ close, up, wide, narrow, y, turn, over, push });
const STATIONS: readonly Station[] = [
	// expenses: the phone large, running off the foot of the window
	station(1, 0, 1.08, 1.08, -0.28, 0, 0, 0.04),
	// shopping: close on a frieze, the phone small and low
	station(0.7, 0, 0.62, 0.8, -0.31, 0, 0.1),
	// chores: the phone turns to the words
	station(0.92, 0.07, 0.84, 0.95, 0, -0.42),
	// pinboard: the eye looks up the shaft
	station(0.86, -0.3, 0.72, 0.86, -0.14),
	// calendar: the eye steps back, the phone is larger than ever
	station(1.2, 0.1, 1.06, 1.14, -0.3, 0, 0, 0.05),
	station(1, 0, 0.8, 0.94, 0, 0.3),
];
/** The composition at the place q: it rests around each station and moves over between two of them. */
function composed(q: number): Station {
	const i = Math.min(STATIONS.length - 2, Math.max(0, Math.floor(q)));
	const t = ease(i + 0.18, i + 0.82, q);
	const [a, b] = [STATIONS[i] as Station, STATIONS[i + 1] as Station];
	const between = (key: keyof Station) => mix(a[key], b[key], t);
	return {
		close: between('close'),
		up: between('up'),
		wide: between('wide'),
		narrow: between('narrow'),
		y: between('y'),
		turn: between('turn'),
		over: between('over'),
		push: between('push'),
	};
}

/** aspect is that of the window. cut is the share of a narrow window that the words above the column take; screen is
 * where the phone stands in its row of screens. turned is how far the statue has come round, from looking past the
 * visitor (0) to looking back at him (1). lean is where the pointer stands, -1 at the left edge and 1 at the right one:
 * she turns a little after it. low says that the window is wide and only a few hundred pixels high. out is how far the
 * phone has left for the closing picture, back how far the eye has drawn back for it, part how far the last stretch
 * of the way has gone, over which the eye eases on and the clouds part. */
export function at(
	q: number,
	aspect: number,
	cut: number,
	screen: number,
	turned = 1,
	lean = 0,
	low = false,
	out = 0,
	back = 0,
	part = 0,
): Shot {
	const narrow = aspect < NARROW;
	const start = first(aspect);
	// 0 to 1 and back over the middle of the way, and nothing while words are shown
	const half = narrow ? 0 : ease(0.2, 0.9, Math.sin(Math.PI * ease(...CROSS, q)));
	const [before, way] = narrow ? TALL : WIDE;
	const broad = mix(BROAD[0], BROAD[1], ease(-0.65, -0.33, q)); // it widens as the phone comes up
	const far = narrow
		? Math.max(5, Math.hypot(RADIUS / (broad * Math.tan(FOV / 2) * aspect), RADIUS))
		: way[0] * Math.max(1, 1.6 / aspect); // as wide beside the words in every window
	// how far the eye stands from the axis at a station
	const has =
		(Math.tan(Math.asin(RADIUS / far)) / (Math.tan(way[5] / 2) * aspect)) *
		(narrow ? 1 : STEPPED_BACK);
	const stands = narrow ? far : RADIUS / Math.sin(Math.atan(has * Math.tan(way[5] / 2) * aspect));
	// at the end the eye settles so that the base stands whole on the foot of the window
	const rest = BASE[0] + 0.94 * Math.tan(FOV / 2) * (stands - BASE[1]);
	// 1 while the column stands right of the words, -1 once it has crossed to their left
	const side = narrow ? 1 : 1 - 2 * ease(...CROSS, q);
	// The base is wider than the shaft: beside the words the column steps aside as it comes, so that it never reaches them
	const aside = narrow ? 0 : (way[4] + 0.11 * ease(3.6, 4.8, q)) * side * (1 - half);
	// a wide window takes the drum from the share of its width it has to both its edges
	const lens = narrow ? way[5] : mix(way[5], LONG, half);
	const edge = Math.tan(lens / 2) * aspect;
	const fills = Math.tan(Math.asin(Math.sin(Math.atan(edge)) / 0.97)) / edge;
	const near = narrow ? far : RADIUS / Math.sin(Math.atan(mix(has, fills, half) * edge));
	const here = composed(q);
	// half way down, all of the window is the carving's: the composition of the stations gives way to it
	const close = mix(here.close, 1, half);
	const down = [
		near * close,
		mix(way[1], rest, ease(3.8, END, q)),
		way[2],
		way[3] + here.up * (1 - half),
		aside + (narrow ? 0 : here.over * side * (1 - half)),
		lens,
	];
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
	// The closing picture: the eye draws back from the last station until the statue, the carved bands and the base
	// stand in the window at once, clear of the header. What it sees grows by equal factors, around one point of the
	// column. So that the column is no thread there, its shaft is shortened: the top is far above the window when the
	// eye starts, and no frieze is seen twice on what is left of it
	// (a wide window has room beside it: there it is shorter still, and so larger)
	const drop = back > 0 ? (low ? 11 : narrow ? 7.3 : 10.2) : 0;
	const high = 1.95 / ART.statue[4];
	const head = STONE.top + 1.87 - drop + PITCH * shot.turn + 0.01 + high;
	// the base is seen from above: its front edge shows a little below its height
	const ground = BASE[0] - 0.4;
	const pulled = ease(0, 1, back);
	// the column steps to the middle and the clouds come in as soon as the phone leaves, ahead of the eye
	const settled = ease(0, 0.5, back);
	if (back > 0) {
		// where the head and the foot of the column come to stand in the window (-1 to 1)
		const [above, below] = [narrow ? 0.8 : low ? 0.74 : 0.86, narrow ? -0.88 : -0.94];
		const near0 = shot.dist * Math.tan(shot.fov / 2);
		const all = (head - ground) / (above - below); // half the height the window shows at the end
		const seen = near0 * (all / near0) ** pulled * (1 + 0.05 * part);
		shot.fov = mix(shot.fov, 0.5, pulled);
		shot.dist = seen / Math.tan(shot.fov / 2);
		const centre = head - above * all;
		const grown = (seen - near0) / (all - near0);
		shot.look = [0, mix(shot.look[1], centre, grown), 0];
		shot.shift = [mix(shot.shift[0], 0, settled), 0];
		shot.yaw = mix(shot.yaw, 0, pulled);
		shot.pitch = mix(shot.pitch, 0, pulled);
		shot.drop = drop;
		shot.deep = pulled;
	}
	// beside the words the lit flank is hatched further round too, or it ends the drum in a ruled line
	shot.round = narrow ? 0 : Math.max(half, 0.8 * (1 - ease(0, 1, back)));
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
	// the sky of the closing picture comes in from the sides, and a bank of clouds under the base
	if (back > 0)
		for (const [name, wideX, narrowX, foot, wide, slim] of BEHIND) {
			const x = narrow ? narrowX : wideX;
			const share = narrow ? slim : wide * Math.min(1, BROADEST / aspect);
			// from the middle of a cloud to its lower edge, in the same terms as foot
			const half = (share * aspect) / ART[name][4];
			const off = 1.6 * (1 - settled) + 0.14 * part;
			cloud(name, x + Math.sign(x) * off, foot + half, share, shot.dist + 4);
		}
	if (q < 1.6 || back > 0) {
		things.push(
			statue(1.95, {
				at: [0, head - high / 2, 0],
				ry: shot.yaw + 0.42 - 0.74 * turned + 0.14 * lean,
			}),
		);
	}
	// The phone comes up from below once, before the first words
	const rise = narrow ? ease(-0.52, -0.31, q) : ease(-0.6, -0.2, q);
	// For the closing picture the phone leaves: from a wide window upwards, with the words beside it, from a narrow one
	// downwards, while the words leave upwards with their paper
	const leaving = ease(0, 1, out);
	// how far the phone is below its place: in a narrow window it also leaves twice on the way
	const gap = narrow ? Math.max(leaving, away(q, aspect)) : 0;
	if (rise > 0 && out < 1) {
		const top = narrow ? cut : 0;
		// in a narrow window it is as large as it can be with all of it in the window, tab bar and all
		const whole = 0.967 - top;
		// In a window as low as a phone's with its toolbars it keeps two thirds of the width, or its text is too small
		// to read: the foot of the window cuts it then
		const wide = (share: number) => (share * aspect * 866) / 412; // the height of a phone that wide
		const least = aspect < 0.65 ? wide(0.66) : 0; // a tablet has room for all of it
		const full = Math.max(Math.min(whole, wide(0.86)), least);
		const share = narrow ? full * here.narrow : low ? 1.2 : here.wide;
		// beside the words the phone stands left of the axis, on the left third of the drum, so that the carving stays
		// open to the right of it (Show.module.css keeps the words clear of it)
		const column = RADIUS / Math.hypot(stands, RADIUS) / Math.tan(FOV / 2) / aspect;
		const x = narrow
			? 0
			: (Math.min(0.02, Math.max(-0.14, way[4] - column * 0.8)) + here.push) * side;
		// in a narrow window its head stays under the meander: what does not fit on the way is cut by the foot of the window
		// in a low wide window it is larger than the window, for its text: it hangs from the top and the foot cuts it
		// a smaller one there stands lower, on the same foot, and more of the column shows above it
		const hung = Math.min(-top, 1 - 2 * top - 0.016 - full) + full - share;
		const y = narrow ? Math.min(hung, 1 - 2 * top - 0.016 - share) : low ? 0.94 - share : here.y;
		// Half way down it leaves the window altogether, in a wide window: the carving stands alone, and the phone comes
		// back on the other side. In a narrow one it stays where it is, whole, and only its screen changes
		const aside = 2.2 * half;
		// its head ends below the foot of the window
		const lifted = narrow ? 0 : LIFT * leaving;
		const up = view.over(x, y - 2.2 * (1 - rise) - aside + lifted - gap * (y + share + 1.08), 1.5);
		const one = phone(up, ROW, screen);
		// the turn is taken back as it leaves, and a narrow window shows it less
		const ry = here.turn * (narrow ? 0.6 : 1) * (1 - half) * (1 - leaving);
		things.push({
			...one,
			size: view.tall(share, one.h, 1.5),
			ry,
		});
	}
	return { ...shot, things };
}
