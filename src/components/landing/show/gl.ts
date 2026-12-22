// Draws the column and everything that circles it: a small WebGL 2 renderer for exactly four kinds of things.
//
//   column   a turned stone with a spiral band of figures, shaded by engraved lines whose width is the light
//   slab     a sheet with round corners, two faces and an edge: a card of the app, a coin, a phone
//   plate    a cut-out engraving
//   relief   the statue: her engraving on a net as deep as what it shows, carved of the same stone (relief.ts)
//
// Units: x to the right, y up, z towards the viewer; the axis of the column is x = z = 0.

import { STARS } from '../core/stars';
import { BOXES, net, plinthShaders, reliefShaders, ribbon, slab, strokeShaders } from './relief';

export type Vec3 = [number, number, number];
/** A piece of a sheet of pictures: left, top, width, height as shares of the sheet. */
export type Rect = readonly [number, number, number, number];

/** Where a thing is and how it is turned: position, turn about y, x and z (radians), size, bend about the axis behind it. */
export interface Pose {
	at: Vec3;
	ry?: number;
	rx?: number;
	rz?: number;
	size?: number;
	bend?: number;
	/** Lies on top of what has less of it, whatever is nearer to the eye: a card in front of its phone. */
	above?: number;
	/** The turns are meant within this frame (three columns) instead of the world: that of the eye. */
	frame?: Float32Array;
}

export interface Slab extends Pose {
	kind: 'slab';
	w: number;
	h: number;
	/** Radius of the corners and thickness of the edge. */
	r: number;
	d: number;
	/** Pictures of the two faces: a piece of the app sheet, a piece of the art sheet (printed in ink) or plain ink. */
	front: Face;
	back: Face;
	/** Share of the shadow this slab throws on the column. */
	shade?: number;
	/** Makes room for the words (Plate). */
	ends?: boolean;
	/** Made of glass and metal, with a black frame round the screen. */
	phone?: boolean;
	/** What has been taken off the screen of a phone and left an empty place there: middle (from the middle of the screen, to
	 * the right and up), width and height in pixels of the app, and the screen it was on. */
	gone?: (readonly [x: number, y: number, w: number, h: number, screen: number])[];
}
export interface Plate extends Pose {
	kind: 'plate';
	w: number;
	h: number;
	art: Rect;
	/** Out of focus by this many halvings of the picture. */
	blur?: number;
	/** Runs out towards the top together with the stone, and round the words. */
	ends?: boolean;
}
/** The statue carved in the round: her drawing on a net, as deep as scripts/depths.mjs made it. */
export interface Relief extends Pose {
	kind: 'relief';
	w: number;
	h: number;
	art: Rect;
	/** Runs out towards the top together with the stone, and round the words. */
	ends?: boolean;
}
/** A piece of the app, an engraving, plain ink, the night (as through a window), its stars alone, or a screen of the app that is pushed aside by the next one. */
export type Face =
	| { ui: Rect }
	| { art: Rect }
	| 'ink'
	| 'night'
	| 'stars'
	| { screen: number; next?: number; slide?: number };
export type Thing = Slab | Plate | Relief;

export interface Shot {
	/** Turns of the column; the band at the front shows the frieze round(turn * per). */
	turn: number;
	/** Distance of the eye from the point it looks at, and how wide it sees from top to bottom (radians). */
	dist: number;
	fov: number;
	/** The eye: how far it stands to the right and above, both as angles. */
	yaw: number;
	pitch: number;
	/** Tilt of the picture, and the point the eye looks at. */
	roll: number;
	look: Vec3;
	/** Shift of the whole picture as a share of half the width and half the height. */
	shift: [number, number];
	/** Where the stone runs out towards the top, as shares of the height from below; the same number twice: nowhere. */
	fade: [number, number];
	/** Where the words stand: middle and half size as shares of the picture from the lower left, and how much the sky makes room. */
	words: readonly [number, number, number, number, number];
	/** The ground behind the canvas is ink: edges turn to paper. */
	night: boolean;
	/** How much light there is on the stone: at 0 it is all ink, and out of that the lines come up. */
	dawn: number;
	things: Thing[];
}

/** What a course of the stone carries. The number is what the shader calls it; 0 is the band of figures. */
const COURSE = { flutes: 1, plain: 2, key: 3, leaves: 4, flowers: 5 } as const;
/** How wide one piece of an ornament is, measured by the height of its course. */
const PIECE: Record<number, number> = { 3: 6 / 11, 4: 0.6, 5: 1.02 };
/** A point of the turned profile: height, radius, and the ornament from here down to the next point. */
type Point = readonly [number, number, (keyof typeof COURSE)?];

/** The stone: pitch of the band, its radius, and the turned profile above and below. */
export interface Stone {
	pitch: number;
	radius: number;
	/** Friezes to one turn. */
	per: number;
	top: number;
	foot: number;
	above: readonly Point[];
	below: readonly Point[];
}

const INK = '0.0392,0.4118,0.2196';
const PAPER = '0.9882,0.9882,0.9882';
const LIGHT: Vec3 = [-0.42, 0.5, 0.757];
const SHADOWS = 10;
const GAPS = 5;

const HEAD = `#version 300 es
precision highp float;
precision highp sampler2DArray;
uniform mat4 uCam;
const vec3 LIGHT=vec3(${LIGHT.join(',')});
const vec3 INK=vec3(${INK});
const vec3 PAPER=vec3(${PAPER});
const float TAU=6.2831853;
uniform float uNight;
`;
/** What the slabs hold off the light at a point; the nearest ones only, from which they are at least so far away. */
const SHADE = `
uniform int uCount;
uniform vec4 uAt[${SHADOWS}]; // place, share of the shadow
uniform mat3 uRot[${SHADOWS}];
uniform vec4 uBox[${SHADOWS}]; // half width, half height, radius of the corners, bend
float shadow(vec3 p,float least){
	float dark=0.;
	for(int i=0;i<uCount;i++){
		vec3 a=(p-uAt[i].xyz)*uRot[i], b=LIGHT*uRot[i];
		float t=-a.z/b.z; if(t<=least) continue;
		vec2 hit=a.xy+b.xy*t; float soft=.05+.09*t;
		vec2 q=abs(hit)-uBox[i].xy+uBox[i].z;
		float d=length(max(q,0.))+min(max(q.x,q.y),0.)-uBox[i].z;
		dark=max(dark,(1.-smoothstep(-soft,soft,d))*uAt[i].w*smoothstep(.12,.45,abs(b.z)));
	}
	return dark;
}`;

