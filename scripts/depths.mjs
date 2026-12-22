// Carves the depth of the statue of Athena, which turns on the column, and writes it to public/show:
//   node scripts/depths.mjs [folder for preview pictures]
// athena-depth.avif is one grey picture of four panels by three: figure, spear, shield and owl, from the back to the
// front; in the first row their depth with the folds pressed in, under it the outline that says where each layer is,
// and under that the smooth volume that the light and the engraved lines follow. She is built part by part (the robe a
// round column, the head an egg, the shield a dished disc well in front of her, an arm a rod that comes forward), and
// every depth is carried on beyond its outline, so that the net laid over it (relief.ts) is never torn at an edge.

import path from 'node:path';
import { STATUE, shieldConic } from '../src/components/landing/show/carved.ts';
import { bench, clamp, sharp, write } from './carve.mjs';

const preview = process.argv[2];
/** Pictures to look at before the map is used: the depth, and the same turned and under a lamp from the upper left. */
async function look(depths, shapes, { W, H, N, piece, each }) {
	for (const [name, turn] of [
		['left', 0.45],
		['front', 0],
		['right', -0.45],
	]) {
		const near = new Float32Array(N).fill(-1e9);
		const lit = new Uint8Array(N);
		depths.forEach((z, k) => {
			each((x, y, i) => {
				if (!shapes[k][i] || piece.data[i * piece.info.channels + 1] <= 127) return;
				const gx = (z[y * W + Math.min(W - 1, x + 3)] - z[y * W + Math.max(0, x - 3)]) / 6;
				const gy = (z[Math.min(H - 1, y + 3) * W + x] - z[Math.max(0, y - 3) * W + x]) / 6;
				const n = Math.hypot(gx, gy, 1);
				const at = Math.round(430 + (x - 430) * Math.cos(turn) + z[i] * Math.sin(turn));
				const deep = z[i] * Math.cos(turn) - (x - 430) * Math.sin(turn);
				const light = clamp((0.42 * gx + 0.5 * gy + 0.757) / n);
				for (let j = y * W + at; j <= y * W + at + 1; j++)
					if (at >= 0 && at < W - 1 && deep > near[j]) {
						near[j] = deep;
						lit[j] = 30 + 225 * light;
					}
			});
		});
		await sharp(Buffer.from(lit), { raw: { width: W, height: H, channels: 1 } })
			.png()
			.toFile(path.join(preview, `athena-${name}.png`));
	}
}

