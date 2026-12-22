// The engravings carved in the round, as gl.ts draws them. The drawing lies on a net as deep as the depth map says,
// layer by layer from the back to the front, and each layer only as far as its outline. The lines of the drawing stay,
// but their width answers to the light, and on the side turned away lines across the stone, like those of the column,
// close the shadow.

import { type Carved, HERMES, type Spot, STATUE, shieldConic } from './carved';

export const CARVED = { athena: STATUE, hermes: HERMES } satisfies Record<string, Carved>;
export type Figure = keyof typeof CARVED;

/** Ellipses as the shader takes them, always as many as it has room for. */
const spots = (list: readonly Spot[], room: number) => {
	const all = Array.from(
		{ length: room },
		(_, i) => list[i] ?? { layer: -1, x: -1e5, y: 0, rx: 1, ry: 1 },
	);
	return { at: all.flatMap(({ x, y, rx, ry }) => [x, y, rx, ry]), on: all.map((s) => s.layer) };
};
/** The uniforms that say which figure is drawn. */
export function measures(
	gl: WebGL2RenderingContext,
	u: Record<string, WebGLUniformLocation | null>,
	name: Figure,
) {
	const { size, map, pivot, axis, shade, calm, bronze, shieldLayer }: Carved = CARVED[name];
	gl.uniform4f(u.uGrid as WebGLUniformLocation, map.layers, map.outlines ? 2 : 1, pivot, shade);
	gl.uniform4f(u.uSize as WebGLUniformLocation, ...size, ...axis);
	// only the statue has things standing in front of her that the drawing goes on behind
	gl.uniform2f(u.uMore as WebGLUniformLocation, name === 'athena' ? 1 : 0, shieldLayer);
	const c = spots(calm, 3);
	const b = spots(bronze, 2);
	gl.uniform4fv(u.uCalm as WebGLUniformLocation, c.at);
	gl.uniform1fv(u.uCalmOn as WebGLUniformLocation, c.on);
	gl.uniform4fv(u.uBronze as WebGLUniformLocation, b.at);
	gl.uniform1fv(u.uBronzeOn as WebGLUniformLocation, b.on);
}

const float = (x: number) => x.toFixed(5);
const [SW, SH] = STATUE.size;
const CONIC = shieldConic();

