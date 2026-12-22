// Life in the plates. A scene marked data-live draws its engravings a second time, on a fine net that the wind can
// move: cloaks, hair, sails and wings stir, the sea rolls and the ship rides on it. The lines stay as sharp as they
// were cut, because it is the net that bends and not the picture. How hard it blows is up to the visitor: a breath
// while the page stands, a gust while it is scrolled, and a hand passing over a plate pushes the lines aside. When
// nobody has stirred for a while, the wind lies down and nothing is drawn until someone does.
// Until the net is ready, without WebGL and with reduced motion, the pictures themselves stand there.

import { loop, onFrame } from '../core/loop';
import type { Plate } from './plates';
import { WATER, water } from './sea';
import { silhouette } from './silhouette';

/** Cloth held at x, y that reaches dx, dy to its free end. All in shares of the plate: within how far to either side it
 *  moves, and how far its end swings. Then how many waves run along it, and how fast. */
type Cloth = readonly [
	x: number,
	y: number,
	dx: number,
	dy: number,
	side: number,
	swing: number,
	waves: number,
	pace: number,
];
interface Life {
	cloth?: readonly Cloth[];
	/** Water: how far it rolls, how many waves it has, how fast they pass, and between which heights it comes to rest. */
	sea?: readonly [roll: number, waves: number, pace: number, still: number, free: number];
	/** Riding: how far it turns, in radians, round which point, and how far it rises. */
	ride?: readonly [turn: number, x: number, y: number, rise: number, pace: number];
	/** It hides what is engraved behind it (closing/Sky.tsx). */
	solid?: true;
	/** The wheel rolls, that many radians in a second. */
	roll?: number;
	/** How far away it is in a scene with a sea (sea.ts): nearer waves hide it. */
	far?: number;
	/** Its matte leaves a pale hem outside the drawn contour, which shows on ink: that share of the width is taken
	 *  off where the picture is not solid ink, except among the thin spikes round this point. */
	hem?: readonly [width: number, x: number, y: number];
}