/** Engraved light: lines along equal values of way, as wide as the shade is deep (open: 0 all ink, 1.2 bare paper) and
 * always about as far apart on the screen: coming closer, a new line grows between every two. */
const ENGRAVE = `
uniform float uLine; // pixels to one engraved line
float engraved(float way,float open,out float g,out float near){
	float per=1./clamp(length(vec2(dFdx(way),dFdy(way))),1e-4,1.), level=clamp(log2(per/uLine),0.,7.), many=exp2(floor(level)), more=smoothstep(0.,1.,fract(level));
	float q=way*many; near=many*(1.+more)/per; g=mix(abs(fract(q)-.5),abs(fract(q*2.)-.5),more)*2.;
	float cut=smoothstep(-near*1.6,near*1.6,open*1.12-.06-g);
	return mix(cut,open,smoothstep(.35,.9,near));
}`;
/** Where a picture runs out, towards the top and round the words: bared says how far, parted lets the lines part. */
const PARTING = `
uniform vec2 uFade; uniform vec4 uWords; uniform float uRoom, uSoft;
float bared(vec2 at){
	float bare=uFade.y>uFade.x?smoothstep(uFade.x,uFade.y,at.y):0.;
	if(uRoom>0.){ vec2 q=max(abs(at-uWords.xy)-uWords.zw,0.)/uSoft; bare=max(bare,uRoom*(1.-smoothstep(0.,1.,length(q)))); }
	return bare;
}
float parted(){
	float bare=bared(gl_FragCoord.xy);
	return bare>0.?smoothstep(-.25,.25,abs(fract(gl_FragCoord.y/6.)-.5)*2.-bare*1.5+.25):1.;
}`;

const COLUMN_VS = `${HEAD}
layout(location=0) in vec4 aAt; // share of a turn, height, radius, what the course carries (COURSE)
layout(location=1) in vec3 aSlope; // normal in the plane of the profile: outwards, up; way along the profile
layout(location=2) in vec3 aRun; // way from the upper edge of the course and to its lower edge; pieces of ornament to one turn
uniform float uTurn, uPitch;
out vec3 vP, vN; out vec2 vL; out vec3 vRun; out float vKind, vWay, vR;
void main(){
	float f=TAU*(aAt.x-uTurn);
	vP=vec3(aAt.z*sin(f),aAt.y+uPitch*uTurn,aAt.z*cos(f));
	vN=vec3(aSlope.x*sin(f),aSlope.y,aSlope.x*cos(f));
	vL=aAt.xy; vKind=aAt.w; vWay=aSlope.z; vRun=aRun; vR=aAt.z;
	gl_Position=uCam*vec4(vP,1.);
}`;

// The band runs down the column, one step for every turn. Along it stand the friezes, one after the other: red is the drawing,
// green the room its figures fill. Behind the figures the stone is dark, as on a painted vase.
const COLUMN_FS = `${HEAD}
in vec3 vP, vN; in vec2 vL; in vec3 vRun; in float vKind, vWay, vR;
uniform sampler2DArray uBand;
uniform float uPitch, uRadius, uLayers, uPer, uDawn;
uniform vec2 uFade; // from here up to there (pixels from below) the engraving runs out
${SHADE}
${ENGRAVE}
out vec4 o;
float line(float d,float w,float px){ return 1.-smoothstep(w-px,w+px,abs(d)); }
float inside(float d,float px){ return 1.-smoothstep(-px,px,d); }
float bar(vec2 p,vec2 a,vec2 b){ vec2 q=abs(p-.5*(a+b))-.5*abs(b-a)-.5; return max(q.x,q.y); } // one stroke wide
float tongue(vec2 p,float r){ return p.y>r?abs(p.x)-r:length(p-vec2(0.,r))-r; }
// Carved courses, white on ink like the friezes: x is what stands out, y the drawing on it
vec2 carve(){
	float high=vRun.x+vRun.y, up=vRun.y, a=vL.x*vRun.z, w=TAU*vR/vRun.z, px=max(fwidth(vRun.x),fwidth(vL.x)*TAU*vR)*.75;
	if(vKind<3.5){ // a Greek key between two rails, eleven strokes high
		float k=high/11.; vec2 p=vec2(fract(a)*6.-1.,up/k-3.5); px/=k;
		float d=bar(p,vec2(-2.,0.),vec2(6.,0.));
		d=min(d,min(bar(p,vec2(0.),vec2(0.,4.)),bar(p,vec2(0.,4.),vec2(4.,4.))));
		d=min(d,min(bar(p,vec2(4.,4.),vec2(4.,2.)),bar(p,vec2(4.,2.),vec2(2.,2.))));
		d=min(d,min(abs(p.y+2.5),abs(p.y-6.5))-.55);
		return vec2(inside(d,px),1.);
	}
	if(vKind<4.5){ // hanging leaves, and the tips of a second row between them
		float top=high*.93;
		vec2 p=vec2((fract(a)-.5)*w,up-.13*high), b=vec2((fract(a+.5)-.5)*w,up-.03*high);
		float d=tongue(p,.38*w), e=tongue(b,.075*w), front=inside(d,px);
		float ribs=max(line(p.x,.022*w,px)*step(.2*w,p.y),line(d+.11*w,.02*w,px));
		front*=1.-.5*smoothstep(.1*w,.36*w,abs(p.x)); // a leaf is round
		return vec2(max(max(front,.8*inside(e,px)),inside(top-up,px)),1.-max(inside(d,px)*ribs,line(up-top,.02*w,px)));
	}
	// flowers, eight petals each
	vec2 p=vec2((fract(a)-.5)*w,up-.5*high);
	float r=length(p)/high, b=atan(p.y,p.x); px/=high;
	float petals=r-.40*(.62+.38*sqrt(abs(cos(4.*b)))), rail=min(up,high-up)/high-.05;
	return vec2(max(inside(petals,px),inside(rail,px)),1.-max(line(r-.13,.022,px),line(sin(8.*b)*r*.12,.006,px)*step(.13,r)*step(r,.27)*step(0.,cos(8.*b))));
}
void main(){
	vec3 n=normalize(vN);
	float light=max(dot(n,LIGHT),0.);
	float dark=shadow(vP,0.);
	float s=.5-vL.y/uPitch, w=s-vL.x, turn=floor(w), v=w-turn, L=turn+vL.x;
	float py=fwidth(vL.y), px=fwidth(vL.x)*TAU*uRadius;
	float lit=mix(.24,1.,smoothstep(0.,.62,light))*(1.-.72*dark);
	float tone, draw=1.;
	if(vKind<.5){
		float a=L*uPer, k=floor(a+.5), u=a+.5-k, yy=v*uPitch;
		float in0=.155, in1=.905, vv=(v-in0)/(in1-in0);
		vec2 gx=vec2(uPer*dFdx(vL.x),dFdx(s-vL.x)/(in1-in0)), gy=vec2(uPer*dFdy(vL.x),dFdy(s-vL.x)/(in1-in0));
		vec2 art=vec2(1.,0.);
		if(vv>0.&&vv<1.) art=textureGrad(uBand,vec3(u,vv,mod(k,uLayers)),gx,gy).rg;
		art=clamp((art-.5)*max(1.,.8/(length(vec2(gx.x,gy.x))*float(textureSize(uBand,0).x)))+.5,0.,1.); // from close by the edges stay cut, not blurred
		tone=mix(.13+.17*lit,.82*lit+.36,art.g);
		draw=mix(1.,art.r,art.g);
		// the border between two turns: beads and reels between two raised lines. A whole number of them goes round,
		// so the lower half of a bead, which lies on the next turn of the band, meets its upper half
		float e=min(yy,uPitch-yy), rule=line(e-.182,.014,py), pb=max(px,py), one=TAU*uRadius/20.;
		vec2 b=vec2((fract(vL.x*20.)-.5)*one,yy<.5*uPitch?-yy:uPitch-yy);
		float bead=length(b)-.13, reel=max(abs(abs(b.x)-.5*one+.026)-.014,abs(b.y)-.1);
		float ball=clamp(.62+(b.y*3.2-b.x*2.6)*1.1,.12,1.1)*lit; // lit from the upper left, like everything
		tone=mix(tone,1.1*lit,clamp(rule+inside(reel,pb),0.,1.));
		tone=mix(tone,ball,inside(bead,pb));
	} else if(vKind<1.5){
		float f=fract(vL.x*28.)-.5; // flutes: every one a hollow with a lit and a dark side
		tone=(.34+.66*smoothstep(.5,-.42,f))*lit*1.1*(1.-.8*smoothstep(.40,.5,abs(f)));
	} else if(vKind<2.5) tone=1.3*lit;
	else {
		vec2 art=carve();
		tone=mix(.13+.17*lit,.82*lit+.36,art.x);
		draw=art.y;
	}
	if(vKind>1.5){ // every course ends in a line of ink
		float edge=min(vRun.x,vRun.y);
		draw*=1.-line(edge,.012,fwidth(edge));
	}
	float g, near, lum=min(engraved(vWay,clamp(tone,0.,1.3)*uDawn,g,near),draw); // lines across the stone
	if(uFade.y>uFade.x){ // the lines get thinner until the paper is bare, as engravers let a picture end
		float bare=smoothstep(uFade.x,uFade.y,gl_FragCoord.y), a=smoothstep(-near*1.6,near*1.6,bare*1.2-.1-g);
		if(bare>=1.) discard;
		lum=uNight>.5?min(lum,1.-a):max(lum,a);
	}
	o=vec4(mix(INK,PAPER,lum),1.);
}`;

