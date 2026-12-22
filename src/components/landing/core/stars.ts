// Engraved stars for a shader: needles crossed, large and small, and the dust of the milky way between them. The night
// before the sunrise (film/dawn) and the night round the column (show) are strewn with the same ones.

export const STARS = `
float chance(int n, uint salt){
	uint x = (uint(n) * 2654435761u) ^ (salt * 1274126177u);
	x = (x ^ (x >> 15)) * 2246822519u;
	return float((x ^ (x >> 13)) & 65535u) / 65535.;
}
/** How much of this pixel a stroke of this half width covers, this far off its middle. */
float needle(float off, float wide){ return clamp(wide - off + .5, 0., 1.) * min(1., 2. * wide); }
// The cells lie askew, or the stars would stand in rows
const mat2 ASKEW = mat2(.891, .454, -.454, .891);
/** One star at most to a cell, in pixels from the upper left. The light at sun.xy that reaches sun.z far puts them out,
 *  the nearest to it first. high: the height of the picture; stir: how much they twinkle, and the time. */
float star(vec2 p, float cell, uint salt, float most, float high, vec3 sun, vec2 stir){
	vec2 home = floor(ASKEW * p / cell);
	int id = int(home.x) * 7919 + int(home.y) * 104729;
	float own = chance(id, salt + 1u), size = chance(id, salt + 2u);
	vec2 middle = (home + .16 + .68 * vec2(chance(id, salt + 3u), chance(id, salt + 4u))) * cell * ASKEW;
	// The milky way runs from the lower left to the upper right
	float off = dot(middle, vec2(.45, .89)) / high - .62 - .07 * sin(middle.x / high * 5.), band = exp(-off * off * 16.);
	if(own > mix(.24, .84, band)) return 0.;
	float arm = most * (.3 + .7 * size * size) * (1. + .22 * stir.x * sin(stir.y * (.9 + 1.6 * own) + size * 6.283));
	arm *= smoothstep(.75, 1.7, length(middle - sun.xy) / max(sun.z, 1.));
	if(arm < .5) return 0.;
	vec2 d = abs(p - middle), e = vec2(d.x + d.y, abs(d.x - d.y)) * .7071;
	float wide = max(.17 * arm, .55), turned = .46 * arm;
	return max(
		max(needle(d.x, wide * max(0., 1. - d.y / arm)), needle(d.y, wide * max(0., 1. - d.x / arm))),
		max(needle(e.x, wide * max(0., 1. - e.y / turned)), needle(e.y, wide * max(0., 1. - e.x / turned)))
	);
}
/** px: device pixels to a pixel of the page. */
float stars(vec2 p, float px, float high, vec3 sun, vec2 stir){
	return max(star(p, 172. * px, 11u, 21. * px, high, sun, stir), star(p + 31. * px, 43. * px, 23u, 6. * px, high, sun, stir));
}`;
