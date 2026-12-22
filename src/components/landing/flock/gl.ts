// Draws the swallows with WebGL 2. Each is a body with a forked tail and two wings cut from one engraving seen from
// above; the wings bend along their length as they beat, and a perspective eye sees the whole from any side. The
// plate holds two things only, one above the other: whether a point is ink or paper, and how far it is from the bird's
// outline, so that the edge and the paper line round it are as sharp at any size. Over a block of ink a bird is
// printed the other way round.

/** Floats of one bird as the caller writes them: place and span, heading, back, wing (see VERTEX). */
export const FLOATS = 16;
/** Most bands of ink. */
export const NIGHTS = 8;

/** The engraving in pixels, its middle, half its span, and where the wing leaves the body. */
const SHEET = [512, 348] as const;
const MID = 256;
const SPAN = 496;
const ROOT = 36;

const VERTEX = `#version 300 es
precision highp float;
layout(location=0) in vec3 at; // on the engraving (or a corner of the star), and which part: 0 body, 1 right wing, -1 left, 2 star
layout(location=1) in vec4 aPlace; // from the middle of the window (up is up), towards the eye; span
layout(location=2) in vec4 aAhead; // unit; then the pass: 0 the paper line round the bird, 1 the bird
layout(location=3) in vec4 aBack; // unit; then the radius of the star
layout(location=4) in vec4 aWing; // place in the beat, strength of the beat, sweep, spread of the tail
uniform vec2 uHalf;
uniform float uEye;
out vec2 vAt;
flat out float vPart, vPass;
// down quickly, up slowly, and the ends come after
float stroke(float c){ c=fract(c); return c<.4 ? cos(3.14159*c/.4) : -cos(3.14159*(c-.4)/.6); }
float lift(float c){ c=fract(c); return c>.4 ? sin(3.14159*(c-.4)/.6) : 0.; }
void main(){
	vAt = at.xy; vPart = at.z; vPass = aAhead.w;
	vec3 p;
	if(at.z > 1.5){
		p = aPlace.xyz + vec3(at.xy * aBack.w, 0.);
	} else {
		float ahead = (130. - at.y) / ${SPAN}., out_ = (at.x - ${MID}.) / ${SPAN}., up = 0.;
		if(at.z == 0.) out_ *= 1. + aWing.w * smoothstep(-.06, -.4, ahead);
		else {
			const float root = ${ROOT}. / ${SPAN}.;
			float side = at.z, far = max(abs(out_) - root, 0.), s = far / (.5 - root), c = aWing.x;
			float reach = min(abs(out_), root), height = 0.;
			for(int k = 0; k < 5; k++){
				float sk = s * (float(k) + .5) / 5.;
				float a = .09 + aWing.y * (stroke(c - .16 * sk) * .72 + .1) * (.4 + .85 * sk);
				float len = far / 5. * (1. - .16 * aWing.y * lift(c - .16 * sk) * sk);
				reach += cos(a) * len; height += sin(a) * len;
			}
			// drawn back towards the tip: always a little, in the up stroke and in a dive far more
			ahead -= s * s * (.2 * aWing.z + .13 * aWing.y * lift(c - .16 * s));
			out_ = side * reach; up = height;
		}
		vec3 f = aAhead.xyz, u = aBack.xyz, r = cross(f, u);
		p = aPlace.xyz + aPlace.w * (f * ahead + r * out_ + u * up);
	}
	gl_Position = vec4(p.x / uHalf.x, p.y / uHalf.y, 0., (uEye - p.z) / uEye);
}`;