const SHEET_VS = `${HEAD}
layout(location=0) in vec4 aAt; // place on the sheet (shares of the half size), or direction of a corner
layout(location=1) in vec2 aSide; // 0 front, 1 back, 2 edge; side of the edge
uniform mat3 uTurnBy; uniform vec3 uPlace; uniform vec2 uHalf; uniform float uR, uThick, uCurve, uScale;
out vec2 vL; out vec3 vN, vP; out float vEdge; flat out float vSide;
void main(){
	vec3 p, n;
	if(aSide.x<1.5){ float z=aSide.x<.5?1.:-1.; p=vec3(aAt.xy*uHalf,z*uThick*.5); n=vec3(0.,0.,z); }
	else { p=vec3(aAt.xy*(uHalf-uR)+aAt.zw*uR,aSide.y*uThick*.5); n=vec3(aAt.zw,0.); }
	vL=p.xy; vSide=aSide.x; vEdge=aSide.y;
	if(abs(uCurve)>1e-4){ float a=p.x*uCurve, R=1./uCurve+p.z, s=sin(a), c=cos(a); p=vec3(R*s,p.y,R*c-1./uCurve); n=vec3(n.x*c+n.z*s,n.y,n.z*c-n.x*s); }
	vN=uTurnBy*n; vP=uTurnBy*(p*uScale)+uPlace;
	gl_Position=uCam*vec4(vP,1.);
}`;

