// Daybreak. The stage stands still while the scroll drives Helios in from the left, and from the halo round his
// head the day breaks over the ink of the night (rays.ts). The style sheet lays the stage out with everything at
// the end of its way; this moves him there, draws the sky behind him and lets the title be written once the paper
// is whole. He himself is drawn and stirred by the wind like any plate (live.ts).
// Without WebGL2 and with reduced motion the style sheet, or data-off, leaves the page without a stage.

import { loop, onFrame } from '../../core/loop';
import { cl } from '../../core/math';
import { plate } from '../parts';
import { FRAGMENT, halo, ROUND, VERTEX } from './rays';

/** The middle of the halo in the plate, in shares of its width and height, and how far its long spikes reach, in
 *  shares of the width. */
const HEAD = [0.2551, 0.2072] as const;
const SPIKE = 0.107;
/** Shares of the pinned way: the day is whole at DAY, and then the title is written. */
const DAY = 0.92;
const TITLE = [0.74, 0.9] as const;
/** How long the wind blows on by itself, in milliseconds. */
const BREATH = 20_000;
const MOST_PIXELS = 8e6;

const smooth = (from: number, to: number, x: number) => {
	const t = cl((x - from) / (to - from));
	return t * t * (3 - 2 * t);
};
const pause = () => new Promise((done) => setTimeout(done, 16));

/** Where the parts of the stage lie, read when the layout changes. */
interface Layout {
	/** Top of the way in the document, and how far the stage stays pinned. */
	top: number;
	pin: number;
	w: number;
	h: number;
	/** Left edge, top edge and size of the plate at the end of its way, and of the mountain. */
	sun: readonly [number, number, number, number];
	mount: readonly [number, number, number, number];
}

interface Sky {
	canvas: HTMLCanvasElement;
	draw: (at: Layout, x: number, y: number, grow: number, time: number, breath: number) => void;
	free: () => void;
}

