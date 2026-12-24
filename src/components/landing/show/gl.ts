// Draws the column and everything that circles it: a small WebGL 2 renderer for exactly four kinds of things.
//
//   column   a turned stone with a spiral band of figures, shaded by engraved lines whose width is the light
//   phone    a slab with round corners: the screen of the app in front, a metal band round it
//   plate    a cut-out engraving
//   relief   the statue: her engraving on a net as deep as what it shows, carved of the same stone (relief.ts)
//
// Units: x to the right, y up, z towards the viewer; the axis of the column is x = z = 0.

import { BOXES, net, plinthShaders, reliefShaders, ribbon, slab, strokeShaders } from './relief';

export type Vec3 = [number, number, number];
/** A piece of a sheet of pictures: left, top, width, height as shares of the sheet. */
export type Rect = readonly [number, number, number, number];

/** Where a thing is and how it is turned: position, turn about y, x and z (radians), size. */
export interface Pose {
	at: Vec3;
	ry?: number;
	rx?: number;
	rz?: number;
	size?: number;
	/** Lies on top of what has less of it, whatever is nearer to the eye: a card in front of its phone. */
	above?: number;
	/** The turns are meant within this frame (three columns) instead of the world: that of the eye. */
	frame?: Float32Array;
}

export interface Phone extends Pose {
	kind: 'phone';
	w: number;
	h: number;
	/** Radius of the corners and thickness of the edge. */
	r: number;
	d: number;
	/** The screen shown, the one pushing in from the right, and how far it has come (0 to 1). */
	screen: number;
	next: number;
	slide: number;
}
export interface Plate extends Pose {
	kind: 'plate';
	w: number;
	h: number;
	art: Rect;
}
/** The statue carved in the round: her drawing on a net, as deep as scripts/depths.mjs made it. */
export interface Relief extends Pose {
	kind: 'relief';
	w: number;
	h: number;
	art: Rect;
}
export type Thing = Phone | Plate | Relief;

export interface Shot {
	/** Turns of the column; the band at the front shows the frieze round(turn * per). */
	turn: number;
	/** Distance of the eye from the point it looks at, and how wide it sees from top to bottom (radians). */
	dist: number;
	fov: number;
	/** The eye: how far it stands to the right and above, both as angles. */
	yaw: number;
	pitch: number;
	/** The point the eye looks at. */
	look: Vec3;
	/** Shift of the whole picture as a share of half the width and half the height. */
	shift: [number, number];
	/** By how much the shaft is shortened: everything on top of it comes down (0 on the way). */
	drop?: number;
	/** 0 to 1: the column is seen from far off, its cuts are deeper and its flanks closer hatched. */
	deep?: number;
	/** 0 to 1: the lit flank is hatched like the other one, so that the drum ends softly where the window crosses it. */
	round?: number;
	things: Thing[];
}

/** What a course of the stone carries. The number is what the shader calls it; 0 is the band of figures. */
const COURSE = { base: 1, plain: 2, key: 3, leaves: 4 } as const;
/** The strips of ornament (public/show/pedestal.avif, meander.avif) laid round a course: how many times each goes
 * round, so that a key and an egg keep their shape. The meander is 12 times as long as high, the row of eggs of the
 * pedestal 11.75 times; the whole pedestal goes round the base twice. */
const repeats = (kind: number, radius: number, high: number) => {
	if (kind === COURSE.base) return 2;
	const long = kind === COURSE.key ? 12 : 11.75;
	return Math.max(1, Math.round((2 * Math.PI * radius) / (long * high)));
};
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

const HEAD = `#version 300 es
precision highp float;
precision highp sampler2DArray;
uniform mat4 uCam;
const vec3 LIGHT=vec3(${LIGHT.join(',')});
const vec3 INK=vec3(${INK});
const vec3 PAPER=vec3(${PAPER});
const float TAU=6.2831853;
`;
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
const COLUMN_VS = `${HEAD}
layout(location=0) in vec4 aAt; // share of a turn, height, radius, what the course carries (COURSE)
layout(location=1) in vec3 aSlope; // normal in the plane of the profile: outwards, up; way along the profile
layout(location=2) in vec3 aRun; // way from the upper edge of the course and to its lower edge; pieces of ornament to one turn
uniform float uTurn, uPitch, uTop, uDrop;
out vec3 vP, vN; out vec2 vL; out vec3 vRun; out float vKind, vWay, vR;
void main(){
	float f=TAU*(aAt.x-uTurn), h=aAt.y-(aAt.y>uTop-.001?uDrop:0.);
	vP=vec3(aAt.z*sin(f),h+uPitch*uTurn,aAt.z*cos(f));
	vN=vec3(aSlope.x*sin(f),aSlope.y,aSlope.x*cos(f));
	vL=vec2(aAt.x,h); vKind=aAt.w; vWay=aSlope.z; vRun=aRun; vR=aAt.z;
	gl_Position=uCam*vec4(vP,1.);
}`;

