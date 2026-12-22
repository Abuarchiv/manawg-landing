// The cloak, engraved in one fragment shader. It is held at the upper right corner: ridges of folds fan out from
// there, each with a long lit side and a short steep one, and the hem hangs lower under every ridge and shows the
// lining where it curls. Tone is only the width of strokes that run along the folds. Coordinates are CSS pixels of
// the window, y down.

export const VERTEX = `#version 300 es
void main(){
	gl_Position = vec4(vec2(gl_VertexID == 1 ? 3. : -1., gl_VertexID == 2 ? 3. : -1.), 0., 1.);
}`;

export const FRAGMENT = `#version 300 es
precision highp float;
uniform vec2 uSize;
uniform float uDpr, uFall, uSmooth, uTime, uGust, uFloor, uUnit, uPitch;
out vec4 color;

const vec3 INK = vec3(10., 105., 56.) / 255.;
const vec3 PAPER = vec3(252.) / 255.;
const int FOLDS = 8;
// Every ridge: where it leaves the held point, how far it sags, how high it stands, and the phase of its S
const vec4 RIDGE[FOLDS] = vec4[](
	vec4(-.20, .52, .9, 0.), vec4(.05, .52, 1., 2.1), vec4(.31, .40, .85, 4.4), vec4(.55, .31, 1., .9),
	vec4(.80, .21, .9, 3.2), vec4(1.04, .11, 1., 5.6), vec4(1.30, .03, .85, 1.6), vec4(1.62, -.03, .9, 4.));

vec2 C; // the held point
float D; // from there to the far corner

float hash(float n){ return fract(sin(n * 127.1) * 43758.5453); }
float hash2(vec2 v){ return fract(sin(dot(v, vec2(127.1, 311.7))) * 43758.5453); }
float ease(float t){ return t * t * (3. - 2. * t); }

// Where the ridges run and how high they stand, at a share rho of the way to the far corner: they sag like
// hung cloth, bend in long S curves that swell and pinch the folds between them, swing down as the cloth falls
// and stir in the wind
void ridges(float rho, out float at[FOLDS], out float high[FOLDS]){
	float fallen = ease(uFall), r = min(rho, 1.5), near = min(r * 1.6, 1.);
	for(int k = 0; k < FOLDS; k++){
		vec4 f = RIDGE[k];
		float n = float(k);
		float a = f.x + f.y * r * r * (1.6 - .6 * r);
		a += near * (.105 * sin(r * 6.6 + f.w) + .028 * sin(r * 13. + f.w * 2.7));
		a += near * (1. + uGust) * .016 * sin(uTime * .7 + n * 1.3 - r * 4.);
		a += (1. - fallen) * r * (.14 * sin(r * 5. - uFall * 7. + n * .7) - .34 * max(0., 1. - f.x / 1.5));
		// ridges never cross: they lean on each other softly
		if(k > 0){
			float least = at[k - 1] + .07, over = max(0., .12 - abs(a - least));
			a = max(a, least) + over * over / .48;
		}
		at[k] = a;
		// a ridge rises and sinks on its way
		high[k] = f.z * (.74 + .26 * sin(r * 8.5 + f.w * 1.7 - (1. - fallen) * 6.));
	}
}

// The ridge above th and the share of the way from it to the next one
void between(float th, float at[FOLDS], out int k, out float t, out float gap){
	k = 0;
	for(int i = 1; i < FOLDS - 1; i++) if(th >= at[i]) k = i;
	gap = max(at[k + 1] - at[k], 1e-4);
	t = (th - at[k]) / gap;
}

// The hem at an angle: its distance from the held point, and how much of the lining shows beyond it
vec2 hem(float th){
	float e = ease(uFall);
	float reach = D * 1.16 * mix(mix(uFall, uFall * uFall, .35), e, .5);
	reach *= 1. + (.24 * smoothstep(.1, 1.5, th) - .1) * (1. - e);
	reach += D * .06 * sin(th * 4.6 - uFall * 8.) * sin(3.14159 * uFall);
	float at[FOLDS], high[FOLDS];
	ridges(clamp(reach / D, 0., 1.), at, high);
	int k; float t, gap;
	between(th, at, k, t, gap);
	t = clamp(t, 0., 1.);
	float grown = smoothstep(.03, .35, uFall) * uUnit;
	float wave = sin(uTime * 1.1 + float(k) * 2.6 + uFall * 12.);
	// every ridge hangs lower than the hollows beside it: a long way up to it, a short one past it
	float hang = high[k] * (1. - smoothstep(0., .45, t)) + high[k + 1] * smoothstep(.15, 1., t);
	// past a ridge the edge turns over and shows its lining
	float u = (t - .2 - .06 * wave) / .34, v = (t - 1.2 - .06 * wave) / .34;
	float lining = max(high[k] * sqrt(max(0., 1. - u * u)), high[k + 1] * sqrt(max(0., 1. - v * v)));
	float swell = 14. * sin(th * 8. - uTime * .8 - uFall * 9.);
	return vec2(reach + (hang * 122. + swell * (1. + .5 * uGust)) * grown, lining * (104. + 16. * wave) * grown);
}

// A line of half width hw at distance d
float rule(float d, float hw){ return clamp((hw - abs(d)) * uDpr + .5, 0., 1.) * smoothstep(.12, .5, hw * uDpr); }

// A line of half width hw round the whole numbers of c, pitch pixels apart
float stroke(float c, float pitch, float hw){ return rule((c - floor(c + .5)) * pitch, hw); }

// The cloth at one place: the ridge above it, the share of the way to the next, the angle between them and how
// high the two stand
struct Cloth { int k; float t, gap, a, b; };

// Strokes that run along the folds, spaced evenly on the screen: as the cloth widens a new one grows between
// every two
float strokes(Cloth f, float r, float tone){
	float wide = max(f.gap * r, 1.);
	float level = clamp(log2(wide / (8. * uPitch)), -3., 5.);
	float many = 8. * exp2(floor(level)), more = smoothstep(0., 1., fract(level));
	float each = wide / many;
	float q = f.t * many;
	float lum = 0.;
	for(int i = 0; i < 2; i++){
		float c = q - .5 * float(i);
		float j = floor(c + .5);
		float grow = i == 0 ? 1. - .5 * more : .5 * more;
		// each stroke breaks off now and then, never two beside each other at the same place
		float id = float(f.k) * 61. + (j * 2. + float(i)) * 16. / many;
		float u = fract(r / ((420. + 400. * hash(id + 7.)) * uUnit) + hash(id) * 9.);
		float swell = smoothstep(0., .3, u) * smoothstep(1., .7, u);
		swell = mix(swell, 1., smoothstep(.1, .5, tone));
		float hw = .5 * each * grow * .7 * tone * swell * smoothstep(.02, .16, tone);
		lum = max(lum, rule((c - j) * each, hw));
	}
	return lum;
}

// Here and there a fold turns over and shows its lining: past which ridge, from where to where as shares of the
// way to the far corner, and how much of the way to the next ridge it takes
const int TURNS = 4;
const vec4 TURN[TURNS] = vec4[](
	vec4(2., .20, .74, .72), vec4(4., .48, 1.08, .8), vec4(3., .62, 1.04, .6), vec4(5., .12, .54, .62));

// How wide the lining lies here, as a share of the way to the next ridge
float turned(int k, float r){
	for(int i = 0; i < TURNS; i++){
		vec4 g = TURN[i];
		if(int(g.x) != k) continue;
		float s = (r / D - g.y) / (g.z - g.y);
		if(s <= 0. || s >= 1.) return 0.;
		// it swells late and closes quickly, and stirs as the cloth does
		float lens = pow(sin(3.14159 * pow(s, 1.4)), 1.25);
		return g.w * lens * (1. + .12 * sin(uTime * .9 + float(k) * 2. + s * 5.));
	}
	return 0.;
}

// The lining: paper, shaded with ink strokes that run into the fold. depth: 0 where the edge turns, 1 at its rim
float underside(Cloth f, float r, float depth){
	Cloth roll = f;
	roll.t += 30. * uUnit * depth * depth / max(f.gap * r, 60.);
	float deep = 1. - smoothstep(0., .95, depth);
	return strokes(roll, r, .1 + .22 * deep + .8 * deep * deep * deep);
}

// The light on the folds shows as the width of the strokes: the long face that rises to a ridge catches it,
// brightest under the ridge; past the ridge lies its shadow, with a little light thrown back into the hollow
float engrave(Cloth f, float r, float body){
	float t = f.t, n = float(f.k);
	float wide = f.gap * r / uUnit;
	float bend = .07 * sin(r / (150. * uUnit) + n * 2.6);
	float face = smoothstep(.3 + bend, 1., t);
	// the light on a face comes and goes along its way
	float glow = .5 + .5 * smoothstep(-.7, .7, sin(r / (175. * uUnit) - n * 2.2 - .9 * t));
	float tone = f.b * pow(face, 1.5) * glow * 1.2;
	// a broad face holds a second, smaller fold
	float own = 1. - abs(t - .4 - bend) / .13;
	tone = max(tone, .5 * max(0., own) * smoothstep(170., 320., wide) * (1. - glow * .5));
	tone = max(tone, .34 * f.a * max(0., 1. - abs(t - .15) / .09) * (1. - glow));
	// Folds die away towards the held point, where the cloth is gathered
	tone = clamp(tone, 0., 1.) * smoothstep(20., 200. * uUnit, r);
	float lum = strokes(f, r, tone * body);
	// The edge of a ridge, where it overhangs its own shadow
	float edge = (t > .5 ? t - 1. : t) * f.gap * r;
	float held = smoothstep(120., 380., r) * body * (t > .5 ? f.b : f.a) * uUnit;
	float lit = .5 + .5 * smoothstep(-.6, .5, sin(r / (175. * uUnit) - (n + (t > .5 ? 1. : 0.)) * 2.2));
	float shade = clamp((edge + .5) * uDpr + .5, 0., 1.) * clamp((15. * held - edge) * uDpr + .5, 0., 1.);
	lum *= 1. - shade * step(.05, held);
	return max(lum, rule(edge + 1.5, 2.6 * held * lit));
}

// An eight pointed star cut as in an old atlas: one flank of every ray filled, the other left as a hairline
float starcut(vec2 v, float size){
	float cover = 0.;
	for(int i = 0; i < 2; i++){
		// the four long rays, then the four short ones between them
		float len = i == 0 ? size : size * .54;
		vec2 p = i == 0 ? v : vec2(v.x + v.y, v.y - v.x) * .7071;
		vec2 a = abs(p);
		float along = max(a.x, a.y), across = min(a.x, a.y);
		float side = sign(p.x) * sign(p.y) * (a.x > a.y ? 1. : -1.);
		float wide = size * .17 * max(0., 1. - along / len);
		float inside = clamp((wide - across) * uDpr + .5, 0., 1.) * step(along, len);
		float edge = rule(across - wide, .45) * step(along, len);
		cover = max(cover, side > 0. || size < 6. ? inside : max(edge, inside * step(across, .5)));
	}
	return cover;
}

// The stars sewn on the cloth, one in some of the squares of a net laid over it: x is the star, y the room cut round it
vec2 sewn(vec2 p, float slide, float floorY){
	vec2 from = p - C;
	vec2 m = C + from * (1. + slide / max(length(from), 1.));
	float shift = p.y - m.y;
	vec2 out_ = vec2(0.);
	float cell = 126. * uUnit;
	vec2 id = floor(m / cell);
	float h = hash2(id + 4.);
	if(h < .64){
		float rank = hash2(id + 19.);
		float size = (rank > .84 ? 27. : rank > .56 ? 17. : rank > .24 ? 10. : 6.) * uUnit;
		vec2 at = (id + .5) * cell + (vec2(hash2(id + 7.), hash2(id + 13.)) - .5) * (cell - 2. * size - 8.);
		// they give way to the stars of the chart as it comes up
		size *= smoothstep(-70., 0., floorY - (at.y + shift));
		if(size > 1.5){
			// drawn round its own place on the screen, so the slide of the cloth never squeezes it
			vec2 v = p - (C + normalize(at - C) * (length(at - C) - slide));
			out_ = vec2(starcut(v, size), clamp((size * .62 - length(v)) * uDpr + .5, 0., 1.));
		}
	}
	// and the dust between them
	float fine = 41. * uUnit;
	vec2 d = floor(m / fine);
	if(hash2(d + 31.) < .28){
		vec2 at = (d + .2 + .6 * vec2(hash2(d + 41.), hash2(d + 43.))) * fine;
		float rad = (.7 + 1.1 * hash2(d + 47.)) * uUnit * smoothstep(-60., 0., floorY - (at.y + shift));
		out_.x = max(out_.x, clamp((rad - length(m - at)) * uDpr + .5, 0., 1.) * step(.2, rad));
	}
	return out_;
}

void main(){
	vec2 p = vec2(gl_FragCoord.x, uSize.y * uDpr - gl_FragCoord.y) / uDpr;
	C = vec2(uSize.x * 1.07 + 20. * uUnit, -.2 * uSize.y);
	D = length(vec2(C.x, uSize.y - C.y));
	vec2 from = p - C;
	float r = length(from), th = atan(from.y, -from.x);

	// The folds smooth out from the top: body is what is left of them here
	float ys = mix(-260., uSize.y + 280., uSmooth);
	float body = smoothstep(-150., 150., p.y + 60. * sin(p.x / (230. * uUnit)) + 34. * sin(p.x / (87. * uUnit) + 1.) - ys);

	float alpha = 1., lum = 0.;
	vec2 h = uFall < 1. ? hem(th) : vec2(1e5, 0.);
	float inside = h.x - r; // towards the hem
	float tilt = 1.;
	if(uFall < 1. && inside < 40.){
		vec2 next = hem(th + .006);
		float slope = (next.x - h.x) / (.006 * max(h.x, 60.));
		tilt = inversesqrt(1. + slope * slope);
	}
	inside *= tilt;
	float outer = (h.x + h.y - r) * (h.y > 1. ? min(1., tilt * 1.6) : tilt);
	if(outer < -1.) discard;

	float at[FOLDS], high[FOLDS];
	ridges(r / D, at, high);
	Cloth f;
	between(th, at, f.k, f.t, f.gap);
	f.a = high[f.k];
	f.b = high[f.k + 1];
	if(inside >= 0.){
		if(body > 0.) lum = engrave(f, r, body);
		float across = f.gap * r;
		// the width of the lining in pixels: a turned edge, never a flap
		float roll = turned(f.k, r) * body * min(across, 118. * uUnit);
		float past = f.t * across; // pixels past the ridge
		float rim = roll - past; // and to the rim of the lining
		if(roll > 3. && rim > -13. * uUnit){
			float ink = underside(f, r, clamp(past / roll, 0., 1.));
			ink = max(ink, clamp((3. - past) * uDpr + .5, 0., 1.));
			ink = max(ink, rule(rim - 2.5, 2.4 * uUnit));
			ink = max(ink, rule(rim - 8. * uUnit, .9 * uUnit) * smoothstep(12., 26., roll / uUnit));
			// a margin of ink, then the bright hem that rims the lining on the cloth below
			float margin = 1. - clamp((-rim - 10. * uUnit) * uDpr + .5, 0., 1.);
			float binding = rule(rim + 4.5 * uUnit, 1.5 * uUnit) * smoothstep(3., 16., roll);
			lum = mix(max(lum * margin, binding), 1. - ink, clamp(rim * uDpr + .5, 0., 1.));
		}
		// The hem is bound with a double line
		if(uFall < 1.){
			float band = 1. - clamp((20. - inside) * uDpr + .5, 0., 1.);
			lum *= band;
			lum = max(lum, max(rule(inside - 7. * uUnit, 1.5 * uUnit), rule(inside - 13. * uUnit, .7 * uUnit)));
		}
		// Stars, slid into their places by the fall
		float slide = (1. - ease(uFall)) * D * .55;
		vec2 star = sewn(p, slide, uFloor);
		// none on the hem and none on the lining
		float outer_ = step(24., inside) * step(roll > 3. ? roll - past : -99., -12. * uUnit);
		lum = mix(lum, 0., star.y * outer_);
		lum = max(lum, star.x * outer_);
		// Paper against the lining where the edge turns over
		if(h.y > 1.) lum = max(lum, rule(inside - .6, 1.3));
		if(h.y <= 1.) alpha = clamp(inside * uDpr + .5, 0., 1.);
	} else {
		// The lining: paper, shaded with ink strokes that run into the fold
		float depth = clamp(-inside / max(h.y * tilt, 1.), 0., 1.);
		float ink = underside(f, r, depth);
		ink = max(ink, clamp((3. + inside) * uDpr + .5, 0., 1.));
		ink = max(ink, rule(outer - 1.1, 1.4 * uUnit));
		ink = max(ink, rule(outer - 6. * uUnit, .65 * uUnit) * step(14., h.y));
		lum = 1. - ink;
		alpha = clamp(outer * uDpr + .5, 0., 1.);
		if(h.y <= 1.){ lum = 0.; alpha = clamp(inside * uDpr + .5, 0., 1.); }
	}

	// Where the cloth has smoothed out over the night that waits underneath, it parts and is gone: the ink draws
	// back in fine wavy lines that get thinner, so the chart comes through them without an edge
	if(p.y > uFloor && body < .25){
		// (round like the vault of the chart, never a level edge)
		float side = 2. * p.x / uSize.x - 1.;
		float rise = p.y - uFloor - 3. - min(86., uSize.x * .08) * side * side - 9. * sin(p.x / (97. * uUnit));
		float solid = clamp(max(body * 4., 1. - rise / (84. * uUnit)), 0., 1.);
		float c = (p.y - min(86., uSize.x * .08) * side * side) / 6.;
		float keep = stroke(c, 6., solid * 3.2);
		alpha *= max(keep, lum);
	}
	color = vec4(mix(INK, PAPER, clamp(lum, 0., 1.)) * alpha, alpha);
}`;
