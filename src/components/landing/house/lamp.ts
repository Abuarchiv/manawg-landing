// The night house in WebGL2: the house in hairlines on the ink, the rooms that are still lit, and the light of an
// oil lamp. Light is paper here: where it falls, the day engraving shows, and its rim is cut with the burin, rays
// that thin out into the dark. One canvas over the house draws all of it; House.tsx says where the lights stand.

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
uniform sampler2D uDay, uNight, uRooms;
uniform vec4 uPlate;
uniform float uHigh, uPx, uT;
uniform float uLevel[8];
uniform vec2 uSource[8];
uniform float uReach[8];
uniform vec4 uLamp, uHearth; // x, y, radius, unused
uniform vec2 uLean;
out vec4 o;

const vec3 PAPER = vec3(0.988);
const vec3 GREEN = vec3(0.039, 0.412, 0.220);
const float TAU = 6.2831853;

float hash(float n) { return fract(sin(n * 91.3458) * 47453.5453); }
// smooth noise round a circle of n knots
float ring(float a, float n, float seed) {
	float x = a * n;
	float i = floor(x);
	float f = fract(x);
	f = f * f * (3.0 - 2.0 * f);
	return mix(hash(mod(i, n) + seed), hash(mod(i + 1.0, n) + seed), f);
}

// One set of burin strokes round a light: n strokes, each a wedge that is w0 of its cell wide at r0 and runs
// out into a point after len. Returns how much of the pixel the stroke covers.
float strokes(float d, float a, float r0, float n, float len, float w0, float seed) {
	float x = a * n + seed;
	float id = mod(floor(x), n);
	float h = hash(id + seed * 7.0);
	float l = len * (0.45 + 0.75 * h * h) * (1.0 + 0.07 * sin(uT * (2.0 + 3.0 * hash(id + 3.0)) + h * TAU));
	float t = (d - r0) / l;
	if (t < -0.3 || t > 1.0) return 0.0;
	float arc = TAU * d / n;
	float half_ = 0.5 * w0 * pow(1.0 - clamp(t, 0.0, 1.0), 1.2) * arc;
	float off = abs(fract(x) - 0.5) * arc;
	return clamp(half_ - off + 0.5, 0.0, 1.0) * clamp(half_ * 3.0, 0.0, 1.0);
}

// The flame's light on a pixel: x, how far it shows the day; y, how much of a white stroke lies on the dark
vec2 flame(vec2 p, vec4 light, vec2 lean, float seed) {
	float r = light.z;
	if (r < 1.0) return vec2(0.0);
	vec2 v = p - light.xy;
	// a flame stands a little higher than it is wide
	v.y *= v.y < 0.0 ? 0.92 : 1.05;
	float d = length(v);
	if (d > r * 1.9) return vec2(0.0);
	float a = atan(v.y, v.x) / TAU + 0.5;
	// the whole rim breathes, leans in long tongues and trails behind a moving lamp
	float beat = uT * 2.4;
	float breathe = mix(ring(a, 9.0, seed + floor(beat)), ring(a, 9.0, seed + floor(beat) + 1.0), smoothstep(0.0, 1.0, fract(beat))) - 0.5;
	float tongue = ring(fract(a + uT * 0.011), 17.0, seed + 40.0);
	float trail = max(0.0, dot(v / max(d, 1.0), lean));
	float k = r * (1.0 + breathe * 0.045 + trail * 0.3);
	float r0 = k * 0.82;
	// the strokes keep their grain whatever the size of the light
	float n = max(36.0, floor(TAU * r0 / (7.0 * uPx)));
	// the heart, and around it level cuts that go round the flame and thin out, each ring a little unsteady
	float pitch = 4.2 * uPx;
	float wobble = (ring(a, 23.0, seed + 7.0) - 0.5) * pitch * 1.6;
	float u = (d - r0 + wobble) / pitch;
	float row = floor(u);
	float t = clamp((d - r0) / (k * 0.27), 0.0, 1.0);
	float gap = ring(fract(a + hash(row + seed) + uT * 0.006 * (hash(row) - 0.5)), 29.0, row * 3.0 + seed);
	float w = (1.0 - t) * 1.12 - smoothstep(0.62, 0.18, gap) * t * 1.3;
	float cut = clamp(w * pitch * 0.5 - abs(fract(u) - 0.5) * pitch + 0.5, 0.0, 1.0) * step(0.02, w);
	float heart = d < r0 ? 1.0 : cut * step(d, r0 + k * 0.27);
	// across them a glory of burin strokes, longer in the tongues
	float ray = strokes(d, a, k * 0.98, n, k * (0.16 + 0.6 * tongue * tongue + trail * 0.2), 0.3, seed + 0.31);
	ray = max(ray, strokes(d, a, k * 1.04, floor(n * 0.5), k * (0.1 + 0.3 * tongue), 0.2, seed + 0.8));
	ray *= smoothstep(k * 0.96, k * 1.04, d);
	// and a ring of loose flecks where it dies away
	float q = floor(n * 0.33);
	float x = a * q + seed * 3.0;
	float id = mod(floor(x), q);
	float at = k * (1.17 + 0.42 * hash(id + seed + 5.0) + 0.035 * sin(uT * 2.0 + id));
	float s = (d - at) / (k * 0.07 * (0.5 + hash(id + 9.0)));
	if (s > 0.0 && s < 1.0 && hash(id + 2.0) > 0.45) {
		float arc = TAU * d / q;
		float w = 1.5 * uPx * sin(s * 3.14159);
		ray = max(ray, clamp(w * 0.5 - abs(fract(x) - 0.5) * arc + 0.5, 0.0, 1.0));
	}
	return vec2(heart, ray);
}

