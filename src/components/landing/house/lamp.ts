// The night house in WebGL2, all of it white on ink. In the dark it is nothing but outlines. Light swells the line,
// as a burin does that is pressed harder: the bold strokes come first, then the fine ones, until the whole engraving
// stands there. A lit room is full of it, and the oil lamp carries it along. One canvas over the house draws all of
// it; House.tsx says where the lights stand.

/** Where a light stands (pixels of the canvas, from its top left corner), how far it reaches and which way it
 *  trails behind while it moves. */
export interface Light {
	x: number;
	y: number;
	r: number;
	lx: number;
	ly: number;
}

/** The plate inside the canvas, in pixels: left, top, width, height; the dark rooms and the two lights. */
export interface Frame {
	plate: readonly [number, number, number, number];
	/** 1 is lit, 0 dark, one value per room. */
	levels: Float32Array;
	lamp: Light;
	hearth: Light;
	/** Pixels of the canvas per CSS pixel: the measure of the burin. */
	px: number;
	/** Seconds, for the breathing of the flames. */
	t: number;
}

type Point = readonly [number, number];
const outline = (points: string) =>
	points.split(' ').map((p) => p.split(',').map(Number) as unknown as Point);

/** The rooms in percent of the plate, in the order in which their light goes out: the point its light draws back to,
 *  and the outline, traced along pillars, capitals and beams. */
export const ROOMS: readonly { light: Point; walls: readonly Point[] }[] = [
	// bath; the woman who scrubs its floor kneels half in front of the pillar, and the light goes round her back
	{
		light: [72, 68],
		walls: outline(
			'63.5,60 85.2,60 85.2,71 85.7,71.5 86.5,72.5 86.9,73.5 87.4,75.6 87.4,76.8 87.9,77.9 88.9,79.3 88.8,79.7 85.2,80 82,80.6 70,80.6 64.2,79.4 64.1,77.4 63.5,76.9',
		),
	},
	// store
	{
		light: [74, 52],
		walls: outline('64,43.2 84.8,43.2 84.8,44.3 85.2,45.4 85.2,58.9 63.5,58.9 63.5,45.4 64,44.3'),
	},
	// courtyard, its fig tree in front of the beam
	{
		light: [45, 62],
		walls: outline(
			'39.9,41.8 44.6,41.8 45.2,41 46.6,41.7 47.3,41 48.1,40.6 49,41 50.8,40.9 50.2,41.8 57.1,41.8 57.1,43.1 60.4,43.1 60.4,44.3 60.7,45.4 60.7,74 39.9,74 39.2,73.4 39.2,45.6 39.8,44',
		),
	},
	// dining room
	{
		light: [67, 33],
		walls: outline(
			'56.4,19 84.3,19 85.2,20.2 85.4,22 85.4,40.7 55.2,40.7 55.2,21.4 55.5,20.6 56.4,19.8',
		),
	},
	// loggia
	{
		light: [46, 28],
		walls: outline(
			'40.8,19 52,19 52.4,20.2 52.9,21.6 52.9,34.9 39.6,34.9 39.6,21.6 40.1,20.4 40.8,19.8',
		),
	},
	// stairs
	{
		light: [34, 55],
		walls: outline(
			'31.2,44 36.4,44 36.4,45.6 36.9,46.8 36.9,73 36.5,74.6 31,74.6 30.7,73.4 30.7,46.4 31.2,45',
		),
	},
	// bedroom
	{
		light: [30, 32],
		walls: outline(
			'13.8,20 36.6,20 36.6,22 37.1,23.4 37.1,40.4 36.6,41.7 14,41.7 12.6,40.8 12.6,22.6 13.2,21.8',
		),
	},
	// kitchen
	{
		light: [15.6, 61],
		walls: outline(
			'10.2,44 27.7,44 27.7,45 28.1,46.6 28.1,73.6 27.4,75.3 18.6,75.4 16.2,75.4 16,74.2 10.2,73',
		),
	},
];

const VERT = `#version 300 es
void main() {
	vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
	gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;

const FRAG = `#version 300 es
precision highp float;
uniform sampler2D uFull, uLine, uRooms; // the whole engraving, its outlines, the number of the room
uniform vec4 uPlate;
uniform float uHigh, uPx, uT;
uniform float uLevel[8];
uniform vec2 uSource[8];
uniform float uReach[8];
uniform vec3 uLamp, uHearth; // x, y, radius
uniform vec2 uLean;
out vec4 o;

