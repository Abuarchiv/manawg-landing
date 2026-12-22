// The sunburst as an engraver lays it out: sheaves of lines on the axes of the long spikes of the halo, no two
// alike in reach, the middle line of each the longest, so that it ends in a pointed flame, and clear wedges of
// night between them. Every second sheaf flickers. It is written once into a picture of the circle round the sun,
// which the shader (rays.ts) reads angle by angle.

/** The long spikes of the halo in the plate helios, in degrees, counterclockwise from the right. A short one stands
 *  between every two. Measured on the artwork; those the god hides go on in the same step. */
const LONG = [
	-36.1, -18.4, 0, 17.4, 34.8, 52.8, 70.4, 89.5, 109.6, 126.6, 142.5, 157.8, 173.7, 188.7, 204,
	221.6, 239, 256.5, 274, 291.5, 307,
];
/** How far each sheaf carries: the rhythm of the burst, strong ones apart from each other. The strongest of the
 *  right half goes level, to the mountain. */
const REACH = [
	0.5, 0.8, 1, 0.44, 0.76, 0.4, 0.95, 0.54, 0.82, 0.38, 1, 0.5, 0.7, 0.36, 0.9, 0.56, 0.78, 0.42, 1,
	0.46, 0.68,
];
/** How far the lines in the night between two sheaves carry. */
const GAP = 0.2;
/** Texels round the circle. */
export const ROUND = 2048;

/** A number from 0 to 1 that is always the same for the same n. */
const chance = (n: number) => {
	const x = Math.sin(n * 91.7 + 13.1) * 43758.5453;
	return x - Math.floor(x);
};
/** The way from one place on the circle to another, in turns, the short way round. */
const apart = (a: number, b: number) => ((((a - b + 0.5) % 1) + 1) % 1) - 0.5;
const byte = (x: number) => Math.round(Math.min(1, Math.max(0, x)) * 255);

/** Three rows of a picture. First: how far the line at this angle carries, how heavy it is, how much it flickers
 *  and in which step. Second: the nearest spike of the halo, as its angle in two bytes, its length and weight.
 *  Third: the tongues in which the light takes the clouds and the mountain. */
export function round(): Uint8Array {
	const sheaves = LONG.map((degrees, i) => {
		const next = LONG[(i + 1) % LONG.length] as number;
		const last = LONG[(i + LONG.length - 1) % LONG.length] as number;
		const step = Math.min((next - degrees + 360) % 360, (degrees - last + 360) % 360);
		return {
			axis: degrees / 360,
			half: (step / 360) * (0.3 + 0.1 * chance(i + 7)),
			reach: REACH[i] as number,
			flicker: i % 2 === 0,
		};
	});
	const spikes = LONG.flatMap((degrees, i) => {
		const next = (LONG[(i + 1) % LONG.length] as number) + (i === LONG.length - 1 ? 360 : 0);
		return [
			{ turn: degrees / 360, reach: Math.min(1, (REACH[i] as number) * 0.6 + 0.45), weight: 1 },
			{ turn: (degrees + next) / 720, reach: 0.4 + 0.14 * chance(i + 40), weight: 0.6 },
		];
	});

	const data = new Uint8Array(ROUND * 3 * 4);
	for (let x = 0; x < ROUND; x++) {
		const t = (x + 0.5) / ROUND;
		let reach = GAP;
		let weight = 0.62;
		let flicker = 0;
		let phase = 0;
		let tongue = 0;
		for (const [i, sheaf] of sheaves.entries()) {
			const off = apart(t, sheaf.axis) / sheaf.half;
			const side = Math.abs(off);
			tongue = Math.max(tongue, (0.55 + 0.45 * sheaf.reach) * (1 - Math.min(1, side / 1.6) ** 0.8));
			if (side >= 1) continue;
			// the flame comes to a point, and its middle line runs on beyond it
			const spear = Math.max(0, 1 - side / 0.16) * 0.16;
			reach = sheaf.reach * (0.86 - 0.42 * side ** 1.1 + spear);
			weight = 1 - 0.28 * side * side;
			flicker = sheaf.flicker ? 1 - side * side : 0;
			phase = chance(i);
		}
		let near = spikes[0] as (typeof spikes)[number];
		for (const spike of spikes)
			if (Math.abs(apart(t, spike.turn)) < Math.abs(apart(t, near.turn))) near = spike;
		const turn = Math.round((((near.turn % 1) + 1) % 1) * 65535);
		data.set([byte(reach), byte(weight), byte(flicker), byte(phase)], x * 4);
		data.set([turn >> 8, turn & 255, byte(near.reach), byte(near.weight)], (ROUND + x) * 4);
		data.set([byte(tongue), 0, 0, 255], (2 * ROUND + x) * 4);
	}
	return data;
}
