// The canvas behind the god with its program and pictures, made off the path of the scroll.

import { loop } from '../../core/loop';
import { plate } from '../parts';
import { type Field, field } from './field';
import { BANKS, FRAGMENT, VERTEX } from './rays';
import { ROUND, round } from './sheaves';

const MOST_PIXELS = 6e6;

/** One picture of the daybreak, in pixels of the stage. */
export interface Frame {
	w: number;
	h: number;
	/** Where the head stands, how far the light reaches, how far the day is. */
	hx: number;
	hy: number;
	reach: number;
	day: number;
	/** Radius of the halo, how far its spikes reach into the night, half their width at the root. */
	halo: number;
	spike: number;
	spikeWide: number;
	/** The clouds, then the mountain: left, top, width, height of each. */
	rects: Float32Array;
	god: Float32Array;
	/** Share of its full size the crown round the head has room for. */
	crown: number;
	breath: number;
	time: number;
}

export interface Sky {
	canvas: HTMLCanvasElement;
	/** Height of a bank of cloud to its width. */
	bank: number;
	draw: (frame: Frame) => void;
	free: () => void;
}

const pause = () => new Promise((done) => setTimeout(done, 16));

const bitmap = async (address: string) => {
	const reply = await fetch(address, { cache: 'force-cache' });
	return createImageBitmap(await reply.blob(), {
		premultiplyAlpha: 'none',
		colorSpaceConversion: 'none',
	});
};

export async function sky(
	mountain: HTMLImageElement,
	god: HTMLImageElement,
	gone: AbortSignal,
): Promise<Sky | null> {
	// Nothing new loads before the opening is complete
	if (document.readyState !== 'complete')
		await new Promise((done) => addEventListener('load', done, { once: true, signal: gone }));
	const mount = await bitmap(mountain.currentSrc || plate('olympus', '-s'));
	const cloud = await bitmap(plate('cloud', '-s'));
	const close = () => {
		mount.close();
		cloud.close();
		return null;
	};
	while (!god.src && !gone.aborted) await pause();
	await god.decode().catch(() => {});
	if (gone.aborted) return close();
	const byGod = field(god);
	await pause();
	if (gone.aborted) return close();

	const canvas = document.createElement('canvas');
	canvas.setAttribute('aria-hidden', 'true');
	const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, depth: false });
	if (!gl) return close();
	const free = () => gl.getExtension('WEBGL_lose_context')?.loseContext();
	const program = gl.createProgram();
	for (const [type, source] of [
		[gl.VERTEX_SHADER, VERTEX],
		[gl.FRAGMENT_SHADER, FRAGMENT],
	] as const) {
		const shader = gl.createShader(type) as WebGLShader;
		gl.shaderSource(shader, source);
		gl.compileShader(shader);
		gl.attachShader(program, shader);
	}
	gl.linkProgram(program);
	// Where the browser can compile beside the page, wait for it there
	const beside = gl.getExtension('KHR_parallel_shader_compile');
	while (beside && !gl.getProgramParameter(program, beside.COMPLETION_STATUS_KHR)) {
		await pause();
		if (gone.aborted) break;
	}
	if (gone.aborted || !gl.getProgramParameter(program, gl.LINK_STATUS)) {
		if (!gone.aborted) console.error(gl.getProgramInfoLog(program));
		free();
		return close();
	}
	gl.useProgram(program);
	const u = (name: string) => gl.getUniformLocation(program, name);
	gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);

	let units = 0;
	const texture = (name: string, filter: number) => {
		gl.uniform1i(u(name), units);
		gl.activeTexture(gl.TEXTURE0 + units++);
		gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
		gl.texParameteri(
			gl.TEXTURE_2D,
			gl.TEXTURE_MAG_FILTER,
			filter === gl.NEAREST ? filter : gl.LINEAR,
		);
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
	};
	texture('uRound', gl.NEAREST);
	gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, ROUND, 2, 0, gl.RGBA, gl.UNSIGNED_BYTE, round());
	const print = (name: string, picture: ImageBitmap) => {
		texture(name, gl.LINEAR_MIPMAP_LINEAR);
		const kind = gl.LUMINANCE_ALPHA; // two colours in a plate: one channel for them, one for where it is
		gl.texImage2D(gl.TEXTURE_2D, 0, kind, kind, gl.UNSIGNED_BYTE, picture);
		gl.generateMipmap(gl.TEXTURE_2D);
		picture.close();
	};
	const spread = (name: string, { data, width, height }: Field) => {
		texture(name, gl.LINEAR);
		gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, width, height, 0, gl.RED, gl.UNSIGNED_BYTE, data);
	};
	const bank = cloud.height / cloud.width;
	print('uMount', mount);
	print('uCloud', cloud);
	spread('uByGod', byGod);

	const uSun = u('uSun');
	const uCut = u('uCut');
	const uSpike = u('uSpike');
	const uCrown = u('uCrown');
	const uRect = u('uRect[0]');
	const uGod = u('uGod');
	const rects = new Float32Array((BANKS + 1) * 4);

	return {
		canvas,
		bank,
		free,
		draw(frame) {
			const dpr =
				Math.min(devicePixelRatio, 2, Math.sqrt(MOST_PIXELS / (frame.w * frame.h))) * loop.quality;
			const w = Math.round(frame.w * dpr);
			const h = Math.round(frame.h * dpr);
			if (canvas.width !== w || canvas.height !== h) {
				canvas.width = w;
				canvas.height = h;
				gl.viewport(0, 0, w, h);
			}
			// Lines 3 to 7 pixels apart, a shade finer in a narrow window
			const pitch = Math.min(3.8, Math.max(3, frame.w / 420));
			const strokes = 2 * Math.round((Math.PI * frame.halo) / pitch);
			gl.uniform4f(uSun, frame.hx * dpr, frame.hy * dpr, frame.reach * dpr, frame.day);
			gl.uniform4f(uCut, frame.halo * dpr, strokes, dpr, h);
			gl.uniform4f(uSpike, frame.spike * dpr, frame.spikeWide * dpr, frame.breath, frame.time);
			gl.uniform1f(uCrown, frame.crown);
			for (let i = 0; i < rects.length; i++) rects[i] = (frame.rects[i] as number) * dpr;
			gl.uniform4fv(uRect, rects);
			const [left = 0, top = 0, width = 0, height = 0] = frame.god;
			gl.uniform4f(uGod, left * dpr, top * dpr, width * dpr, height * dpr);
			gl.drawArrays(gl.TRIANGLES, 0, 3);
		},
	};
}
