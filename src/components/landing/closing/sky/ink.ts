// The engraver's tools of the star chart: strokes that swell, and stars cut as in an old atlas.
// Everything is drawn on canvas 2D in the colour of the paper on the green of the night.

export type Pt = readonly [number, number];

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
