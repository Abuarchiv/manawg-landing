// How far every point round a figure lies from it, as a small picture. The rays end short of the clouds, the
// mountain and the god by it, as an engraver leaves a margin round a figure.

/** Width of a field in texels; a value of 255 is 255 / STEP texels or more away. */
const WIDE = 256;
export const STEP = 8;

export interface Field {
	data: Uint8Array;
	width: number;
	height: number;
}

export function field(picture: ImageBitmap | HTMLImageElement): Field {
	const canvas = document.createElement('canvas');
	const width = WIDE;
	const height = Math.round((WIDE * picture.height) / picture.width);
	canvas.width = width;
	canvas.height = height;
	const pen = canvas.getContext('2d', {
		willReadFrequently: true,
	}) as CanvasRenderingContext2D;
	pen.drawImage(picture, 0, 0, width, height);
	const { data: pixels } = pen.getImageData(0, 0, width, height);
	const data = new Uint8Array(width * height);
	// Thin strokes drawn into the air (the sun behind the temple) average out here and get no margin
	for (let i = 0; i < data.length; i++) data[i] = (pixels[i * 4 + 3] as number) > 128 ? 0 : 255;
	// Two passes over the picture, each carrying the distance on from the neighbours already seen
	const take = (i: number, x: number, y: number, far: number) => {
		if (x < 0 || y < 0 || x >= width || y >= height) return;
		const near = (data[y * width + x] as number) + far;
		if (near < (data[i] as number)) data[i] = near;
	};
	for (const way of [1, -1])
		for (let n = 0; n < data.length; n++) {
			const i = way > 0 ? n : data.length - 1 - n;
			const x = i % width;
			const y = (i - x) / width;
			take(i, x - way, y, STEP);
			take(i, x, y - way, STEP);
			take(i, x - way, y - way, STEP * 1.4);
			take(i, x + way, y - way, STEP * 1.4);
		}
	return { data, width, height };
}