const vec3 PAPER = vec3(0.988);

// how much of a pixel of the plate is white: it lies on its own ground of ink
float white(vec4 c) { return clamp((c.r - 0.04) / 0.94, 0.0, 1.0) * c.a; }

// The light of a flame on a pixel, 1 at the flame and 0 far out; its edge wavers
float glow(vec2 p, vec3 light, float seed) {
	if (light.z < 1.0) return 0.0;
	vec2 v = p - light.xy;
	float a = atan(v.y, v.x);
	float r = light.z * (1.0 + 0.03 * sin(uT * 5.3 + seed) + 0.025 * sin(uT * 8.7 + a * 3.0) + 0.03 * sin(a * 5.0 - uT * 1.7));
	return 1.0 - smoothstep(0.45, 1.55, length(v) / r);
}

// The flame itself, a leaf that sways and trails behind where it is carried: below 0 is inside
float leaf(vec2 v, float r) {
	float tall = r * 0.14;
	float h = clamp(-v.y / tall, -0.3, 1.0);
	float sway = h * h * tall * (0.1 * sin(uT * 4.1) + 0.05 * sin(uT * 9.7) + 0.45 * uLean.x);
	float wide = tall * 0.24 * sqrt(max(0.0, (h + 0.3) / 0.55)) * pow(max(0.0, 1.0 - h), 0.8) * 1.3;
	return max(abs(v.x - sway) - wide, max(-v.y - tall, v.y - 0.3 * tall));
}