const FRAGMENT = `#version 300 es
precision highp float;
in vec2 vAt;
flat in float vPart, vPass;
uniform sampler2D uArt;
uniform float uDpr, uHigh;
uniform vec2 uNight[${NIGHTS}]; uniform int uNights;
uniform vec3 uCircle; // the night that spreads through the house: middle and radius
out vec4 color;
const vec3 INK = vec3(10., 105., 56.) / 255.;
const vec3 PAPER = vec3(252.) / 255.;
void main(){
	vec2 px = vec2(gl_FragCoord.x, uHigh - gl_FragCoord.y) / uDpr;
	bool night = uCircle.z > 0. && distance(px, uCircle.xy) < uCircle.z;
	for(int i = 0; i < uNights; i++) night = night || (px.y >= uNight[i].x && px.y < uNight[i].y);
	float cover; vec3 ink;
	if(vPart > 1.5){
		// an engraved star: four long rays and four short ones
		vec2 q = vAt, t = vec2(q.x + q.y, q.y - q.x) * .7071;
		float d = max(1. - sqrt(abs(q.x)) - sqrt(abs(q.y)), max(.74 - sqrt(abs(t.x)) - sqrt(abs(t.y)), .17 - length(q)));
		cover = clamp(d / max(fwidth(d), 1e-4) + .6, 0., 1.);
		ink = night ? PAPER : INK;
	} else {
		vec2 uv = vAt / vec2(${SHEET[0]}., ${SHEET[1] * 2}.);
		float tone = texture(uArt, uv, -.7).r;
		float d = (texture(uArt, uv + vec2(0., .5), -.4).r * 255. - 128.) / 4.; // pixels of the engraving, outwards negative
		float texel = max(.7071 * length(vec2(length(dFdx(vAt)), length(dFdy(vAt)))), 1e-3); // of them to one of the canvas
		if(vPass < .5){
			float line = min(1.25 * uDpr * texel, 27.);
			cover = clamp((d + line) / texel + .5, 0., 1.) * step(-31., d);
			ink = night ? INK : PAPER;
		} else {
			// the thinnest streamers of the tail keep their thickness of a hair
			cover = clamp(d / texel + .8, 0., 1.);
			// small birds keep only their boldest paper, or they would look pierced; a white bird takes more lines
			float cut = (night ? .4 : .47) + .09 * smoothstep(3.5, 9., texel);
			float light = clamp((tone - cut) / max(fwidth(tone), 1e-3) + .5, 0., 1.) * clamp(d / texel - .7, 0., 1.);
			ink = mix(INK, PAPER, night ? 1. - light : light);
		}
	}
	color = vec4(ink * cover, cover);
}`;

/** The body as a strip along its length, each wing as a strip along its span: columns of (half width or distance,
 *  upper edge, lower edge) on the engraving, with room round the bird for its paper line. */
const BODY: readonly (readonly [y: number, half: number])[] = [
	[-16, 40],
	[70, 40],
	[130, 40],
	[170, 40],
	[170, 76],
	[230, 76],
	[290, 76],
	[362, 76],
];
const WING: readonly (readonly [out: number, top: number, foot: number])[] = [
	[ROOT, 48, 172],
	[58, 46, 176],
	[84, 48, 173],
	[112, 52, 167],
	[146, 60, 161],
	[182, 70, 155],
	[218, 77, 147],
	[262, 82, 140],
];

function mesh() {
	const points: number[] = [];
	const corners: number[] = [];
	const strip = (rows: readonly (readonly [number, number, number])[], part: number) => {
		const first = points.length / 3;
		for (const [ax, ay, bx] of rows) points.push(ax, ay, part, bx, ay, part);
		for (let i = 0; i < rows.length - 1; i++) {
			const a = first + i * 2;
			corners.push(a, a + 1, a + 2, a + 2, a + 1, a + 3);
		}
	};
	strip(
		BODY.map(([y, half]) => [MID - half, y, MID + half] as const),
		0,
	);
	for (const side of [-1, 1]) {
		const first = points.length / 3;
		for (const [out, top, foot] of WING)
			points.push(MID + side * out, top, side, MID + side * out, foot, side);
		for (let i = 0; i < WING.length - 1; i++) {
			const a = first + i * 2;
			corners.push(a, a + 1, a + 2, a + 2, a + 1, a + 3);
		}
	}
	const star = points.length / 3;
	points.push(-1, -1, 2, 1, -1, 2, -1, 1, 2, 1, 1, 2);
	corners.push(star, star + 1, star + 2, star + 2, star + 1, star + 3);
	return { points: new Float32Array(points), corners: new Uint16Array(corners) };
}

