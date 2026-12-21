// Carves the depth of the statue of Athena out of her engraving and writes public/show/athena-depth.avif:
//   node scripts/statue-depth.mjs [folder for preview pictures]
// The map is one grey picture of four panels by two: the depth of the figure, the spear, the shield and the owl, from
// the back to the front, and under each the outline that says where that layer is. Depth is painted part by part (a
// robe is a rounded column, a shield a dished disc, an arm a rod that comes forward), and the folds of the garment are
// pressed in where the engraver laid his shadows. Every depth is carried on beyond its outline, so that the net gl.ts
// lays over it is never torn at an edge.

import { createRequire } from 'node:module';
import path from 'node:path';
import { ART } from '../src/components/landing/show/sheets.ts';
import { STATUE, shieldConic } from '../src/components/landing/show/statue.ts';

const require = createRequire(import.meta.url);
const sharp = createRequire(require.resolve('next/package.json'))('sharp');
const root = path.join(import.meta.dirname, '..');

const [W, H] = STATUE.size;
const N = W * H;
const each = (fn) => {
	for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i++) fn(x, y, i);
};
const clamp = (v) => Math.min(1, Math.max(0, v));
/** A half circle from the edge of a shape (0) to its full height, reached `reach` pixels in. */
const round = (d, reach) => Math.sqrt(1 - (1 - clamp(d / reach)) ** 2);

// ---- the engraving ----
const sheet = sharp(path.join(root, 'public/show/figures.avif'));
const { width, height } = await sheet.metadata();
const [l, t, w, h] = ART.statue;
const piece = await sheet
	.extract({
		left: Math.round(l * width),
		top: Math.round(t * height),
		width: Math.round(w * width),
		height: Math.round(h * height),
	})
	.resize(W, H)
	.raw()
	.toBuffer({ resolveWithObject: true });
/** How much ink there is at every pixel. */
const ink = new Float32Array(N);
for (let i = 0; i < N; i++) {
	const lum = piece.data[i * piece.info.channels] / 255;
	const alpha = piece.data[i * piece.info.channels + 1] / 255;
	ink[i] = Math.max(0, alpha - lum);
}

// ---- shapes ----
/** The pixels inside a polygon. */
function polygon(...points) {
	const inside = new Uint8Array(N);
	for (let y = 0; y < H; y++) {
		const cuts = [];
		points.forEach(([x0, y0], i) => {
			const [x1, y1] = points[(i + 1) % points.length];
			if (y0 > y !== y1 > y) cuts.push(x0 + ((y - y0) / (y1 - y0)) * (x1 - x0));
		});
		cuts.sort((a, b) => a - b);
		for (let k = 0; k + 1 < cuts.length; k += 2)
			inside.fill(
				1,
				y * W + Math.max(0, Math.round(cuts[k])),
				y * W + Math.min(W, Math.round(cuts[k + 1])),
			);
	}
	return inside;
}

/** How far each pixel of a shape lies from its edge (Felzenszwalb and Huttenlocher). */
function inward(shape) {
	const far = 1e12;
	const d = Float64Array.from(shape, (v) => (v ? far : 0));
	const line = (length, start, step) => {
		const f = new Float64Array(length);
		for (let i = 0; i < length; i++) f[i] = d[start + i * step];
		const v = new Int32Array(length);
		const z = new Float64Array(length + 1);
		let k = 0;
		z[0] = -far;
		z[1] = far;
		for (let q = 1; q < length; q++) {
			let s = 0;
			for (;;) {
				s = (f[q] + q * q - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]);
				if (s > z[k]) break;
				k--;
			}
			v[++k] = q;
			z[k] = s;
			z[k + 1] = far;
		}
		k = 0;
		for (let q = 0; q < length; q++) {
			while (z[k + 1] < q) k++;
			d[start + q * step] = (q - v[k]) ** 2 + f[v[k]];
		}
	};
	for (let x = 0; x < W; x++) line(H, x, W);
	for (let y = 0; y < H; y++) line(W, y * W, 1);
	return Float32Array.from(d, Math.sqrt);
}

