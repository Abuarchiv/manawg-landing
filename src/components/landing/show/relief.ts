// The statue of Athena carved in the round, as gl.ts draws her. Her drawing lies on a net as deep as the depth map
// says, the shield as a layer of its own in front of the figure, and she stands on a slab that is a real box. Over the
// drawing lie the burin strokes of scripts/hatch.mjs, each fold, arm and dish cut across its own form, and their width
// is the lamp: on the side turned away they swell and close into shadow, towards the light they end in points and
// leave the stone bare. As she turns the lamp goes round her, and the shadow crosses from one side to the other.

import { CALM, STATUE, STROKE, shieldConic } from './carved';

const float = (x: number) => x.toFixed(5);
const [W, H] = STATUE.size;
const { map, shield, plinth } = STATUE;
const CONIC = shieldConic();
/** Segments of one stroke. */
const BENDS = 10;

const spot = ([layer, x, y, rx, ry]: (typeof CALM)[number]) =>
	`if(uLayer==${float(layer)}) d=min(d,length((p-vec2(${float(x)},${float(y)}))/vec2(${float(rx)},${float(ry)})));`;

/** What net, strokes and box share: a point of the piece, so many pixels of the piece in front of the axis. */
const PLACE = `
uniform mat3 uTurnBy; uniform vec3 uPlace; uniform vec2 uHalf; uniform float uScale;
vec3 place(vec2 at,float z){
	return vec3((at/vec2(${W}.,${H}.)*2.-1.)*uHalf*vec2(1.,-1.),z*uHalf.x*2./${W}.);
}`;

/** The depth map as net and strokes read it: pixels in front of the axis, and the slope of the smooth volume. */
const DEPTH = `
uniform sampler2D uMap;
float deep(vec2 uv,float layer,float row){
	vec2 h=.5/vec2(${map.width}.,${map.height}.);
	return textureLod(uMap,(clamp(uv,h,1.-h)+vec2(layer,row))/vec2(${map.layers}.,${map.rows}.),0.).r*${float(255 * STATUE.step)}-${float(STATUE.zero)};
}
// the light falls on the smooth volume, not on every fold: that would break its lines into ticks
vec3 slope(vec2 uv,float layer,out float mean){
	vec2 by=vec2(4./${map.width}.,4./${map.height}.);
	float e=deep(uv+vec2(by.x,0.),layer,2.), w=deep(uv-vec2(by.x,0.),layer,2.), n=deep(uv-vec2(0.,by.y),layer,2.), s=deep(uv+vec2(0.,by.y),layer,2.);
	mean=(e+w+n+s)*.25;
	return vec3(-1.25*(e-w)/(2.*by.x*${W}.),-1.25*(n-s)/(2.*by.y*${H}.),1.);
}`;

/** Whether the drawing is there at vUv, and the layer's outline: both cut with an edge one pixel soft. */
const OUTLINE = `
float covered(vec2 uv,float layer){
	vec2 half_=.5/vec2(${map.width}.,${map.height}.);
	float cover=texture(uMap,(clamp(uv,half_,1.-half_)+vec2(layer,1.))/vec2(${map.layers}.,${map.rows}.)).r;
	float edge=max(fwidth(cover),1e-3)*.7;
	return smoothstep(.5-edge,.5+edge,cover);
}`;

/** Vertex and fragment shader of the statue: head opens both, chunks brings the shadows, the engraved lines and the
 * parting. */