const SHEET_FS = `${HEAD}
in vec2 vL; in vec3 vN, vP; in float vEdge; flat in float vSide;
uniform sampler2D uUi, uArt; uniform sampler2DArray uScreens;
uniform mat3 uTurnBy; uniform vec3 uEye; uniform float uThick, uScale;
${SHADE}
uniform vec2 uHalf; uniform float uR, uCoin, uBlur;
uniform vec4 uFace[2]; uniform vec2 uMode; // 0 app, 1 engraving on a round, 2 ink, 3 cut-out, 4 screen, 5 night with stars, 6 the stars alone
${PARTING}
${STARS}
uniform vec3 uSky; // pixels from top to bottom, to a pixel of the page, and the time of the stars
uniform int uGaps; uniform vec4 uGap[${GAPS}]; uniform float uFrom[${GAPS}]; // empty places on the screen
out vec4 o;
// Dark metal: two long lamps stand in it, and run along it as it turns
float metal(vec3 n){ vec3 r=reflect(normalize(vP-uEye),n); return .07+.62*smoothstep(.62,.86,dot(r,LIGHT))+.3*smoothstep(.55,.8,dot(r,vec3(.8,-.1,.59))); }
// By night a cloud is white and has no strokes to lose: it is a heap of balls, and they shrink the further it runs out
float billows(){
	vec2 cell=floor(vL*1.7); float px=fwidth(vL.x), most=0.;
	for(int i=0;i<9;i++){
		vec2 c=cell+vec2(i%3-1,i/3-1); int id=int(c.x)*7919+int(c.y)*104729;
		c=(c+.3+.4*vec2(chance(id,3u),chance(id,4u)))/1.7;
		float r=.66*clamp((.82-bared(gl_FragCoord.xy+(c-vL)/px))*2.2,0.,1.);
		most=max(most,clamp((r-length(vL-c))/px+.5,0.,1.));
	}
	return most;
}
float round_(vec2 p,vec2 half_,float r){ vec2 q=abs(p)-half_+r; return length(max(q,0.))+min(max(q.x,q.y),0.)-r; }
// The back of the phone is engine-turned like the lid of a watch: scalloped rings go out from the coin, and as it turns
// two gleams run round in them, where the cuts are wider. Pixels of the app, from the middle
float turning(vec2 p,vec3 n){
	vec2 v=p+vec2(0.,17.); float r=length(v), t=atan(v.y,v.x), way=r*(1.+.05*cos(28.*t))/9., px=max(fwidth(way),1e-3);
	float wide=mix(.07,.27,.5+.5*cos(2.*t-9.*n.x+.8)), rings=mix(1.-smoothstep(wide-px*.7,wide+px*.7,abs(fract(way)-.5)),2.*wide,smoothstep(.35,.8,px));
	float rim=round_(p,vec2(195.,422.),51.), eyes=round_(p-vec2(-135.,323.5),vec2(45.,83.5),45.), one=max(fwidth(rim),1e-3);
	rings*=smoothstep(137.,138.5,r)*step(rim,-19.)*step(8.,eyes);
	return max(rings,1.-smoothstep(.6,.6+one,abs(rim+15.)));
}
void main(){
	vec3 n=normalize(vN); float light=dot(n,LIGHT);
	if(vSide>1.5&&uCoin<0.){ // the band round the phone is round itself
		o=vec4(vec3(metal(normalize(n*sqrt(1.-.75*vEdge*vEdge)+uTurnBy[2]*vEdge*.86))),1.); return;
	}
	if(vSide>1.5){
		float lum=uCoin>0.?smoothstep(.2,.32,abs(fract(atan(vL.y,vL.x)*14.)-.5)):0.;
		vec3 c=mix(INK,PAPER,lum); if(uNight>.5&&uCoin<=0.) c=PAPER;
		o=vec4(c,1.); return;
	}
	bool back=vSide>.5; vec4 f=back?uFace[1]:uFace[0]; float mode=back?uMode.y:uMode.x;
	vec2 uv=vL/uHalf*.5+.5; if(back) uv.x=1.-uv.x; uv.y=1.-uv.y;
	vec2 at=f.xy+uv*f.zw; float crisp=max(1.,.8/(length(fwidth(at))*float(textureSize(uArt,0).x)));
	if(mode>2.5&&mode<3.5){
		vec2 t=texture(uArt,at,uBlur).rg; if(uBlur<.1) t=clamp((t-.5)*crisp+.5,0.,1.);
		if(t.g<.004) discard;
		float lum=clamp(t.r/max(t.g,.01),0.,1.), a=t.g, bare=bared(gl_FragCoord.xy);
		if(bare>0.&&uNight>.5) a*=billows();
		else if(bare>0.){ // as an engraver lets a picture end: the strokes get thinner until they are gone
			vec2 b=texture(uArt,at,1.).rg; lum=max(lum,smoothstep(0.,.3,bare*1.5+b.r/max(b.g,.05)-1.));
			a*=1.-smoothstep(.9,1.,bare); // and the words show through
		}
		o=vec4(mix(INK,PAPER,lum)*a,a); return;
	}
	float stars=mode>4.5?stars(vec2(gl_FragCoord.x,uSky.x-gl_FragCoord.y),uSky.y,uSky.x,vec3(0.),vec2(1.,uSky.z)):0.;
	if(mode>5.5){ stars*=1.-bared(gl_FragCoord.xy); o=vec4(PAPER*stars,stars); return; } // the sky behind everything: the page shows through
	vec2 q=abs(vL)-uHalf+uR; float d=length(max(q,0.))+min(max(q.x,q.y),0.)-uR, px=max(fwidth(d),1e-4);
	float a=1.-smoothstep(-px,0.,d); if(a<.004) discard;
	float facing=clamp(.5+.5*light,0.,1.);
	vec3 c;
	if(mode>4.5) c=mix(INK,PAPER,max(stars,1.-smoothstep(px,px*2.,abs(d+px*11.)-px*.5)));
	else if(mode>3.5){
		vec2 p=vL/uHalf*vec2(206.,433.); // pixels of the app: a screen of 390 by 844 in a frame of 11
		if(back) p.x=-p.x;
		vec2 at=vec2(p.x/390.+.5,.5-p.y/844.), dx=dFdx(at), dy=dFdy(at);
		vec2 e=abs(p)-vec2(144.,371.); float in0=length(max(e,0.))+min(max(e.x,e.y),0.)-51., w=max(fwidth(in0),1e-3);
		float band=smoothstep(.35,.95,dot(reflect(normalize(vP-uEye),n),LIGHT)); // the lamp in the glass
		if(back){
			float cut=turning(p,n);
			c=mix(textureGrad(uScreens,vec3(at,f.x),dx,dy).rgb*mix(.82,1.12,band),PAPER,cut);
		}
		else {
			float x=at.x+(at.y*844.>50.?f.z:0.), next=step(1.,x); // the clock stays where it is
			float shown=mix(f.x,f.y,next);
			c=textureGrad(uScreens,vec3(x-next,at.y,shown),dx,dy).rgb;
			for(int i=0;i<uGaps;i++) if(abs(uFrom[i]-shown)<.5){
				vec2 g=abs(vec2(x-next-.5,.5-at.y)*vec2(390.,844.)-uGap[i].xy)-uGap[i].zw+6.;
				float e=length(max(g,0.))+min(max(g.x,g.y),0.)-7.5;
				// a bubble of the chat leaves the bare ground of the screen, anything else its hollow
				bool bubble=fract(uFrom[i])>.1;
				vec3 ground=bubble?texture(uScreens,vec3(5./390.,at.y,shown)).rgb:vec3(.955,.965,.96)-.05*smoothstep(-7.,0.,e);
				c=mix(c,ground,1.-smoothstep(-w,w,bubble?e-6.:e));
			}
			c*=1.-.1*smoothstep(26.,0.,abs(x-1.)*390.)*step(.001,f.z)*(1.-next); // the next screen lies above
			c*=mix(.95,1.,band);
			c=mix(c,vec3(.043,.047,.047)+.05*band,smoothstep(-w,w,in0));
		}
		c*=1.-.13*shadow(vP,uThick*uScale);
		c=mix(c,vec3(metal(normalize(n+uTurnBy*vec3(normalize(vL),0.)))),smoothstep(-3.2,-2.2,d/uHalf.x*206.));
	} else if(mode<.5){
		c=texture(uUi,at,-.6).rgb; c*=mix(vec3(.93,.95,.94),vec3(1.),smoothstep(.45,.82,facing))*(1.-.16*shadow(vP,.12));
		c=mix(c,INK,(1.-smoothstep(px*1.1,px*2.1,-d))*(uNight>.5?0.:.55));
	} else if(mode<1.5){
		float lum=clamp((texture(uArt,at,-.4).r-.5)*crisp+.5,0.,1.);
		vec3 h=normalize(LIGHT+vec3(0.,0.,1.)); float glint=pow(max(dot(n,h),0.),60.);
		c=mix(INK,PAPER,lum); c=mix(c,PAPER,.35*glint*(1.-lum)); c*=mix(vec3(.78,.86,.82),vec3(1.),smoothstep(.4,.8,facing));
	} else c=uNight>.5?PAPER:INK;
	o=vec4(c*a,a);
}`;