const LIFE: Partial<Record<Plate, Life>> = {
	'opening-2': {
		cloth: [
			[0.42, 0.45, 0.1, 0.28, 0.06, 0.007, 0.9, 1.8],
			[0.68, 0.5, 0.07, 0.25, 0.06, 0.007, 0.9, 1.7],
			[0.87, 0.45, 0.07, 0.25, 0.06, 0.007, 0.9, 1.9],
			[0.91, 0.28, 0.06, 0.22, 0.04, 0.006, 0.9, 2.2],
		],
	},
	'opening-3': {
		ride: [0.035, 0.5, 0.47, 0.01, 0.7],
		cloth: [
			[0.86, 0.16, -0.12, 0.08, 0.1, 0.014, 0, 3],
			[0.82, 0.8, -0.14, 0.08, 0.1, 0.014, 0, 2.7],
		],
	},
	'opening-5': {
		cloth: [
			[0.55, 0.28, -0.45, -0.25, 0.2, 0.018, 0, 1.2],
			[0.5, 0.35, -0.42, 0.08, 0.12, 0.02, 1.1, 2],
			[0.5, 0.6, -0.42, 0.15, 0.14, 0.02, 1, 1.8],
			[0.88, 0.22, -0.12, 0.28, 0.1, 0.014, 0.9, 2.6],
		],
	},
	'opening-6': {
		cloth: [
			[0.5, 0, 0, 0.7, 0.4, 0.007, 0, 1],
			[0.1, 0.35, -0.06, 0.45, 0.08, 0.014, 0.9, 1.6],
			[0.83, 0.35, 0, 0.55, 0.08, 0.014, 0.9, 1.5],
		],
	},
	'opening-7': { cloth: [[0.49, 0.55, 0, -0.5, 0.3, 0.008, 0.15, 1.2]] },
	'opening-9': {
		ride: [0.014, 0.5, 0.5, 0.012, 1.1],
		cloth: [
			[0.42, 0.35, 0.5, -0.25, 0.3, 0.022, 0.1, 1.6],
			[0.7, 0.47, 0.27, 0.02, 0.12, 0.018, 1, 2.2],
			[0.19, 0.5, 0, 0.35, 0.08, 0.01, 0, 1.5],
			[0.37, 0.42, 0, 0.5, 0.1, 0.01, 0, 1.3],
		],
	},
	// It runs off the window, so it only rises: a turn would show where it is cut
	'opening-10': {
		ride: [0, 0, 0, 0.007, 0.8],
		sea: [0.006, 3, 1.3, 0.84, 0.97],
		cloth: [[0.7, 0.08, 0, 0.35, 0.3, 0.012, 0.5, 1.1]],
	},
	'opening-11': {
		ride: [0.02, 0.4, 0.5, 0.012, 1],
		cloth: [
			[0.5, 0.4, 0.45, -0.33, 0.2, 0.022, 0.1, 1.5],
			[0.35, 0.38, -0.32, -0.1, 0.12, 0.016, 0.1, 1.5],
			[0.25, 0.83, 0, 0.12, 0.08, 0.007, 0.8, 2.4],
		],
	},
	'opening-12': {
		cloth: [
			[0.94, 0.7, 0, -0.6, 0.07, 0.007, 0.1, 1.1],
			[0.82, 0.5, 0, -0.35, 0.06, 0.006, 0.1, 1.3],
		],
	},
	garden: {
		cloth: [
			[0.6, 0.33, 0.12, -0.06, 0.06, 0.007, 0, 1.6],
			[0.62, 0.32, 0.15, 0.02, 0.04, 0.009, 1, 2.2],
			[0.86, 0.41, 0.12, -0.04, 0.07, 0.008, 0, 1.6],
			[0.64, 0.55, 0, -0.13, 0.04, 0.005, 0.1, 1.1],
			[0.68, 0.7, 0, -0.1, 0.1, 0.006, 0.1, 1.3],
			[0, 0.02, 0.17, 0.02, 0.08, 0.009, 0.3, 1.4],
			[0.68, 0.8, 0.04, 0.1, 0.06, 0.006, 0.8, 1.8],
			[0.54, 0.78, 0, 0.12, 0.05, 0.005, 0.8, 1.7],
			[0.83, 0.78, 0.05, 0.12, 0.06, 0.006, 0.8, 1.9],
		],
	},
	ship: {
		far: 10,
		ride: [0.018, 0.5, 0.86, 0.007, 0.8],
		sea: [0.005, 5, 1.5, 0.76, 0.9],
		cloth: [
			[0.45, 0.12, 0.28, 0.24, 0.2, 0.013, 0.5, 1.1],
			[0.44, 0.07, -0.13, 0.04, 0.07, 0.008, 0.9, 2.4],
			[0.13, 0.44, -0.11, 0.05, 0.07, 0.008, 0.9, 2.2],
			[0.79, 0.5, -0.1, 0.08, 0.07, 0.007, 0.8, 2],
			[0.16, 0.13, -0.07, -0.05, 0.07, 0.007, 0, 2.6],
			[0.8, 0.13, -0.05, -0.06, 0.06, 0.006, 0, 3.1],
			[0.89, 0.23, -0.04, -0.06, 0.06, 0.006, 0, 2.8],
		],
	},
	poseidon: {
		far: 8,
		ride: [0.008, 0.5, 0.9, 0.005, 0.9],
		cloth: [
			[0.56, 0.36, 0.17, -0.09, 0.1, 0.016, 0.9, 1.8],
			[0.21, 0.4, 0.12, 0.03, 0.1, 0.01, 0.9, 2.2],
			[0.79, 0.4, -0.12, 0.03, 0.1, 0.01, 0.9, 2.3],
			[0.48, 0.22, -0.09, 0.02, 0.05, 0.007, 0.9, 2.2],
			[0.46, 0.5, -0.07, 0.22, 0.05, 0.005, 0.8, 1.6],
		],
	},
	dolphin: { ride: [0.09, 0.5, 0.5, 0.012, 1] },
	'wave-1': { sea: [0.0075, 4, 0.8, 0.98, 0.3] },
	'wave-2': { sea: [0.0085, 5, 1.1, 0.98, 0.2] },
	nike: {
		ride: [0.014, 0.5, 0.5, 0.012, 0.9],
		cloth: [
			[0.42, 0.42, -0.4, 0.1, 0.12, 0.022, 1.1, 2.1],
			[0.42, 0.66, -0.4, 0.07, 0.16, 0.024, 1, 1.8],
			[0.47, 0.27, -0.44, -0.16, 0.24, 0.02, 0, 1.2],
			[0.87, 0.19, -0.05, 0.16, 0.07, 0.012, 0.9, 2.6],
		],
	},
	wind: {
		ride: [0.01, 0.5, 0.5, 0.008, 0.7],
		cloth: [
			[0.36, 0.42, -0.36, 0.09, 0.19, 0.022, 1.1, 1.9],
			[0.44, 0.7, -0.22, 0.12, 0.12, 0.014, 0.9, 1.7],
			[0.5, 0.3, -0.33, -0.2, 0.22, 0.016, 0, 1.1],
			[0.7, 0.31, 0.3, -0.04, 0.12, 0.013, 1.5, 3],
			[0.66, 0.68, 0.32, -0.14, 0.09, 0.012, 1.3, 2.6],
			[0.62, 0.2, -0.09, 0.03, 0.08, 0.005, 0.8, 2.6],
		],
	},
	cloud: { sea: [0.006, 1.6, 0.5, 1.1, 0.2] },
	helios: {
		roll: 1.3,
		hem: [0.0016, 0.2551, 0.2072],
		ride: [0.012, 0.45, 0.8, 0.007, 1.5],
		cloth: [
			[0.21, 0.32, -0.2, 0.16, 0.22, 0.024, 1.1, 2.4],
			[0.55, 0.42, -0.1, 0.04, 0.09, 0.01, 1, 3],
			[0.5, 0.6, -0.15, 0.09, 0.08, 0.013, 1, 2.7],
			[0.68, 0.22, -0.1, 0.05, 0.08, 0.009, 1, 3.1],
			[0.18, 0.88, 0.72, 0, 0.13, 0.006, 1.6, 0.9],
		],
	},
	nyx: {
		cloth: [
			[0.37, 0.27, -0.25, -0.2, 0.17, 0.014, 0.1, 1.3],
			[0.62, 0.27, 0.26, -0.2, 0.17, 0.014, 0.1, 1.3],
			[0.49, 0.18, -0.12, -0.02, 0.07, 0.01, 0.9, 2.3],
			[0.43, 0.48, -0.13, 0.2, 0.13, 0.013, 0.9, 1.8],
			[0.5, 0.52, -0.05, 0.32, 0.1, 0.011, 0.9, 1.6],
			[0.31, 0.24, -0.02, 0.4, 0.13, 0.009, 0.7, 1.5],
			[0.69, 0.24, 0.02, 0.4, 0.13, 0.009, 0.7, 1.6],
			[0.1, 0.5, -0.09, -0.01, 0.06, 0.008, 1, 2.7],
			[0.9, 0.5, 0.09, 0.01, 0.06, 0.008, 1, 2.5],
		],
	},
	selene: {
		solid: true,
		ride: [0.013, 0.5, 0.7, 0.007, 1.4],
		cloth: [
			[0.53, 0.26, 0.4, -0.05, 0.27, 0.024, 1.1, 1.9],
			[0.5, 0.15, 0.11, 0.04, 0.07, 0.008, 1, 2.8],
			[0.68, 0.5, 0.2, 0.14, 0.11, 0.018, 1, 2.4],
			[0.335, 0.14, 0.07, -0.11, 0.05, 0.012, 0.9, 5],
			[0.55, 0.6, 0.12, 0.13, 0.13, 0.008, 0.9, 1.8],
			[0.2, 0.22, -0.1, -0.12, 0.09, 0.012, 0, 2.3],
			[0.2, 0.22, 0.09, -0.02, 0.05, 0.009, 0, 2.3],
			[0.31, 0.4, 0.09, 0, 0.09, 0.006, 1, 2.8],
		],
	},
	frieze: {
		cloth: [
			[0.049, 0.27, -0.034, 0.12, 0.03, 0.003, 1, 2.6],
			[0.07, 0.42, -0.055, 0.24, 0.03, 0.0035, 1, 1.9],
			[0.365, 0.56, -0.03, 0.28, 0.03, 0.003, 0.8, 1.8],
			[0.435, 0.56, -0.03, 0.28, 0.03, 0.003, 0.8, 1.7],
			[0.5, 0.38, -0.02, 0.24, 0.018, 0.0025, 0.8, 2],
			[0.612, 0.56, -0.03, 0.28, 0.03, 0.003, 0.8, 1.9],
			[0.69, 0.56, -0.03, 0.28, 0.03, 0.003, 0.8, 1.7],
			[0.785, 0.31, -0.05, 0.12, 0.026, 0.0035, 1, 2.3],
			[0.735, 0.55, -0.014, 0.26, 0.014, 0.0025, 0.9, 2.2],
		],
	},
	banquet: {
		cloth: [
			[0.33, 0.09, -0.04, -0.06, 0.04, 0.006, 0, 3],
			[0.67, 0.08, 0.045, -0.055, 0.04, 0.006, 0, 2.7],
			[0.5, 0.02, 0, 0.17, 0.17, 0.004, 0, 1.2],
			[0.5, 0.42, 0, 0.1, 0.07, 0.003, 0.8, 1.6],
			[0.5, 0.6, 0, 0.38, 0.16, 0.012, 0.12, 1.2],
			[0.86, 0.55, 0.07, 0.13, 0.05, 0.004, 0.6, 1.3],
		],
	},
	sandal: {
		ride: [0.01, 0.5, 0.6, 0.007, 0.9],
		cloth: [
			[0.71, 0.4, 0.25, -0.32, 0.24, 0.024, 0.12, 1.5],
			[0.25, 0.23, 0.08, -0.07, 0.06, 0.009, 0, 3],
			[0.36, 0.35, 0.03, -0.05, 0.03, 0.006, 0, 3.3],
			[0.14, 0.53, 0.065, 0.02, 0.05, 0.006, 0.9, 2.2],
			[0.6, 0.39, 0, 0.15, 0.05, 0.005, 0, 1.7],
			[0.23, 0.96, 0.7, -0.05, 0.06, 0.004, 1.4, 0.9],
		],
	},
	sphinx: {
		cloth: [
			[0.51, 0.13, 0.22, 0.08, 0.13, 0.009, 0, 1.2],
			[0.2, 0.55, -0.06, -0.24, 0.24, 0.007, 0.2, 1.3],
			[0.55, 0.42, 0.16, -0.04, 0.09, 0.006, 0.4, 1.5],
			[0.65, 0.61, 0.05, 0.13, 0.05, 0.006, 0.8, 2],
			[0.87, 0.82, 0.03, -0.21, 0.09, 0.006, 0.2, 1.6],
			[0.18, 0.86, 0, 0.09, 0.07, 0.005, 0.3, 1.4],
			[0.59, 0.89, 0, 0.09, 0.06, 0.005, 0.3, 1.3],
		],
	},
	lion: { cloth: [[0.2, 0.5, -0.04, -0.33, 0.2, 0.02, 0.4, 1.6]] },
	comet: { cloth: [[0.22, 0.65, 0.65, -0.45, 0.35, 0.016, 0.9, 2.4]] },
};

