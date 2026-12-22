import { STARS } from '../core/stars';
import { PLATES } from './plates';

// The sea of the crossing (live.ts draws the plates into it). It is water and not a picture: long waves run through a
// surface that is seen in perspective, and an engraver's lines follow them, wide in the troughs and none on the crests.
// Behind Poseidon the last wave rises, higher than the window, and its face is the ink the next picture is printed on.

/** The nearest and the farthest water, and the distance of the last wave, in heights of the eye above the sea. */
const NEAR = 4.4;
const FAR = 90;
const LAST = 12.5;
/** Columns and rows of the net, and the rows of the crest that breaks over the last wave. */
const NET = [130, 215] as const;
const LIP = 24;
/** How high the crest is when the wave stands. */
const CREST = 3.9;

const VERTEX = `#version 300 es
precision highp float;
in vec2 at; // from left to right, and the distance; below zero the breaking crest, from its root at -1 to its claws at -2
uniform vec4 uView; // how wide and how high one unit at a distance of one is, the horizon, half the window at that distance
uniform vec4 uGreat; // the last wave: height, distance, how far it leans over, half its depth
uniform float uTime, uSwell;
out vec2 vRest;
out vec3 vAt, vNormal;
out vec4 vWave; // height among the waves, height on the last wave from 0 to 1, side of it (behind it is positive), way down the breaking crest
const vec4 WAVES[6] = vec4[6]( // direction, length, height
	vec4(.42, -.91, 5.3, .19), vec4(-.31, -.95, 3.4, .125), vec4(.75, -.66, 2.3, .085),
	vec4(-.62, -.78, 1.55, .05), vec4(.12, -.99, 1.02, .03), vec4(.9, -.43, .74, .018));
vec3 water(vec2 rest, out vec4 wave){
	vec3 p = vec3(rest.x, 0., rest.y);
	float high = 0., most = 0., swell = mix(.62, uSwell, smoothstep(5.5, 10., rest.y)) * (1. - .5 * smoothstep(20., 60., rest.y));
	for(int i = 0; i < 6; i++){
		vec4 w = WAVES[i];
		// Far away the net is too coarse for the short ones
		float k = 6.2832 / w.z, a = w.w * swell * smoothstep(.04, .12, w.z / rest.y), turn = dot(w.xy, rest) * k - uTime * sqrt(k) * .9 + float(i) * 1.7;
		p.xz += w.xy * a * cos(turn);
		high += a * sin(turn);
		most += a;
	}
	float line = uGreat.y + .5 * sin(rest.x * .33 + .6) + .22 * sin(rest.x * .87 + 2.);
	float s = (rest.y - line) / uGreat.w, crest = exp(-s * s * (s < 0. ? 1. : .5));
	float tall = uGreat.x * (1. + .05 * sin(rest.x * .42 + 1.) + .025 * sin(rest.x * 1.1 + uTime * .3));
	p.y = high * (1. - .6 * crest) + tall * crest;
	p.z -= min(uGreat.z, uGreat.z * uGreat.x * .3) * crest * crest * crest * crest;
	wave = vec4(high / most, crest * smoothstep(0., 1.6, uGreat.x), s, 0.);
	return p;
}
// The crest is an engraving that hangs over the wave like cloth: its clouds stand above it, its claws reach down in front
vec3 crest(float x, float v, float size, out vec4 wave){
	float line = uGreat.y + .5 * sin(x * .33 + .6) + .22 * sin(x * .87 + 2.);
	vec3 p = water(vec2(x, line), wave);
	float hang = max(0., v - .3), away = p.z;
	p.y += size * (.36 - v * (.93 + .1 * sin(x * .8 + 1.3)));
	p.x += size * .05 * hang * sin(uTime * .9 + x * 1.3);
	// It stands in front of the wave, but looks no larger for it: high above the eye it would be drawn up and off the wave
	p.z -= .7;
	p.xy = vec2(0., 1.) + (p.xy - vec2(0., 1.)) * p.z / away;
	wave.w = 1.;
	return p;
}
void main(){
	vec4 none;
	vec3 p, side, back;
	if(at.y < 0.){
		float size = ${CREST.toFixed(1)} * smoothstep(0., 3.8, uGreat.x);
		p = crest((at.x * 2. - 1.) * (uView.w * uGreat.y * 1.1 + 1.), -1. - at.y, size, vWave);
		side = vec3(1., 0., 0.);
		back = vec3(0., 0., 1.);
		vRest = vec2(p.x * ${(PLATES.crest[1] / PLATES.crest[0] / CREST).toFixed(4)} + .37, -1. - at.y);
	} else {
		vec2 rest = vec2((at.x * 2. - 1.) * (uView.w * at.y * 1.12 + 1.), at.y);
		float d = .01 * at.y;
		p = water(rest, vWave);
		side = water(rest + vec2(d, 0.), none) - p;
		back = water(rest + vec2(0., d), none) - p;
		vRest = rest;
	}
	vNormal = cross(back, side);
	vAt = p;
	float far = max(p.z, .6);
	gl_Position = vec4(p.x * uView.x, (p.y - 1.) * uView.y + uView.z * far, 1.0101 * far - 1.0101, far);
}`;

