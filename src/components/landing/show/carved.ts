// The statue of Athena, which is carved in the round, measured in pixels of her piece of the art sheet.
// scripts/depths.mjs carves her depth out of these measures, and relief.ts uses the same ones to light her and to
// carry her drawing on behind the things that stand in front of her.

export const STATUE = {
	/** The piece of the sheet: width and height in its pixels. */
	size: [860, 1379],
	/** The depth map: the four layers side by side (figure, spear, shield, owl, from the back to the front), and in
	 * three rows the depth with the folds, the outline of the layer, and the smooth volume the light falls on. */
	map: { width: 320, height: 512, layers: 4, rows: 3 },
	/** A grey value v of the map stands this many pixels of the piece in front of the axis: v * step - zero. */
	zero: 70,
	step: 1.25,
	/** The part of the piece each layer lies in: left, top, right, bottom. */
	boxes: [
		[40, 0, 860, 1334],
		[80, 10, 170, 1140],
		[500, 650, 860, 1336],
		[0, 1096, 204, 1352],
	],
	/** The shield, an ellipse: middle, half of the long and of the short axis, and how far the top leans to the left. */
	shield: { x: 687, y: 1038, long: 295, short: 173, lean: 0.118 },
	/** The shaft of the spear: where its middle is at the height y, how that wanders, half its width, where it ends. */
	spear: { x: 125, y: 200, slope: 0.019, half: 14, foot: 1125 },
	/** The stretches of the shaft that are hidden, under the fist and behind the owl, and where a free stretch of it
	 * starts whose drawing is laid there again and again: top, bottom, from. */
	covered: [
		[250, 352, 205],
		[1090, 1140, 1000],
	],
	/** How much of the shaft is free there. */
	free: 36,
	/** The slab she stands on, a box: its edges on the piece, and how far its front and back are from the axis. */
	plinth: { left: 43, right: 787, top: 1332, bottom: 1379, front: 185, back: -120 },
} as const;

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