/** The sky's canvas with its program and its two pictures, made off the path of the scroll. */
async function sky(mount: HTMLImageElement, gone: AbortSignal): Promise<Sky | null> {
	// Nothing new loads before the opening is complete
	if (document.readyState !== 'complete')
		await new Promise((done) => addEventListener('load', done, { once: true, signal: gone }));
	const reply = await fetch(mount.currentSrc || plate('olympus', '-s'), { cache: 'force-cache' });
	const picture = await createImageBitmap(await reply.blob(), {
		premultiplyAlpha: 'none',
		colorSpaceConversion: 'none',
	});
	await pause();
	if (gone.aborted) return null;
	const canvas = document.createElement('canvas');
	canvas.setAttribute('aria-hidden', 'true');
	const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, depth: false });
	if (!gl) return null;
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
		return null;
	}
	gl.useProgram(program);

	const texture = (unit: number, smoothed: boolean) => {
		gl.activeTexture(gl.TEXTURE0 + unit);
		gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
		gl.texParameteri(
			gl.TEXTURE_2D,
			gl.TEXTURE_MIN_FILTER,
			smoothed ? gl.LINEAR_MIPMAP_LINEAR : gl.NEAREST,
		);
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, smoothed ? gl.LINEAR : gl.NEAREST);
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
	};
	texture(0, false);
	gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, ROUND, 2, 0, gl.RGBA, gl.UNSIGNED_BYTE, halo());
	texture(1, true);
	const kind = gl.LUMINANCE_ALPHA; // two colours in a plate: one channel for them, one for where it is
	gl.texImage2D(gl.TEXTURE_2D, 0, kind, kind, gl.UNSIGNED_BYTE, picture);
	gl.generateMipmap(gl.TEXTURE_2D);
	picture.close();

	const u = (name: string) => gl.getUniformLocation(program, name);
	gl.uniform1i(u('uHalo'), 0);
	gl.uniform1i(u('uPlate'), 1);
	const uSun = u('uSun');
	const uMount = u('uMount');
	const uHeight = u('uHeight');
	const uPitch = u('uPitch');
	const uSpike = u('uSpike');
	const uFront = u('uFront');
	const uTime = u('uTime');
	const uBreath = u('uBreath');

	return {
		canvas,
		free,
		draw(at, x, y, grow, time, breath) {
			const dpr =
				Math.min(devicePixelRatio, 2, Math.sqrt(MOST_PIXELS / (at.w * at.h))) * loop.quality;
			const w = Math.round(at.w * dpr);
			const h = Math.round(at.h * dpr);
			if (canvas.width !== w || canvas.height !== h) {
				canvas.width = w;
				canvas.height = h;
				gl.viewport(0, 0, w, h);
			}
			// The rays go out from the tips of the halo to far past the farthest corner, the same share further with
			// every step of the scroll; as they go they swell, from hairlines to lines that touch
			const tip = at.sun[2] * SPIKE;
			const far = Math.hypot(Math.max(x, at.w - x), Math.max(y, at.h - y));
			const reach = tip * ((7 * far) / tip) ** grow;
			const swell =
				smooth(0, 0.08, grow) *
				(0.92 + 0.3 * smooth(0.2, 0.65, grow) + 2.25 * smooth(0.62, 1, grow));
			gl.uniform4f(uSun, x * dpr, y * dpr, reach * dpr, swell);
			const [left, top, width, height] = at.mount;
			gl.uniform4f(uMount, left * dpr, top * dpr, width * dpr, height * dpr);
			gl.uniform1f(uHeight, h);
			gl.uniform1f(uPitch, Math.min(4, Math.max(3, at.w / 400)) * dpr);
			gl.uniform1f(uSpike, at.sun[2] * 0.0062 * dpr);
			// The front reaches the mountain's nearest edge first and has passed its farthest corner by the full day
			const nearest = Math.hypot(
				Math.max(left - x, 0, x - left - width),
				Math.max(top - y, 0, y - top - height),
			);
			const farthest = Math.max(
				Math.hypot(left - x, top - y),
				Math.hypot(left - x, top + height - y),
				Math.hypot(left + width - x, top - y),
				Math.hypot(left + width - x, top + height - y),
			);
			// from short of its nearest edge, so that it begins with nothing
			const front = 0.7 * nearest + (2 * farthest - 0.7 * nearest) * smooth(0.34, 0.8, grow);
			gl.uniform1f(uFront, grow > 0.34 ? front * dpr : 0);
			gl.uniform1f(uTime, time);
			gl.uniform1f(uBreath, breath);
			gl.drawArrays(gl.TRIANGLES, 0, 3);
		},
	};
}

