// Cuts the burin strokes that shade the statue of Athena, as scripts/depths.mjs writes them to public/show.
// The drawing is its own guide: every patch of bare paper between two of its lines is one fold, one cheek of the
// helmet, one side of an arm, and takes its strokes across itself, from contour to contour, bulging as if it were
// round. Where the drawing has no patches to offer (the dish of the shield, the robe behind it, the slab) the
// strokes are set out by hand. How wide each one is cut is up to the lamp (relief.ts); here is only where they run.

import { CALM, STATUE, STROKE, shieldConic } from '../src/components/landing/show/carved.ts';

/** Pixels of the piece from one stroke to the next. */
const PITCH = 8.5;
/** Strokes rise to the right, as a right hand cuts them; the second cut, for the darkest places, falls. */
const TILT = 0.3;
const CROSS = -0.75;
/** A patch smaller than this is dark enough with its own lines. */
const SMALL = 420;
/** Cloth that hangs behind the body and stays in its shade: a point in the patch and how much of it. */
const RECESS = [
	[185, 640, 0.3],
	[165, 520, 0.25],
	[230, 760, 0.25],
	[550, 590, 0.35],
	[560, 690, 0.35],
];
/** The bowl of the helmet: strokes run round it. */
const BOWL = { seed: [400, 150], middle: [396, 245] };

