// The statue of Athena carved in the round, as gl.ts draws her. Her drawing lies on a net as deep as the depth map
// says, layer by layer from the back to the front, and she stands on a slab that is a real box. The lines of the
// drawing stay, but their width answers to the lamp. On the side turned away more lines, like those of the column,
// run round the form and swell into the shadow; the lit side stays bare paper, and on bronze a bare lozenge travels
// as she turns.

import { STATUE, shieldConic } from './carved';

const float = (x: number) => x.toFixed(5);
const [W, H] = STATUE.size;
const { map, shield, spear, plinth } = STATUE;
const CONIC = shieldConic();

/** Ellipses on the piece (middle, half axes) with the layer they are on. */
type Spot = readonly [layer: number, x: number, y: number, rx: number, ry: number];
/** Faces and hands take no added lines, more make them old or blind; the crest has all the lines it needs. */
const CALM: readonly Spot[] = [
	[0, 402, 262, 70, 128], // her face and throat
	[0, 392, 397, 54, 54], // the head on her breast
	[0, 122, 300, 48, 58], // the fist round the spear
	[0, 292, 130, 62, 120],
	[0, 410, 35, 90, 45],
	[2, 705, 745, 72, 68], // the fingers on the shield
	[2, 714, 1040, 66, 108], // the head on the shield
	[3, 137, 1143, 52, 34], // the eyes of the owl
];
const spot = ([layer, x, y, rx, ry]: Spot) =>
	`if(uLayer==${float(layer)}) d=min(d,length((p-vec2(${float(x)},${float(y)}))/vec2(${float(rx)},${float(ry)})));`;

/** Vertex shared by net and box: a point of the piece, so many pixels of the piece in front of the axis. */
const PLACE = `
uniform mat3 uTurnBy; uniform vec3 uPlace; uniform vec2 uHalf; uniform float uScale;
vec3 place(vec2 at,float z){
	return vec3((at/vec2(${W}.,${H}.)*2.-1.)*uHalf*vec2(1.,-1.),z*uHalf.x*2./${W}.);
}`;

/** Vertex and fragment shader of the statue: head opens both, chunks brings the shadows, the engraved lines and the
 * parting. */