const FRAGMENT = `#version 300 es
precision highp float;
in vec2 vRest;
in vec3 vAt, vNormal;
in vec4 vWave;
uniform vec3 uInk, uPaper;
uniform float uLine, uNight, uTime;
uniform vec2 uSky; // height of the canvas, and its pixels to a pixel of the page
uniform sampler2D uCrest;
uniform vec4 uGreat;
out vec4 color;
${STARS}
vec2 hash(vec2 p){ p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3))); return fract(sin(p) * 43758.5453); }
float noise(float x){ float i = floor(x), f = x - i; return mix(hash(vec2(i, 3.)).x, hash(vec2(i + 1., 3.)).x, f * f * (3. - 2. * f)); }
// Lines across way, as wide as the shade is deep and always about as far apart on the screen: where they spread, a new
// one grows between every two
float hatch(float way, float light){
	float per = 1. / max(length(vec2(dFdx(way), dFdy(way))), 1e-5), level = log2(per / uLine), many = exp2(floor(level)), more = smoothstep(0., 1., fract(level));
	float q = way * many, near = many * (1. + more) / per;
	float g = mix(abs(fract(q) - .5), abs(fract(q * 2.) - .5), more) * 2., bare = light * 1.14 - .07;
	// No line is thinner than a hair: before that it closes
	float drawn = smoothstep(-near * 1.5, near * 1.5, bare - g) * smoothstep(.5, 1.1, bare / near);
	return max(drawn, 1. - smoothstep(.5, 1.1, (1. - bare) / near));
}
void main(){
	if(vWave.w > .5){
		vec2 s = texture(uCrest, vRest).ra;
		// While the wave is low the engraving is pressed flat, and its lines must not run into a grey
		s = clamp((s - .5) * mix(5., 1., smoothstep(.8, 3., uGreat.x)) + .5, 0., 1.);
		if(s.y < .02) discard;
		color = vec4(mix(uInk, uPaper, clamp((s.x - .04) / .95, 0., 1.)) * s.y, s.y);
		return;
	}
	vec3 n = normalize(vNormal), eye = normalize(vec3(0., 1., 0.) - vAt);
	float face = dot(n, eye), high = vWave.x, wall = vWave.y;
	// The light stands high on the left, behind the waves: their faces lie in the shade, their crests and backs are bare
	float light = dot(n, normalize(vec3(-.5, .62, .6)));
	float far = smoothstep(16., 50., vAt.z);
	float swell = mix(.16 + .95 * smoothstep(-.15, .95, light * .75 + high * .85), .66, far) * (1. - .3 * uNight);
	// At the lower edge it all turns into the ink of the next picture
	swell -= 1.2 * uNight * smoothstep(8., 5.6, vAt.z);
	float way = vRest.y + .2 * sin(vRest.x * .8 + .5) + .09 * sin(vRest.x * 2.1 + vRest.y);
	float lines = hatch(way * 2., mix(swell, 1.05, smoothstep(.06, .2, wall)));
	// Up the wall of the last wave the lines follow the water that is drawn into it, with ribbons of light between them
	if(wall > .16 && vWave.z < .4){
		// The night comes down it from the crest
		float tall = vAt.y, stand = smoothstep(.16, .34, wall), night = smoothstep(0., .22, uNight * 1.5 - 1. + min(wall, 1.));
		float up = vRest.x + 1.05 * sin(tall * .62 + vRest.x * .35 - .6) + .3 * sin(tall * 1.5 + vRest.x * 1.3) + .25 * sin(vRest.x * 1.1);
		// Broad and narrow ribbons of light, that begin and end and are drawn up with the water
		float ribbon = noise(up * .8 + tall * .1) * .5 + noise(up * 2.7 + 5.) * .5, run = noise(tall * .42 - uTime * .14 + up * .55);
		float tone = .05 + .55 * smoothstep(.95, .2, wall) * (.25 + 1.1 * ribbon) + .6 * smoothstep(.46, .74, ribbon * .62 + run * .38) * smoothstep(1.1, .62, wall);
		lines = min(lines, hatch(up * 2., mix(1.05, tone * (1. - .85 * night), stand)));
		// and turns the wave into the sky
		if(night > .6 && wall > .36) lines = max(lines, smoothstep(.6, 1., night) * smoothstep(.36, .41, wall) * stars(vec2(gl_FragCoord.x, uSky.x - gl_FragCoord.y), uSky.y, uSky.x, vec3(0.), vec2(1., uTime)));
	}
	// The outline of every wave
	lines = min(lines, max(far, smoothstep(0., min(.2, fwidth(face) * 1.6), face - .015)));
	color = vec4(mix(uInk, uPaper, lines), 1.);
}`;