void main() {
	vec2 p = vec2(gl_FragCoord.x, uHigh - gl_FragCoord.y);
	vec2 uv = (p - uPlate.xy) / uPlate.zw;
	float on = step(0.0, min(min(uv.x, uv.y), min(1.0 - uv.x, 1.0 - uv.y)));
	float full = white(texture(uFull, uv)) * on;
	float line = texture(uLine, uv).a * on;

	// The rooms that are still lit; their light draws back to its source
	float lit = 0.0;
	vec4 map = texture(uRooms, uv);
	int room = int(map.r * 255.0 / 25.0 + 0.5) - 1;
	if (on > 0.5 && room >= 0 && map.a > 0.5) {
		float far = length((uv - uSource[room]) * vec2(1.5, 1.0)) / uReach[room];
		float reach = uLevel[room] * 1.5;
		lit = (1.0 - smoothstep(reach - 0.5, reach, far)) * step(0.001, uLevel[room]);
	}
	lit = max(lit, max(glow(p, uLamp, 1.0), glow(p, uHearth, 4.0)));

	float press = smoothstep(0.96 * (1.0 - lit), 1.0, full) * smoothstep(0.0, 0.3, lit);
	float ink = max(line, press);
	if (uLamp.z > 1.0) {
		float d = leaf(p - uLamp.xy, uLamp.z);
		// ink round the flame, and paper within
		ink *= smoothstep(1.0 * uPx, 3.0 * uPx, d);
		ink = max(ink, 1.0 - smoothstep(-0.5, 0.5, d));
	}
	o = vec4(PAPER * ink, ink);
}`;

const SIZE = [1440, 960] as const;

/** Every room filled with its number, so the shader knows which light a pixel belongs to. */
function roomMap(): HTMLCanvasElement {
	const map = document.createElement('canvas');
	[map.width, map.height] = SIZE;
	const c = map.getContext('2d') as CanvasRenderingContext2D;
	ROOMS.forEach(({ walls }, i) => {
		c.fillStyle = `rgb(${(i + 1) * 25} 0 0)`;
		c.beginPath();
		for (const [x, y] of walls) c.lineTo((x / 100) * SIZE[0], (y / 100) * SIZE[1]);
		c.fill();
	});
	return map;
}

/** Sets up the canvas with the two printings of the house. Returns null where WebGL2 is missing. */
export async function createLamp(canvas: HTMLCanvasElement, full: ImageBitmap, line: ImageBitmap) {
	const gl = canvas.getContext('webgl2', { antialias: false, preserveDrawingBuffer: true });
	if (!gl) return null;
	const program = gl.createProgram();
	for (const [type, source] of [
		[gl.VERTEX_SHADER, VERT],
		[gl.FRAGMENT_SHADER, FRAG],
	] as const) {
		const shader = gl.createShader(type) as WebGLShader;
		gl.shaderSource(shader, source);
		gl.compileShader(shader);
		gl.attachShader(program, shader);
	}
	gl.linkProgram(program);
	if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
	gl.useProgram(program);
	const at = (name: string) => gl.getUniformLocation(program, name);

	const texture = (unit: number, image: TexImageSource, exact: boolean) => {
		gl.activeTexture(gl.TEXTURE0 + unit);
		gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
		gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, exact ? gl.NEAREST : gl.LINEAR);
		if (!exact) gl.generateMipmap(gl.TEXTURE_2D);
		const min = exact ? gl.NEAREST : gl.LINEAR_MIPMAP_LINEAR;
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, min);
	};
	// one printing to a frame: each is twenty million bytes to hand over
	const next = () => new Promise((done) => requestAnimationFrame(done));
	await next();
	texture(0, full, false);
	await next();
	texture(1, line, false);
	await next();
	texture(2, roomMap(), true);
	gl.uniform1i(at('uFull'), 0);
	gl.uniform1i(at('uLine'), 1);
	gl.uniform1i(at('uRooms'), 2);
	gl.uniform2fv(
		at('uSource'),
		ROOMS.flatMap(({ light: [x, y] }) => [x / 100, y / 100]),
	);
	// The farthest corner of each room from its source, in heights of the plate
	gl.uniform1fv(
		at('uReach'),
		ROOMS.map(({ light: [x, y], walls }) =>
			Math.max(...walls.map(([wx, wy]) => Math.hypot(((wx - x) * 1.5) / 100, (wy - y) / 100))),
		),
	);
	const u = {
		plate: at('uPlate'),
		high: at('uHigh'),
		px: at('uPx'),
		t: at('uT'),
		level: at('uLevel'),
		lamp: at('uLamp'),
		hearth: at('uHearth'),
		lean: at('uLean'),
	};

	// Only the flames move between two scrolls, so only their surroundings are drawn again
	let last: number[] | null = null;
	const bounds = ({ lamp, hearth }: Frame) => {
		const boxes = [
			[lamp, 1.8],
			[hearth, 1.8],
		] as const;
		const on = boxes.filter(([l]) => l.r >= 1);
		if (!on.length) return null;
		return [
			Math.min(...on.map(([l, k]) => l.x - l.r * k)),
			Math.min(...on.map(([l, k]) => l.y - l.r * k)),
			Math.max(...on.map(([l, k]) => l.x + l.r * k)),
			Math.max(...on.map(([l, k]) => l.y + l.r * k)),
		];
	};

	return {
		draw(f: Frame, all: boolean) {
			const { width, height } = canvas;
			gl.viewport(0, 0, width, height);
			const now = bounds(f);
			if (all) gl.disable(gl.SCISSOR_TEST);
			else {
				const boxes = [now, last].filter((b) => b !== null);
				if (!boxes.length) return;
				const x0 = Math.floor(Math.min(...boxes.map((b) => b[0] as number)));
				const y0 = Math.floor(Math.min(...boxes.map((b) => b[1] as number)));
				const x1 = Math.ceil(Math.max(...boxes.map((b) => b[2] as number)));
				const y1 = Math.ceil(Math.max(...boxes.map((b) => b[3] as number)));
				gl.enable(gl.SCISSOR_TEST);
				gl.scissor(x0, height - y1, x1 - x0, y1 - y0);
			}
			last = now;
			gl.uniform4f(u.plate, ...(f.plate as [number, number, number, number]));
			gl.uniform1f(u.high, height);
			gl.uniform1f(u.px, f.px);
			gl.uniform1f(u.t, f.t % 600);
			gl.uniform1fv(u.level, f.levels);
			gl.uniform3f(u.lamp, f.lamp.x, f.lamp.y, f.lamp.r);
			gl.uniform3f(u.hearth, f.hearth.x, f.hearth.y, f.hearth.r);
			gl.uniform2f(u.lean, f.lamp.lx, f.lamp.ly);
			gl.drawArrays(gl.TRIANGLES, 0, 3);
		},
		destroy() {
			gl.getExtension('WEBGL_lose_context')?.loseContext();
		},
	};
}