export const reliefShaders = (head: string, chunks: string): [string, string] => [
	`${head}
layout(location=0) in vec2 aUv;
uniform sampler2D uMap; uniform float uLayer; uniform vec4 uOver;
${PLACE}
out vec2 vUv; out vec3 vP, vN; out float vDeep;
float deep(vec2 uv,float row){ // pixels of the piece in front of the axis
	vec2 h=.5/vec2(${map.width}.,${map.height}.);
	return textureLod(uMap,(clamp(uv,h,1.-h)+vec2(uLayer,row))/vec2(${map.layers}.,${map.rows}.),0.).r*${float(255 * STATUE.step)}-${float(STATUE.zero)};
}
void main(){
	vec2 uv=mix(uOver.xy,uOver.zw,aUv), by=vec2(4./${map.width}.,4./${map.height}.);
	// the light falls on the smooth volume, not on every fold: that would break its lines into ticks
	float e=deep(uv+vec2(by.x,0.),2.), w=deep(uv-vec2(by.x,0.),2.), n=deep(uv-vec2(0.,by.y),2.), s=deep(uv+vec2(0.,by.y),2.);
	float gx=(e-w)/(2.*by.x*${W}.), gy=(n-s)/(2.*by.y*${H}.);
	vec3 p=place(uv*vec2(${W}.,${H}.),deep(uv,0.));
	// a mean of five: the steps of the map would set the lines of the stone trembling
	vDeep=(deep(uv,2.)+e+w+n+s)*.2*uHalf.x*2./${W}.;
	vN=uTurnBy*vec3(-1.25*gx,-1.25*gy,1.);
	vUv=uv; vP=uTurnBy*(p*uScale)+uPlace;
	gl_Position=uCam*vec4(vP,1.);
}`,
	`${head}
in vec2 vUv; in vec3 vP, vN; in float vDeep;
uniform sampler2D uArt, uMap; uniform float uLayer;
uniform vec4 uRect; uniform vec3 uLamp; uniform vec2 uHalf; uniform float uGleam; // -1 to 1 as she turns
${chunks}
out vec4 o;
// behind what stands in front of her the drawing goes on: her robe mirrored in the edge of the shield and of the
// spear, and the shaft of the spear under her fist and behind the owl
vec2 behind(vec2 s){
	vec2 p=s*vec2(${W}.,${H}.);
	if(uLayer==1.){
		${STATUE.covered
			.map(
				([top, bottom, from]) =>
					`if(p.y>${float(top)}&&p.y<${float(bottom)}){ float y=${float(from)}+mod(p.y-${float(top)},${float(STATUE.free)}); return vec2(p.x+(y-p.y)*${float(spear.slope)},y)/vec2(${W}.,${H}.); }`,
			)
			.join('\n\t\t')}
		return s;
	}
	if(uLayer!=0.) return s;
	float b=${float(CONIC[1])}*s.y+${float(CONIC[3])}, c=s.y*(${float(CONIC[2])}*s.y+${float(CONIC[4])})+${float(CONIC[5])};
	float disc=b*b-4.*${float(CONIC[0])}*c;
	if(disc>0.){
		float left=(-b-sqrt(disc))/${float(2 * CONIC[0])}-${float(7 / W)}, right=(-b+sqrt(disc))/${float(2 * CONIC[0])}+${float(12 / W)};
		if(s.x>left&&s.x<right) return vec2(2.*left-${float(52 / W)}-s.x,s.y); // past the shadow the shield throws
	}
	float mid=${float(spear.x)}+(p.y-${float(spear.y)})*${float(spear.slope)}, half_=${float(spear.half + 4)};
	if(abs(p.x-mid)<half_&&p.y<${float(spear.foot)}&&!(p.y>250.&&p.y<350.)) return vec2(2.*(mid+half_)-p.x,p.y)/vec2(${W}.,${H}.);
	return s;
}
float calm(vec2 p){
	float d=9.;
	${CALM.map(spot).join('\n\t')}
	return 1.-smoothstep(.85,1.12,d);
}
// a pointed bare stripe: a to it from its middle line, b along it
float lozenge(float a,float b,float wide,float len){
	float k=1.-b*b/(len*len);
	return k>0.?1.-smoothstep(-4.,4.,abs(a)-wide*k):0.;
}
void main(){
	vec2 half_=.5/vec2(${map.width}.,${map.height}.);
	float cover=texture(uMap,(clamp(vUv,half_,1.-half_)+vec2(uLayer,1.))/vec2(${map.layers}.,${map.rows}.)).r;
	float edge=max(fwidth(cover),1e-3)*.7;
	cover=smoothstep(.5-edge,.5+edge,cover);
	vec2 s=behind(vUv), p=vUv*vec2(${W}.,${H}.), at=uRect.xy+s*uRect.zw, dx=dFdx(vUv)*uRect.zw*.75, dy=dFdy(vUv)*uRect.zw*.75;
	vec2 t=textureGrad(uArt,at,dx,dy).rg;
	// ink or paper and there or not, cut with an edge one pixel soft, however close the drawing comes
	float l=clamp(t.r/max(t.g,.01),0.,1.), lw=clamp(fwidth(l)*.6,.02,.5), there=clamp((t.g-.5)/max(fwidth(t.g),1e-3)+.5,0.,1.);
	float round_=textureLod(uArt,at,2.6).g, rw=clamp(fwidth(round_)*.6,.004,.2);
	float a=cover*there*parted();
	if(a<.004) discard;
	bool hidden=distance(s,vUv)>1e-4;

	// the ways the engraved lines follow: across the body and bending round it, in rings on the shield and the helmet
	float unit=uHalf.x*2./${W}., way=(.93*(${H}.-p.y)+.36*p.x)*unit-.45*vDeep, metal=0., gleam=0.;
	if(uLayer==2.){
		vec2 d=p-vec2(${float(shield.x)},${float(shield.y)});
		vec2 axis=vec2(${float(Math.sin(shield.lean))},${float(Math.cos(shield.lean))});
		float r=length(vec2(dot(d,vec2(axis.y,-axis.x))/${float(shield.short)},dot(d,axis)/${float(shield.long)}));
		way=r*${float(shield.short)}*unit; metal=1.-smoothstep(.61,.64,r);
		// on a polished disc the light stands as two bare wedges face to face, and turns as she does
		float wedge=cos(2.*(atan(dot(d,axis)/${float(shield.long)},dot(d,vec2(axis.y,-axis.x))/${float(shield.short)})+2.2+uGleam*.9));
		gleam=smoothstep(.25,.95,wedge);
	}
	vec2 bowl=p-vec2(392.,165.);
	if(uLayer==0.&&length(bowl/vec2(92.,70.))<1.){
		way=length(bowl-vec2(0.,85.))*unit; metal=1.;
		vec2 q=mat2(.83,-.56,.56,.83)*bowl; q.x+=uGleam*42.;
		gleam=lozenge(q.x,q.y,15.,88.);
	}

	vec3 n=normalize(vN);
	float facing=dot(n,uLamp), shade=smoothstep(.52,-.02,facing), still=calm(p);
	float rim=1.-smoothstep(.73-rw,.73+rw,round_); // the outline stays one clean stroke of ink

	// the lines of the drawing swell on the side turned away and get finer towards the light
	float cut=.5+(1.-still)*(.16*shade-.1*(1.-shade));
	float draw=smoothstep(cut-lw,cut+lw,l);
	// the added lines: their share of the pitch. What would be thinner than a burin cuts is left out
	float wide=max(mix(.58*shade,.4+.24*shade,metal),.55*shadow(vP,0.));
	wide*=(1.-still)*(1.-gleam*metal)*(hidden?.5:1.)*(uLayer==1.?0.:1.);
	wide*=smoothstep(.09,.2,wide);
	float g, near; engraved(way,1.,g,near);
	float ink=smoothstep(-near,near,g-(1.-wide))*smoothstep(0.,.1,wide);
	float lum=min(draw,1.-ink);
	if(!hidden) lum=min(lum,1.-rim);
	o=vec4(mix(INK,PAPER,lum)*a,a);
}`,
];