const CLOTHS = 9;
const VERTEX = `#version 300 es
precision highp float;
in vec2 at;
uniform vec4 uBox; // left, top, width and height in the canvas, from 0 to 1
uniform float uFlip, uRatio, uTime, uWind;
uniform vec4 uRide; uniform float uRidePace;
uniform vec4 uSea; uniform float uFree;
uniform vec4 uHold[${CLOTHS}], uSwing[${CLOTHS}];
uniform vec4 uHand; // where the hand is, and what it pushes, in shares of the canvas
uniform vec2 uReach; // how far the hand reaches there
uniform float uDeep;
out vec2 uv;
void main(){
	uv = at;
	vec2 grid = vec2(1., uRatio); // shares of the width, up and down as well
	vec2 p = at * grid, move = vec2(0.);
	for(int i = 0; i < ${CLOTHS}; i++){
		vec4 swing = uSwing[i];
		if(swing.x == 0.) continue;
		vec2 way = uHold[i].zw * grid, off = p - uHold[i].xy * grid;
		float reach = length(way);
		vec2 along = way / reach, across = vec2(-along.y, along.x);
		float s = dot(off, along) / reach, side = abs(dot(off, across)) / swing.x;
		float held = smoothstep(0., 1.1, s) * (1. - smoothstep(1.1, 1.7, s)) * (1. - smoothstep(.35, 1., side));
		float beat = s * swing.z * 6.283 - uTime * swing.w;
		// two waves that never meet at the same place twice; the end is drawn in where it swings out
		move += held * swing.y * (across * (sin(beat) + .4 * sin(beat * 1.7 + 1.3)) + along * .35 * cos(beat * 2.));
	}
	if(uSea.x > 0.){
		float free = clamp((at.y - uSea.w) / (uFree - uSea.w), 0., 1.);
		free *= free * (3. - 2. * free);
		float roll = at.x * uSea.y * 6.283 - uTime * uSea.z;
		move += free * uSea.x * vec2(cos(roll) + .3 * cos(roll * .53 + 2.), .8 * sin(roll) + .35 * sin(roll * .53 + 2.));
	}
	p += move * uWind;
	float turn = uRide.x * sin(uTime * uRidePace) * uWind;
	vec2 mid = uRide.yz * grid, r = p - mid;
	p = mid + vec2(r.x * cos(turn) - r.y * sin(turn), r.x * sin(turn) + r.y * cos(turn));
	p.y += uRide.w * uWind * sin(uTime * uRidePace * .83 + 1.1);
	vec2 q = p / grid;
	if(uFlip > 0.) q.x = 1. - q.x;
	q = uBox.xy + q * uBox.zw;
	vec2 near = (q - uHand.xy) / uReach;
	q += uHand.zw * exp(-dot(near, near));
	gl_Position = vec4(q.x * 2. - 1., 1. - q.y * 2., uDeep, 1.);
}`;
const FRAGMENT = `#version 300 es
precision highp float;
in vec2 uv;
uniform sampler2D uPlate;
uniform vec3 uInk, uPaper;
uniform float uSpin, uShape;
uniform vec3 uHem; // how far in shares of the width, and the point it spares
out vec4 color;
void main(){
	vec2 at = uv;
	if(uSpin > 0.){
		// The wheel of the sun's chariot: fourteen spokes, all printed from the one that stands clear, turn between
		// the hub and the rim and behind the cloud
		vec2 r = (uv - vec2(.197, .7833)) * vec2(1., uShape), right = (uv - vec2(.2393, .9096)) * vec2(1., uShape), left = (uv - vec2(.167, .905)) * vec2(1., uShape);
		float d = length(r), step = 6.28319 / 14.;
		if(d > .0182 && d < .0735 && uv.y < .8905 && min(length(right / vec2(.0395, .0278)), length(left / vec2(.028, .0125))) > 1.){
			float a = 2.258 + mod(atan(r.y, r.x) - uSpin - 2.258 + step * .5, step) - step * .5;
			at = vec2(.197, .7833) + d * vec2(cos(a), sin(a) / uShape);
		}
	}
	vec2 across = dFdx(uv) * .66, down = dFdy(uv) * .66;
	vec2 s = textureGrad(uPlate, at, across, down).ra;
	if(uHem.x > 0. && s.x > .2 && length((uv - uHem.yz) * vec2(1., uShape)) > .12)
		for(int i = 0; i < 8; i++){
			float a = float(i) * .785398;
			s.y = min(s.y, textureGrad(uPlate, at + uHem.x * vec2(cos(a), sin(a) / uShape), across, down).a);
		}
	color = vec4(mix(uInk, uPaper, clamp((s.x - .04) / .95, 0., 1.)) * s.y, s.y);
}`;

