// The one clock of the page: a single requestAnimationFrame loop that everything driven by the scroll subscribes to
// (onFrame). It stands still while the tab is in the background, and lowers the resolution of the canvas when
// frames stay slow.

/** Subscriber of the loop. now: performance.now() in milliseconds. */
type FrameFn = (now: number) => void;

export const loop = {
	/** Height of the window, read once at the start of a frame: innerHeight after a style write forces a layout. */
	vh: 0,
	/** Share of the full pixel density a canvas draws with. */
	quality: 1,
};

const subscribers = new Set<FrameFn>();

/** Calls fn once per frame, until the returned function is called. first: before all others (the smooth scroll). */
export function onFrame(fn: FrameFn, first = false): () => void {
	if (first) {
		const others = [...subscribers];
		subscribers.clear();
		for (const f of [fn, ...others]) subscribers.add(f);
	} else subscribers.add(fn);
	return () => subscribers.delete(fn);
}

// When the median gap of 45 frames is above 22 ms twice in a row, the resolution drops by a step. It does not come
// back, otherwise the sharpness would swing. A machine that draws without a graphics card would need minutes for 45
// frames: there three seconds are enough, and the resolution drops to the last step at once.
const STEPS = [0.8, 0.65, 0.5];
let gaps: number[] = [];
let spent = 0;
let slow = 0;
function watch(gap: number) {
	gaps.push(gap);
	spent += gap;
	if (gaps.length < 45 && (spent < 3000 || gaps.length < 9)) return;
	const median = gaps.sort((a, b) => a - b)[gaps.length >> 1] as number;
	gaps = [];
	spent = 0;
	slow = median > 22 ? slow + 1 : 0;
	const crawls = median > 100;
	if (slow < 2 && !crawls) return;
	slow = 0;
	loop.quality = STEPS.splice(0, crawls ? STEPS.length : 1).at(-1) ?? loop.quality;
}

/** Starts the loop. Returns the function that stops it. */
export function start(): () => void {
	let raf = 0;
	let last = 0;
	const tick = (now: number) => {
		raf = requestAnimationFrame(tick);
		loop.vh = innerHeight;
		if (last) watch(now - last);
		last = now;
		for (const fn of subscribers) fn(now);
	};
	const toggle = () => {
		cancelAnimationFrame(raf);
		last = 0;
		if (!document.hidden) raf = requestAnimationFrame(tick);
	};
	toggle();
	document.addEventListener('visibilitychange', toggle);
	return () => {
		cancelAnimationFrame(raf);
		document.removeEventListener('visibilitychange', toggle);
	};
}
