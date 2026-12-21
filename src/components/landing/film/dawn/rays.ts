// The sunrise as one fragment shader: the ink of the night is cut away in engraved rays round the sun's head.
// Every ray is a needle of paper, widest at the sun and a hairline at its tip, so tone is made by width alone.
// Fine rays fill the whole circle and split as they spread, to keep the same pitch at every distance; how far
// each reaches follows the halo of the plate, whose long and short spikes grow out into the window.

/** The long spikes of the halo in the plate helios, in degrees, counterclockwise from the right. A short one stands
 *  between every two. Measured on the artwork; those the god hides go on in the same step. */
const LONG = [
	-36.1, -18.4, 0, 17.4, 34.8, 52.8, 70.4, 89.5, 109.6, 126.6, 142.5, 157.8, 173.7, 188.7, 204,
	221.6, 239, 256.5, 274, 291.5, 307,
];
/** Texels round the circle. */
export const ROUND = 2048;

/** A number from 0 to 1 that is always the same for the same n. */
const chance = (n: number) => {
	const x = Math.sin(n * 91.7 + 13.1) * 43758.5453;
	return x - Math.floor(x);
};

/** The circle of the sun as two rows of a picture. Upper row: how far rays reach at this angle. Lower row: the
 *  nearest spike, as its angle in two bytes, and its length. */
export function halo(): Uint8Array {
	const spikes: { turn: number; reach: number; spread: number }[] = [];
	for (let i = 0; i < LONG.length; i++) {
		const a = LONG[i] as number;
		const b = (LONG[(i + 1) % LONG.length] as number) + (i === LONG.length - 1 ? 360 : 0);
		// No two beams alike: some carry far, some stay near
		spikes.push({ turn: a / 360, reach: 0.8 + 0.2 * chance(i), spread: 8.5 / 360 });
		spikes.push({ turn: (a + b) / 720, reach: 0.58 + 0.14 * chance(i + 40), spread: 6 / 360 });
	}
	const data = new Uint8Array(ROUND * 2 * 4);
	for (let x = 0; x < ROUND; x++) {
		const t = (x + 0.5) / ROUND;
		let reach = 0.5;
		let near = spikes[0] as (typeof spikes)[number];
		let off = 1;
		for (const spike of spikes) {
			const d = Math.abs(((t - spike.turn + 1.5) % 1) - 0.5);
			// A beam comes to a point: full at its axis, falling away to the beams beside it
			const beam = 1 - Math.min(1, d / spike.spread) ** 0.75;
			reach = Math.max(reach, 0.5 + (spike.reach - 0.5) * beam);
			if (d < off) {
				off = d;
				near = spike;
			}
		}
		const turn = Math.round((((near.turn % 1) + 1) % 1) * 65535);
		data.set([Math.round(reach * 255), 0, 0, 255], x * 4);
		data.set(
			[turn >> 8, turn & 255, Math.round(near.reach * 255), near.spread > 7 / 360 ? 255 : 150],
			(ROUND + x) * 4,
		);
	}
	return data;
}

export const VERTEX = `#version 300 es
void main(){ gl_Position = vec4(vec2(gl_VertexID & 1, gl_VertexID >> 1) * 4. - 1., 0., 1.); }`;