export interface Water {
	/** The engraving of the breaking crest. */
	crest: WebGLTexture | null;
	/** All measures in pixels of the canvas: its size, the hundredth of the scene, and the horizon from the top. */
	draw(view: {
		w: number;
		h: number;
		/** Pixels of the canvas to a pixel of the page. */
		px: number;
		unit: number;
		horizon: number;
		line: number;
		time: number;
		/** From 0, when the scene comes to stand, to 1, when it is let go. */
		way: number;
	}): void;
	/** How deep in the picture something lies that is so far away. */
	depth(distance: number): number;
}

const LENS = 90;
const ease = (from: number, to: number, x: number) => {
	const t = Math.min(1, Math.max(0, (x - from) / (to - from)));
	return t * t * (3 - 2 * t);
};

/** The two shaders of the sea. */
export const WATER = [VERTEX, FRAGMENT] as const;

export function water(
	gl: WebGL2RenderingContext,
	program: WebGLProgram,
	ink: readonly number[],
	paper: number,
): Water {
	const [columns, rows] = NET;
	const net = gl.createVertexArray();
	gl.bindVertexArray(net);
	// The rows lie closer the nearer the water is, and closest where the last wave rises
	const near = Math.floor(rows * 0.3);
	const wall = Math.floor(rows * 0.45);
	const rest = rows - near - wall;
	const between = (from: number, to: number, n: number) =>
		Array.from({ length: n }, (_, i) => from * (to / from) ** (i / n));
	const distances = [
		...between(NEAR, LAST - 3.4, near),
		...between(LAST - 3.4, LAST + 3, wall),
		...between(LAST + 3, FAR, rest),
		FAR,
	];
	const crest = Array.from({ length: LIP + 1 }, (_, i) => -1 - i / LIP);
	const all = [...distances, ...crest];
	const knots = new Float32Array((columns + 1) * all.length * 2);
	const mesh = new Uint16Array(columns * (rows + LIP) * 6);
	let k = 0;
	let m = 0;
	all.forEach((distance, y) => {
		for (let x = 0; x <= columns; x++) {
			knots[k++] = x / columns;
			knots[k++] = distance;
			if (x === columns || y === rows || y === all.length - 1) continue;
			const a = y * (columns + 1) + x;
			const b = a + columns + 1;
			for (const knot of [a, a + 1, b, a + 1, b + 1, b]) mesh[m++] = knot;
		}
	});
	gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
	gl.bufferData(gl.ARRAY_BUFFER, knots, gl.STATIC_DRAW);
	gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
	gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, mesh, gl.STATIC_DRAW);
	const at = gl.getAttribLocation(program, 'at');
	gl.enableVertexAttribArray(at);
	gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
	gl.bindVertexArray(null);
	const u = (name: string) => gl.getUniformLocation(program, name);
	const spots = {
		view: u('uView'),
		great: u('uGreat'),
		time: u('uTime'),
		swell: u('uSwell'),
		line: u('uLine'),
		night: u('uNight'),
		sky: u('uSky'),
	};
	gl.useProgram(program);
	gl.uniform3f(u('uInk'), ink[0] as number, ink[1] as number, ink[2] as number);
	gl.uniform3f(u('uPaper'), paper, paper, paper);

	return {
		crest: null,
		draw({ w, h, px, unit, horizon, line, time, way }) {
			const lens = LENS * unit;
			gl.useProgram(program);
			gl.bindVertexArray(net);
			gl.enable(gl.DEPTH_TEST);
			gl.uniform4f(spots.view, (2 * lens) / w, (2 * lens) / h, 1 - (2 * horizon) / h, w / 2 / lens);
			// High enough to stand over the upper edge of the canvas
			const top = 1 + (horizon / lens) * LAST * 1.12;
			gl.uniform4f(spots.great, top * ease(0.14, 0.82, way) ** 1.45, LAST, 2.4, 2.1);
			gl.bindTexture(gl.TEXTURE_2D, this.crest);
			gl.uniform1f(spots.time, time);
			gl.uniform1f(spots.swell, 1 + 0.6 * ease(0, 0.5, way));
			gl.uniform1f(spots.line, line);
			gl.uniform1f(spots.night, ease(0.72, 0.97, way));
			gl.uniform2f(spots.sky, h, px);
			const breaks = this.crest ? mesh.length : columns * rows * 6;
			gl.drawElements(gl.TRIANGLES, breaks, gl.UNSIGNED_SHORT, 0);
			gl.bindVertexArray(null);
		},
		depth: (distance) => 1.0101 - 1.0101 / distance,
	};
}
