import assert from 'node:assert/strict';
import { test } from 'node:test';
import { loop, start } from './loop.ts';

test('the resolution stays through one stall and drops to the last step where every frame crawls', (t) => {
	let tick: FrameRequestCallback = () => {};
	const page = {
		innerHeight: 900,
		requestAnimationFrame: (fn: FrameRequestCallback) => {
			tick = fn;
			return 1;
		},
		cancelAnimationFrame: () => {},
		document: { hidden: false, addEventListener() {}, removeEventListener() {} },
	};
	Object.assign(globalThis, page);
	t.after(() => {
		for (const name of Object.keys(page)) Reflect.deleteProperty(globalThis, name);
	});
	const stop = start();
	let now = 1;
	const frames = (count: number, gap: number) => {
		for (let i = 0; i < count; i++) {
			now += gap;
			tick(now);
		}
	};
	frames(200, 8);
	frames(1, 6000);
	frames(200, 8);
	assert.equal(loop.quality, 1);
	frames(20, 500);
	assert.equal(loop.quality, 0.5);
	stop();
});