/** A surface under construction: the highest of all that is laid on it; unpainted where nothing is. */
function surface() {
	const z = new Float32Array(N).fill(-1);
	const lay = (i, v) => {
		if (v > z[i]) z[i] = v;
	};
	return {
		z,
		/** A shape blown up from its edge. */
		cushion(shape, base, rise, reach) {
			const d = inward(shape);
			each((_x, _y, i) => shape[i] && lay(i, base + rise * round(d[i], reach)));
		},
		/** An ellipsoid seen from the front. */
		ball(cx, cy, rx, ry, base, rise) {
			each((x, y, i) => {
				const r = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2;
				if (r < 1) lay(i, base + rise * Math.sqrt(1 - r));
			});
		},
		/** A rod along points [x, y, depth, radius]: arms, a neck, the shaft of the spear. */
		rod(points, bulge = 0.8) {
			points.slice(1).forEach(([x1, y1, z1, r1], k) => {
				const [x0, y0, z0, r0] = points[k];
				const [dx, dy] = [x1 - x0, y1 - y0];
				each((x, y, i) => {
					const s = clamp(((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy));
					const r = r0 + (r1 - r0) * s;
					const far = Math.hypot(x - x0 - dx * s, y - y0 - dy * s) / r;
					if (far < 1) lay(i, z0 + (z1 - z0) * s + bulge * r * Math.sqrt(1 - far * far));
				});
			});
		},
		/** A body that is round in every row: as deep as its row is wide. */
		turned(shape, base, deep, flat) {
			for (let y = 0; y < H; y++) {
				let from = -1;
				let to = -1;
				for (let x = 0; x < W; x++)
					if (shape[y * W + x]) {
						if (from < 0) from = x;
						to = x;
					}
				const half = (to - from) / 2;
				for (let x = from; from >= 0 && x <= to; x++) {
					const u = (x - from - half) / (half || 1);
					if (shape[y * W + x])
						lay(y * W + x, base + Math.min(deep, half * flat) * Math.sqrt(Math.max(0, 1 - u * u)));
				}
			}
		},
		plane(shape, depth) {
			each((x, y, i) => shape[i] && lay(i, depth(x, y)));
		},
	};
}

// ---- the figure ----
const figure = surface();
// the drum she stands on, round like the column under it
figure.plane(
	polygon([40, 1330], [790, 1330], [792, 1379], [38, 1379]),
	(x) => 40 + 100 * Math.sqrt(Math.max(0, 1 - ((x - 415) / 390) ** 2)),
);
// the robe, from the shoulders to the feet
// biome-ignore format: outlines read better as runs of points
const robe = polygon(
	[300, 325], [345, 305], [440, 300], [490, 318], [545, 345], [575, 400], [590, 470], [625, 520],
	[645, 600], [690, 700], [700, 745], [620, 800], [600, 900], [590, 1100], [610, 1332], [195, 1332],
	[172, 1100], [160, 1000], [140, 880], [150, 780], [185, 700], [235, 640], [255, 520], [262, 430],
	[280, 370],
);
figure.turned(robe, 10, 105, 0.72);
// the breast and the advanced knee press through it
figure.ball(385, 440, 150, 130, 70, 55);
figure.ball(455, 930, 85, 250, 80, 52);
// the cloak that hangs from the arm with the spear, and the one over the other arm
// biome-ignore format: outlines read better as runs of points
figure.cushion(
	polygon(
		[195, 430], [265, 380], [330, 370], [300, 520], [250, 640], [200, 800], [150, 830], [85, 815],
		[75, 700], [60, 660], [95, 560], [130, 500],
	),
	34,
	30,
	40,
);
// biome-ignore format: outlines read better as runs of points
figure.cushion(
	polygon(
		[495, 340], [575, 400], [595, 500], [690, 700], [700, 760], [640, 750], [575, 640], [520, 520],
	),
	60,
	38,
	34,
);
// neck, head, the knot of hair and the face that looks aside
figure.rod(
	[
		[382, 255, 58, 34],
		[396, 330, 55, 46],
	],
	0.8,
);
figure.ball(384, 205, 86, 100, 38, 80);
figure.ball(425, 225, 42, 62, 60, 62);
figure.ball(332, 270, 48, 68, 30, 45);
// the helmet: its bowl, its visor, and the crest, a thin fin along the middle of the head
figure.ball(392, 165, 92, 70, 52, 80);
figure.rod(
	[
		[330, 178, 96, 12],
		[400, 140, 130, 12],
		[470, 150, 88, 10],
	],
	0.9,
);
// biome-ignore format: outlines read better as runs of points
figure.cushion(
	polygon(
		[262, 292], [250, 260], [240, 200], [240, 140], [258, 90], [290, 45], [330, 15], [390, 2],
		[442, 10], [488, 42], [470, 52], [420, 60], [396, 80], [392, 110], [350, 112], [312, 140],
		[295, 192], [292, 240], [287, 290],
	),
	60,
	20,
	24,
);
// the arm that holds the spear: out from the shoulder to the elbow, and forward up to the hand
figure.rod([
	[290, 370, 72, 42],
	[200, 440, 62, 46],
	[105, 515, 50, 34],
]);
figure.rod([
	[105, 515, 50, 34],
	[88, 420, 62, 34],
	[118, 310, 78, 26],
]);
// biome-ignore format: outlines read better as runs of points
figure.cushion(
	polygon(
		[100, 258], [140, 256], [158, 270], [155, 300], [146, 328], [118, 340], [90, 352], [80, 325],
		[94, 288],
	),
	86,
	22,
	24,
);
// the other arm comes down to the shield
figure.rod([
	[505, 362, 76, 44],
	[575, 462, 88, 40],
	[612, 592, 118, 34],
	[655, 690, 146, 28],
	[695, 730, 162, 26],
]);
figure.ball(392, 397, 56, 55, 112, 26); // the head of Medusa on her breast
// her feet
figure.ball(455, 1318, 62, 26, 122, 26);
figure.ball(548, 1322, 42, 20, 116, 24);

// ---- what stands in front of her ----
const spear = surface();
const { x: sx, y: sy, slope, foot, half } = STATUE.spear;
const shaft = (y) => sx + (y - sy) * slope;
spear.rod(
	[
		[shaft(20), 20, 98, 17],
		[shaft(foot), foot, 98, 17],
	],
	0.75,
);
// biome-ignore format: outlines read better as runs of points
spear.cushion(
	polygon(
		[119, 16], [146, 128], [154, 141], [132, 165], [142, 184], [136, 196], [112, 196], [104, 184],
		[116, 165], [86, 141], [98, 124],
	),
	98,
	16,
	20,
);
// the hand is in front of the shaft it holds
// biome-ignore format: outlines read better as runs of points
const hand = polygon(
	[96, 262], [140, 256], [158, 270], [155, 300], [146, 328], [120, 340], [92, 345], [84, 322],
	[94, 288],
);

const shield = surface();
const conic = shieldConic();
/** Inside the shield below 0, 0 on its rim, -1 in its middle. */
const rim = (x, y) => {
	const [u, v] = [x / W, y / H];
	return u * (conic[0] * u + conic[1] * v + conic[3]) + v * (conic[2] * v + conic[4]) + conic[5];
};
// a dished disc, leaning away to the right, with a raised border and the head in its middle
const disc = (x, y) => {
	const r = Math.min(1.05, Math.sqrt(Math.max(0, rim(x, y) + 1))); // 0 in the middle, 1 on the edge
	const lean = 150 - 0.27 * (x - STATUE.shield.x);
	const dome = 40 * (1 - r * r);
	const border = 11 * Math.exp(-(((r - 0.9) / 0.07) ** 2));
	const boss = 18 * Math.exp(-((r / 0.36) ** 2));
	return lean + dome + border + boss;
};
// its outline: wider on the far side, where the engraver drew its edge thick
const onDisc = (x, y) => rim(x, y) < (x > STATUE.shield.x ? 0.17 : 0.03);
const outline = new Uint8Array(N);
each((x, y, i) => {
	if (onDisc(x, y)) outline[i] = 1;
});
shield.plane(outline, disc);
// the fingers that rest on its upper edge
// biome-ignore format: outlines read better as runs of points
const fingers = polygon(
	[652, 700], [700, 703], [737, 730], [768, 755], [772, 800], [752, 808], [724, 778], [690, 772],
	[668, 760], [648, 730],
);
shield.cushion(fingers, 164, 18, 16);

// biome-ignore format: outlines read better as runs of points
const owlShape = polygon(
	[88, 1116], [108, 1106], [140, 1102], [168, 1108], [190, 1122], [197, 1146], [190, 1170], [186, 1204],
	[190, 1240], [176, 1272], [176, 1302], [170, 1336], [96, 1338], [78, 1350], [0, 1350], [0, 1332],
	[18, 1290], [40, 1248], [60, 1210], [90, 1176], [82, 1150], [82, 1128],
);
const owl = surface();
owl.cushion(owlShape, 108, 24, 50);
owl.ball(138, 1144, 58, 46, 114, 34);
owl.rod(
	[
		[140, 1190, 108, 40],
		[95, 1270, 106, 45],
		[20, 1340, 100, 16],
	],
	0.7,
);
owl.ball(122, 1146, 16, 16, 142, 10); // the two eyes, and the beak between them
owl.ball(158, 1146, 16, 16, 142, 10);

// ---- outlines ----
const spearShape = Uint8Array.from(spear.z, (z, i) => (z >= 0 && !hand[i] && !owlShape[i] ? 1 : 0));
const shieldShape = Uint8Array.from(shield.z, (z) => (z >= 0 ? 1 : 0));
// The figure is everywhere else, and a little way behind the shield, where gl.ts carries her robe on
const BEHIND = 150;
const figureShape = new Uint8Array(N);
each((x, y, i) => {
	const deep = onDisc(x, y) && (x > STATUE.shield.x || rim(x - BEHIND, y) < 0.03);
	// behind the spear she goes on only where there is cloth or arm on its far side too, not beside bare paper
	const beyond = Math.round(shaft(y) - half - 9);
	const lone =
		(y < STATUE.hand[1] && x < 180) ||
		(Math.abs(x - shaft(y)) < half + 4 &&
			!hand[i] &&
			piece.data[(y * W + beyond) * piece.info.channels + 1] < 128);
	const hidden =
		(owlShape[i] && (y < STATUE.plinth.top || x >= STATUE.plinth.right)) ||
		fingers[i] ||
		deep ||
		lone;
	figureShape[i] = hidden ? 0 : 1;
});

// ---- finishing ----
function blur(z, r) {
	let from = Float32Array.from(z);
	let to = new Float32Array(N);
	for (let pass = 0; pass < 6; pass++) {
		const across = pass % 2 === 0;
		const [lines, length, step, stride] = across ? [H, W, 1, W] : [W, H, W, 1];
		for (let n = 0; n < lines; n++) {
			const at = (i) => from[n * stride + Math.min(length - 1, Math.max(0, i)) * step];
			let sum = 0;
			for (let i = -r; i <= r; i++) sum += at(i);
			for (let i = 0; i < length; i++) {
				to[n * stride + i * step] = sum / (2 * r + 1);
				sum += at(i + r + 1) - at(i - r);
			}
		}
		[from, to] = [to, from];
	}
	return from;
}
/** Every unpainted pixel takes the depth of the nearest painted one. */
function carryOn(z) {
	let edge = [];
	for (let i = 0; i < N; i++) if (z[i] >= 0) edge.push(i);
	while (edge.length) {
		const next = [];
		for (const i of edge) {
			const x = i % W;
			for (const j of [x > 0 ? i - 1 : -1, x < W - 1 ? i + 1 : -1, i - W, i + W])
				if (j >= 0 && j < N && z[j] < 0) {
					z[j] = z[i];
					next.push(j);
				}
		}
		edge = next;
	}
	return z;
}

// The folds: where the engraver laid more ink than around, the stone lies deeper
const near = blur(ink, 6);
const wide = blur(ink, 24);
const carved = blur(carryOn(figure.z), 6);
each((x, y, i) => {
	const skin = y < 320 || (x > 620 && y > 640) ? 0.3 : 1;
	// nothing of her lies further back than a hand's breadth behind the middle
	carved[i] = Math.max(24, carved[i] - 32 * (near[i] - wide[i]) * skin);
});
const shieldDeep = blur(carryOn(shield.z), 2);
each((x, y, i) => {
	if (rim(x, y) < -0.25) shieldDeep[i] -= 20 * (near[i] - wide[i]);
});

// ---- the map ----
const { width: mw, height: mh, layers } = STATUE.map;
const panel = async (values) =>
	sharp(Buffer.from(Uint8Array.from(values, (v) => Math.round(Math.min(255, Math.max(0, v))))), {
		raw: { width: W, height: H, channels: 1 },
	})
		.resize(mw, mh, { fit: 'fill' })
		.png()
		.toBuffer();
const feathers = blur(carryOn(owl.z), 3);
each((_x, _y, i) => {
	feathers[i] -= 16 * (near[i] - wide[i]);
});
const depths = [carved, blur(carryOn(spear.z), 3), shieldDeep, feathers];
const shapes = [figureShape, spearShape, shieldShape, owlShape];
const map = sharp({
	create: { width: mw * layers, height: mh * 2, channels: 3, background: '#000' },
}).composite(
	await Promise.all(
		[...depths, ...shapes.map((s) => Float32Array.from(s, (v) => v * 255))].map(
			async (values, i) => ({
				input: await panel(values),
				left: (i % layers) * mw,
				top: Math.floor(i / layers) * mh,
			}),
		),
	),
);
const flat = await map.png().toBuffer();
const out = await sharp(flat)
	.toColourspace('b-w')
	.avif({ quality: 86, effort: 9, chromaSubsampling: '4:4:4' })
	.toFile(path.join(root, 'public/show/athena-depth.avif'));
process.stdout.write(
	`athena-depth.avif ${out.width}x${out.height} ${(out.size / 1024).toFixed(1)} KB\n`,
);

// ---- to look at before it is used ----
const preview = process.argv[2];
if (preview) {
	const shown = new Float32Array(N);
	depths.forEach((z, k) => {
		each((_x, _y, i) => {
			if (shapes[k][i] && piece.data[i * piece.info.channels + 1] > 127) shown[i] = z[i];
		});
	});
	const grey = (values, name) =>
		sharp(Buffer.from(Uint8Array.from(values, (v) => Math.min(255, Math.max(0, v)))), {
			raw: { width: W, height: H, channels: 1 },
		})
			.png()
			.toFile(path.join(preview, name));
	await grey(shown, 'depth.png');
	const lit = new Uint8Array(N);
	each((x, y, i) => {
		const gx = (shown[y * W + Math.min(W - 1, x + 2)] - shown[y * W + Math.max(0, x - 2)]) / 4;
		const gy = (shown[Math.min(H - 1, y + 2) * W + x] - shown[Math.max(0, y - 2) * W + x]) / 4;
		const n = Math.hypot(gx, gy, 1);
		const light = (0.42 * gx + 0.5 * gy + 0.757) / n;
		lit[i] = shown[i] ? 40 + 215 * clamp(light) : 0;
	});
	await grey(lit, 'lit.png');
}