type Uniforms = Record<string, WebGLUniformLocation | null>;
interface Program {
	at: WebGLProgram;
	u: Uniforms;
}

/** Turn about y, then x, then z, as the three columns of a matrix. */
export function turned({ ry = 0, rx = 0, rz = 0, frame }: Omit<Pose, 'at'>): Float32Array {
	const cy = Math.cos(ry);
	const sy = Math.sin(ry);
	const cx = Math.cos(rx);
	const sx = Math.sin(rx);
	const cz = Math.cos(rz);
	const sz = Math.sin(rz);
	const own = [
		cy * cz + sy * sx * sz,
		cx * sz,
		-sy * cz + cy * sx * sz,
		-cy * sz + sy * sx * cz,
		cx * cz,
		sy * sz + cy * sx * cz,
		sy * cx,
		-sx,
		cy * cx,
	];
	if (!frame) return new Float32Array(own);
	return new Float32Array(9).map((_, i) => {
		const c = i - (i % 3);
		let sum = 0;
		for (let k = 0; k < 3; k++) sum += (frame[k * 3 + (i % 3)] as number) * (own[c + k] as number);
		return sum;
	});
}

/** The frame of the eye (its right, its up, and the way back from what it looks at), and where it stands. */
export function gaze(shot: Pick<Shot, 'yaw' | 'pitch' | 'roll' | 'look' | 'dist'>) {
	const frame = turned({ ry: shot.yaw, rx: -shot.pitch, rz: shot.roll });
	const eye = shot.look.map((v, i) => v + (frame[6 + i] as number) * shot.dist) as Vec3;
	return { frame, eye };
}

const NEAR = 0.2;
const FAR = 90;
function camera(shot: Shot, aspect: number): { m: Float32Array; eye: Vec3 } {
	const { frame, eye } = gaze(shot);
	const fy = 1 / Math.tan(shot.fov / 2);
	const fx = fy / aspect;
	const a = (FAR + NEAR) / (NEAR - FAR);
	const [sx, sy] = shot.shift;
	// projection (with the shift of the lens) times view
	const m = new Float32Array(16);
	for (let i = 0; i < 3; i++) {
		const back = frame[6 + i] as number;
		m[i * 4] = fx * (frame[i] as number) - sx * back;
		m[i * 4 + 1] = fy * (frame[3 + i] as number) - sy * back;
		m[i * 4 + 2] = a * back;
		m[i * 4 + 3] = -back;
	}
	for (let i = 0; i < 4; i++)
		for (let k = 0; k < 3; k++)
			m[12 + i] = (m[12 + i] as number) - (m[k * 4 + i] as number) * (eye[k] as number);
	m[14] = (m[14] as number) + (2 * FAR * NEAR) / (NEAR - FAR);
	return { m, eye };
}

export interface Sheets {
	ui: ImageBitmap | HTMLImageElement;
	art: ImageBitmap | HTMLImageElement;
	bands: (ImageBitmap | HTMLImageElement)[];
	screens: (ImageBitmap | HTMLImageElement)[];
	/** How deep the statue is (public/show/athena-depth.avif) and the strokes that shade her (athena-lines.bin). */
	depth: ImageBitmap | HTMLImageElement;
	lines: Int16Array;
}

/** The next frame: shaders and textures are set up one at a time, so that the page keeps scrolling meanwhile. */
const pause = () => new Promise(requestAnimationFrame);

