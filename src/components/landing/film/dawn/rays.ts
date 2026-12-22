// The daybreak as one fragment shader. The night is ink over the whole sky, and the sun cuts it away in engraved
// strokes round the head of the god and puts out the stars. Nothing is ever printed the other way round: the clouds and
// the mountain stand before the sky, and the light catches them from its side as they are printed by day.
//
// The ink is a field of straight strokes on the rays of the sun. Each has a point towards the head, swells
// outwards over its own length and, where it is full, touches its neighbours: there it is night. Strokes start at
// very different distances, short and long in turn inside the flames of sheaves.ts, so that paper and ink run
// into each other in points both ways. Further out, where they spread, a new stroke begins between two, which
// keeps the pitch. As the day grows the strokes draw back from the head until all is paper. What is never cut
// away is a crown of hairlines round the god: the day at rest is still a sunrise.

import { ROUND } from './sheaves';

/** Clouds; the mountain comes after them in the list of rectangles. */
export const BANKS = 3;
/** Times the strokes double outwards. */
const LEVELS = 6;

export const VERTEX = `#version 300 es
void main(){ gl_Position = vec4(vec2(gl_VertexID & 1, gl_VertexID >> 1) * 4. - 1., 0., 1.); }`;

export const FRAGMENT = `#version 300 es
precision highp float;
precision highp int;
uniform sampler2D uRound, uCloud, uMount, uByGod;
uniform vec4 uSun; // where the head stands in pixels from the upper left, how far the light reaches, how far the day is
uniform vec4 uCut; // radius of the halo, strokes round it, device pixels to a pixel of the page, canvas height
uniform vec4 uSpike; // how far the spikes of the halo reach, half their width at the root, breath, time
uniform float uCrown; // share of its full size the crown has room for under the title
uniform vec4 uRect[${BANKS + 1}]; // left, top, width and height of the clouds and of the mountain
uniform vec4 uGod; // the same for the plate of the god, who is drawn above the sky
out vec4 color;
const vec3 INK = vec3(10., 105., 56.) / 255.;
const vec3 PAPER = vec3(252. / 255.);
const float PI = 3.14159265;
const float TAU = 6.28318531;

float chance(int n, uint salt){
	uint x = (uint(n) * 2654435761u) ^ (salt * 1274126177u);
	x = (x ^ (x >> 15)) * 2246822519u;
	return float((x ^ (x >> 13)) & 65535u) / 65535.;
}
/** How much of this pixel a stroke of this half width covers, this far off its middle. */
float needle(float off, float wide){ return clamp(wide - off + .5, 0., 1.) * min(1., 2. * wide); }

vec4 at(float turn, int row){ return texelFetch(uRound, ivec2(int(fract(turn) * ${ROUND}.), row), 0); }

/** Half width of one stroke at distance r, in cells: 0 past its point, above 1 where it closes with its neighbours.
 *  near: how much is left of a fine line close to the god. */
float stroke(int id, int all, float r, float near){
	int base = all / int(uCut.y);
	float turn = float(id) / float(all);
	float flame = at(turn, 0).r, own = chance(id, 1u);
	// of the strokes that start at the head, every second one is a long one
	float beat = id % base == 0 ? ((id / base & 1) == 0 ? .78 : .08) + .22 * chance(id, 2u) : chance(id, 2u);

	// the night: its point, and the length over which it swells to its full width
	float reach = uSun.z * (1. + .016 * uSpike.z * sin(uSpike.w * (.6 + .5 * own) + own * TAU));
	float from = reach * (.06 + .58 * flame * flame + .2 * beat + .1 * own);
	float over = reach * (.16 + .46 * flame + .2 * beat);
	float night = clamp((r - from) / over, 0., 1.) * 1.25;
	night = mix(night * near, night, smoothstep(.75, 1., night));

	// the crown: a fine line that swells and ends in a point, long in the flames and short between them
	float r0 = uCut.x;
	float end = r0 * (1.2 + (.25 + 1.25 * flame + .7 * beat * beat + .3 * own) * uCrown);
	float start = r0 * (1.1 + .25 * own);
	float crown = clamp((r - start) / (r0 * .5), 0., 1.) * clamp((end - r) / max(end - start, 1.) * 2.2, 0., 1.);
	crown *= (.3 + .34 * flame + .1 * beat) * smoothstep(.12, .34, uSun.w) * near;
	return max(night, crown);
}

/** Ink of the night and of the crown at this place. */
float ink(float turn, float r, float near){
	float level = clamp(log2(r / uCut.x), 0., float(${LEVELS}) - .001), f = fract(level);
	int L = int(level);
	int count = int(uCut.y) << L, all = int(uCut.y) << ${LEVELS};
	int stride = 1 << (${LEVELS} - L);
	// v counts half spacings: strokes that were there before stand at even v, the new ones at odd
	float v = turn * float(2 * count), cell = PI * r / float(count);
	int k = int(floor(v * .5));
	int left = (k * stride) % all, right = ((k + 1) * stride) % all;
	int fresh = left + stride / 2;
	float born = chance(fresh, 5u) * .5, grown = smoothstep(born, born + .5, f);
	// the old ones give half of their width to the new one as it grows
	float shrink = cell * (1. - .5 * grown);
	float s = needle((v - float(2 * k)) * cell, stroke(left, all, r, near) * shrink)
		+ needle((float(2 * k + 2) - v) * cell, stroke(right, all, r, near) * shrink);
	if(grown > 0.) s += needle(abs(v - float(2 * k + 1)) * cell, stroke(fresh, all, r, near) * cell * .5 * grown);
	return min(s, 1.);
}

/** Paper from the spikes of the halo, grown out into the night: long thin triangles. */
float spikes(float turn, float r){
	vec4 s = at(turn, 1);
	float axis = (s.r * 65280. + s.g * 255.) / 65535.;
	float off = abs(fract(turn - axis + .5) - .5) * TAU * r;
	float reach = uSpike.x * s.b * (1. + .016 * uSpike.z * sin(uSpike.w * .8 + axis * 40.));
	float wide = uSpike.y * s.a * clamp(1. - r / max(reach, 1.), 0., 1.);
	return needle(off, wide);
}

/** Paper from the stars of the night: needles crossed, and the dust of the milky way between them. The light puts them
 *  out, the nearest to it first. */
float star(vec2 p, float cell, uint salt, float most){
	vec2 home = floor(p / cell);
	int id = int(home.x) * 7919 + int(home.y) * 104729;
	float own = chance(id, salt + 1u), size = chance(id, salt + 2u);
	vec2 middle = (home + .3 + .4 * vec2(chance(id, salt + 3u), chance(id, salt + 4u))) * cell;
	// The milky way runs from the lower left to the upper right
	float off = dot(middle, vec2(.45, .89)) / uCut.w - .62 - .07 * sin(middle.x / uCut.w * 5.), band = exp(-off * off * 16.);
	if(own > mix(.28, .92, band)) return 0.;
	float arm = most * (.3 + .7 * size * size) * (1. + .22 * uSpike.z * sin(uSpike.w * (.9 + 1.6 * own) + size * TAU));
	arm *= smoothstep(.75, 1.7, length(middle - uSun.xy) / max(uSun.z, 1.));
	if(arm < .5) return 0.;
	vec2 d = abs(p - middle), e = vec2(d.x + d.y, abs(d.x - d.y)) * .7071;
	float wide = max(.17 * arm, .55), upright = needle(d.x, wide * max(0., 1. - d.y / arm)), across = needle(d.y, wide * max(0., 1. - d.x / arm));
	float turned = .46 * arm;
	return max(max(upright, across), max(needle(e.x, wide * max(0., 1. - e.y / turned)), needle(e.y, wide * max(0., 1. - e.x / turned))));
}

void main(){
	vec2 p = vec2(gl_FragCoord.x, uCut.w - gl_FragCoord.y);
	vec2 d = p - uSun.xy;
	float r = max(length(d), 1.), turn = fract(atan(-d.y, d.x) / TAU), px = uCut.z;

	// The clouds and the mountain stand dark before the stars. In the first light they come out whole, but pale; then the
	// sun catches each from its side, the open, bright places a little ahead of the shaded ones
	vec3 figure = vec3(0.);
	float body = 0.;
	float front = 1.7 - 3.2 * smoothstep(.24, .56, uSun.w), dusk = .36 * smoothstep(.04, .24, uSun.w);
	for(int i = 0; i < ${BANKS + 1}; i++){
		vec2 q = (p - uRect[i].xy) / uRect[i].zw;
		if(any(lessThan(q, vec2(0.))) || any(greaterThan(q, vec2(1.)))) continue;
		bool mount = i == ${BANKS};
		float ahead = 2. * dot(-d / r, q - .5);
		if(i == 1) q.x = 1. - q.x; // one cloud is the plate seen the other way round
		vec2 dx = vec2(.7 / uRect[i].z, 0.), dy = vec2(0., .7 / uRect[i].w);
		vec2 s = mount ? textureGrad(uMount, q, dx, dy).ra : textureGrad(uCloud, q, dx, dy).ra;
		float size = mount ? float(textureSize(uMount, 0).x) : float(textureSize(uCloud, 0).x);
		float soft = log2(max(1., 14. * px * size / uRect[i].z));
		float open = mount ? textureLod(uMount, q, soft).r : textureLod(uCloud, q, soft).r;
		float lit = max(dusk, clamp((ahead + .3 * open - front) * 4. + .5, 0., 1.));
		figure = mix(figure, mix(INK, PAPER, clamp((s.x - .04) / .95, 0., 1.) * lit), s.y);
		body = s.y + body * (1. - s.y);
	}

	// close to the god fine lines taper away, so that none tangles with his outline
	vec2 g = (p - uGod.xy) / uGod.zw, held = clamp(g, 0., 1.);
	float scale = uGod.z / float(textureSize(uByGod, 0).x);
	float far = textureLod(uByGod, held, 0.).r * ${255 / 8} * scale + length((g - held) * uGod.zw);
	float near = mix(1., smoothstep(2. * px, min(34. * px, 30. * scale), far), smoothstep(uCut.x * 1.05, uCut.x * 1.6, r));

	float night = ink(turn, r, near) * (1. - spikes(turn, r));
	if(uSun.w < .7) night *= 1. - max(star(p, 172. * px, 11u, 21. * px), star(p + 31. * px, 43. * px, 23u, 6. * px));
	color = vec4(mix(mix(PAPER, INK, night), figure / max(body, 1e-3), body), 1.);
}`;