void main() {
	vec2 p = vec2(gl_FragCoord.x, uHigh - gl_FragCoord.y);
	vec2 uv = (p - uPlate.xy) / uPlate.zw;
	bool on = uv.x >= 0.0 && uv.y >= 0.0 && uv.x <= 1.0 && uv.y <= 1.0;
	vec4 day = texture(uDay, uv);
	vec4 night = texture(uNight, uv);
	if (!on) { day = vec4(0.0); night = vec4(0.0); }

	// the rooms that are still lit; their light draws back to its source in level lines
	float lit = 0.0;
	vec4 map = texture(uRooms, uv);
	int room = int(map.r * 255.0 / 25.0 + 0.5) - 1;
	if (on && room >= 0 && map.a > 0.5) {
		float far = length((uv - uSource[room]) * vec2(1.5, 1.0)) / uReach[room];
		float w = clamp((uLevel[room] * 2.1 - far - 0.1) * 1.3, 0.0, 1.0);
		// no lamp fills a room: towards the corners the dark comes in between the lines
		w *= 1.0 - 0.72 * smoothstep(0.5, 1.02, far);
		float pitch = 5.0 * uPx;
		float line = abs(fract(p.y / pitch) - 0.5) * pitch;
		lit = w > 0.999 ? 1.0 : clamp(w * pitch * 0.5 - line + 0.5, 0.0, 1.0) * step(0.001, w);
	}

	vec2 lamp = flame(p, uLamp, uLean, 1.0);
	vec2 hearth = flame(p, uHearth, vec2(0.0), 4.0);
	lit = max(lit, max(lamp.x, hearth.x));
	float ray = max(lamp.y, hearth.y);

	// in the dark only the strong lines of the house remain; round a flame they swell to their full weight, ring by
	// ring, so that no edge of the light is a soft one
	float line = smoothstep(0.32, 1.0, night.a) * 0.36;
	vec4 near = uLamp.z > 1.0 ? uLamp : uHearth;
	if (uHearth.z > 1.0 && length(p - uHearth.xy) / uHearth.z < length(p - near.xy) / near.z) near = uHearth;
	if (near.z > 1.0) {
		float d = length(p - near.xy);
		float w = 1.0 - smoothstep(near.z, near.z * 1.9, d);
		float pitch = 4.2 * uPx;
		float cut = clamp(w * pitch * 0.5 - abs(fract(d / pitch) - 0.5) * pitch + 0.5, 0.0, 1.0) * step(0.02, w);
		line = mix(line, night.a, w > 0.999 ? 1.0 : cut);
	}

	vec3 white = mix(PAPER, day.rgb, day.a);
	vec3 dark = mix(night.rgb * line, PAPER, ray);
	float alpha = mix(line, 1.0, ray);
	o = vec4(mix(dark, white, lit), mix(alpha, 1.0, lit));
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
export async function createLamp(canvas: HTMLCanvasElement, day: ImageBitmap, night: ImageBitmap) {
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
	texture(0, day, false);
	await next();
	texture(1, night, false);
	await next();
	texture(2, roomMap(), true);
	gl.uniform1i(at('uDay'), 0);
	gl.uniform1i(at('uNight'), 1);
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
			[lamp, 2.2],
			[hearth, 2.5],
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
			gl.uniform4f(u.lamp, f.lamp.x, f.lamp.y, f.lamp.r, 0);
			gl.uniform4f(u.hearth, f.hearth.x, f.hearth.y, f.hearth.r, 0);
			gl.uniform2f(u.lean, f.lamp.lx, f.lamp.ly);
			gl.drawArrays(gl.TRIANGLES, 0, 3);
		},
		destroy() {
			gl.getExtension('WEBGL_lose_context')?.loseContext();
		},
	};
}