export async function renderer(canvas: HTMLCanvasElement, stone: Stone, sheets: Sheets) {
	const context = canvas.getContext('webgl2', {
		alpha: true,
		antialias: true,
		powerPreference: 'high-performance',
		// Drawn by the processor alone the column would stall the page: the still picture stands there instead
		failIfMajorPerformanceCaveat: true,
	});
	if (!context) return null;
	const gl = context;

	const parallel = gl.getExtension('KHR_parallel_shader_compile');
	const program = async (vs: string, fs: string): Promise<Program> => {
		const at = gl.createProgram();
		for (const [type, source] of [
			[gl.VERTEX_SHADER, vs],
			[gl.FRAGMENT_SHADER, fs],
		] as const) {
			const shader = gl.createShader(type) as WebGLShader;
			gl.shaderSource(shader, source);
			gl.compileShader(shader);
			gl.attachShader(at, shader);
		}
		gl.linkProgram(at);
		do await pause();
		while (
			parallel &&
			!gl.getProgramParameter(at, parallel.COMPLETION_STATUS_KHR) &&
			!gl.isContextLost()
		);
		if (!gl.getProgramParameter(at, gl.LINK_STATUS) && !gl.isContextLost())
			throw new Error(
				`${gl.getProgramInfoLog(at)} ${(gl.getAttachedShaders(at) ?? []).map((x) => gl.getShaderInfoLog(x)).join(' ')}`,
			);
		const u: Uniforms = {};
		const n = gl.getProgramParameter(at, gl.ACTIVE_UNIFORMS) as number;
		for (let i = 0; i < n; i++) {
			const name = gl.getActiveUniform(at, i)?.name ?? '';
			u[name.replace('[0]', '')] = gl.getUniformLocation(at, name);
		}
		return { at, u };
	};
	const carving = `${ENGRAVE}${PARTING}`;
	const [column, sheet, relief, base, burin] = await Promise.all([
		program(COLUMN_VS, COLUMN_FS),
		program(SHEET_VS, SHEET_FS),
		program(...reliefShaders(HEAD, carving)),
		program(...plinthShaders(HEAD, carving)),
		program(...strokeShaders(HEAD, carving)),
	]);

	/** A mesh of floats: sizes are the lengths of its attributes. */
	const mesh = (data: number[], sizes: number[], index: number[]) => {
		const vao = gl.createVertexArray();
		gl.bindVertexArray(vao);
		gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
		gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
		const stride = sizes.reduce((a, b) => a + b, 0) * 4;
		let at = 0;
		sizes.forEach((n, i) => {
			gl.enableVertexAttribArray(i);
			gl.vertexAttribPointer(i, n, gl.FLOAT, false, stride, at);
			at += n * 4;
		});
		gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
		gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(index), gl.STATIC_DRAW);
		gl.bindVertexArray(null);
		return { vao, n: index.length };
	};

	// ---- the stone, turned from its profile ----
	const stoneMesh = (() => {
		const N = 160;
		let way = 0;
		const data: number[] = [];
		const index: number[] = [];
		/** A course: walls that carry the same and bend softly into each other, rounded and edged as one. */
		const course = (points: readonly Point[], from: number, kind: number) => {
			const slopes = points.slice(1).map(([h1, r1], i) => {
				const [h0, r0] = points[i] as Point;
				const l = Math.hypot(h0 - h1, r1 - r0) || 1;
				return [(h0 - h1) / l, (r1 - r0) / l, l] as const;
			});
			const high = slopes.reduce((sum, [, , l]) => sum + l, 0);
			const mean = points.reduce((sum, [, r]) => sum + r, 0) / points.length;
			const pieces = Math.round((2 * Math.PI * mean) / (high * (PIECE[kind] ?? 1)));
			let done = 0;
			points.forEach(([h, r], j) => {
				const [x0, y0] = slopes[Math.max(0, j - 1)] as (typeof slopes)[number];
				const [x1, y1, l] = slopes[Math.min(j, slopes.length - 1)] as (typeof slopes)[number];
				const n = Math.hypot(x0 + x1, y0 + y1);
				const base = data.length / 10;
				for (let i = 0; i <= N; i++) {
					data.push(i / N, from + h, r, kind, (x0 + x1) / n, (y0 + y1) / n, way + done);
					data.push(done, high - done, pieces);
					if (i === N || j === points.length - 1) continue;
					const a = base + i;
					const b = a + N + 1;
					index.push(a, b, a + 1, a + 1, b, b + 1);
				}
				if (j < slopes.length) done += l;
			});
			way += high;
		};
		const run = (p: readonly Point[], from: number) => {
			let start = 0;
			for (let i = 1; i < p.length; i++) {
				const [[h0, r0, now], [h1, r1, next], [h2, r2]] = [
					p[i - 1],
					p[i],
					p[i + 1] ?? p[i],
				] as Point[] as [Point, Point, Point];
				const bend = Math.abs(Math.atan2(r1 - r0, h0 - h1) - Math.atan2(r2 - r1, h1 - h2));
				if (i < p.length - 1 && now === next && bend < 0.9) continue;
				course(p.slice(start, i + 1), from, COURSE[now ?? 'plain']);
				start = i;
			}
		};
		run(stone.above, stone.top);
		course(
			[
				[stone.top, stone.radius],
				[stone.foot, stone.radius],
			],
			0,
			0,
		);
		run(stone.below, stone.foot);
		return mesh(data, [4, 3, 3], index);
	})();

	// ---- one sheet for every card: a front, a back and an edge ----
	const sheetMesh = (() => {
		const data: number[] = [];
		const index: number[] = [];
		const X = 28;
		for (const side of [0, 1]) {
			const base = data.length / 6;
			for (let i = 0; i <= X; i++) {
				const x = (i / X) * 2 - 1;
				data.push(x, -1, 0, 0, side, 0, x, 1, 0, 0, side, 0);
				if (i < X) {
					const a = base + 2 * i;
					index.push(a, a + 1, a + 2, a + 2, a + 1, a + 3);
				}
			}
		}
		const faces = index.length / 2;
		const round: number[][] = [];
		for (const [cx, cy, a0] of [
			[1, 1, 0],
			[-1, 1, 90],
			[-1, -1, 180],
			[1, -1, 270],
		] as const) {
			for (let i = 0; i <= 16; i++) {
				const a = ((a0 + (90 * i) / 16) * Math.PI) / 180;
				round.push([cx, cy, Math.cos(a), Math.sin(a)]);
			}
			if (a0 % 180 === 0) {
				const end = round[round.length - 1] as number[];
				for (let i = 1; i < X; i++) round.push([cx * (1 - (2 * i) / X), cy, 0, end[3] as number]);
			}
		}
		const base = data.length / 6;
		round.forEach((p, i) => {
			data.push(...p, 2, 1, ...p, 2, -1);
			const a = base + 2 * i;
			const b = base + 2 * ((i + 1) % round.length);
			index.push(a, a + 1, b, b, a + 1, b + 1);
		});
		return { ...mesh(data, [4, 2], index), faces };
	})();

	/** What the statue is made of: her slab, herself, and the strokes over both. */
	const statuary = [base, relief, burin];
	const statue = net();
	const netMesh = mesh(statue.data, [2], statue.index);
	const box = slab();
	const slabMesh = mesh(box.data, [3, 3], box.index);
	// the strokes lie layer by layer: one ribbon, drawn as often as a layer has strokes
	const strip = ribbon();
	const cuts = [0, 1, 2].map((layer) => {
		let from = 0;
		let n = 0;
		for (let i = 0; i < sheets.lines.length; i += 10) {
			const of = (sheets.lines[i + 8] as number) % 4;
			if (of < layer) from = i + 10;
			else if (of === layer) n++;
		}
		const vao = gl.createVertexArray();
		gl.bindVertexArray(vao);
		gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
		gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(strip), gl.STATIC_DRAW);
		gl.enableVertexAttribArray(0);
		gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
		gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
		gl.bufferData(gl.ARRAY_BUFFER, sheets.lines.subarray(from, from + n * 10), gl.STATIC_DRAW);
		[4, 4, 2].forEach((size, i) => {
			gl.enableVertexAttribArray(i + 1);
			gl.vertexAttribPointer(i + 1, size, gl.SHORT, false, 20, i * 8);
			gl.vertexAttribDivisor(i + 1, 1);
		});
		gl.bindVertexArray(null);
		return { vao, n };
	});

	// ---- pictures ----
	const sharp = gl.getExtension('EXT_texture_filter_anisotropic');
	const finish = (target: number) => {
		gl.generateMipmap(target);
		gl.texParameteri(target, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
		gl.texParameteri(target, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
		gl.texParameteri(target, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
		if (sharp) gl.texParameteri(target, sharp.TEXTURE_MAX_ANISOTROPY_EXT, 8);
	};
	await pause();
	gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
	gl.activeTexture(gl.TEXTURE0);
	gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
	gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, sheets.ui);
	finish(gl.TEXTURE_2D);
	await pause();
	gl.activeTexture(gl.TEXTURE1);
	gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
	gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG8, gl.RG, gl.UNSIGNED_BYTE, sheets.art);
	finish(gl.TEXTURE_2D);
	await pause();
	/** Pictures of one size, one behind the other. */
	const stack = async (unit: number, format: number, from: number, pictures: Sheets['bands']) => {
		const [first] = pictures;
		if (!first) return;
		const { width, height } = first;
		gl.activeTexture(unit);
		gl.bindTexture(gl.TEXTURE_2D_ARRAY, gl.createTexture());
		const levels = Math.floor(Math.log2(Math.max(width, height))) + 1;
		gl.texStorage3D(gl.TEXTURE_2D_ARRAY, levels, format, width, height, pictures.length);
		for (const [i, picture] of pictures.entries()) {
			gl.activeTexture(unit);
			gl.texSubImage3D(
				gl.TEXTURE_2D_ARRAY,
				0,
				0,
				0,
				i,
				width,
				height,
				1,
				from,
				gl.UNSIGNED_BYTE,
				picture,
			);
			await pause();
		}
		gl.activeTexture(unit);
		finish(gl.TEXTURE_2D_ARRAY);
	};
	await stack(gl.TEXTURE2, gl.RG8, gl.RG, sheets.bands);
	await stack(gl.TEXTURE3, gl.RGBA8, gl.RGBA, sheets.screens);
	gl.activeTexture(gl.TEXTURE4);
	gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
	gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, sheets.depth);
	gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
	gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
	gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
	await pause();

	gl.enable(gl.DEPTH_TEST);
	gl.depthFunc(gl.LEQUAL);
	gl.enable(gl.BLEND);
	gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

	const NONE: Rect = [0, 0, 0, 0];
	const pictureOf = (f: Face): readonly [Rect, number] => {
		if (f === 'ink') return [NONE, 2];
		if (f === 'night') return [NONE, 5];
		if (f === 'stars') return [NONE, 6];
		if ('ui' in f) return [f.ui, 0];
		if ('art' in f) return [f.art, 1];
		return [[f.screen, f.next ?? f.screen, f.slide ?? 0, 0], 4];
	};

	/** density: pixels of the canvas to one of the page. */
	function draw(shot: Shot, density: number) {
		const { width, height } = canvas;
		const night = shot.night ? 1 : 0;
		const { m, eye } = camera(shot, width / height);
		gl.viewport(0, 0, width, height);
		gl.clearColor(0, 0, 0, 0);
		gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

		// the stone
		gl.useProgram(column.at);
		gl.uniformMatrix4fv(column.u.uCam as WebGLUniformLocation, false, m);
		gl.uniform1f(column.u.uNight as WebGLUniformLocation, night);
		gl.uniform1f(column.u.uTurn as WebGLUniformLocation, shot.turn);
		gl.uniform1f(column.u.uPitch as WebGLUniformLocation, stone.pitch);
		gl.uniform1f(column.u.uRadius as WebGLUniformLocation, stone.radius);
		gl.uniform1f(column.u.uPer as WebGLUniformLocation, stone.per);
		gl.uniform2f(
			column.u.uFade as WebGLUniformLocation,
			shot.fade[0] * height,
			shot.fade[1] * height,
		);
		gl.uniform1f(column.u.uLayers as WebGLUniformLocation, sheets.bands.length);
		gl.uniform1f(column.u.uDawn as WebGLUniformLocation, shot.dawn);
		gl.uniform1i(column.u.uBand as WebGLUniformLocation, 2);
		const line = Math.max(4.6, height / 330); // pixels to one engraved line, the same on the column and the statue
		gl.uniform1f(column.u.uLine as WebGLUniformLocation, line);
		const casting = shot.things
			.filter((t): t is Slab => t.kind === 'slab' && (t.shade ?? 1) > 0 && t.at[2] > 0)
			.sort((a, b) => b.w * b.h * (b.size ?? 1) ** 2 - a.w * a.h * (a.size ?? 1) ** 2)
			.slice(0, SHADOWS);
		const flat = (of: (t: Slab, size: number) => Iterable<number>) =>
			casting.flatMap((t) => [...of(t, t.size ?? 1)]);
		const places = flat((t) => [...t.at, t.shade ?? 1]);
		const turns = flat(turned);
		const boxes = flat((t, k) => [(t.w / 2) * k, (t.h / 2) * k, t.r * k, t.bend ?? 0]);
		const cast = ({ u }: Program) => {
			gl.uniform1i(u.uCount as WebGLUniformLocation, casting.length);
			if (!casting.length) return;
			gl.uniform4fv(u.uAt as WebGLUniformLocation, places);
			gl.uniformMatrix3fv(u.uRot as WebGLUniformLocation, false, turns);
			gl.uniform4fv(u.uBox as WebGLUniformLocation, boxes);
		};
		cast(column);
		gl.bindVertexArray(stoneMesh.vao);
		gl.drawElements(gl.TRIANGLES, stoneMesh.n, gl.UNSIGNED_SHORT, 0);

		/** Where the stone runs out, what stands on it runs out with it, and makes room for the words. */
		const part = (u: Uniforms, ends = false, sky = false) => {
			const [low, high] = ends ? shot.fade : [0, 0];
			gl.uniform2f(u.uFade as WebGLUniformLocation, low * height, high * height);
			const [wx, wy, ww, wh, room] = shot.words;
			// beside the words only the stars run out, the clouds have drawn aside (scene.ts)
			gl.uniform1f(u.uRoom as WebGLUniformLocation, ends && (sky || high > 0) ? room : 0);
			gl.uniform1f(u.uSoft as WebGLUniformLocation, 0.22 * height);
			gl.uniform4f(
				u.uWords as WebGLUniformLocation,
				wx * width,
				wy * height,
				ww * width,
				wh * height,
			);
		};
		const carved = (t: Relief) => {
			// how far she is turned from the eye says where her lamp stands: further round than she, so that the
			// shadow crosses from one side of her body to the other
			const turn = (t.ry ?? 0) - shot.yaw;
			const by = shot.yaw - 0.1 - 2.4 * turn;
			const flat = Math.hypot(LIGHT[0], LIGHT[2]);
			for (const { at, u } of statuary) {
				gl.useProgram(at);
				gl.uniformMatrix4fv(u.uCam as WebGLUniformLocation, false, m);
				gl.uniform1f(u.uLine as WebGLUniformLocation, line);
				gl.uniform3f(
					u.uLamp as WebGLUniformLocation,
					flat * Math.sin(by),
					LIGHT[1],
					flat * Math.cos(by),
				);
				gl.uniformMatrix3fv(u.uTurnBy as WebGLUniformLocation, false, turned(t));
				gl.uniform3f(u.uPlace as WebGLUniformLocation, ...t.at);
				gl.uniform2f(u.uHalf as WebGLUniformLocation, t.w / 2, t.h / 2);
				gl.uniform1f(u.uScale as WebGLUniformLocation, t.size ?? 1);
				gl.uniform1i(u.uArt as WebGLUniformLocation, 1);
				gl.uniform1i(u.uMap as WebGLUniformLocation, 4);
				gl.uniform4f(u.uRect as WebGLUniformLocation, ...t.art);
				part(u, t.ends);
			}
			gl.uniform1f(
				burin.u.uGleam as WebGLUniformLocation,
				Math.max(-1.2, Math.min(1.2, turn / 0.3)),
			);
			gl.uniform2f(burin.u.uView as WebGLUniformLocation, width, height);
			gl.uniform1f(burin.u.uFine as WebGLUniformLocation, 0.75 * density);
			// strokes are tested against the depth, the column can stand before her, but leave none of their own
			const stroke = (layer: number) => {
				const { vao, n } = cuts[layer] as (typeof cuts)[number];
				gl.useProgram(burin.at);
				gl.bindVertexArray(vao);
				gl.depthMask(false);
				gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, strip.length / 2, n);
				gl.depthMask(true);
			};
			gl.useProgram(base.at);
			gl.bindVertexArray(slabMesh.vao);
			gl.drawElements(gl.TRIANGLES, slabMesh.n, gl.UNSIGNED_SHORT, 0);
			stroke(2);
			BOXES.forEach((over, layer) => {
				gl.useProgram(relief.at);
				gl.uniform1f(relief.u.uLayer as WebGLUniformLocation, layer);
				gl.uniform4fv(relief.u.uOver as WebGLUniformLocation, over);
				gl.bindVertexArray(netMesh.vao);
				gl.drawElements(gl.TRIANGLES, netMesh.n, gl.UNSIGNED_SHORT, 0);
				stroke(layer);
			});
			gl.useProgram(sheet.at);
			gl.bindVertexArray(sheetMesh.vao);
		};

		// everything else, from the back to the front
		const { u } = sheet;
		gl.useProgram(sheet.at);
		gl.uniformMatrix4fv(u.uCam as WebGLUniformLocation, false, m);
		gl.uniform1f(u.uNight as WebGLUniformLocation, night);
		gl.uniform1i(u.uUi as WebGLUniformLocation, 0);
		gl.uniform1i(u.uArt as WebGLUniformLocation, 1);
		gl.uniform1i(u.uScreens as WebGLUniformLocation, 3);
		gl.uniform3f(u.uEye as WebGLUniformLocation, ...eye);
		gl.uniform3f(u.uSky as WebGLUniformLocation, height, density, shot.turn * 60);
		cast(sheet);
		gl.bindVertexArray(sheetMesh.vao);
		const far = (t: Thing) =>
			(t.at[0] - eye[0]) ** 2 + (t.at[1] - eye[1]) ** 2 + (t.at[2] - eye[2]) ** 2;
		const solid = shot.things
			.filter((t) => (t.size ?? 1) > 0.002)
			.sort((a, b) => (a.above ?? 0) - (b.above ?? 0) || far(b) - far(a));
		for (const t of solid) {
			if (t.kind === 'relief') {
				carved(t);
				continue;
			}
			gl.uniformMatrix3fv(u.uTurnBy as WebGLUniformLocation, false, turned(t));
			gl.uniform3f(u.uPlace as WebGLUniformLocation, ...t.at);
			gl.uniform2f(u.uHalf as WebGLUniformLocation, t.w / 2, t.h / 2);
			gl.uniform1f(u.uCurve as WebGLUniformLocation, t.bend ?? 0);
			gl.uniform1f(u.uScale as WebGLUniformLocation, t.size ?? 1);
			if (t.kind === 'plate') {
				gl.uniform1f(u.uR as WebGLUniformLocation, 0);
				gl.uniform1f(u.uThick as WebGLUniformLocation, 0);
				gl.uniform1f(u.uBlur as WebGLUniformLocation, (t.blur ?? 0) - 0.4);
				gl.uniform2f(u.uMode as WebGLUniformLocation, 3, 3);
				gl.uniform4fv(u.uFace as WebGLUniformLocation, [...t.art, ...t.art]);
				part(u, t.ends);
				gl.depthMask(false);
				gl.drawElements(gl.TRIANGLES, sheetMesh.faces, gl.UNSIGNED_SHORT, 0);
				gl.depthMask(true);
				continue;
			}
			const [fa, fm] = pictureOf(t.front);
			const [ba, bm] = pictureOf(t.back);
			gl.uniform1f(u.uR as WebGLUniformLocation, t.r);
			gl.uniform1f(u.uThick as WebGLUniformLocation, t.d);
			gl.uniform1f(u.uCoin as WebGLUniformLocation, fm === 1 ? 1 : t.phone ? -1 : 0);
			gl.uniform2f(u.uMode as WebGLUniformLocation, fm, bm);
			part(u, t.ends, t.front === 'stars');
			const gaps = (t.gone ?? []).slice(0, GAPS);
			gl.uniform1i(u.uGaps as WebGLUniformLocation, gaps.length);
			if (gaps.length) {
				const boxes = gaps.flatMap(([x, y, w, h]) => [x, y, w / 2, h / 2]);
				gl.uniform4fv(u.uGap as WebGLUniformLocation, boxes);
				gl.uniform1fv(
					u.uFrom as WebGLUniformLocation,
					gaps.map((g) => g[4]),
				);
			}
			gl.uniform4fv(u.uFace as WebGLUniformLocation, [...fa, ...ba]);
			gl.drawElements(
				gl.TRIANGLES,
				sheetMesh.n - sheetMesh.faces * 2,
				gl.UNSIGNED_SHORT,
				sheetMesh.faces * 2 * 2,
			);
			gl.drawElements(gl.TRIANGLES, sheetMesh.faces * 2, gl.UNSIGNED_SHORT, 0);
		}
		gl.bindVertexArray(null);
	}

	return {
		draw,
		dispose: () => gl.getExtension('WEBGL_lose_context')?.loseContext(),
	};
}
