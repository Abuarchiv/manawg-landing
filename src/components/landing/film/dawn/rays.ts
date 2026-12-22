// The sky of the daybreak as one fragment shader. The ink of the night is cut away in engraved lines round the
// sun's head: each a stroke of the burin, full and then long in its taper, so that tone is made by width alone.
// Lines split as they spread, to keep the same pitch at every distance; how far each carries follows the sheaves
// (sheaves.ts). The clouds and the mountain stand in the night in white line, the plate printed the other way
// round, and where the light has come they are printed as by day. Every pixel is ink, paper or the edge between.

import { STEP } from './field';
import { ROUND } from './sheaves';

/** Clouds in the night; the mountain comes after them in the list of rectangles. */
export const BANKS = 5;

export const VERTEX = `#version 300 es
void main(){ gl_Position = vec4(vec2(gl_VertexID & 1, gl_VertexID >> 1) * 4. - 1., 0., 1.); }`;

export const FRAGMENT = `#version 300 es
precision highp float;
precision highp int;
uniform sampler2D uRound, uCloud, uMount, uByCloud, uByMount, uByGod;
uniform vec4 uSun; // where its head stands in pixels from the upper left, how far its rays carry, how much they swell
uniform vec4 uDay; // how full the wedges of night are, how far the light has taken the plates, its core, the ring
uniform vec4 uRect[${BANKS + 1}]; // left, top, width and height of the banks of cloud and of the mountain
uniform vec4 uGod; // the same for the plate of the god, who is drawn above the sky
uniform vec4 uCut; // canvas height, pitch of the lines, half width of a spike, device pixels to a pixel of the page
uniform float uHalo, uTime, uBreath;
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
/** Paper where a line of this half width lies this far off, with a one pixel edge. A line thinner than a pixel is
 *  not drawn pale: it has come to its point. */
float needle(float off, float wide){ return wide < .42 ? 0. : clamp(wide - off + .5, 0., 1.); }

vec4 at(float turn, int row){ return texelFetch(uRound, ivec2(int(fract(turn) * ${ROUND}.), row), 0); }

/** How full the line with this number is at distance r: 0 past its point, 1 where it touches its neighbours. */
float fill(int id, float turn, float r, float open){
	vec4 line = at(turn, 0);
	float own = chance(id, 1u);
	float carry = uSun.z * max(line.r, uDay.x * .6) * (.93 + .14 * own);
	carry *= 1. + .014 * uBreath * sin(uTime * (.7 + .6 * own) + own * TAU);
	float u = r / carry;
	// the stroke of a burin: it swells, is full, and runs out long
	float burin = u < .3 ? mix(.8, 1., u / .3) : pow(clamp((1. - u) / .7, 0., 1.), .8);
	float full = mix(line.g, 1., uDay.x) * uSun.w * burin * (.9 + .2 * chance(id, 3u));
	full += 1.5 * (1. - smoothstep(uDay.z * .4, uDay.z, r));
	// a line that stands alone ends short of a figure; a sky that is already full stays full
	return clamp(mix(full * open, full, smoothstep(.8, 1.15, full)), 0., 1.25);
}

/** Paper from the engraved rays at distance r; open is less than 1 close to a figure, where they end. */
float rays(float turn, float r, float open){
	float px = uCut.w;
	// every second sheaf flickers like a flame
	vec4 line = at(turn, 0);
	float wave = 7. * px * smoothstep(60. * px, 420. * px, r) * sin(r / (22. * px) - line.a * 40. - uTime * 1.3);
	turn = fract(turn + line.b * wave / (TAU * r));

	float inner = LINES * uCut.y / TAU;
	float level = clamp(log2(r / inner), 0., float(SPLITS) - .001), f = fract(level);
	int L = int(level);
	int count = int(LINES) << L; // lines at this distance; as many again are splitting from them
	float v = turn * float(2 * count), cell = TAU * .5 * r / float(count); // how wide half a spacing is here
	int stride = 1 << (SPLITS - L); // number of the lines of this level, counted as on the outermost circle
	int all = int(LINES) << (SPLITS + 1);

	// the two lines that were there before, on both sides of this pixel
	int k = int(floor(v * .5)) * 2;
	float full[2];
	for(int n = 0; n < 2; n++){
		int id = ((k + 2 * n) * stride) % all;
		full[n] = fill(id, float(id) / float(all), r, open);
	}
	// and the one that splits from one of them, further out, as the arm of a Y
	int m = k + 1;
	int fresh = (m * stride) % all;
	float born = chance(fresh, 5u) * .55;
	float sep = smoothstep(born, born + .22, f), grown = smoothstep(born, born + .45, f);
	float side = chance(fresh, 9u) < .5 ? -1. : 1.;
	float spot = float(m) + side * (1. - sep);
	float young = fill(fresh, float(fresh) / float(all), r, open);
	// each parent gives half of its weight to its neighbours as they grow
	float shrink = 1. - .5 * grown;
	float lit = max(needle((v - float(k)) * cell, full[0] * cell * shrink),
		needle((float(k + 2) - v) * cell, full[1] * cell * shrink));
	lit = max(lit, needle(abs(v - spot) * cell, young * cell * .5 * grown));
	// Night left thinner than a pixel would be a grey thread or a row of crumbs: where the sky is nearly full it
	// closes, once for each wedge, at its own distance
	return max(lit, smoothstep(.82, .84, .25 * (full[0] + full[1]) + .5 * young));
}

/** The long spikes of the halo, grown out into the sky, each in a channel of night that closes as the day fills. */
float spikes(float lit, float turn, float r, float open){
	vec4 s = at(turn, 1);
	float axis = (s.r * 65280. + s.g * 255.) / 65535.;
	float off = abs(fract(turn - axis + .5) - .5) * TAU * r;
	float reach = s.b * (1. + .014 * uBreath * sin(uTime * .8 + axis * 40.));
	float far = clamp(1. - r / (uSun.z * reach * 1.2), 0., 1.);
	float thick = uCut.z * s.a * far * open * min(1., uSun.w * 1.6) * smoothstep(0., uCut.z * 14., r);
	float around = clamp((1. - r / (uSun.z * reach)) * uSun.w, 0., 1.); // how full the sky is round this spike
	float channel = uCut.y * .5 * (1. - smoothstep(.55, .9, around)) * smoothstep(0., .8, thick);
	if(channel > 0.) lit *= 1. - needle(off, thick + channel);
	return max(lit, needle(off, thick));
}

/** Every second bank is the plate seen the other way round. */
bool mirrored(int i){ return (i & 1) == 1; }

/** Distance from the figure of a plate, in pixels of the canvas; scale: pixels to a texel of its field. */
float apart(sampler2D near, vec2 p, vec4 rect, out float scale){
	vec2 q = (p - rect.xy) / rect.zw, c = clamp(q, 0., 1.);
	scale = rect.z / float(textureSize(near, 0).x);
	return textureLod(near, c, 0.).r * ${255 / STEP} * scale + length((q - c) * rect.zw);
}

/** Lays one plate on the sky, printed in white line while it is night there, and as by day where the light is. */
void lay(sampler2D plate, vec2 p, vec4 rect, bool mirrored, float day){
	vec2 q = (p - rect.xy) / rect.zw;
	if(any(lessThan(q, vec2(0.))) || any(greaterThan(q, vec2(1.)))) return;
	if(mirrored) q.x = 1. - q.x;
	vec2 s = textureGrad(plate, q, vec2(.7 / rect.z, 0.), vec2(0., .7 / rect.w)).ra;
	float light = clamp((s.x - .04) / .95, 0., 1.);
	color.rgb = mix(color.rgb, mix(INK, PAPER, mix(1. - light, light, day)), s.y);
}

void main(){
	vec2 p = vec2(gl_FragCoord.x, uCut.x - gl_FragCoord.y);
	vec2 d = p - uSun.xy;
	float r = max(length(d), 1.), turn = fract(atan(-d.y, d.x) / TAU), px = uCut.w;

	// the light takes the plates in pointed tongues, those of the sheaves
	float front = uDay.y * (.86 + .26 * at(turn, 2).r);
	float day = clamp(front - r + .5, 0., 1.);
	if(uSun.w >= 3.4) day = 1.;

	// how open the sky is here: the rays end in points before every figure, and a margin is left round it
	float open = 1., scale, dist;
	for(int i = 0; i < ${BANKS + 1}; i++){
		dist = i < ${BANKS} ? apart(uByCloud, mirrored(i) ? vec2(2. * uRect[i].x + uRect[i].z - p.x, p.y) : p, uRect[i], scale)
			: apart(uByMount, p, uRect[i], scale);
		// wide in the night, close by day: the lines behind a lit figure run up to its margin
		open = min(open, smoothstep(6. * px, min(mix(15., 12., day) * px, 31. * scale), dist));
	}
	dist = apart(uByGod, p, uGod, scale);
	float halo = smoothstep(uHalo * 1.1, uHalo * 1.7, r); // round his head the rays pass between the spikes
	open = min(open, mix(1., smoothstep(3. * px, min(30. * px, 31. * scale), dist), halo));

	// as the last wedges of night fill, the margins fill with them
	open = mix(open, 1., smoothstep(0., .6, uDay.x));

	float lit = 0.;
	if(uSun.w > 0.) lit = spikes(rays(turn, r, open), turn, r, open);
	if(uSun.w >= 3.4) lit = 1.;
	color = vec4(mix(INK, PAPER, lit), 1.);

	// a ring of short strokes stays drawn round his head when all is light
	if(uDay.w > .3 && r > uHalo && r < uHalo * 2.4){
		float v = turn * 84., u = (r - uHalo * 1.24) / (uHalo * (mod(floor(v), 2.) < 1. ? .62 : .34) * uDay.w);
		if(u > 0. && u < 1.){
			float off = abs(fract(v) - .5) / 84. * TAU * r;
			color.rgb = mix(color.rgb, INK, needle(off, 1.5 * px * uDay.w * sin(3.14159 * pow(u, .65))));
		}
	}

	for(int i = 0; i < ${BANKS}; i++) lay(uCloud, p, uRect[i], mirrored(i), day);
	lay(uMount, p, uRect[${BANKS}], false, day);
}`;
