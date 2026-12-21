// The pointer gives the opening its depth: --mx and --my (-1 to 1) on the wreath, pulled after the pointer by a
// damped spring, so the engravings move like heavy things. Each one takes as many pixels of it as it is near.

import { loop, onFrame } from '../core/loop';

export function open(wreath: HTMLElement): () => void {
	if (matchMedia('(prefers-reduced-motion: reduce)').matches) return () => {};
	const goal = [0, 0];
	const at = [0, 0];
	const speed = [0, 0];
	let last = 0;
	let resting = true;
	const gone = new AbortController();
	addEventListener(
		'pointermove',
		(e) => {
			if (e.pointerType === 'touch') return;
			goal[0] = (e.clientX / innerWidth) * 2 - 1;
			goal[1] = (e.clientY / innerHeight) * 2 - 1;
			resting = false;
		},
		{ passive: true, signal: gone.signal },
	);
	const stop = onFrame((now) => {
		const dt = Math.min(0.04, (now - last) / 1000);
		last = now;
		// Nothing to do at rest, or once the opening is above the window
		if (resting || scrollY > loop.vh) return;
		resting = true;
		for (const i of [0, 1] as const) {
			const way = (goal[i] as number) - (at[i] as number);
			const v = (speed[i] as number) + (way * 38 - (speed[i] as number) * 10.5) * dt;
			speed[i] = v;
			at[i] = (at[i] as number) + v * dt;
			if (Math.abs(way) > 0.002 || Math.abs(v) > 0.004) resting = false;
		}
		wreath.style.setProperty('--mx', (at[0] as number).toFixed(4));
		wreath.style.setProperty('--my', (at[1] as number).toFixed(4));
	});
	return () => {
		stop();
		gone.abort();
	};
}