export const reliefShaders = (head: string, chunks: string): [string, string] => [
	`${head}
layout(location=0) in vec2 aUv;
uniform float uLayer; uniform vec4 uOver;
${PLACE}${DEPTH}
out vec2 vUv; out vec3 vN;
void main(){
	vec2 uv=mix(uOver.xy,uOver.zw,aUv);
	float mean;
	vN=uTurnBy*slope(uv,uLayer,mean);
	vUv=uv;
	gl_Position=uCam*vec4(uTurnBy*(place(uv*vec2(${W}.,${H}.),deep(uv,uLayer,0.))*uScale)+uPlace,1.);
}`,
	`${head}
in vec2 vUv; in vec3 vN;
uniform sampler2D uArt, uMap; uniform float uLayer;
uniform vec4 uRect; uniform vec3 uLamp;
${chunks}${OUTLINE}
out vec4 o;
float calm(vec2 p){
	float d=9.;
	${CALM.map(spot).join('\n\t')}
	return 1.-smoothstep(.85,1.12,d);
}
// behind the shield her drawing stops and bare stone begins, which the strokes then shade
bool behind(vec2 s){
	float b=${float(CONIC[1])}*s.y+${float(CONIC[3])}, c=s.y*(${float(CONIC[2])}*s.y+${float(CONIC[4])})+${float(CONIC[5])};
	float disc=b*b-4.*${float(CONIC[0])}*c;
	return uLayer<.5&&disc>0.&&s.x>(-b-sqrt(disc))/${float(2 * CONIC[0])}-${float(5 / W)};
}
void main(){
	vec2 p=vUv*vec2(${W}.,${H}.), at=uRect.xy+vUv*uRect.zw, dx=dFdx(vUv)*uRect.zw*.75, dy=dFdy(vUv)*uRect.zw*.75;
	vec2 t=textureGrad(uArt,at,dx,dy).rg;
	// ink or paper and there or not, cut with an edge one pixel soft, however close the drawing comes
	float l=clamp(t.r/max(t.g,.01),0.,1.), lw=clamp(fwidth(l)*.6,.02,.5), there=clamp((t.g-.5)/max(fwidth(t.g),1e-3)+.5,0.,1.);
	float round_=textureLod(uArt,at,2.6).g, rw=clamp(fwidth(round_)*.6,.004,.2);
	float a=covered(vUv,uLayer)*there*parted();
	if(a<.004) discard;
	// the lines of the drawing swell on the side turned away and get finer towards the light
	float shade=smoothstep(.55,-.05,dot(normalize(vN),uLamp)), still=calm(p);
	float cut=.5+(1.-still)*(.14*shade-.08*(1.-shade));
	float lum=smoothstep(cut-lw,cut+lw,l);
	if(behind(vUv)) lum=1.;
	else lum=min(lum,smoothstep(.73-rw,.73+rw,round_)); // the outline stays one clean stroke of ink
	o=vec4(mix(INK,PAPER,lum)*a,a);
}`,
];

/** The strokes: one ribbon, drawn once for each, along the curve its ten numbers say (scripts/hatch.mjs). */
export const strokeShaders = (head: string, chunks: string): [string, string] => [
	`${head}
layout(location=0) in vec2 aOn; // along the stroke from 0 to 1, side of its middle
layout(location=1) in vec4 aFrom; // first point, bend
layout(location=2) in vec4 aTo; // last point, where across its fold it begins and ends (thousandths)
layout(location=3) in vec2 aCut; // layer and four times the kind, amount (thousandths)
uniform vec3 uLamp; uniform vec2 uView; uniform float uGleam;
${PLACE}${DEPTH}
out vec2 vUv; out float vAcross, vWide; flat out float vLayer;
vec4 project(vec2 at,float z){ return uCam*vec4(uTurnBy*(place(at,z)*uScale)+uPlace,1.); }
void main(){
	float kind=floor(aCut.x/4.), layer=aCut.x-4.*kind, amount=aCut.y*.001, t=aOn.x;
	vec2 p=mix(mix(aFrom.xy,aFrom.zw,t),mix(aFrom.zw,aTo.xy,t),t);
	vec2 along=normalize(mix(aFrom.zw-aFrom.xy,aTo.xy-aFrom.zw,t)+1e-4), out_=vec2(-along.y,along.x);
	vec2 uv=p/vec2(${W}.,${H}.);
	float z=${float(plinth.front + 1)}, mean;
	vec3 n=vec3(0.,0.,1.);
	if(layer<1.5){
		z=deep(uv,layer,0.);
		// round as the body, and round once more as the fold the stroke is cut across
		float s=mix(aTo.z,aTo.w,t)*.002-1.;
		n=normalize(slope(uv,layer,mean))+vec3(normalize(aTo.xy-aFrom.xy)*vec2(1.,-1.),0.)*s*.75;
	}
	float lit=dot(normalize(uTurnBy*n),uLamp), shade=clamp(smoothstep(.5,-.08,lit)+amount,0.,1.), share;
	if(kind==${float(STROKE.cross)}) share=.36*smoothstep(.72,1.,shade);
	else if(kind==${float(STROKE.fixed)}) share=amount;
	else if(kind==${float(STROKE.dish)}){
		// a dish keeps its shade in a crescent on the side away from the lamp
		vec2 to=normalize((p-vec2(${float(shield.x)},${float(shield.y)}))*vec2(1.,-1.));
		share=.6*smoothstep(.4,.95,-dot(to,normalize(uLamp.xy)));
	}
	// a fine line of the stone lives on in the half light, and fills out in the shadow
	else share=.56*shade+.19*smoothstep(.82,.48,lit);
	if(kind==${float(STROKE.helmet)}){ // on bronze a bare lozenge travels as she turns
		vec2 q=mat2(.83,-.56,.56,.83)*(p-vec2(396.,162.)); q.x+=uGleam*46.;
		share=max(share,.14)*smoothstep(.7,1.5,length(q/vec2(17.,78.)));
	}
	float k=2.*t-1.;
	vec4 here=project(p,z), next=project(p+out_,z);
	float px=length((next.xy/next.w-here.xy/here.w)*uView*.5); // pixels of the screen to one of the piece
	// a burin goes in and out in a point; the long cuts of a cast shadow only at their very ends
	float wide=share*${float(8.5)}*px*(1.-pow(abs(k),kind==${float(STROKE.fixed)}?10.:4.)), room=wide*.5+1.;
	vec2 at=p+out_*aOn.y*room/max(px,1e-3);
	vUv=at/vec2(${W}.,${H}.); vAcross=aOn.y*room; vWide=wide; vLayer=layer;
	gl_Position=project(at,z+14.); // a hair in front of the net, which is coarser than the depth map
}`,
	`${head}
in vec2 vUv; in float vAcross, vWide; flat in float vLayer;
uniform sampler2D uArt, uMap; uniform vec4 uRect; uniform float uFine; // the finest cut, in pixels
${chunks}${OUTLINE}
out vec4 o;
void main(){
	// what would be thinner than a burin cuts ends there, in a point
	float a=clamp(vWide*.5-abs(vAcross)+.5,0.,1.)*smoothstep(.55*uFine,uFine,vWide)*parted();
	if(vLayer<1.5) a*=covered(vUv,vLayer)*smoothstep(.4,.6,texture(uArt,uRect.xy+vUv*uRect.zw).g);
	if(a<.004) discard;
	o=vec4(INK*a,a);
}`,
];