async function athena() {
	const b = await bench('statue', STATUE.size);
	const { W, H, N, piece, ink, each, polygon, surface, blur, carryOn } = b;
	const { plinth } = STATUE;

	const figure = surface();
	// the robe from the shoulders to the feet, round in every row
	// biome-ignore format: outlines read better as runs of points
	const robe = polygon(
		[300, 325], [345, 305], [440, 300], [490, 318], [545, 345], [575, 400], [590, 470], [625, 520],
		[645, 600], [690, 700], [700, 745], [620, 800], [600, 900], [590, 1100], [610, 1332], [195, 1332],
		[172, 1100], [160, 1000], [140, 880], [150, 780], [185, 700], [235, 640], [255, 520], [262, 430],
		[280, 370],
	);
	figure.turned(robe, -40, 170, 0.75);
	// the breast, the girdle's overfold and the advanced knee press through it
	figure.ball(350, 440, 85, 80, 70, 55);
	figure.ball(450, 440, 80, 80, 60, 52);
	figure.ball(450, 930, 95, 300, 80, 75);
	// the cloak that hangs behind the arm with the spear, and the one behind the other arm
	// biome-ignore format: outlines read better as runs of points
	figure.cushion(
		polygon(
			[195, 430], [265, 380], [330, 370], [300, 520], [250, 640], [200, 800], [150, 830], [85, 815],
			[75, 700], [60, 660], [95, 560], [130, 500],
		),
		-55, 60, 70,
	);
	// biome-ignore format: outlines read better as runs of points
	figure.cushion(
		polygon(
			[495, 340], [575, 400], [595, 500], [690, 700], [700, 760], [640, 750], [575, 640], [520, 520],
		),
		-25, 60, 55,
	);
	// neck, head and face in three quarters, the knot of hair
	figure.rod(
		[
			[382, 255, -5, 44],
			[396, 335, 0, 46],
		],
		1,
	);
	figure.ball(384, 205, 82, 96, 10, 95);
	figure.ball(425, 225, 45, 62, 55, 60);
	figure.ball(453, 213, 16, 22, 95, 30);
	figure.ball(332, 270, 48, 68, -30, 55);
	// the helmet: its bowl, its visor, and the crest, a thin fin along the middle of the head
	figure.ball(392, 165, 92, 70, 20, 100);
	figure.rod(
		[
			[330, 178, 60, 14],
			[400, 140, 100, 14],
			[470, 150, 75, 12],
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
		0, 30, 30,
	);
	// the arm that holds the spear: out from the shoulder to the elbow, and forward up to the hand
	figure.rod(
		[
			[290, 370, 20, 42],
			[200, 440, 25, 46],
			[105, 515, 35, 36],
		],
		1,
	);
	figure.rod(
		[
			[105, 515, 35, 36],
			[88, 420, 55, 34],
			[118, 312, 70, 28],
		],
		1,
	);
	// biome-ignore format: outlines read better as runs of points
	const hand = polygon(
		[112, 258], [127, 252], [141, 255], [156, 269], [158, 280], [154, 295], [151, 311], [146, 322],
		[140, 328], [141, 346], [120, 345], [98, 348], [82, 336], [76, 320], [90, 290], [100, 270],
	);
	figure.cushion(hand, 82, 28, 24);
	// the other arm comes down and forward to the shield
	figure.rod(
		[
			[505, 362, 30, 44],
			[575, 462, 60, 42],
			[612, 592, 105, 34],
			[655, 690, 165, 28],
			[695, 730, 192, 26],
		],
		1,
	);
	figure.ball(392, 397, 58, 57, 105, 35); // the head of Medusa on her breast
	// her feet
	figure.ball(455, 1318, 62, 26, 110, 40);
	figure.ball(548, 1322, 42, 20, 100, 36);

	// ---- what stands in front of her ----
	const spear = surface();
	const { x: sx, y: sy, slope, foot, half } = STATUE.spear;
	const shaft = (y) => sx + (y - sy) * slope;
	spear.rod(
		[
			[shaft(20), 20, 72, 17],
			[shaft(foot), foot, 72, 17],
		],
		0.75,
	);
	// biome-ignore format: outlines read better as runs of points
	const tip = polygon(
		[119, 14], [147, 128], [155, 141], [133, 165], [142, 184], [136, 196], [112, 196], [104, 184],
		[115, 165], [85, 141], [97, 124],
	);
	spear.cushion(tip, 72, 18, 22);

	const shield = surface();
	const conic = shieldConic();
	/** Inside the shield below 0, 0 on its rim, -1 in its middle. */
	const rim = (x, y) => {
		const [u, v] = [x / W, y / H];
		return u * (conic[0] * u + conic[1] * v + conic[3]) + v * (conic[2] * v + conic[4]) + conic[5];
	};
	// a dished disc, turned away to the right, with a raised border and the head in its middle
	const disc = (x, y) => {
		const r = Math.min(1.05, Math.sqrt(Math.max(0, rim(x, y) + 1))); // 0 in the middle, 1 on the edge
		const lean = 178 - 0.3 * (x - STATUE.shield.x);
		const dome = 52 * (1 - r ** 2);
		const border = 14 * Math.exp(-(((r - 0.9) / 0.07) ** 2));
		const head = Math.hypot((x - 712) / 80, (y - 1040) / 130);
		return lean + dome + border + 20 * Math.sqrt(Math.max(0, 1 - head ** 2));
	};
	// its outline: wider on the far side, where the engraver drew its edge thick
	const onDisc = (x, y) => y < plinth.top && rim(x, y) < (x > STATUE.shield.x ? 0.17 : 0.03);
	const outline = new Uint8Array(N);
	each((x, y, i) => {
		if (onDisc(x, y)) outline[i] = 1;
	});
	shield.plane(outline, disc);
	// the fingers that rest on its upper edge
	// biome-ignore format: outlines read better as runs of points
	const fingers = polygon(
		[645, 700], [668, 697], [700, 704], [738, 728], [762, 752], [764, 778], [754, 801], [737, 797],
		[729, 787], [723, 768], [711, 754], [686, 737], [690, 757], [675, 759], [659, 742], [649, 720],
	);
	shield.cushion(fingers, 186, 22, 18);

	// biome-ignore format: outlines read better as runs of points
	const owlShape = polygon(
		[128, 1105], [165, 1108], [182, 1121], [192, 1140], [196, 1156], [187, 1172], [183, 1181], [188, 1201],
		[185, 1222], [173, 1247], [165, 1258], [165, 1310], [175, 1320], [175, 1334], [75, 1335], [50, 1343],
		[8, 1352], [0, 1345], [0, 1320], [6, 1296], [12, 1275], [30, 1230], [52, 1188], [72, 1170],
		[78, 1160], [76, 1138], [84, 1118], [104, 1104],
	);
	const owl = surface();
	owl.cushion(owlShape, 135, 25, 40);
	owl.ball(137, 1143, 56, 44, 140, 55);
	owl.rod(
		[
			[140, 1195, 140, 46],
			[95, 1270, 140, 45],
			[20, 1340, 186, 16],
		],
		0.8,
	);
	owl.ball(137, 1146, 40, 24, 180, 10); // the face, one flat dish

	// ---- outlines ----
	const spearShape = Uint8Array.from(spear.z, (z) => (z >= 0 ? 1 : 0));
	each((x, y, i) => {
		if (y < foot && Math.abs(x - shaft(y)) < half + 3) spearShape[i] = 1;
	});
	const shieldShape = Uint8Array.from(shield.z, (z, i) => (z >= 0 && i < plinth.top * W ? 1 : 0));
	// The figure is everywhere else above the slab, and a way behind the shield, where relief.ts carries her robe on
	const BEHIND = 150;
	const figureShape = new Uint8Array(N);
	each((x, y, i) => {
		const deep = onDisc(x, y) && (x > STATUE.shield.x || rim(x - BEHIND, y) < 0.03);
		// behind the spear she goes on only where there is cloth or arm on its far side too, not beside bare paper
		const beyond = [5, 9, 14].some(
			(by) =>
				piece.data[(y * W + Math.round(shaft(y) - half - by)) * piece.info.channels + 1] < 128,
		);
		const lone = (y < 255 && x < 180) || (Math.abs(x - shaft(y)) < half + 3 && !hand[i] && beyond);
		figureShape[i] = y >= plinth.top || owlShape[i] || fingers[i] || deep || lone ? 0 : 1;
	});

	// ---- the smooth volumes, and the folds pressed into them ----
	// (wide, so that the lines of the stone swing round her and do not zigzag from part to part)
	const volumes = [figure, spear, shield, owl].map((s, i) => blur(carryOn(s.z), [13, 5, 7, 8][i]));
	// where the engraver laid more ink than around, the stone lies deeper
	const near = blur(ink, 7);
	const wide = blur(ink, 22);
	const fold = (i) => Math.max(-18, Math.min(18, 55 * (near[i] - wide[i])));
	const depths = volumes.map((v) => Float32Array.from(v));
	each((x, y, i) => {
		// face, head and hands keep their smooth skin
		const skin = clamp((y - 300) / 60) * Math.max(clamp((x - 150) / 40), clamp((y - 360) / 40));
		depths[0][i] -= fold(i) * skin;
		depths[3][i] -= 0.4 * fold(i);
	});

	const grey = (z) => Float32Array.from(z, (v) => (v + STATUE.zero) / STATUE.step);
	const shapes = [figureShape, spearShape, shieldShape, owlShape];
	const outlines = shapes.map((s) => Float32Array.from(s, (v) => v * 255));
	await write(
		'athena-depth',
		[...depths.map(grey), ...outlines, ...volumes.map(grey)],
		b,
		STATUE.map,
	);
	if (preview) await look(depths, shapes, b);
}

await athena();
