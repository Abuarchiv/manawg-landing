// The two engravings that are carved in the round, the statue of Athena and Hermes in flight, measured in pixels of
// their pieces of the art sheet. scripts/depths.mjs carves their depth out of these measures, and relief.ts uses the
// same ones to light them and to carry the drawing of Athena on behind the things that stand in front of her.

/** An ellipse on a piece (middle and half axes) and the layer of the depth map it is on. */
export interface Spot {
	layer: number;
	x: number;
	y: number;
	rx: number;
	ry: number;
}
export interface Carved {
	/** The piece of the sheet: width and height in its pixels. */
	size: readonly [number, number];
	/** The depth map: panels side by side, layers from the back to the front. With outlines, a second row says where
	 * each layer is. */
	map: { width: number; height: number; layers: number; outlines: boolean };
	/** The depth that turns on the axis, in pixels of the piece (the map holds 0 to 255 of them). */
	pivot: number;
	/** The way the body lies (x to the right, y up): the lines of the stone run across it. */
	axis: readonly [number, number];
	/** How much of the shade of the stone it takes: where the drawing is rich already, less. */
	shade: number;
	/** Faces take few lines, more make them old or blind (up to three). */
	calm: readonly Spot[];
	/** What is of bronze and takes a gleam (up to two), and a layer that is bronze all over (-1: none). */
	bronze: readonly Spot[];
	shieldLayer: number;
}

export const STATUE = {
	/** The piece of the sheet: width and height in its pixels. */
	size: [860, 1379],
	/** The shield, an ellipse: middle, half of the long and of the short axis, and how far the top leans to the left. */
	shield: { x: 687, y: 1038, long: 295, short: 173, lean: 0.118 },
	/** The shaft of the spear: where its middle is at the height y, how that wanders, half its width, where it ends. */
	spear: { x: 125, y: 200, slope: 0.019, half: 14, foot: 1125 },
	/** The owl covers the left end of the plinth: from here down what she hides is plinth, further to the right. */
	plinth: { top: 1333, right: 205 },
	/** The helmet and the head on her breast; the whole shield is bronze as well. */
	bronze: [
		{ layer: 0, x: 372, y: 150, rx: 150, ry: 165 },
		{ layer: 0, x: 392, y: 397, rx: 68, ry: 68 },
	],
	shieldLayer: 2,
	/** Her own face with the throat, the head on her breast and the one on the shield. */
	calm: [
		{ layer: 0, x: 405, y: 248, rx: 72, ry: 108 },
		{ layer: 0, x: 392, y: 397, rx: 50, ry: 50 },
		{ layer: 2, x: 712, y: 1040, rx: 88, ry: 135 },
	],
	/** The hand that holds the spear belongs to the figure: left, top, right, bottom. */
	hand: [80, 255, 162, 350],
	/** Figure, spear, shield and owl. */
	map: { width: 320, height: 512, layers: 4, outlines: true },
	pivot: 70,
	axis: [0, 1],
	shade: 1,
} as const satisfies Carved & Record<string, unknown>;

export const HERMES = {
	size: [1900, 1041],
	/** One surface from his cloak to the scroll: he turns only a little. */
	map: { width: 512, height: 280, layers: 1, outlines: false },
	pivot: 90,
	axis: [0.93, 0.37],
	shade: 0.62,
	calm: [{ layer: 0, x: 1535, y: 245, rx: 80, ry: 100 }],
	bronze: [{ layer: 0, x: 1440, y: 140, rx: 190, ry: 95 }],
	shieldLayer: -1,
} as const satisfies Carved;

/** The shield as a conic over the piece (shares of its size): x·(A x + B y + D) + y·(C y + E) + F < 0 inside. */
export function shieldConic(): [number, number, number, number, number, number] {
	const { x, y, long, short, lean } = STATUE.shield;
	const [w, h] = STATUE.size;
	const [s, c] = [Math.sin(lean), Math.cos(lean)];
	// along the long axis (s, c) and across it (c, -s), in shares of the two half axes
	const [ux, uy, vx, vy] = [(s * w) / long, (c * h) / long, (c * w) / short, (-s * h) / short];
	const [a, b, d] = [ux * ux + vx * vx, 2 * (ux * uy + vx * vy), uy * uy + vy * vy];
	const [cx, cy] = [x / w, y / h];
	return [
		a,
		b,
		d,
		-2 * a * cx - b * cy,
		-2 * d * cy - b * cx,
		a * cx * cx + b * cx * cy + d * cy * cy - 1,
	];
}