// The band runs down the column, one step for every turn. Along it stand the friezes, one after the other: red is the drawing,
// green the room its figures fill. It is printed like every plate: ink on bare paper, one contour round each figure,
// hatched only where the stone turns away.
const COLUMN_FS = `${HEAD}
in vec3 vP, vN; in vec2 vL; in vec3 vRun; in float vKind, vWay, vR;
uniform sampler2DArray uBand;
uniform sampler2D uPedestal, uMeander;
uniform float uPitch, uLayers, uPer, uFine, uBase, uDeep, uRound;
uniform vec3 uEye;
${ENGRAVE}
out vec4 o;
float line(float d,float w,float px){ return 1.-smoothstep(w-px,w+px,abs(d)); }
// A strip of ornament: red is the drawing. From close by its edges stay cut, not blurred
float strip(sampler2D t,vec2 at,vec2 gx,vec2 gy){
	float r=textureGrad(t,at,gx,gy).r;
	return clamp((r-.5)*max(1.,.8/(length(vec2(gx.x,gy.x))*float(textureSize(t,0).x)))+.5,0.,1.);
}
// From far off a thin cut averages to a pale grey: it is printed darker, as deep as the clouds beside it
float inked(float d){ return mix(d,smoothstep(.5,.98,d),uDeep); }
void main(){
	vec3 n=normalize(vN);
	float light=max(dot(n,LIGHT),0.);
	float s=.5-vL.y/uPitch, w=s-vL.x, turn=floor(w), v=w-turn, L=turn+vL.x;
	// taken before the branches: inside them neighbouring pixels may not agree
	float ax=dFdx(vL.x), ay=dFdy(vL.x), sx=dFdx(s-vL.x), sy=dFdy(s-vL.x);
	float hx=dFdx(vL.y), hy=dFdy(vL.y), cx=dFdx(vRun.x), cy=dFdy(vRun.x);
	float lit=mix(.24,1.,smoothstep(0.,.62,light));
	float tone, draw=1.;
	if(vKind<.5){
		float a=L*uPer, k=floor(a+.5), u=a+.5-k, yy=v*uPitch;
		float in0=.155, in1=.905, vv=(v-in0)/(in1-in0);
		vec2 gx=vec2(uPer*dFdx(vL.x),dFdx(s-vL.x)/(in1-in0)), gy=vec2(uPer*dFdy(vL.x),dFdy(s-vL.x)/(in1-in0));
		vec2 art=vec2(1.,0.);
		if(vv>0.&&vv<1.) art=textureGrad(uBand,vec3(u,vv,mod(k,uLayers)),gx,gy).rg;
		art=clamp((art-.5)*max(1.,.8/(length(vec2(gx.x,gy.x))*float(textureSize(uBand,0).x)))+.5,0.,1.); // from close by the edges stay cut, not blurred
		// paper stone, ink drawing: bare ground, and one contour round each figure. It runs where the room of the figures
		// changes within uFine pixels, so it is as wide at every distance and has no steps
		float low=art.g, high=art.g;
		if(vv>0.&&vv<1.) for(int i=0;i<8;i++){
			float turns=float(i)*.7853982;
			float room=textureGrad(uBand,vec3(vec2(u,vv)+(gx*cos(turns)+gy*sin(turns))*uFine,mod(k,uLayers)),gx,gy).g;
			low=min(low,room); high=max(high,room);
		}
		tone=mix(1.3,.95*lit+.4,art.g);
		draw=mix(1.,inked(art.r),art.g)*(1.-smoothstep(.15,.7,high-low));
		// the border between two turns: the meander, twice round, so what lies on the next turn of the band meets it
		float t=yy<.5*uPitch?yy:yy-uPitch;
		if(abs(t)<.18){
			tone=.95*lit+.4;
			draw=strip(uMeander,vec2(vL.x*2.,(t+.18)/.36),vec2(2.*ax,sx*uPitch/.36),vec2(2.*ay,sy*uPitch/.36));
		}
	} else if(vKind<1.5){
		// the base: flutes, beads and eggs in one strip, laid on by height, so the swelling of the profile keeps them whole
		tone=.95*lit+.4;
		draw=strip(uPedestal,vec2(vL.x*vRun.z,(uBase-vL.y)/1.04),vec2(ax*vRun.z,-hx/1.04),vec2(ay*vRun.z,-hy/1.04));
	} else if(vKind<2.5) tone=1.3*lit;
	else {
		float high=vRun.x+vRun.y, v=vRun.x/high;
		tone=.95*lit+.4;
		if(vKind<3.5) draw=strip(uMeander,vec2(vL.x*vRun.z,v),vec2(ax*vRun.z,cx/high),vec2(ay*vRun.z,cy/high));
		else draw=strip(uPedestal,vec2(vL.x*vRun.z,.617+.383*v),vec2(ax*vRun.z,.383*cx/high),vec2(ay*vRun.z,.383*cy/high));
	}
	if(vKind>1.5){ // every course ends in a line of ink; the base strip brings its own rules
		float edge=min(vRun.x,vRun.y);
		draw*=1.-line(edge,.012,fwidth(edge));
	}
	// towards its flanks the drum turns away from the eye: there the lines swell until they close
	float facing=max(dot(normalize(vec2(vP.x,vP.z)),normalize(uEye.xz-vP.xz)),0.);
	// far off the flanks are hatched further round, so that the drum stays round as a thin shaft
	float turn_away=smoothstep(.05,.9+.25*max(uDeep,uRound),facing);
	// except on the side of the lamp (the left one), where reflected light opens the lines again and the body reads round
	vec2 out_=normalize(vP.xz), to=normalize(uEye.xz-vP.xz);
	float lamp=smoothstep(.1,-.5,out_.x*to.y-out_.y*to.x)*(1.-uRound);
	tone*=mix(mix(.3,.8,lamp),1.,turn_away); // only the lines say so: no wash of colour over paper or drawing
	float g, near, lum=min(engraved(vWay,clamp(tone,0.,1.3),g,near),vKind<.5?draw:inked(draw)); // lines across the stone
	// one drawn contour closes the silhouette, as heavy from close by as the outlines of the plates. facing over its
	// slope is about twice the distance to the edge in pixels, and uFine about half a pixel of the page
	float rim=uFine*mix(13.,6.,uDeep);
	lum*=smoothstep(rim-1.,rim+1.,facing/max(fwidth(facing),1e-5));
	o=vec4(mix(INK,PAPER,lum),1.);
}`;

