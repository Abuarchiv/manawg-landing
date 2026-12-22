/** How far every point is from the nearest one that is set, in pixels, near enough: two sweeps over the picture. The
 *  outermost points only count as set or not. */
function away(set: Uint8Array, w: number, h: number) {
	const far = new Float32Array(w * h).fill(1e6);
	for (let i = 0; i < far.length; i++) if (set[i]) far[i] = 0;
	const at = (i: number) => far[i] as number;
	const sweep = (step: 1 | -1) => {
		const up = step * w;
		for (let y = 1; y < h - 1; y++) {
			const row = (step > 0 ? y : h - 1 - y) * w;
			for (let x = 1; x < w - 1; x++) {
				const i = row + (step > 0 ? x : w - 1 - x);
				const straight = Math.min(at(i - step), at(i - up)) + 1;
				const across = Math.min(at(i - up - step), at(i - up + step)) + 1.41;
				far[i] = Math.min(at(i), straight, across);
			}
		}
	};
	sweep(1);
	sweep(-1);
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