export function hatch({ W, H, N, piece, each }) {
	const channels = piece.info.channels;
	const conic = shieldConic();
	const onShield = (x, y) => {
		const [u, v] = [x / W, y / H];
		return (
			u * (conic[0] * u + conic[1] * v + conic[3]) + v * (conic[2] * v + conic[4]) + conic[5] < 0.1
		);
	};
	const { spear, plinth } = STATUE;
	const calm = (x, y) =>
		CALM.some(([layer, cx, cy, rx, ry]) => !layer && Math.hypot((x - cx) / rx, (y - cy) / ry) < 1);
	const free = (x, y) =>
		y < plinth.top - 2 &&
		!calm(x, y) &&
		!onShield(x, y) &&
		!(y < spear.foot && Math.abs(x - spear.x - (y - spear.y) * spear.slope) < spear.half + 3);

	// ---- the patches of the drawing: paper that no line of ink crosses ----
	const line = new Uint8Array(N);
	each((x, y, i) => {
		const lum = piece.data[i * channels] / 255;
		if (lum > 0.55 && piece.data[i * channels + 1] > 127) return;
		for (let dy = -1; dy <= 1; dy++)
			for (let dx = -1; dx <= 1; dx++)
				if (x + dx >= 0 && x + dx < W && y + dy >= 0 && y + dy < H) line[i + dy * W + dx] = 1;
	});
	const patch = new Int32Array(N);
	const patches = [];
	for (let first = 0; first < N; first++) {
		if (line[first] || patch[first]) continue;
		const pixels = [first];
		const name = patches.length + 1;
		patch[first] = name;
		for (let k = 0; k < pixels.length; k++) {
			const i = pixels[k];
			const x = i % W;
			for (const j of [x > 0 ? i - 1 : -1, x < W - 1 ? i + 1 : -1, i - W, i + W])
				if (j >= 0 && j < N && !line[j] && !patch[j]) {
					patch[j] = name;
					pixels.push(j);
				}
		}
		patches.push(pixels);
	}
	/** In the patch, or on the line round it, which a stroke may run into. */
	const within = (x, y, name) => {
		const [u, v] = [Math.round(x), Math.round(y)];
		if (u < 2 || v < 2 || u >= W - 2 || v >= H - 2) return false;
		const i = v * W + u;
		if (patch[i] === name) return true;
		return line[i] === 1 && [-2, 2, -2 * W, 2 * W].some((step) => patch[i + step] === name);
	};

	const strokes = [];
	/** A stroke from a to b that passes m half way; from and to say where across its patch it begins and ends. */
	const cut = ([ax, ay], [mx, my], [bx, by], from, to, layer, kind, amount = 0) => {
		strokes.push([
			ax,
			ay,
			2 * mx - (ax + bx) / 2,
			2 * my - (ay + by) / 2,
			bx,
			by,
			from * 1000,
			to * 1000,
			layer + 4 * kind,
			amount * 1000,
		]);
	};
	/** Every stretch of the curve at(a), a from a0 to a1, for which there(point) holds: cut as one stroke each. */
	const along = (at, a0, a1, there, layer, kind, amount) => {
		let start = null;
		for (let a = a0; a <= a1 + 1; a++) {
			const on = a <= a1 && there(...at(a));
			if (on && start === null) start = a;
			if (on || start === null) continue;
			const end = a - 1;
			if (end - start >= 9)
				cut(
					at(start),
					at((start + end) / 2),
					at(end),
					(start - a0) / (a1 - a0),
					(end - a0) / (a1 - a0),
					layer,
					kind,
					amount,
				);
			start = null;
		}
	};

	// ---- across every patch ----
	const recess = new Map(RECESS.map(([x, y, much]) => [patch[y * W + x], much]));
	const bowl = patch[BOWL.seed[1] * W + BOWL.seed[0]];
	patches.forEach((pixels, n) => {
		const name = n + 1;
		if (pixels.length < SMALL) return;
		let cx = 0;
		let cy = 0;
		for (const i of pixels) {
			cx += i % W;
			cy += Math.floor(i / W);
		}
		cx /= pixels.length;
		cy /= pixels.length;
		let xx = 0;
		let yy = 0;
		let xy = 0;
		for (const i of pixels) {
			const [x, y] = [(i % W) - cx, Math.floor(i / W) - cy];
			xx += x * x;
			yy += y * y;
			xy += x * y;
		}
		// the way the fold runs: the long axis of the patch; a round one takes the way cloth hangs
		const spread = Math.hypot((xx - yy) / 2, xy);
		const long = (xx + yy) / 2 + spread > 4 * ((xx + yy) / 2 - spread);
		const lean = long ? Math.atan2(2 * xy, xx - yy) / 2 : Math.PI / 2 - 0.2;
		const fold = Math.sin(lean) < 0 ? lean + Math.PI : lean;
		for (const [tilt, kind] of [
			[TILT, STROKE.shade],
			[CROSS, STROKE.cross],
		]) {
			// across the fold, to the right
			const way = fold - Math.PI / 2 - tilt;
			const flip = Math.cos(way) < 0 ? -1 : 1;
			const [dx, dy] = [flip * Math.cos(way), flip * Math.sin(way)];
			const across = pixels.map((i) => ((i % W) - cx) * dx + (Math.floor(i / W) - cy) * dy);
			const down = pixels.map((i) => (Math.floor(i / W) - cy) * dx - ((i % W) - cx) * dy);
			const top = down.reduce((a, b) => Math.min(a, b));
			const bottom = down.reduce((a, b) => Math.max(a, b));
			for (let b = top + PITCH * 0.6; b < bottom; b += PITCH) {
				let a0 = 1e9;
				let a1 = -1e9;
				down.forEach((v, k) => {
					if (Math.abs(v - b) > 1.5) return;
					a0 = Math.min(a0, across[k]);
					a1 = Math.max(a1, across[k]);
				});
				if (a1 - a0 < 10) continue;
				const mid = (a0 + a1) / 2;
				const half = (a1 - a0) / 2 + 3;
				const sag = Math.min(13, half * 0.24);
				const at = (a) => {
					const off = b - sag * (1 - ((a - mid) / half) ** 2);
					return [cx + dx * a - dy * off, cy + dy * a + dx * off];
				};
				if (name === bowl) continue;
				along(
					at,
					a0 - 3,
					a1 + 3,
					(x, y) => within(x, y, name) && free(x, y),
					0,
					kind,
					recess.get(name) ?? 0,
				);
			}
		}
		if (name === bowl) {
			const [mx, my] = BOWL.middle;
			for (let r = 40; r < 130; r += PITCH)
				along(
					(a) => [mx + r * Math.sin(a / r), my - r * Math.cos(a / r)],
					-1.2 * r,
					1.2 * r,
					(x, y) => within(x, y, name),
					0,
					STROKE.helmet,
				);
		}
	});

	// ---- the shield: rings on its dish and round its rim, each cut into short arcs that the lamp picks from ----
	const { x, y, long, short, lean } = STATUE.shield;
	const [sin, cos] = [Math.sin(lean), Math.cos(lean)];
	/** A point of the shield: r of the way from its middle to its rim, at the angle t. */
	const onDisc = (r, t) => {
		const [u, v] = [r * short * Math.cos(t), r * long * Math.sin(t)];
		return [x + u * cos + v * sin, y - u * sin + v * cos];
	};
	/** Arcs of the rings at these radii, from one angle to another, none longer than span: a curve of three points
	 * holds no more of a circle. */
	const rings = (radii, layer, from, to, span, kind, amount, there) => {
		radii.forEach((r, n) => {
			for (let t = from - (n % 3) * span * 0.3; t < to; t += span) {
				const a0 = Math.max(from, t);
				const a1 = Math.min(to, t + span * 1.06);
				const at = (a) => onDisc(r, a0 + (a / 100) * (a1 - a0));
				along(at, 0, 100, there ?? (() => true), layer, kind, amount?.(n));
			}
		});
	};
	// the field between the head and the ring, then the rounded edge
	const head = (px, py) => Math.hypot((px - 712) / 80, (py - 1042) / 128) > 1;
	rings([0.4, 0.447, 0.494, 0.541, 0.588], 1, 0, Math.PI * 2, 0.8, STROKE.dish, undefined, head);
	rings([0.94, 0.985], 1, 0, Math.PI * 2, 0.6, STROKE.dish);
	// the side of the disc that comes into view as she turns: short cuts across its edge
	for (let t = Math.PI * 0.6; t < Math.PI * 1.32; t += PITCH / 230) {
		cut(
			onDisc(0.935, t),
			onDisc(0.97, t + 0.02),
			onDisc(1.01, t + 0.03),
			0,
			1,
			1,
			STROKE.fixed,
			0.34,
		);
	}
	// behind the shield her robe lies in the shade the shield throws on it, seen only when she turns: close rings
	// that fill out towards the shield
	const inside = (_, py) => py < plinth.top - 3;
	rings(
		[1.01, 0.975, 0.94, 0.904, 0.867, 0.828, 0.788, 0.746, 0.702, 0.657, 0.61, 0.56],
		0,
		Math.PI * 0.56,
		Math.PI * 1.36,
		0.95,
		STROKE.fixed,
		(n) => Math.max(0.6, 0.98 - 0.045 * n),
		inside,
	);

	// ---- the slab, engraved as stone: a moulding under its upper edge, a few strokes of grain, its foot ----
	const rule = (py, x0, x1, amount) =>
		along(
			(a) => [a, py + 0.6 * Math.sin(a / 61)],
			x0,
			x1,
			() => true,
			2,
			STROKE.fixed,
			amount,
		);
	const { left, right, top } = plinth;
	rule(top + 12.5, left + 6, right - 6, 0.5);
	rule(top + 20, left + 12, right - 18, 0.3);
	rule(top + 27, left + 30, right - 60, 0.14);
	rule(top + 40.5, left + 4, right - 4, 0.36);
	for (let k = 0; k < 9; k++) {
		// grain: long hairlines, never in step
		const from = left + 30 + ((k * 263) % (right - left - 150));
		rule(top + 32 + ((k * 7) % 3) * 2.2, from, from + 50 + ((k * 37) % 70), 0.13);
	}
	// the shade under the owl, the hem and the shield
	for (const [x0, x1] of [
		[48, 205],
		[540, 775],
	]) {
		rule(top + 7, x0, x1, 0.62);
		rule(top + 16, x0 + 24, x1 - 30, 0.3);
	}

	strokes.sort((a, b) => (a[8] % 4) - (b[8] % 4));
	return Int16Array.from(strokes.flat(), Math.round);
}
