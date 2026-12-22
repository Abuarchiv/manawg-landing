// The sun as an engraver lays it out: a bundle of rays on the axis of every long spike of the halo, no two
// bundles alike in strength, each a pointed flame with its middle the longest, and the night reaching in between
// them. It is written once into a picture of the circle round the sun, which the shader (rays.ts) reads angle by
// angle, once for every stroke.

/** The long spikes of the halo in the plate helios, in degrees, counterclockwise from the right. A short one stands
 *  between every two. Measured on the artwork; those the god hides go on in the same step. */
const LONG = [
	-36.1, -18.4, 0, 17.4, 34.8, 52.8, 70.4, 89.5, 109.6, 126.6, 142.5, 157.8, 173.7, 188.7, 204,
	221.6, 239, 256.5, 274, 291.5, 307,
];
/** How far each bundle carries: the rhythm of the sun, strong ones apart from each other. */
const REACH = [
	0.55, 0.92, 0.7, 0.42, 0.86, 0.48, 1, 0.56, 0.9, 0.38, 1, 0.5, 0.72, 0.4, 0.94, 0.58, 0.8, 0.44,
	1, 0.5, 0.74,
];
/** A bundle leans this far off its spike, in degrees, where the spike is level or upright: a ray as straight as
 *  the edge of the window reads as a fault in the plate. */
const LEAN = 3.5;
/** Texels round the circle. */
export const ROUND = 4096;

/** A number from 0 to 1 that is always the same for the same n. */
const chance = (n: number) => {
	const x = Math.sin(n * 91.7 + 13.1) * 43758.5453;
	return x - Math.floor(x);
};
/** The way from one place on the circle to another, in turns, the short way round. */
const apart = (a: number, b: number) => ((((a - b + 0.5) % 1) + 1) % 1) - 0.5;
const byte = (x: number) => Math.round(Math.min(1, Math.max(0, x)) * 255);

/** Two rows of a picture. First: how far a stroke at this angle belongs to a flame (0 in the night between two).
 *  Second: the nearest spike of the halo, as its angle in two bytes, its length and weight. */
export function round(): Uint8Array {
	const bundles = LONG.map((degrees, i) => {
		const next = LONG[(i + 1) % LONG.length] as number;
		const last = LONG[(i + LONG.length - 1) % LONG.length] as number;
		const step = Math.min((next - degrees + 360) % 360, (degrees - last + 360) % 360);
		const level = Math.abs(degrees % 90) < 6 ? LEAN : 0;
		return {
			axis: (degrees + level) / 360,
			half: (step / 360) * (0.46 + 0.16 * chance(i + 7)),
			reach: REACH[i] as number,
		};
	});
	const spikes = LONG.flatMap((degrees, i) => {
		const next = (LONG[(i + 1) % LONG.length] as number) + (i === LONG.length - 1 ? 360 : 0);
		const reach = REACH[i] as number;
		return [
			{ turn: (bundles[i] as { axis: number }).axis, reach: 0.4 + 0.6 * reach, weight: 1 },
			{ turn: (degrees + next) / 720, reach: 0.22 + 0.2 * chance(i + 40), weight: 0.55 },
		];
	});

	const data = new Uint8Array(ROUND * 2 * 4);
	for (let x = 0; x < ROUND; x++) {
		const t = (x + 0.5) / ROUND;
		let flame = 0;
		for (const bundle of bundles) {
			const side = Math.abs(apart(t, bundle.axis)) / bundle.half;
			if (side < 1) flame = Math.max(flame, bundle.reach * (1 - side ** 0.75));
		}
		let near = spikes[0] as (typeof spikes)[number];
		for (const spike of spikes)
			if (Math.abs(apart(t, spike.turn)) < Math.abs(apart(t, near.turn))) near = spike;
		const turn = Math.round((((near.turn % 1) + 1) % 1) * 65535);
		data.set([byte(flame), 0, 0, 255], x * 4);
		data.set([turn >> 8, turn & 255, byte(near.reach), byte(near.weight)], (ROUND + x) * 4);
	}
	return data;
}
