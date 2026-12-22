// Carves the depth of the two engravings that turn on the column and writes them to public/show:
//   node scripts/depths.mjs [folder for preview pictures]
// athena-depth.avif is one grey picture of four panels by two: the depth of the figure, the spear, the shield and the
// owl of the statue, from the back to the front, and under each the outline that says where that layer is.
// hermes-depth.avif is one panel. Depth is painted part by part (a robe is a rounded column, a shield a dished disc, an
// arm a rod that comes forward), and the folds of the garments are pressed in where the engraver laid his shadows.
// Every depth is carried on beyond its outline, so that the net laid over it (relief.ts) is never torn at an edge.

import path from 'node:path';
import { HERMES, STATUE, shieldConic } from '../src/components/landing/show/carved.ts';
import { bench, clamp, sharp, write } from './carve.mjs';

const preview = process.argv[2];
/** Pictures to look at before a map is used: the depth, and the same under a lamp from the upper left. */
async function show(name, depths, shapes, { W, H, N, piece, each }) {
	const shown = new Float32Array(N);
	depths.forEach((z, k) => {
		each((_x, _y, i) => {
			if (shapes[k][i] && piece.data[i * piece.info.channels + 1] > 127) shown[i] = z[i];
		});
	});
	const grey = (values, file) =>
		sharp(Buffer.from(Uint8Array.from(values, (v) => Math.min(255, Math.max(0, v)))), {
			raw: { width: W, height: H, channels: 1 },
		})
			.png()
			.toFile(path.join(preview, file));
	await grey(shown, `${name}-depth.png`);
	const lit = new Uint8Array(N);
	each((x, y, i) => {
		const gx = (shown[y * W + Math.min(W - 1, x + 2)] - shown[y * W + Math.max(0, x - 2)]) / 4;
		const gy = (shown[Math.min(H - 1, y + 2) * W + x] - shown[Math.max(0, y - 2) * W + x]) / 4;
		const n = Math.hypot(gx, gy, 1);
		const light = (0.42 * gx + 0.5 * gy + 0.757) / n;
		lit[i] = shown[i] ? 40 + 215 * clamp(light) : 0;
	});
	await grey(lit, `${name}-lit.png`);
}

// ---- the statue ----
async function athena() {
	const b = await bench('statue', STATUE.size);
	const { W, H, N, piece, ink, each, polygon, surface, blur, carryOn } = b;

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
	const spearShape = Uint8Array.from(spear.z, (z, i) =>
		z >= 0 && !hand[i] && !owlShape[i] ? 1 : 0,
	);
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

	// The folds: where the engraver laid more ink than around, the stone lies deeper
	const near = blur(ink, 6);
	const wide = blur(ink, 24);
	const carved = blur(carryOn(figure.z), 6);
	each((x, y, i) => {
		// head and hand keep their smooth skin; no step where that begins
		const skin =
			0.3 +
			0.7 * Math.min(clamp((y - 290) / 60), Math.max(clamp((600 - x) / 40), clamp((660 - y) / 40)));
		// nothing of her lies further back than a hand's breadth behind the middle
		carved[i] = Math.max(24, carved[i] - 32 * (near[i] - wide[i]) * skin);
	});
	const shieldDeep = blur(carryOn(shield.z), 2);
	each((x, y, i) => {
		if (rim(x, y) < -0.25) shieldDeep[i] -= 20 * (near[i] - wide[i]);
	});

	const feathers = blur(carryOn(owl.z), 3);
	each((_x, _y, i) => {
		feathers[i] -= 16 * (near[i] - wide[i]);
	});
	const depths = [carved, blur(carryOn(spear.z), 3), shieldDeep, feathers];
	const shapes = [figureShape, spearShape, shieldShape, owlShape];
	const outlines = shapes.map((s) => Float32Array.from(s, (v) => v * 255));
	await write('athena-depth', [...depths, ...outlines], b, STATUE.map);
	if (preview) await show('athena', depths, shapes, b);
}

// ---- Hermes ----
async function hermes() {
	const b = await bench('bote', HERMES.size);
	const { N, ink, each, polygon, surface, blur, carryOn } = b;
	const z = surface();
	// his cloak, far behind, waving
	// biome-ignore format: outlines read better as runs of points
	z.cushion(
		polygon(
			[240, 215], [300, 130], [420, 98], [560, 130], [720, 96], [900, 130], [1050, 215], [1200, 215],
			[1340, 250], [1350, 320], [1100, 440], [800, 480], [690, 545], [500, 520], [455, 425],
			[340, 420], [280, 350], [140, 390], [200, 310], [300, 265], [350, 195],
		),
		20, 24, 60,
	);
	// the chest and the hips, and the cloth round them
	z.rod([
		[1400, 380, 70, 80],
		[1230, 430, 80, 130],
		[1000, 590, 74, 125],
		[830, 660, 66, 110],
	]);
	// biome-ignore format: outlines read better as runs of points
	z.cushion(
		polygon(
			[720, 540], [860, 455], [1000, 455], [1100, 500], [1120, 660], [1060, 740], [930, 790],
			[850, 770], [900, 700], [720, 620],
		),
		90, 45, 70,
	);
	// neck, head and the winged hat
	z.rod([
		[1420, 350, 100, 62],
		[1500, 270, 108, 66],
	]);
	z.ball(1500, 240, 100, 105, 90, 75);
	z.ball(1470, 155, 160, 55, 100, 62);
	z.ball(1355, 90, 140, 80, 84, 26);
	// the leg that trails behind the other, and the one in front
	z.rod([
		[760, 600, 60, 82],
		[520, 655, 48, 56],
		[230, 690, 40, 38],
		[30, 790, 36, 26],
	]);
	z.rod([
		[860, 690, 92, 90],
		[620, 790, 110, 62],
		[350, 890, 104, 40],
		[175, 1020, 100, 32],
	]);
	z.ball(255, 585, 55, 75, 46, 20); // the wings at his heels
	z.ball(300, 825, 60, 75, 108, 20);
	// the arm that lies back over the cloak
	z.rod([
		[1270, 320, 112, 62],
		[1010, 365, 116, 45],
		[780, 420, 118, 32],
		[640, 490, 114, 36],
	]);
	// the arm stretched out with the scroll, nearest of all
	z.rod([
		[1400, 370, 116, 66],
		[1540, 540, 150, 52],
		[1700, 500, 172, 36],
		[1780, 450, 180, 40],
	]);
	z.rod([
		[1705, 585, 168, 44],
		[1860, 320, 186, 40],
	]);

	const near = blur(ink, 7);
	const wide = blur(ink, 28);
	const deep = blur(carryOn(z.z), 8);
	each((x, y, i) => {
		const face = Math.hypot(
			(x - HERMES.calm[0].x) / HERMES.calm[0].rx,
			(y - HERMES.calm[0].y) / HERMES.calm[0].ry,
		);
		const skin = 0.25 + 0.75 * clamp((face - 0.7) / 0.7);
		deep[i] = Math.max(10, deep[i] - 36 * (near[i] - wide[i]) * skin);
	});
	await write('hermes-depth', [deep], b, HERMES.map);
	if (preview) await show('hermes', [deep], [new Uint8Array(N).fill(1)], b);
}

await athena();
await hermes();
