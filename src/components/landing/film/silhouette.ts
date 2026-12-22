/** How far every point is from the nearest one that is set, in pixels, near enough: two sweeps over the picture. */
function away(set: Uint8Array, w: number, h: number) {
	const far = new Float32Array(w * h);
	for (let i = 0; i < far.length; i++) far[i] = set[i] ? 0 : 1e6;
	const sweep = (from: number, to: number, step: 1 | -1) => {
		for (let i = from; i !== to; i += step) {
			const x = i % w;
			let d = far[i] as number;
			for (const [dx, dy, cost] of [
				[-step, 0, 1],
				[0, -step, 1],
				[-step, -step, 1.41],
				[step, -step, 1.41],
			] as const) {
				const n = i + dy * w + dx;
				if (x + dx >= 0 && x + dx < w && n >= 0 && n < far.length)
					d = Math.min(d, (far[n] as number) + cost);
			}
			far[i] = d;
		}
	};
	sweep(0, far.length, 1);
	sweep(far.length - 1, -1, -1);
	return far;
}

/** The plate's outline, a little wider than its lines, in the colour of the night. The hollows inside it are closed,
 *  and so are the narrow gaps between its limbs, where whatever lies behind would show in splinters. */
export function silhouette(canvas: HTMLCanvasElement, img: HTMLImageElement, ground: string) {
	const c = canvas.getContext('2d', { willReadFrequently: true });
	if (!c) return;
	const [margin, gap] = [8.5, 46];
	// Small is enough for an edge that only meets hairlines, and quick to flood. There is room all round it, so that
	// a limb near the edge of the plate has a rim like any other
	const width = 640;
	const height = Math.round((width * img.naturalHeight) / img.naturalWidth);
	const w = width + 2 * gap;
	const h = height + 2 * gap;
	canvas.width = w;
	canvas.height = h;
	c.drawImage(img, gap, gap, width, height);
	const data = c.getImageData(0, 0, w, h);
	const drawn = new Uint8Array(w * h);
	for (let i = 0; i < drawn.length; i++) drawn[i] = (data.data[i * 4 + 3] as number) > 40 ? 1 : 0;
	const far = away(drawn, w, h);
	// Flood the ground from a corner, no nearer than half a gap; what it does not reach belongs to the figure
	const outside = new Uint8Array(w * h);
	const queue = new Int32Array(w * h);
	let end = 0;
	const visit = (i: number) => {
		if (outside[i] || (far[i] as number) < gap / 2) return;
		outside[i] = 1;
		queue[end++] = i;
	};
	visit(0);
	for (let k = 0; k < end; k++) {
		const i = queue[k] as number;
		if (i % w) visit(i - 1);
		if (i % w < w - 1) visit(i + 1);
		if (i >= w) visit(i - w);
		if (i < w * (h - 1)) visit(i + w);
	}
	const open = away(outside, w, h);
	for (let i = 0; i < w * h; i++)
		data.data[i * 4 + 3] = (open[i] as number) > gap / 2 - margin ? 255 : 0;
	canvas.width = width;
	canvas.height = height;
	c.putImageData(data, -gap, -gap);
	c.globalCompositeOperation = 'source-in';
	c.fillStyle = ground;
	c.fillRect(0, 0, width, height);
}