/** The slab: the drawing shows its front, a real box shows its sides as well when she turns. */
export const plinthShaders = (head: string, chunks: string): [string, string] => [
	`${head}
layout(location=0) in vec3 aAt; // pixels of the piece: across, down, in front of the axis
layout(location=1) in vec3 aFace; // the way the face looks
${PLACE}
out vec3 vAt; flat out vec3 vFace;
void main(){
	vAt=aAt; vFace=aFace;
	gl_Position=uCam*vec4(uTurnBy*(place(aAt.xy,aAt.z)*uScale)+uPlace,1.);
}`,
	`${head}
in vec3 vAt; flat in vec3 vFace;
uniform vec2 uHalf;
${chunks}
out vec4 o;
float rule(float d,float wide){ float px=fwidth(d); return 1.-smoothstep(wide-px,wide+px,d); }
void main(){
	bool top=vFace.y>.5, side=abs(vFace.x)>.5;
	float across=side?vAt.z:vAt.x, from=side?${float(plinth.back)}:${float(plinth.left)}, to=side?${float(plinth.front)}:${float(plinth.right)};
	float upper=top?vAt.z-(${float(plinth.back)}):vAt.y-${float(plinth.top)}, lower=top?${float(plinth.front)}-vAt.z:${float(plinth.bottom)}-vAt.y;
	float ink=max(rule(min(across-from,to-across),5.),max(rule(upper,4.5),rule(lower,top?4.:5.)));
	// the side that comes into view is the dark one: close lines along the stone
	if(side){ float g, near; engraved(vAt.y*uHalf.x*2./${W}.,1.,g,near); ink=max(ink,smoothstep(-near,near,g-.42)); }
	float a=parted();
	o=vec4(mix(PAPER,INK,ink)*a,a);
}`,
];

/** The box of the slab: front, both sides and top, as points and the way each face looks. */
export function slab(): { data: number[]; index: number[] } {
	const { left: l, right: r, top: t, bottom: b, front: f, back: k } = plinth;
	const faces = [
		[0, 0, 1, l, t, f, r, t, f, l, b, f, r, b, f],
		[-1, 0, 0, l, t, k, l, t, f, l, b, k, l, b, f],
		[1, 0, 0, r, t, f, r, t, k, r, b, f, r, b, k],
		[0, 1, 0, l, t, k, r, t, k, l, t, f, r, t, f],
	];
	const data: number[] = [];
	const index: number[] = [];
	faces.forEach((face, i) => {
		for (let c = 0; c < 4; c++) data.push(...face.slice(3 + c * 3, 6 + c * 3), ...face.slice(0, 3));
		index.push(...[0, 2, 1, 1, 2, 3].map((v) => i * 4 + v));
	});
	return { data, index };
}

/** The net: a grid over one layer, fine enough for the folds. */
export function net(): { data: number[]; index: number[] } {
	const [X, Y] = [96, 160];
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

/** The ribbon every stroke is drawn on: a strip with two points to each step along it. */
export function ribbon(): number[] {
	const data: number[] = [];
	for (let i = 0; i <= BENDS; i++) data.push(i / BENDS, -1, i / BENDS, 1);
	return data;
}

/** The part of the piece the net of each layer covers, as shares of its size. */
export const BOXES = STATUE.boxes.map(([x0, y0, x1, y1]) => [x0 / W, y0 / H, x1 / W, y1 / H]);