/** Fine enough for the cloaks of the procession, which is one very wide plate */
const NET = [160, 48] as const;
/** How long the wind blows on by itself, in milliseconds. */
const BREATH = 20_000;
const MOST_PIXELS = 8e6;
/** The green of the plates and the white in them. */
const INK = [10 / 255, 105 / 255, 56 / 255] as const;
const PAPER = 252 / 255;

interface Sheet {
	img: HTMLImageElement;
	life: Life;
	texture: WebGLTexture;
	flip: boolean;
}

const pause = () => new Promise((done) => setTimeout(done, 16));

const firstMove = (gone: AbortSignal) =>
	new Promise<unknown>((done) => {
		for (const type of ['pointermove', 'pointerdown', 'scroll'])
			addEventListener(type, done, { once: true, passive: true, signal: gone });
	});

async function light(scene: HTMLElement, gone: AbortSignal): Promise<(() => void) | null> {
	// The opening is complete without it: the net comes when the visitor first stirs
	if (scene.dataset.live === 'late') await firstMove(gone);
	const pictures = [...scene.querySelectorAll<HTMLImageElement>('img[data-art]')].filter(
		(img) => img.getClientRects().length > 0,
	);
	await Promise.all(
		pictures.map(async (img) => {
			// The plates of the first scenes get their addresses one after the other (Film.tsx)
			while (!img.src && !gone.aborted) await new Promise((done) => setTimeout(done, 100));
			await img.decode().catch(() => {});
		}),
	);
	if (gone.aborted || pictures.length === 0) return null;
	const canvas = document.createElement('canvas');
	const gl = canvas.getContext('webgl2', { antialias: false, premultipliedAlpha: true });
	if (gone.aborted || !gl) return null;
	// The driver translates the shaders beside the page; asking for the result too early would halt the scroll
	const beside = gl.getExtension('KHR_parallel_shader_compile');
	const link = async (vertex: string, fragment: string) => {
		const program = gl.createProgram();
		for (const [type, source] of [
			[gl.VERTEX_SHADER, vertex],
			[gl.FRAGMENT_SHADER, fragment],
		] as const) {
			const shader = gl.createShader(type) as WebGLShader;
			gl.shaderSource(shader, source);
			gl.compileShader(shader);
			gl.attachShader(program, shader);
		}
		gl.linkProgram(program);
		while (
			beside &&
			!gone.aborted &&
			!gl.isContextLost() &&
			!gl.getProgramParameter(program, beside.COMPLETION_STATUS_KHR)
		)
			await pause();
		if (gl.getProgramParameter(program, gl.LINK_STATUS)) return program;
		console.error(gl.getProgramInfoLog(program));
		return null;
	};
	const free = () => gl.getExtension('WEBGL_lose_context')?.loseContext();
	const [program, surface] = await Promise.all([
		link(VERTEX, FRAGMENT),
		scene.dataset.sea ? link(...WATER) : null,
	]);
	if (gone.aborted || !program) {
		free();
		return null;
	}
	const sea = surface ? water(gl, surface, INK, PAPER) : null;
	gl.useProgram(program);
	const spot = new Map<string, WebGLUniformLocation | null>();
	const u = (name: string) => {
		if (!spot.has(name)) spot.set(name, gl.getUniformLocation(program, name));
		return spot.get(name) as WebGLUniformLocation | null;
	};

	// The net: every plate is drawn with the same one
	const [columns, rows] = NET;
	const knots = new Float32Array((columns + 1) * (rows + 1) * 2);
	const mesh = new Uint16Array(columns * rows * 6);
	for (let y = 0, n = 0; y <= rows; y++)
		for (let x = 0; x <= columns; x++) {
			knots[n++] = x / columns;
			knots[n++] = y / rows;
		}
	for (let y = 0, n = 0; y < rows; y++)
		for (let x = 0; x < columns; x++) {
			const a = y * (columns + 1) + x;
			const b = a + columns + 1;
			for (const knot of [a, b, a + 1, a + 1, b, b + 1]) mesh[n++] = knot;
		}
	gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
	gl.bufferData(gl.ARRAY_BUFFER, knots, gl.STATIC_DRAW);
	gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
	gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, mesh, gl.STATIC_DRAW);
	const at = gl.getAttribLocation(program, 'at');
	gl.enableVertexAttribArray(at);
	gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
	gl.enable(gl.BLEND);
	gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
	gl.enable(gl.SCISSOR_TEST);
	gl.uniform3f(u('uInk'), ...INK);
	gl.uniform3f(u('uPaper'), PAPER, PAPER, PAPER);

	const print = (picture: TexImageSource) => {
		const texture = gl.createTexture();
		gl.bindTexture(gl.TEXTURE_2D, texture);
		// There are only two colours in a plate: one channel tells them apart, one says where the plate is
		const kind = gl.LUMINANCE_ALPHA;
		gl.texImage2D(gl.TEXTURE_2D, 0, kind, kind, gl.UNSIGNED_BYTE, picture);
		gl.generateMipmap(gl.TEXTURE_2D);
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
		return texture;
	};
	const sheets: Sheet[] = [];
	for (const img of pictures) {
		if (sea && img.dataset.art?.startsWith('wave')) continue; // the sea takes the place of the printed one
		const reply = await fetch(img.currentSrc, { cache: 'force-cache' });
		const bitmap = await createImageBitmap(await reply.blob(), {
			premultiplyAlpha: 'none',
			colorSpaceConversion: 'none',
		});
		await pause(); // one plate to a frame
		if (gone.aborted) {
			free();
			return null;
		}
		const life = LIFE[img.dataset.art as Plate] ?? {};
		const flip = getComputedStyle(img).scale.startsWith('-1');
		if (life.solid) {
			const under = document.createElement('canvas');
			silhouette(under, img, '#000');
			sheets.push({ img, life, flip, texture: print(under) });
		}
		const texture = print(bitmap);
		if (sea && img.dataset.art === 'crest') {
			gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
			sea.crest = texture;
		} else sheets.push({ img, life, flip, texture });
		bitmap.close();
	}

	// The canvas is as wide as the window and as high as everything in the scene, with room for what swings out
	const frame = { top: 0, w: 0, h: 0 };
	let stirred = performance.now();
	const measure = () => {
		stirred = performance.now();
		const room = 0.05 * scene.offsetWidth;
		// A scene with a sea stands on the lower edge of the window, and its last wave rises over the upper one
		const sky = sea ? scene.offsetHeight - innerHeight : 0;
		const top = Math.min(0, sky, ...sheets.map(({ img }) => img.offsetTop)) - room;
		// The motifs of the opening lag behind the page while it leaves
		const lag = scene.dataset.live === 'late' ? 0.18 * loop.vh : 0;
		// A steady plate is moved by what is drawn round it (dawn/), anywhere within its scene
		const floor = sheets.some(({ img }) => img.dataset.steady !== undefined)
			? scene.offsetHeight
			: 0;
		const foot =
			Math.max(floor, ...sheets.map(({ img }) => img.offsetTop + img.offsetHeight)) + room + lag;
		Object.assign(frame, { top, w: document.documentElement.clientWidth, h: foot - top });
		canvas.style.cssText = `position:absolute;left:${-scene.offsetLeft}px;top:${top}px;width:${frame.w}px;height:${frame.h}px`;
	};
	measure();
	const resized = new ResizeObserver(measure);
	resized.observe(scene);

	const hand = { x: -9, y: -9, dx: 0, dy: 0, tx: 0, ty: 0 };
	const point = (event: PointerEvent) => {
		stirred = performance.now();
		if (hand.x > -9) {
			hand.tx += event.clientX - hand.x;
			hand.ty += event.clientY - hand.y;
		}
		hand.x = event.clientX;
		hand.y = event.clientY;
	};
	addEventListener('pointermove', point, { passive: true });

	let time = 0;
	let last = 0;
	let was = 0;
	let gust = 0;
	let wind = 0; // from nothing: the net takes over from the pictures without a jerk
	const stop = onFrame((now) => {
		const box = scene.getBoundingClientRect();
		const top = box.top + frame.top;
		if (top > loop.vh || top + frame.h < 0) {
			last = 0;
			return;
		}
		const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
		const speed = last ? Math.min(3, Math.abs(scrollY - was) / loop.vh / Math.max(dt, 0.004)) : 0;
		last = now;
		was = scrollY; // not the scene's place: a pinned scene stands while the page is scrolled
		if (speed > 0) stirred = now;
		const calm = now - stirred > BREATH;
		if (calm && wind < 0.002) return;
		gust += (speed - gust) * (1 - Math.exp(-dt * (speed > gust ? 6 : 1.6)));
		wind += ((calm ? 0 : 1 + 0.45 * gust) - wind) * (1 - Math.exp(-dt * 1.5));
		time += dt * (1 + 0.8 * gust);
		const rest = Math.exp(-dt * 5);
		hand.tx *= rest;
		hand.ty *= rest;
		const follow = 1 - Math.exp(-dt * 9);
		hand.dx += (hand.tx - hand.dx) * follow;
		hand.dy += (hand.ty - hand.dy) * follow;

		const density = Math.min(devicePixelRatio, 2, Math.sqrt(MOST_PIXELS / (frame.w * frame.h)));
		const dpr = density * loop.quality;
		const w = Math.round(frame.w * dpr);
		const h = Math.round(frame.h * dpr);
		if (canvas.width !== w || canvas.height !== h) {
			canvas.width = w;
			canvas.height = h;
			gl.viewport(0, 0, w, h);
		}
		// Only what is in the window is drawn, and a little more, for the page may be ahead of the picture
		const from = Math.max(0, -top - 160) * dpr;
		const to = Math.min(frame.h, loop.vh - top + 160) * dpr;
		gl.scissor(0, Math.floor(h - to), w, Math.ceil(to - from));
		gl.clearColor(0, 0, 0, 0);
		gl.depthMask(true);
		gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
		if (sea) {
			const unit = (scene.offsetWidth / 100) * dpr;
			sea.draw({
				w,
				h,
				unit,
				horizon: -frame.top * dpr + Number(scene.dataset.sea) * unit,
				line: Math.max(3.1, Math.min(4.6, (0.3 * unit) / dpr)) * dpr,
				time,
				way: Number(scene.style.getPropertyValue('--p')) || 0,
			});
			gl.useProgram(program);
			// The clear parts of a plate do not hide the one behind it
			gl.depthMask(false);
		}
		gl.uniform1f(u('uTime'), time);
		gl.uniform1f(u('uWind'), wind);
		const push = Math.min(1, 26 / Math.max(1, Math.hypot(hand.dx, hand.dy)));
		gl.uniform4f(
			u('uHand'),
			hand.x / frame.w,
			(hand.y - top) / frame.h,
			(hand.dx * push) / frame.w,
			(hand.dy * push) / frame.h,
		);
		const reach = 0.07 * Math.max(frame.w, 900);
		gl.uniform2f(u('uReach'), reach / frame.w, reach / frame.h);
		for (const { img, texture, life, flip } of sheets) {
			// The picture itself is still there, unseen, and says where it is
			const b = img.getBoundingClientRect();
			if (b.bottom < -160 || b.top > loop.vh + 160) continue;
			gl.bindTexture(gl.TEXTURE_2D, texture);
			gl.uniform4f(
				u('uBox'),
				b.left / frame.w,
				(b.top - top) / frame.h,
				b.width / frame.w,
				b.height / frame.h,
			);
			gl.uniform1f(u('uRatio'), img.height / img.width);
			gl.uniform1f(u('uFlip'), flip ? 1 : 0);
			gl.uniform1f(u('uShape'), img.height / img.width);
			gl.uniform1f(u('uDeep'), sea?.depth(life.far ?? 80) ?? 0);
			gl.uniform1f(u('uSpin'), life.roll ? life.roll * time + 1e-4 : 0);
			const [hem, hx, hy] = life.hem ?? [0, 0, 0];
			gl.uniform3f(u('uHem'), hem, hx, hy);
			// data-steady: something is drawn round this plate, so as a whole it keeps still
			const ride = img.dataset.steady === undefined ? life.ride : undefined;
			const [turn, rx, ry, rise, pace] = ride ?? [0, 0, 0, 0, 0];
			gl.uniform4f(u('uRide'), turn, rx, ry, rise);
			gl.uniform1f(u('uRidePace'), pace);
			const [roll, waves, run, rest, free] = life.sea ?? [0, 0, 0, 0, 1];
			gl.uniform4f(u('uSea'), roll, waves, run, rest);
			gl.uniform1f(u('uFree'), free);
			for (let i = 0; i < CLOTHS; i++) {
				const [cx, cy, dx, dy, side, swing, n, beat] = life.cloth?.[i] ?? [0, 0, 1, 1, 0, 0, 0, 0];
				gl.uniform4f(u(`uHold[${i}]`), cx, cy, dx, dy);
				gl.uniform4f(u(`uSwing[${i}]`), side, swing, n, beat);
			}
			gl.drawElements(gl.TRIANGLES, mesh.length, gl.UNSIGNED_SHORT, 0);
		}
		if (canvas.isConnected) return;
		scene.append(canvas);
		scene.dataset.net = '';
	});
	const dark = () => {
		stop();
		resized.disconnect();
		removeEventListener('pointermove', point);
		canvas.remove();
		delete scene.dataset.net;
	};
	canvas.addEventListener('webglcontextlost', dark);
	return () => {
		canvas.removeEventListener('webglcontextlost', dark);
		dark();
		free();
	};
}

/** Brings a scene to life when it comes near, and lets go of it again when it is far away. */
export function live(root: HTMLElement): () => void {
	if (matchMedia('(prefers-reduced-motion: reduce)').matches) return () => {};
	const lit = new Map<Element, AbortController>();
	const near = new IntersectionObserver(
		(entries) => {
			for (const { target, isIntersecting } of entries) {
				lit.get(target)?.abort();
				lit.delete(target);
				if (!isIntersecting) continue;
				const gone = new AbortController();
				lit.set(target, gone);
				light(target as HTMLElement, gone.signal)
					.then((off) => {
						if (!off) return;
						if (gone.signal.aborted) off();
						else gone.signal.addEventListener('abort', off, { once: true });
					})
					.catch((error) => console.error(error));
			}
		},
		{ rootMargin: '120% 0px' },
	);
	for (const scene of root.querySelectorAll('[data-live]')) near.observe(scene);
	return () => {
		near.disconnect();
		for (const gone of lit.values()) gone.abort();
	};
}