export interface Ground {
	/** Bands of ink: top and foot in the window. */
	night: Float32Array;
	nights: number;
	/** Middle and radius of the spreading night; radius 0: none. */
	circle: Float32Array;
}

/** far: distance of the eye from the page. */
export function renderer(canvas: HTMLCanvasElement, plate: ImageBitmap, most: number, far: number) {
	const gl = canvas.getContext('webgl2', {
		antialias: false,
		depth: false,
		premultipliedAlpha: true,
	});
	if (!gl) return null;
	const program = gl.createProgram();
	for (const [type, source] of [
		[gl.VERTEX_SHADER, VERTEX],
		[gl.FRAGMENT_SHADER, FRAGMENT],
	] as const) {
		const shader = gl.createShader(type) as WebGLShader;
		gl.shaderSource(shader, source);
		gl.compileShader(shader);
		gl.attachShader(program, shader);
	}
	gl.linkProgram(program);
	if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
		if (!gl.isContextLost()) console.error(gl.getProgramInfoLog(program));
		return null;
	}
	gl.useProgram(program);
	const u = (name: string) => gl.getUniformLocation(program, name);
	const half = u('uHalf');
	const eye = u('uEye');
	const dpr = u('uDpr');
	const high = u('uHigh');
	const night = u('uNight');
	const nights = u('uNights');
	const circle = u('uCircle');

	const { points, corners } = mesh();
	gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
	gl.bufferData(gl.ARRAY_BUFFER, points, gl.STATIC_DRAW);
	gl.enableVertexAttribArray(0);
	gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
	gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
	gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, corners, gl.STATIC_DRAW);
	// Each bird twice in a row, its paper line first: it lies on those drawn before it and under its own ink
	const flights = gl.createBuffer();
	gl.bindBuffer(gl.ARRAY_BUFFER, flights);
	gl.bufferData(gl.ARRAY_BUFFER, most * 2 * FLOATS * 4, gl.DYNAMIC_DRAW);
	for (let i = 0; i < 4; i++) {
		gl.enableVertexAttribArray(i + 1);
		gl.vertexAttribPointer(i + 1, 4, gl.FLOAT, false, FLOATS * 4, i * 16);
		gl.vertexAttribDivisor(i + 1, 1);
	}

	gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
	gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, plate);
	gl.generateMipmap(gl.TEXTURE_2D);
	gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
	gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
	gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
	gl.enable(gl.BLEND);
	gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

	return {
		/** data: 2 × count records of FLOATS; w and h: the window in CSS pixels; ratio: canvas pixels to one of those. */
		draw(data: Float32Array, count: number, w: number, h: number, ratio: number, ground: Ground) {
			const width = Math.round(w * ratio);
			const height = Math.round(h * ratio);
			if (canvas.width !== width || canvas.height !== height) {
				canvas.width = width;
				canvas.height = height;
			}
			gl.viewport(0, 0, width, height);
			gl.clear(gl.COLOR_BUFFER_BIT);
			if (!count) return;
			gl.uniform2f(half, w / 2, h / 2);
			gl.uniform1f(eye, far);
			gl.uniform1f(dpr, ratio);
			gl.uniform1f(high, height);
			gl.uniform2fv(night, ground.night);
			gl.uniform1i(nights, ground.nights);
			gl.uniform3fv(circle, ground.circle);
			gl.bufferSubData(gl.ARRAY_BUFFER, 0, data, 0, count * 2 * FLOATS);
			gl.drawElementsInstanced(gl.TRIANGLES, corners.length, gl.UNSIGNED_SHORT, 0, count * 2);
		},
		clear() {
			gl.clear(gl.COLOR_BUFFER_BIT);
		},
		dispose() {
			gl.getExtension('WEBGL_lose_context')?.loseContext();
		},
	};
}