export function sunrise(way: HTMLElement): () => void {
	if (matchMedia('(prefers-reduced-motion: reduce)').matches) return () => {};
	const stage = way.firstElementChild as HTMLElement;
	const sun = stage.querySelector('img[data-art="helios"]') as HTMLImageElement;
	const mount = stage.querySelector('img[data-art="olympus"]') as HTMLImageElement;
	/** No stage after all: the page stands as it is without one. */
	const off = () => {
		way.dataset.off = '';
		sun.style.transform = '';
	};
	if (!('WebGL2RenderingContext' in window)) {
		off();
		return () => {};
	}
	// The halo keeps still, so the rays stay on its spikes; the mountain is drawn with the sky, not by the wind
	sun.dataset.steady = '';
	mount.removeAttribute('data-art');

	const box = (img: HTMLImageElement) =>
		[img.offsetLeft, img.offsetTop, img.offsetWidth, img.offsetHeight] as const;
	let at: Layout | null = null;
	// What the sky and the page show now, so that nothing is drawn or written twice
	let drawn = -1;
	let written = -1;
	let shifted = Number.NaN;
	const measure = () => {
		drawn = -1;
		// The style sheet decides whether there is a stage at all
		if (getComputedStyle(stage).position !== 'sticky') {
			at = null;
			return;
		}
		at = {
			top: way.getBoundingClientRect().top + scrollY,
			pin: way.offsetHeight - stage.offsetHeight,
			w: stage.clientWidth,
			h: stage.clientHeight,
			sun: box(sun),
			mount: box(mount),
		};
	};
	const resized = new ResizeObserver(measure);
	resized.observe(way.closest('#final') as HTMLElement);
	resized.observe(stage);
	sun.addEventListener('load', measure);
	mount.addEventListener('load', measure);

	let lit: Sky | null = null;
	let gone: AbortController | null = null;
	const dark = () => {
		gone?.abort();
		gone = null;
		lit?.canvas.remove();
		lit?.free();
		lit = null;
	};
	const near = new IntersectionObserver(
		([entry]) => {
			if (!entry?.isIntersecting) return dark();
			if (gone || !at) return;
			gone = new AbortController();
			const { signal } = gone;
			sky(mount, signal)
				.then((made) => {
					if (signal.aborted) return made?.free();
					if (!made) {
						at = null;
						return off();
					}
					lit = made;
					drawn = -1;
					made.canvas.addEventListener('webglcontextlost', () => {
						if (lit === made) dark();
					});
				})
				.catch((error) => {
					if (!signal.aborted) console.error(error);
				});
		},
		{ rootMargin: '150% 0px' },
	);
	near.observe(way);

	let stirred = performance.now();
	const stir = () => {
		stirred = performance.now();
	};
	addEventListener('pointermove', stir, { passive: true });

	let time = 0;
	let last = 0;
	let breath = 0;
	let was = -1;
	const stop = onFrame((now) => {
		if (!at) return;
		const y = scrollY;
		const begin = at.top - loop.vh;
		if (y < begin - 200 || y > at.top + at.pin + at.h + 200) {
			last = 0;
			return;
		}
		if (y !== was) stirred = now;
		was = y;
		const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
		last = now;

		const q = cl((y - at.top) / at.pin);
		// He comes fast and settles: over the way up to the pin and most of the pin
		const travel = 1 - (1 - cl((y - begin) / (loop.vh + at.pin * 0.82))) ** 2.3;
		const [left, top, width, height] = at.sun;
		// from half a window further left, so that his head is in the window as soon as he is
		const dx = Math.round((travel - 1) * Math.min(left + width, at.w * 0.55) * 10) / 10;
		if (dx !== shifted) {
			shifted = dx;
			drawn = -1; // the rays go with him
			sun.style.transform = `translate3d(${dx}px,0,0)`;
		}
		const title = Math.round(cl((q - TITLE[0]) / (TITLE[1] - TITLE[0])) * 1000) / 1000;
		if (title !== written) {
			written = title;
			way.style.setProperty('--title', String(title));
		}
		const grow = cl(q / DAY);
		way.toggleAttribute('data-day', grow > 0.7);

		if (!lit) return;
		// The rays breathe while somebody is there, and only while their tips are in the window
		const alive = grow > 0 && grow < 0.85 && now - stirred < BREATH;
		breath += ((alive ? 1 : 0) - breath) * (1 - Math.exp(-dt * 1.5));
		if (breath < 0.002) breath = 0;
		time += dt;
		// The quality only ever falls, so it can be counted in with the way of the day
		const state = grow + loop.quality * 10;
		if (state === drawn && !breath) return;
		drawn = state;
		lit.draw(at, left + dx + width * HEAD[0], top + height * HEAD[1], grow, time, breath);
		if (!lit.canvas.isConnected) stage.prepend(lit.canvas);
	});

	measure();
	return () => {
		stop();
		near.disconnect();
		resized.disconnect();
		dark();
		removeEventListener('pointermove', stir);
		sun.removeEventListener('load', measure);
		mount.removeEventListener('load', measure);
		sun.style.transform = '';
		delete sun.dataset.steady;
		mount.dataset.art = 'olympus';
	};
}
