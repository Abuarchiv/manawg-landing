/** The plate's outline with the hollows inside it closed, a little wider than the lines, in the colour of the night. */
export function silhouette(canvas: HTMLCanvasElement, img: HTMLImageElement, ground: string) {
	// Small is enough for an edge that only meets hairlines, and quick to flood
	const w = 640;
	const h = Math.round((w * img.naturalHeight) / img.naturalWidth);
	canvas.width = w;
	canvas.height = h;
	const c = canvas.getContext('2d', { willReadFrequently: true });
	if (!c) return;
	const margin = 8.5;
	// The plate is scaled down once; the copies that widen it are taken from that
	const small = document.createElement('canvas');
	small.width = w;
	small.height = h;
	small.getContext('2d', { willReadFrequently: true })?.drawImage(img, 0, 0, w, h);
	c.drawImage(small, 0, 0);
	for (let i = 0; i < 12; i++) {
		const a = (i / 12) * Math.PI * 2;
		c.drawImage(small, Math.cos(a) * margin, Math.sin(a) * margin);
	}
	const data = c.getImageData(0, 0, w, h);
	const solid = (i: number) => (data.data[i * 4 + 3] as number) > 40;
	// Flood the ground from the rim; whatever it does not reach belongs to the figure
	const outside = new Uint8Array(w * h);
	const queue = new Int32Array(w * h);
	let end = 0;
	const visit = (i: number) => {
		if (outside[i] || solid(i)) return;
		outside[i] = 1;
		queue[end++] = i;
	};
	for (let x = 0; x < w; x++) {
		visit(x);
		visit((h - 1) * w + x);
	}
	for (let y = 0; y < h; y++) {
		visit(y * w);
		visit(y * w + w - 1);
	}
	for (let k = 0; k < end; k++) {
		const i = queue[k] as number;
		if (i % w) visit(i - 1);
		if (i % w < w - 1) visit(i + 1);
		if (i >= w) visit(i - w);
		if (i < w * (h - 1)) visit(i + w);
	}
	for (let i = 0; i < w * h; i++) data.data[i * 4 + 3] = outside[i] ? 0 : 255;
	c.putImageData(data, 0, 0);
	c.globalCompositeOperation = 'source-in';
	c.fillStyle = ground;
	c.fillRect(0, 0, w, h);
}
