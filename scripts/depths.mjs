// Carves the statue of Athena, which turns on the column, and writes it to public/show:
//   node scripts/depths.mjs
// athena-depth.avif is one grey picture of two panels by three: the figure with spear and owl, and the shield in front
// of it; in the first row their depth with the folds pressed in, under it the outline that says where each layer is,
// and under that the smooth volume that the light falls on. She is built part by part (the robe a round column, the
// head an egg, the shield a dished disc well in front of her, an arm a rod that comes forward), and every depth is
// carried on beyond its outline, so that the net laid over it (relief.ts) is never torn at an edge.
// athena-lines.bin holds the strokes that shade her (scripts/hatch.mjs).

import { writeFile } from 'node:fs/promises';
import path from 'node:path';
import { clamp } from '../src/components/landing/core/math.ts';
import { STATUE, shieldConic } from '../src/components/landing/show/carved.ts';
import { bench, root, write } from './carve.mjs';
import { hatch } from './hatch.mjs';

const smooth = (t) => t * t * (3 - 2 * t);

async function athena() {
	const b = await bench('statue', STATUE.size);
	const { W, H, N, ink, each, polygon, surface, blur, carryOn } = b;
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
			[612, 592, 95, 34],
			[655, 690, 138, 28],
			[695, 730, 162, 26],
		],
		1,
	);
	figure.ball(392, 397, 58, 57, 105, 35); // the head of Medusa on her breast
	// her feet
	figure.ball(455, 1318, 62, 26, 110, 40);
	figure.ball(548, 1322, 42, 20, 100, 36);

	// ---- the spear beside her: a layer of its own would need her drawn behind it, so it is part of her ----
	const { x: sx, y: sy, slope, foot, half, z: staff } = STATUE.spear;
	const shaft = (y) => sx + (y - sy) * slope;
	/** 1 at the spear, fading to 0 a hand's breadth from it. */
	const atStaff = (x, y) =>
		smooth(1 - clamp((Math.abs(x - shaft(y)) - half - 4) / 60)) *
		smooth(clamp((foot + 60 - y) / 60));

	// ---- what stands in front of her ----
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
		const lean = 146 - 0.26 * (x - STATUE.shield.x); // leaning on her knee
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
	shield.cushion(fingers, 158, 22, 18);

	// biome-ignore format: outlines read better as runs of points
	const owlShape = polygon(
		[128, 1105], [165, 1108], [182, 1121], [192, 1140], [196, 1156], [187, 1172], [183, 1181], [188, 1201],
		[185, 1222], [173, 1247], [165, 1258], [165, 1310], [175, 1320], [175, 1334], [75, 1335], [50, 1343],
		[8, 1352], [0, 1345], [0, 1320], [6, 1296], [12, 1275], [30, 1230], [52, 1188], [72, 1170],
		[78, 1160], [76, 1138], [84, 1118], [104, 1104],
	);
	const owl = surface();
	owl.cushion(owlShape, 42, 22, 40);
	owl.ball(137, 1143, 56, 44, 45, 34);

	// ---- outlines ----
	const shieldShape = Uint8Array.from(shield.z, (z, i) => (z >= 0 && i < plinth.top * W ? 1 : 0));
	// The figure is everywhere else above the slab, and a way behind the shield, where her robe goes on
	const BEHIND = 150;
	const figureShape = new Uint8Array(N);
	each((x, y, i) => {
		const deep = onDisc(x, y) && (x > STATUE.shield.x || rim(x - BEHIND, y) < 0.03);
		figureShape[i] = y >= plinth.top || fingers[i] || deep ? 0 : 1;
	});

	// ---- the smooth volumes, and the folds pressed into them ----
	// (wide, so that the light swings round her and does not flicker from part to part)
	const volumes = [figure, shield].map((s, i) => blur(carryOn(s.z), [13, 7][i]));
	// where the engraver laid more ink than around, the stone lies deeper
	const near = blur(ink, 7);
	const wide = blur(ink, 22);
	const fold = (i) => Math.max(-18, Math.min(18, 55 * (near[i] - wide[i])));
	const depths = volumes.map((v) => Float32Array.from(v));
	// the owl and the spear stand out of the figure, and what is round them comes forward with them
	const front = blur(carryOn(owl.z), 9);
	const nearOwl = blur(Float32Array.from(owlShape), 34);
	each((x, y, i) => {
		// face, head and hands keep their smooth skin
		const skin = clamp((y - 300) / 60) * Math.max(clamp((x - 150) / 40), clamp((y - 360) / 40));
		depths[0][i] -= fold(i) * skin * (1 - atStaff(x, y));
		for (const z of [volumes[0], depths[0]]) {
			z[i] += (staff - z[i]) * atStaff(x, y);
			z[i] += (front[i] - z[i]) * smooth(clamp(nearOwl[i] * 2.4));
		}
	});

	// behind the shield her robe goes on as far forward as it stands at the shield's edge, not round and away: as she
	// turns, what comes into view there is cloth in shadow and no hole
	for (let y = STATUE.boxes[1][1] + 130; y < plinth.top; y++) {
		let edge = 0;
		while (edge < W && !onDisc(edge, y)) edge++;
		if (edge === W) continue;
		for (const z of [volumes[0], depths[0]]) {
			const held = z[y * W + edge - 24];
			for (let x = edge - 24; x < W; x++) z[y * W + x] = Math.max(z[y * W + x], held);
		}
	}

	const grey = (z) => Float32Array.from(z, (v) => (v + STATUE.zero) / STATUE.step);
	const outlines = [figureShape, shieldShape].map((s) => Float32Array.from(s, (v) => v * 255));
	await write(
		'athena-depth',
		[...depths.map(grey), ...outlines, ...volumes.map(grey)],
		b,
		STATUE.map,
	);
	const strokes = hatch(b);
	await writeFile(path.join(root, 'public/show/athena-lines.bin'), Buffer.from(strokes.buffer));
	process.stdout.write(`athena-lines.bin ${strokes.length / 10} strokes\n`);
}

await athena();
