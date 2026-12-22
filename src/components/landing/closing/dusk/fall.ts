// Drives the cloak (cloth.ts) with the scroll. The stage is pinned by the style sheet (Dusk.module.css); how far
// the visitor is along it says how far the cloth has fallen and how far it has smoothed out again. A slow breath
// stirs it while the page stands and a gust while it is scrolled; after a while without anyone nothing is drawn.
// The context is made only when the end of the questions comes near and given back when it is far away.

import { loop, onFrame } from '../../core/loop';
import { FRAGMENT, VERTEX } from './cloth';

/** How long the wind blows on by itself, in milliseconds. */
const BREATH = 20_000;
const MOST_PIXELS = 5e6;
/** Shares of the pinned way: the cloth has covered the window, starts to smooth out, and lies flat. */
const COVERED = 0.6;
const SMOOTHS = 0.57;
const FLAT = 0.93;

const cl = (x: number) => Math.min(1, Math.max(0, x));

async function light(stage: HTMLElement, gone: AbortSignal): Promise<(() => void) | null> {
	const canvas = document.createElement('canvas');
	const gl = canvas.getContext('webgl2', {
		antialias: false,
		premultipliedAlpha: true,
		failIfMajorPerformanceCaveat: true,
	});
	if (!gl) return null;
	const free = () => gl.getExtension('WEBGL_lose_context')?.loseContext();
	const parallel = gl.getExtension('KHR_parallel_shader_compile');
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
	// The page keeps scrolling while the shader is put together
	do await new Promise(requestAnimationFrame);
	while (
		parallel &&
		!gl.getProgramParameter(program, parallel.COMPLETION_STATUS_KHR) &&
		!gone.aborted
	);
	if (gone.aborted || !gl.getProgramParameter(program, gl.LINK_STATUS)) {
		if (!gone.aborted) console.error(gl.getProgramInfoLog(program));
		free();
		return null;
	}
	gl.useProgram(program);
	const u = (name: string) => gl.getUniformLocation(program, name);
	const at = {
		size: u('uSize'),
		dpr: u('uDpr'),
		fall: u('uFall'),
		smooth: u('uSmooth'),
		time: u('uTime'),
		gust: u('uGust'),
		floor: u('uFloor'),
		unit: u('uUnit'),
		pitch: u('uPitch'),
	};

	const root = stage.parentElement as HTMLElement;
	const night = root.nextElementSibling as HTMLElement;
	// Where things stand in the document, read when the page changes and never while drawing
	const place = { top: 0, h: 0, night: 0, w: 0, v: 0 };
	let moved = true;
	const measure = () => {
		const box = root.getBoundingClientRect();
		place.top = box.top + scrollY;
		place.h = box.height;
		place.night = night.getBoundingClientRect().top + scrollY;
		place.w = stage.clientWidth;
		place.v = stage.clientHeight;
		moved = true;
	};
	measure();
	const resized = new ResizeObserver(measure);
	resized.observe(document.body);
	resized.observe(stage);

	let stirred = performance.now();
	const stir = () => {
		stirred = performance.now();
	};
	addEventListener('pointermove', stir, { passive: true });

	let last = 0;
	let was = Number.NaN;
	let shown = Number.NaN;
	let time = 0;
	let gust = 0;
	let bare = false;
	const stop = onFrame((now) => {
		const { top, h, w, v } = place;
		const y = scrollY;
		// Where the stage stands in the window: pinned at its head for the length of the way
		const stands = Math.max(top - y, Math.min(0, top + h - v - y));
		const way = Math.max(1, h - v);
		const s = (y - top) / way;
		const fall = cl(s / COVERED);
		if (stands >= loop.vh || stands + v <= 0 || !w) {
			last = 0;
			return;
		}
		const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
		const speed =
			dt && !Number.isNaN(was) ? Math.min(3, Math.abs(y - was) / v / Math.max(dt, 0.004)) : 0;
		last = now;
		const changed = y !== was || moved;
		was = y;
		if (changed) stir();
		if (fall <= 0) {
			if (!bare) {
				gl.clear(gl.COLOR_BUFFER_BIT);
				bare = true;
			}
			return;
		}
		const smooth = cl((s - SMOOTHS) / (FLAT - SMOOTHS));
		const windy = smooth < 1 && now - stirred < BREATH;
		// Past the pinned way the picture is finished: it only scrolls on with the page
		if (!windy && !moved && Math.min(s, 1) === shown) return;
		shown = Math.min(s, 1);
		bare = false;
		moved = false;
		gust += (speed - gust) * (1 - Math.exp(-dt * (speed > gust ? 6 : 1.6)));
		if (windy) time += dt * (1 + 1.4 * gust);

		const dpr = Math.min(devicePixelRatio, 2, Math.sqrt(MOST_PIXELS / (w * v))) * loop.quality;
		const pw = Math.round(w * dpr);
		const ph = Math.round(v * dpr);
		if (canvas.width !== pw || canvas.height !== ph) {
			canvas.width = pw;
			canvas.height = ph;
			gl.viewport(0, 0, pw, ph);
		}
		gl.uniform2f(at.size, pw / dpr, ph / dpr);
		gl.uniform1f(at.dpr, dpr);
		gl.uniform1f(at.fall, fall);
		gl.uniform1f(at.smooth, smooth);
		gl.uniform1f(at.time, time);
		gl.uniform1f(at.gust, Math.min(1.5, gust));
		gl.uniform1f(at.floor, place.night - y - stands);
		gl.uniform1f(at.unit, Math.min(1.5, Math.max(0.72, Math.min(w, v * 1.6) / 1440)));
		gl.uniform1f(at.pitch, Math.min(6.6, Math.max(4.4, 4.4 + (w - 390) / 750)));
		gl.clear(gl.COLOR_BUFFER_BIT);
		gl.drawArrays(gl.TRIANGLES, 0, 3);
		if (!canvas.isConnected) stage.append(canvas);
	});

	const dark = () => {
		stop();
		resized.disconnect();
		removeEventListener('pointermove', stir);
		canvas.remove();
	};
	canvas.addEventListener('webglcontextlost', dark);
	return () => {
		canvas.removeEventListener('webglcontextlost', dark);
		dark();
		free();
	};
}

/** Lets the night fall over the stage in root. Where it cannot be drawn, the stage takes no room at all. */
export function nightfall(root: HTMLElement): () => void {
	const stage = root.firstElementChild as HTMLElement;
	if (!('WebGL2RenderingContext' in window)) {
		root.dataset.off = '';
		return () => {};
	}
	const still = matchMedia('(prefers-reduced-motion: reduce)');
	let lit: AbortController | null = null;
	const out = () => {
		lit?.abort();
		lit = null;
	};
	const near = new IntersectionObserver(
		([entry]) => {
			if (!entry?.isIntersecting || still.matches) return out();
			if (lit) return;
			const gone = new AbortController();
			lit = gone;
			light(stage, gone.signal)
				.then((off) => {
					if (gone.signal.aborted) off?.();
					else if (off) gone.signal.addEventListener('abort', off, { once: true });
					else root.dataset.off = '';
				})
				.catch((error) => console.error(error));
		},
		{ rootMargin: '150% 0px' },
	);
	near.observe(root);
	return () => {
		near.disconnect();
		out();
	};
}