/** The slab: the drawing shows its front, a real box shows its sides as well when she turns. */
export const plinthShaders = (head: string, chunks: string): [string, string] => [
	`${head}
layout(location=0) in vec3 aAt; // pixels of the piece: across, down, in front of the axis
layout(location=1) in vec3 aFace; // the way the face looks
${PLACE}
out vec3 vAt, vN, vP; flat out vec3 vFace;
void main(){
	vec3 p=place(aAt.xy,aAt.z);
	vAt=aAt; vFace=aFace; vN=uTurnBy*aFace; vP=uTurnBy*(p*uScale)+uPlace;
	gl_Position=uCam*vec4(vP,1.);
}`,
	`${head}
in vec3 vAt, vN, vP; flat in vec3 vFace;
uniform vec3 uLamp; uniform vec2 uHalf;
${chunks}
out vec4 o;
float rule(float d,float wide){ float px=fwidth(d); return 1.-smoothstep(wide-px,wide+px,d); }
void main(){
	bool top=vFace.y>.5, side=abs(vFace.x)>.5;
	float across=side?vAt.z:vAt.x, from=side?${float(plinth.back)}:${float(plinth.left)}, to=side?${float(plinth.front)}:${float(plinth.right)};
	float upper=top?vAt.z-(${float(plinth.back)}):vAt.y-${float(plinth.top)}, lower=top?${float(plinth.front)}-vAt.z:${float(plinth.bottom)}-vAt.y;
	float ink=max(rule(min(across-from,to-across),7.),max(rule(upper,6.),rule(lower,top?5.:10.)));
	ink=max(ink,rule(abs(upper-15.),1.6)*(top?0.:1.)); // the moulding under the upper edge
	float shade=smoothstep(.52,-.02,dot(normalize(vN),uLamp)), g, near;
	engraved(vAt.y*uHalf.x*2./${W}.,1.,g,near);
	float wide=.62*shade*(top?0.:1.);
	ink=max(ink,smoothstep(-near,near,g-(1.-wide))*smoothstep(.06,.16,wide));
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

/** The part of the piece the net of each layer covers, as shares of its size. */
export const BOXES = STATUE.boxes.map(([x0, y0, x1, y1]) => [x0 / W, y0 / H, x1 / W, y1 / H]);