/** Vertex and fragment shader: head opens both, chunks brings the shadows, the engraved lines and the parting. */
export const reliefShaders = (head: string, chunks: string): [string, string] => [
	`${head}
layout(location=0) in vec2 aUv;
uniform sampler2D uMap; uniform float uLayer;
uniform vec4 uGrid, uSize; // panels across and down, the depth on the axis, the share of shade; the piece and the way it lies
uniform mat3 uTurnBy; uniform vec3 uPlace; uniform vec2 uHalf; uniform float uScale;
out vec2 vUv; out vec3 vP, vN, vObj;
float deep(vec2 uv){ // units in front of the axis
	vec2 half_=.5*uGrid.xy/vec2(textureSize(uMap,0));
	return (textureLod(uMap,(clamp(uv,half_,1.-half_)+vec2(uLayer,0.))/uGrid.xy,0.).r*255.-uGrid.z)*uHalf.x*2./uSize.x;
}
void main(){
	vec3 p=vec3((aUv*2.-1.)*uHalf*vec2(1.,-1.),deep(aUv));
	vec2 by=3.*uGrid.xy/vec2(textureSize(uMap,0));
	float gx=(deep(aUv+vec2(by.x,0.))-deep(aUv-vec2(by.x,0.)))/(4.*by.x*uHalf.x);
	float gy=(deep(aUv-vec2(0.,by.y))-deep(aUv+vec2(0.,by.y)))/(4.*by.y*uHalf.y);
	vN=uTurnBy*vec3(-2.4*gx,-2.4*gy,1.); // a shallow relief under a raking lamp: every slope counts for more
	vUv=aUv; vObj=p; vP=uTurnBy*(p*uScale)+uPlace;
	gl_Position=uCam*vec4(vP,1.);
}`,
	`${head}
in vec2 vUv; in vec3 vP, vN, vObj;
uniform sampler2D uArt, uMap; uniform float uLayer;
uniform vec4 uRect; uniform vec3 uEye, uLamp;
uniform vec4 uGrid, uSize; uniform vec2 uMore; // whether the drawing goes on behind, and the layer that is all bronze
uniform vec4 uCalm[3], uBronze[2]; uniform float uCalmOn[3], uBronzeOn[2];
${chunks}
out vec4 o;
// behind what stands in front of her the drawing goes on: her robe mirrored in the edge of the shield and of the spear
vec2 behind(vec2 s){
	float b=${float(CONIC[1])}*s.y+${float(CONIC[3])}, c=s.y*(${float(CONIC[2])}*s.y+${float(CONIC[4])})+${float(CONIC[5])};
	float disc=b*b-4.*${float(CONIC[0])}*c;
	if(disc>0.){
		float left=(-b-sqrt(disc))/${float(2 * CONIC[0])}-${float(7 / SW)}, right=(-b+sqrt(disc))/${float(2 * CONIC[0])}+${float(12 / SW)};
		if(s.x>left&&s.x<right) return vec2(2.*left-${float(52 / SW)}-s.x,s.y); // past the shadow the shield throws
	}
	vec2 p=s*vec2(${SW}.,${SH}.);
	float mid=${float(STATUE.spear.x)}+(p.y-${float(STATUE.spear.y)})*${float(STATUE.spear.slope)}, half_=${float(STATUE.spear.half + 3)};
	vec4 hand=vec4(${STATUE.hand.map(float).join(',')});
	if(abs(p.x-mid)<half_&&p.y<${float(STATUE.spear.foot)}&&!(p.x>hand.x&&p.y>hand.y&&p.x<hand.z&&p.y<hand.w)) p.x=2.*(mid+half_)-p.x;
	else if(p.x<${float(STATUE.plinth.right)}&&p.y>${float(STATUE.plinth.top)}) p.x+=${float(STATUE.plinth.right)};
	return p/vec2(${SW}.,${SH}.);
}
float spot(vec4 e,float on,vec2 p){ return on==uLayer?length((p-e.xy)/e.zw):9.; }
float calm(vec2 p){ return 1.-smoothstep(.8,1.15,min(spot(uCalm[0],uCalmOn[0],p),min(spot(uCalm[1],uCalmOn[1],p),spot(uCalm[2],uCalmOn[2],p)))); }
float bronze(vec2 p){
	if(uLayer==uMore.y) return 1.;
	return 1.-smoothstep(.75,1.,min(spot(uBronze[0],uBronzeOn[0],p),spot(uBronze[1],uBronzeOn[1],p)));
}
void main(){
	float cover=1.;
	if(uGrid.y>1.5){
		vec2 half_=.5*uGrid.xy/vec2(textureSize(uMap,0));
		cover=texture(uMap,(clamp(vUv,half_,1.-half_)+vec2(uLayer,1.))/uGrid.xy).r;
		float edge=max(fwidth(cover),1e-3)*.7;
		cover=smoothstep(.5-edge,.5+edge,cover);
	}
	vec2 s=uMore.x>.5&&uLayer<.5?behind(vUv):vUv, p=vUv*uSize.xy, at=uRect.xy+s*uRect.zw, dx=dFdx(vUv)*uRect.zw*.75, dy=dFdy(vUv)*uRect.zw*.75;
	vec2 t=textureGrad(uArt,at,dx,dy).rg;
	float a=cover*t.g*parted();
	float lines=clamp(t.r/max(t.g,.01),0.,1.);
	vec3 n=normalize(vN), view=normalize(uEye-vP);
	// faces and what was hidden stay quiet, and the shield is never so dark that its pattern is lost
	float still=calm(p), quiet=(1.-.75*still)*(s==vUv?1.:.55)*(uLayer==uMore.y?.72:1.)*uGrid.w;
	float facing=dot(n,uLamp);
	float shade=max(1.-smoothstep(.12,.7,facing),shadow(vP,0.))*quiet;
	float metal=bronze(p), gleam=smoothstep(.45,.95,pow(max(dot(n,normalize(uLamp+view)),0.),24.))*mix(.5,1.,metal);
	// the lines of the drawing swell on the side turned away and get finer towards the light
	float cut=.5+.2*shade-.14*(1.-shade)-.16*gleam, crisp=max(1.6,.8/max(1e-4,length(fwidth(at))*float(textureSize(uArt,0).x)));
	float draw=clamp((lines-cut)*crisp+.5,0.,1.);
	// across the form the lines of the stone: they follow how deep it is, and so bend round every limb and fold
	float open=1.3-.98*shade-.3*metal*(1.-gleam)*(1.-still)+.4*gleam, g, near;
	float lum=min(draw,engraved(dot(vObj.xy,uSize.zw)-.6*vObj.z,open,g,near));
	float rim=1.-smoothstep(.6,.86,textureLod(uArt,at,2.6).g); // the outline stays one clean stroke of ink
	if(uLayer>.5||s==vUv) lum=min(lum,1.-rim);
	if(a<.004) discard;
	o=vec4(mix(INK,PAPER,lum)*a,a);
}`,
];

/** The net: a grid over the piece, fine enough for the folds. */
export function net(): { data: number[]; index: number[] } {
	const [X, Y] = [120, 192];
	const data: number[] = [];
	const index: number[] = [];
	for (let j = 0; j <= Y; j++)
		for (let i = 0; i <= X; i++) {
			data.push(i / X, j / Y);
			if (i === X || j === Y) continue;
			const a = j * (X + 1) + i;
			const b = a + X + 1;
			index.push(a, b, a + 1, a + 1, b, b + 1);
		}
	return { data, index };
}
