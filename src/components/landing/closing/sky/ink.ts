// The engraver's tools of the star chart: points and curves, lines that swell, and stars cut as in an old atlas.
// Everything is drawn on canvas 2D in the colour of the paper on the green of the night.

export type Pt = readonly [number, number];
export type Line = readonly Pt[];

export const PAPER = '#fcfcfc';
export const TAU = Math.PI * 2;

/** A seeded generator, so the sky is the same sky at every visit. */
export function rng(seed: number) {
	let s = seed >>> 0;
	return () => {
		s = (s + 0x6d2b79f5) >>> 0;
		let t = Math.imul(s ^ (s >>> 15), 1 | s);
		t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

/** A cubic curve as points. */
export function bez(a: Pt, b: Pt, c: Pt, d: Pt, n = 20): Line {
	return Array.from({ length: n + 1 }, (_, i) => {
		const t = i / n;
		const u = 1 - t;
		const k = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t] as const;
		return [
			k[0] * a[0] + k[1] * b[0] + k[2] * c[0] + k[3] * d[0],
			k[0] * a[1] + k[1] * b[1] + k[2] * c[1] + k[3] * d[1],
		] as const;
	});
}

/** An arc of an ellipse from angle a to angle b (clockwise on the screen for b > a). */
export function arc(cx: number, cy: number, rx: number, ry: number, a = 0, b = TAU): Line {
	const n = Math.max(6, Math.ceil((Math.abs(b - a) / TAU) * 48));
	return Array.from({ length: n + 1 }, (_, i) => {
		const t = a + ((b - a) * i) / n;
		return [cx + Math.cos(t) * rx, cy + Math.sin(t) * ry] as const;
	});
}

/** Draws the first part k (0..1) of a line. */
export function partial(c: CanvasRenderingContext2D, line: Line, k: number) {
	if (k <= 0) return;
	let total = 0;
	for (let i = 1; i < line.length; i++) total += dist(line[i - 1] as Pt, line[i] as Pt);
	let left = total * Math.min(1, k);
	c.beginPath();
	c.moveTo(...(line[0] as [number, number]));
	for (let i = 1; i < line.length && left > 0; i++) {
		const a = line[i - 1] as Pt;
		const b = line[i] as Pt;
		const d = dist(a, b);
		const t = d > left ? left / d : 1;
		c.lineTo(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t);
		left -= d;
	}
	c.stroke();
}

export const dist = (a: Pt, b: Pt) => Math.hypot(b[0] - a[0], b[1] - a[1]);

/** A stroke of the burin: nothing at its ends, w wide in the middle. Added to the current path. */
export function lens(c: CanvasRenderingContext2D, a: Pt, b: Pt, w: number) {
	const dx = b[0] - a[0];
	const dy = b[1] - a[1];
	const d = Math.hypot(dx, dy) || 1;
	const nx = (-dy / d) * w;
	const ny = (dx / d) * w;
	const mx = (a[0] + b[0]) / 2;
	const my = (a[1] + b[1]) / 2;
	c.moveTo(a[0], a[1]);
	c.quadraticCurveTo(mx + nx, my + ny, b[0], b[1]);
	c.quadraticCurveTo(mx - nx, my - ny, a[0], a[1]);
}

/** The pieces of the straight line at height y (in the turned frame) that lie inside the polygons, even-odd. */
function cuts(polys: readonly Line[], y: number): number[] {
	const xs: number[] = [];
	for (const p of polys) {
		for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
			const [x1, y1] = p[i] as Pt;
			const [x2, y2] = p[j] as Pt;
			if (y1 > y !== y2 > y) xs.push(x1 + ((y - y1) / (y2 - y1)) * (x2 - x1));
		}
	}
	return xs.sort((a, b) => a - b);
}

/** Parallel burin strokes inside the polygons, at an angle and a gap apart. weight gives the width of the stroke
 *  from where its middle lies (in the coordinates of the polygons); no width, no stroke. */
export function hatch(
	c: CanvasRenderingContext2D,
	polys: readonly Line[],
	angle: number,
	gap: number,
	weight: (x: number, y: number) => number,
) {
	const cos = Math.cos(angle);
	const sin = Math.sin(angle);
	const turned = polys.map((p) =>
		p.map(([x, y]) => [x * cos + y * sin, y * cos - x * sin] as const),
	);
	const ys = turned.flat().map((p) => p[1]);
	const top = Math.min(...ys);
	const bottom = Math.max(...ys);
	const back = (x: number, y: number): Pt => [x * cos - y * sin, x * sin + y * cos];
	c.beginPath();
	for (let y = top + gap / 2; y < bottom; y += gap) {
		const xs = cuts(turned, y);
		for (let i = 0; i + 1 < xs.length; i += 2) {
			const a = xs[i] as number;
			const b = xs[i + 1] as number;
			const m = back((a + b) / 2, y);
			const w = weight(m[0], m[1]);
			if (w > 0.04) lens(c, back(a, y), back(b, y), w);
		}
	}
	c.fill();
}

/** A star as engravers cut it: rays whose one flank is filled and whose other stays open. points rays of length r,
 *  as many short ones between them, and for the brightest a fine ring. */
export function star(
	c: CanvasRenderingContext2D,
	x: number,
	y: number,
	r: number,
	points: number,
	turn = 0,
	ring = false,
) {
	const tip = (i: number, len: number): Pt => {
		const a = turn - Math.PI / 2 + (i * TAU) / (points * 2);
		return [x + Math.cos(a) * len, y + Math.sin(a) * len];
	};
	const inner = r * (points > 4 ? 0.22 : 0.18);
	c.lineWidth = Math.max(0.5, r * 0.035);
	// Every other tip is a short one
	for (const [odd, len] of [
		[1, r * 0.56],
		[0, r],
	] as const) {
		for (let i = odd; i < points * 2; i += 2) {
			const t = tip(i, len);
			const left = tip(i - 1, inner);
			const right = tip(i + 1, inner);
			c.beginPath();
			c.moveTo(x, y);
			c.lineTo(...(left as [number, number]));
			c.lineTo(...(t as [number, number]));
			c.closePath();
			c.fill();
			c.beginPath();
			c.moveTo(...(left as [number, number]));
			c.lineTo(...(t as [number, number]));
			c.lineTo(...(right as [number, number]));
			c.stroke();
		}
	}
	if (ring) {
		c.lineWidth = 0.7;
		c.beginPath();
		c.arc(x, y, r * 0.5, 0, TAU);
		c.stroke();
	}
}