const SHEET_VS = `${HEAD}
layout(location=0) in vec4 aAt; // place on the sheet (shares of the half size), or direction of a corner
layout(location=1) in vec2 aSide; // 0 front, 1 back, 2 edge; side of the edge
uniform mat3 uTurnBy; uniform vec3 uPlace; uniform vec2 uHalf; uniform float uR, uThick, uScale;
out vec2 vL; out vec3 vN, vP; out float vEdge; flat out float vSide;
void main(){
	vec3 p, n;
	if(aSide.x<1.5){ float z=aSide.x<.5?1.:-1.; p=vec3(aAt.xy*uHalf,z*uThick*.5); n=vec3(0.,0.,z); }
	else { p=vec3(aAt.xy*(uHalf-uR)+aAt.zw*uR,aSide.y*uThick*.5); n=vec3(aAt.zw,0.); }
	vL=p.xy; vSide=aSide.x; vEdge=aSide.y;
	vN=uTurnBy*n; vP=uTurnBy*(p*uScale)+uPlace;
	gl_Position=uCam*vec4(vP,1.);
}`;

const SHEET_FS = `${HEAD}
in vec2 vL; in vec3 vN, vP; in float vEdge; flat in float vSide;
uniform sampler2D uArt; uniform sampler2DArray uScreens;
uniform mat3 uTurnBy; uniform vec3 uEye;
uniform vec2 uHalf; uniform float uR; uniform bool uPhone;
uniform vec4 uFace; // a cut-out: its piece of the sheet; a phone: screen, next screen, how far that has come
out vec4 o;
// Dark metal: two long lamps stand in it, and run along it as it turns
float metal(vec3 n){ vec3 r=reflect(normalize(vP-uEye),n); return .07+.62*smoothstep(.62,.86,dot(r,LIGHT))+.3*smoothstep(.55,.8,dot(r,vec3(.8,-.1,.59))); }
void main(){
	vec3 n=normalize(vN);
	if(!uPhone){
		vec2 uv=vL/uHalf*.5+.5; uv.y=1.-uv.y;
		vec2 at=uFace.xy+uv*uFace.zw; float crisp=max(1.,.8/(length(fwidth(at))*float(textureSize(uArt,0).x)));
		vec2 t=texture(uArt,at,-.4).rg; t=clamp((t-.5)*crisp+.5,0.,1.);
		if(t.g<.004) discard;
		float lum=clamp(t.r/max(t.g,.01),0.,1.), a=t.g;
		o=vec4(mix(INK,PAPER,lum)*a,a); return;
	}
	if(vSide>1.5){ // the band round the phone is round itself
		o=vec4(vec3(metal(normalize(n*sqrt(1.-.75*vEdge*vEdge)+uTurnBy[2]*vEdge*.86))),1.); return;
	}
	vec2 q=abs(vL)-uHalf+uR; float d=length(max(q,0.))+min(max(q.x,q.y),0.)-uR, px=max(fwidth(d),1e-4);
	float a=1.-smoothstep(-px,0.,d); if(a<.004) discard;
	vec2 p=vL/uHalf*vec2(206.,433.); // pixels of the app: a screen of 390 by 844 in a frame of 11
	vec2 at=vec2(p.x/390.+.5,.5-p.y/844.), dx=dFdx(at), dy=dFdy(at);
	vec2 e=abs(p)-vec2(144.,371.); float in0=length(max(e,0.))+min(max(e.x,e.y),0.)-51., w=max(fwidth(in0),1e-3);
	float x=at.x+(at.y*844.>50.?uFace.z:0.), next=step(1.,x); // the clock stays where it is
	vec3 c=textureGrad(uScreens,vec3(x-next,at.y,mix(uFace.x,uFace.y,next)),dx,dy).rgb;
	c=mix(c,vec3(.043,.047,.047),smoothstep(-w,w,in0));
	c=mix(c,vec3(metal(normalize(n+uTurnBy*vec3(normalize(vL),0.)))),smoothstep(-3.2,-2.2,d/uHalf.x*206.));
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
export function gaze(shot: Pick<Shot, 'yaw' | 'pitch' | 'look' | 'dist'>) {
	const frame = turned({ ry: shot.yaw, rx: -shot.pitch });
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
	art: ImageBitmap | HTMLImageElement;
	bands: (ImageBitmap | HTMLImageElement)[];
	screens: (ImageBitmap | HTMLImageElement)[];
	/** The ornament of the column: the base, and the Greek key. */
	pedestal: ImageBitmap | HTMLImageElement;
	meander: ImageBitmap | HTMLImageElement;
	/** How deep the statue is (public/show/athena-depth.avif) and the strokes that shade her (athena-lines.bin). */
	depth: ImageBitmap | HTMLImageElement;
	lines: Int16Array;
}

/** The next frame: shaders and textures are set up one at a time, so that the page keeps scrolling meanwhile. A tab in
 * the background asks for none until it is seen again. */
const pause = () =>
	new Promise<void>((done) => {
		const next = () => {
			if (!document.hidden) return requestAnimationFrame(() => done());
			document.addEventListener('visibilitychange', next, { once: true });
		};
		next();
	});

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
	const [column, sheet, relief, base, burin] = await Promise.all([
		program(COLUMN_VS, COLUMN_FS),
		program(SHEET_VS, SHEET_FS),
		program(...reliefShaders(HEAD, ENGRAVE)),
		program(...plinthShaders(HEAD, ENGRAVE)),
		program(...strokeShaders(HEAD, ENGRAVE)),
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
			const pieces = repeats(kind, mean, high);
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

	// ---- one sheet for the phone and every cut-out: a front, a back and an edge ----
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
	for (const [unit, picture] of [
		[gl.TEXTURE5, sheets.pedestal],
		[gl.TEXTURE6, sheets.meander],
	] as const) {
		gl.activeTexture(unit);
		gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
		gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, picture);
		finish(gl.TEXTURE_2D);
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
		await pause();
	}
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

	/** density: pixels of the canvas to one of the page. */
	function draw(shot: Shot, density: number) {
		const { width, height } = canvas;
		const { m, eye } = camera(shot, width / height);
		gl.viewport(0, 0, width, height);
		gl.clearColor(0, 0, 0, 0);
		gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

		// the stone
		gl.useProgram(column.at);
		gl.uniformMatrix4fv(column.u.uCam as WebGLUniformLocation, false, m);
		gl.uniform3f(column.u.uEye as WebGLUniformLocation, ...eye);
		gl.uniform1f(column.u.uTurn as WebGLUniformLocation, shot.turn);
		gl.uniform1f(column.u.uPitch as WebGLUniformLocation, stone.pitch);
		gl.uniform1f(column.u.uBase as WebGLUniformLocation, stone.foot - 0.3);
		gl.uniform1f(column.u.uTop as WebGLUniformLocation, stone.top);
		gl.uniform1f(column.u.uDrop as WebGLUniformLocation, shot.drop ?? 0);
		gl.uniform1f(column.u.uDeep as WebGLUniformLocation, shot.deep ?? 0);
		gl.uniform1f(column.u.uRound as WebGLUniformLocation, shot.round ?? 0);
		gl.uniform1i(column.u.uPedestal as WebGLUniformLocation, 5);
		gl.uniform1i(column.u.uMeander as WebGLUniformLocation, 6);
		gl.uniform1f(column.u.uPer as WebGLUniformLocation, stone.per);
		gl.uniform1f(column.u.uLayers as WebGLUniformLocation, sheets.bands.length);
		gl.uniform1i(column.u.uBand as WebGLUniformLocation, 2);
		gl.uniform1f(column.u.uFine as WebGLUniformLocation, 0.55 * density); // half the width of a contour
		const line = Math.max(4.6, height / 330); // pixels to one engraved line, the same on the column and the statue
		gl.uniform1f(column.u.uLine as WebGLUniformLocation, line);
		gl.bindVertexArray(stoneMesh.vao);
		gl.drawElements(gl.TRIANGLES, stoneMesh.n, gl.UNSIGNED_SHORT, 0);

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
		gl.uniform1i(u.uArt as WebGLUniformLocation, 1);
		gl.uniform1i(u.uScreens as WebGLUniformLocation, 3);
		gl.uniform3f(u.uEye as WebGLUniformLocation, ...eye);
		gl.bindVertexArray(sheetMesh.vao);
		const far = (t: Thing) =>
			(t.at[0] - eye[0]) ** 2 + (t.at[1] - eye[1]) ** 2 + (t.at[2] - eye[2]) ** 2;
		const solid = shot.things.sort((a, b) => far(b) - far(a));
		for (const t of solid) {
			if (t.kind === 'relief') {
				carved(t);
				continue;
			}
			gl.uniformMatrix3fv(u.uTurnBy as WebGLUniformLocation, false, turned(t));
			gl.uniform3f(u.uPlace as WebGLUniformLocation, ...t.at);
			gl.uniform2f(u.uHalf as WebGLUniformLocation, t.w / 2, t.h / 2);
			gl.uniform1f(u.uScale as WebGLUniformLocation, t.size ?? 1);
			if (t.kind === 'plate') {
				gl.uniform1i(u.uPhone as WebGLUniformLocation, 0);
				gl.uniform1f(u.uR as WebGLUniformLocation, 0);
				gl.uniform1f(u.uThick as WebGLUniformLocation, 0);
				gl.uniform4f(u.uFace as WebGLUniformLocation, ...t.art);
				gl.depthMask(false);
				gl.drawElements(gl.TRIANGLES, sheetMesh.faces, gl.UNSIGNED_SHORT, 0);
				gl.depthMask(true);
				continue;
			}
			gl.uniform1i(u.uPhone as WebGLUniformLocation, 1);
			gl.uniform1f(u.uR as WebGLUniformLocation, t.r);
			gl.uniform1f(u.uThick as WebGLUniformLocation, t.d);
			gl.uniform4f(u.uFace as WebGLUniformLocation, t.screen, t.next, t.slide, 0);
			// the edge, then the face: the back is never seen
			gl.drawElements(
				gl.TRIANGLES,
				sheetMesh.n - sheetMesh.faces * 2,
				gl.UNSIGNED_SHORT,
				sheetMesh.faces * 2 * 2,
			);
			gl.drawElements(gl.TRIANGLES, sheetMesh.faces, gl.UNSIGNED_SHORT, 0);
		}
		gl.bindVertexArray(null);
	}

	return {
		draw,
		dispose: () => gl.getExtension('WEBGL_lose_context')?.loseContext(),
	};
}