export const FRAGMENT = `#version 300 es
precision highp float;
precision highp int;
uniform sampler2D uHalo, uPlate;
uniform vec4 uSun; // where it stands in pixels from the upper left, how far its rays reach, how much they swell
uniform vec4 uMount; // left, top, width and height of the mountain
uniform float uHeight, uPitch, uSpike, uFront, uTime, uBreath;
out vec4 color;
const vec3 INK = vec3(10., 105., 56.) / 255.;
const vec3 PAPER = vec3(252. / 255.);
const float TAU = 6.28318531;
const float LINES = 96.; // round the sun at the innermost circle
const int SPLITS = 6; // times the lines double outwards

float chance(int n, uint salt){
	uint x = (uint(n) * 2654435761u) ^ (salt * 1274126177u);
	x = (x ^ (x >> 15)) * 2246822519u;
	return float((x ^ (x >> 13)) & 65535u) / 65535.;
}
/** Paper where a needle of this half width lies this far off, with a one pixel edge; a tip too thin ends. */
float needle(float off, float wide){ return clamp(wide - off + .5, 0., 1.) * smoothstep(.02, .55, wide); }

// The mountain is solid and catches the light: on it the same rays run thick up to a front that sweeps across it,
// and behind that front it stands white with all its lines. 1 where the pixel is on the mountain, and whether a
// ray of the front has reached it.
float solid = 0., reached = 0.;

/** How full the ray with this number is at distance r: 0 past its tip, 1 where it touches its neighbours. */
float fill(int id, float turn, float r){
	// the rays run in soft sheaves of common length, and within a sheaf no two are alike
	float x = fract(turn) * 90., sheaf = mix(chance(int(x), 7u), chance(int(x + 1.) % 90, 7u), smoothstep(0., 1., fract(x)));
	float own = chance(id, 1u);
	float reach = texelFetch(uHalo, ivec2(int(fract(turn) * ${ROUND}.), 0), 0).r;
	reach *= .72 + .3 * sheaf + .5 * own * own * own;
	reach *= 1. + .012 * uBreath * sin(uTime * (.7 + .5 * sheaf) + own * TAU);
	float full = clamp((1. - r / (uSun.z * reach)) * uSun.w * (.82 + .36 * chance(id, 3u)), 0., 1.2);
	float caught = solid * clamp((1. - r / (uFront * (.8 + .3 * sheaf + .2 * own))) * 5., 0., 1.2);
	reached = max(reached, step(.001, caught));
	return max(full, caught);
}

void main(){
	vec2 p = vec2(gl_FragCoord.x, uHeight - gl_FragCoord.y);
	vec2 d = p - uSun.xy;
	float r = max(length(d), 1.), turn = fract(atan(-d.y, d.x) / TAU);
	float lit = 0.;
	vec2 mount = vec2(0.); // the mountain here: how light it is engraved, and whether it is there at all
	vec2 q = (p - uMount.xy) / uMount.zw;
	if(all(greaterThan(q, vec2(0.))) && all(lessThan(q, vec2(1.))))
		mount = textureGrad(uPlate, q, vec2(.7 / uMount.z, 0.), vec2(0., .7 / uMount.w)).ra;
	solid = step(.02, mount.y);
	if(uSun.w > 0.){
		float inner = LINES * uPitch / TAU;
		float level = clamp(log2(r / inner), 0., float(SPLITS) - .001), f = fract(level);
		int L = int(level);
		int count = int(LINES) << L; // lines at this distance; as many again are growing between them
		float v = turn * float(2 * count), cell = TAU * .5 * r / float(count); // how wide half a spacing is here
		int stride = 1 << (SPLITS - L); // number of the lines of this level, counted as on the outermost circle
		int all = int(LINES) << (SPLITS + 1);

		// the line that was there before
		int k = int(floor(v * .5 + .5)) * 2;
		int id = (k * stride) % all;
		float side = v > float(k) ? 1. : -1.;
		int next = ((k + int(side) + 2 * count) * stride) % all;
		float born = chance(next, 5u) * .55;
		float grown = smoothstep(born, born + .45, f);
		float old = fill(id, float(id) / float(all), r);
		float wide = old * cell * (1. - .5 * grown);
		lit = needle(abs(v - float(k)) * cell, wide);

		// and the one that splits from it, further out
		int m = int(floor(v * .5)) * 2 + 1;
		int fresh = (m * stride) % all;
		born = chance(fresh, 5u) * .55;
		grown = smoothstep(born, born + .45, f);
		float young = fill(fresh, float(fresh) / float(all), r);
		float other = young * cell * .5 * grown;
		lit = max(lit, needle(abs(v - float(m)) * cell, other));
		// ink left thinner than a pixel between two rays would be a grey thread: they close. Where the new ray has
		// not yet begun, the ink reaches across to the next old one
		lit = max(lit, smoothstep(1.3, .5, mix(2. * (cell - wide), cell - wide - other, smoothstep(0., .5, other))));

		// The spikes of the halo, grown long, each in a channel of ink that closes as the day fills
		vec4 s = texelFetch(uHalo, ivec2(int(turn * ${ROUND}.), 1), 0);
		float axis = (s.r * 65280. + s.g * 255.) / 65535.;
		float off = abs(fract(turn - axis + .5) - .5) * TAU * r;
		float reach = s.b * (1. + .012 * uBreath * sin(uTime * .8 + axis * 40.));
		float far = clamp(1. - r / (uSun.z * reach * 1.3), 0., 1.);
		float thick = uSpike * s.a * far * min(1., uSun.w * 1.4) * smoothstep(0., uSpike * 14., r);
		float around = clamp((1. - r / (uSun.z * reach)) * uSun.w, 0., 1.); // how full the sky is round this spike
		float channel = uPitch * .5 * (1. - reached) * (1. - smoothstep(.6, .95, around)) * smoothstep(.0, .8, thick);
		lit *= 1. - needle(off, thick + channel) * step(.001, channel);
		lit = max(lit, needle(off, thick));
	}
	if(uSun.w >= 3.4) lit = reached = 1.;
	vec3 ink = mix(INK, PAPER, clamp((mount.x - .04) / .95, 0., 1.));
	vec3 day = mix(PAPER, ink, mount.y * reached);
	color = vec4(mix(INK, day, lit), 1.);
}`;
