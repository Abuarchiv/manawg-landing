// What scripts/depths.mjs carves with: an engraving cut from the art sheet, shapes to paint on it and surfaces that
// shapes are blown up into.

import { createRequire } from 'node:module';
import path from 'node:path';
import { ART } from '../src/components/landing/show/sheets.ts';

const require = createRequire(import.meta.url);
export const sharp = createRequire(require.resolve('next/package.json'))('sharp');
export const root = path.join(import.meta.dirname, '..');

export const clamp = (v) => Math.min(1, Math.max(0, v));
/** A half circle from the edge of a shape (0) to its full height, reached `reach` pixels in. */
const round = (d, reach) => Math.sqrt(1 - (1 - clamp(d / reach)) ** 2);

/** A bench for one engraving: the piece of the sheet named art, worked at the size given. */
export async function bench(art, size) {
	const [W, H] = size;
	const N = W * H;
	const each = (fn) => {
		for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i++) fn(x, y, i);
	};
	// ---- the engraving ----
	const sheet = sharp(path.join(root, 'public/show/figures.avif'));
	const { width, height } = await sheet.metadata();
	const [l, t, w, h] = ART[art];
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
							lay(
								y * W + x,
								base + Math.min(deep, half * flat) * Math.sqrt(Math.max(0, 1 - u * u)),
							);
					}
				}
			},
			plane(shape, depth) {
				each((x, y, i) => shape[i] && lay(i, depth(x, y)));
			},
		};
	}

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

	return { W, H, N, piece, ink, each, polygon, surface, blur, carryOn };
}

/** The map: grey panels side by side, so many to a row, written small to public/show. */
export async function write(name, panels, { W, H }, { width, height, layers }) {
	const panel = async (values) =>
		sharp(Buffer.from(Uint8Array.from(values, (v) => Math.round(Math.min(255, Math.max(0, v))))), {
			raw: { width: W, height: H, channels: 1 },
		})
			.resize(width, height, { fit: 'fill' })
			.png()
			.toBuffer();
	const map = sharp({
		create: {
			width: width * layers,
			height: height * Math.ceil(panels.length / layers),
			channels: 3,
			background: '#000',
		},
	}).composite(
		await Promise.all(
			panels.map(async (values, i) => ({
				input: await panel(values),
				left: (i % layers) * width,
				top: Math.floor(i / layers) * height,
			})),
		),
	);
	const out = await sharp(await map.png().toBuffer())
		.toColourspace('b-w')
		.avif({ quality: 94, effort: 9, chromaSubsampling: '4:4:4' })
		.toFile(path.join(root, `public/show/${name}.avif`));
	process.stdout.write(
		`${name}.avif ${out.width}x${out.height} ${(out.size / 1024).toFixed(1)} KB\n`,
	);
}
