// The statue of Athena, which is carved in the round, measured in pixels of her piece of the art sheet.
// scripts/depths.mjs and scripts/hatch.mjs carve her depth and her strokes out of these measures, and relief.ts uses
// the same ones to draw and light her.

export const STATUE = {
	/** The piece of the sheet: width and height in its pixels. */
	size: [860, 1379],
	/** The depth map: the two layers side by side (the figure with spear and owl, in front of it the shield), and in
	 * three rows the depth with the folds, the outline of the layer, and the smooth volume the light falls on. */
	map: { width: 320, height: 512, layers: 2, rows: 3 },
	/** A grey value v of the map stands this many pixels of the piece in front of the axis: v * step - zero. */
	zero: 70,
	step: 1.25,
	/** The part of the piece each layer lies in: left, top, right, bottom. */
	boxes: [
		[0, 0, 860, 1334],
		[500, 650, 860, 1336],
	],
	/** The shield, an ellipse: middle, half of the long and of the short axis, and how far the top leans to the left. */
	shield: { x: 687, y: 1038, long: 295, short: 173, lean: 0.118 },
	/** The shaft of the spear: where its middle is at the height y, how that wanders, half its width, where it ends
	 * and how far in front of the axis it stands. What is near it stands as far, so that nothing is hidden behind it. */
	spear: { x: 125, y: 200, slope: 0.019, half: 14, foot: 1125, z: 40 },
	/** The slab she stands on, a box: its edges on the piece, and how far its front and back are from the axis. */
	plinth: { left: 43, right: 787, top: 1332, bottom: 1379, front: 185, back: -120 },
} as const;

/** What a stroke of scripts/hatch.mjs is cut for: the shade, the second cut over the deepest of it, always the same,
 * a ring on the shield that only the far side from the lamp keeps, or the helmet, where a gleam travels. */
export const STROKE = { shade: 0, cross: 1, fixed: 2, dish: 3, helmet: 4 } as const;

/** Ellipses on the piece (middle, half axes, layer) that take no strokes: more lines make a face or a hand old or
 * blind, and the crest and the owl's face have all the lines they need. */
export const CALM: readonly (readonly [
	layer: number,
	x: number,
	y: number,
	rx: number,
	ry: number,
])[] = [
	[0, 402, 262, 70, 128], // her face and throat
	[0, 392, 397, 54, 54], // the head on her breast
	[0, 122, 300, 48, 58], // the fist round the spear
	[0, 292, 130, 62, 120],
	[0, 410, 35, 90, 45],
	[0, 705, 745, 72, 68], // the fingers on the shield
	[0, 137, 1143, 52, 34], // the eyes of the owl
	[1, 714, 1040, 66, 108], // the head on the shield
];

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
