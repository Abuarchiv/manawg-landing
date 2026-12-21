// The statue of Athena, measured on her engraving in pixels of its piece of the art sheet. scripts/statue-depth.mjs
// carves her depth out of these measures, and gl.ts uses the same ones to carry the drawing on behind the things that
// stand in front of her.

export const STATUE = {
	/** The piece of the sheet: width and height in its pixels. */
	size: [860, 1379],
	/** The shield, an ellipse: middle, half of the long and of the short axis, and how far the top leans to the left. */
	shield: { x: 687, y: 1038, long: 295, short: 173, lean: 0.118 },
	/** The shaft of the spear: where its middle is at the height y, how that wanders, half its width, where it ends. */
	spear: { x: 125, y: 200, slope: 0.019, half: 14, foot: 1125 },
	/** The owl covers the left end of the plinth: from here down what she hides is plinth, further to the right. */
	plinth: { top: 1333, right: 205 },
	/** What is of bronze and takes a gleam: the helmet and the head on her breast, as middle and half axes. The whole
	 * shield is bronze as well. */
	bronze: [
		{ x: 372, y: 150, rx: 150, ry: 165 },
		{ x: 392, y: 397, rx: 68, ry: 68 },
	],
	/** Faces take few lines, more make them old or blind: her own with the throat, the head on her breast and the one on
	 * the shield. In the same way, with the layer of the map they are on. */
	calm: [
		{ layer: 0, x: 405, y: 248, rx: 72, ry: 108 },
		{ layer: 0, x: 392, y: 397, rx: 50, ry: 50 },
		{ layer: 2, x: 712, y: 1040, rx: 88, ry: 135 },
	],
	/** The hand that holds the spear belongs to the figure: left, top, right, bottom. */
	hand: [80, 255, 162, 350],
	/** The depth map: four layers from the back to the front, their depths above and their outlines below. */
	map: { width: 320, height: 512, layers: 4 },
	/** The depth that turns on the axis of the column, in pixels of the sheet (the map holds 0 to 255 of them). */
	pivot: 70,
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
