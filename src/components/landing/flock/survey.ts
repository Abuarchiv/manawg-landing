// What the page tells the flock: where the words, the faces and the blocks of ink are. Measured once per layout, then
// read for any scroll position without touching the layout again.

import { type Ground, NIGHTS } from './gl';
import { FACES, NARROW, type Roost, WIDE } from './roosts';

/** A box in the page, or in a stage that stays in the window while the page passes (on: its number). */
interface Box {
	x0: number;
	y0: number;
	x1: number;
	y1: number;
	on: number;
}
interface Stage {
	el: HTMLElement;
	way: HTMLElement;
	/** Top of the way through it in the page, how far the stage stays, and its height. */
	top: number;
	stays: number;
	h: number;
	w: number;
	/** It stands on the lower edge of the window and not under the upper one. */
	low: boolean;
	/** The stage whose night spreads in a circle (House.tsx). */
	house: boolean;
}

const MOST_KEEPS = 64;
/** The blocks of text, each line of which counts. */
const BLOCK = 'h1, h2, h3, h4, p, a, button, dt, dd, li, span, div';

export function survey(root: HTMLElement) {
	const y = scrollY;
	const narrow = matchMedia('(max-aspect-ratio: 4/5)').matches;
	const main = root.querySelector('#content') as HTMLElement;
	const stages: Stage[] = [];
	for (const el of main.querySelectorAll<HTMLElement>('section div')) {
		const { position, bottom } = getComputedStyle(el);
		if (position !== 'sticky') continue;
		const way = el.parentElement as HTMLElement;
		const outer = way.getBoundingClientRect();
		const h = el.offsetHeight;
		stages.push({
			el,
			way,
			top: outer.top + y,
			stays: outer.height - h,
			h,
			w: el.offsetWidth,
			low: bottom !== 'auto',
			house: !!el.querySelector('.night'),
		});
	}
	const texts: Box[] = [];
	const faces: Box[] = [];
	const add = (
		list: Box[],
		el: Element,
		r: { left: number; top: number; right: number; bottom: number },
	) => {
		if (r.right - r.left < 3 || r.bottom - r.top < 3) return;
		const on = stages.findIndex((s) => s.el.contains(el));
		const from = on < 0 ? null : (stages[on] as Stage).el.getBoundingClientRect();
		const dx = from?.left ?? 0;
		const dy = from ? from.top : -y;
		list.push({ x0: r.left - dx, y0: r.top - dy, x1: r.right - dx, y1: r.bottom - dy, on });
	};

	// Words, line by line: a heading whose letters appear one by one is many small boxes on a few lines
	const lines = new Map<Element, DOMRect[]>();
	const walk = document.createTreeWalker(main, NodeFilter.SHOW_TEXT);
	const range = document.createRange();
	for (let node = walk.nextNode(); node; node = walk.nextNode()) {
		const holder = node.parentElement;
		if (!holder || !node.textContent?.trim() || holder.closest('[data-fact], .sr-only')) continue;
		if (getComputedStyle(holder).visibility === 'hidden') continue;
		let block = holder.closest(BLOCK) ?? holder;
		while (block.tagName === 'SPAN' && block.parentElement) block = block.parentElement;
		const list = lines.get(block) ?? [];
		range.selectNodeContents(node);
		list.push(...range.getClientRects());
		lines.set(block, list);
	}
	for (const [block, rects] of lines) {
		rects.sort((a, b) => a.top - b.top);
		let line: { left: number; top: number; right: number; bottom: number } | null = null;
		for (const r of rects) {
			if (line && r.top < line.bottom - r.height * 0.5) {
				line.left = Math.min(line.left, r.left);
				line.right = Math.max(line.right, r.right);
				line.bottom = Math.max(line.bottom, r.bottom);
				continue;
			}
			if (line) add(texts, block, line);
			line = { left: r.left, top: r.top, right: r.right, bottom: r.bottom };
		}
		if (line) add(texts, block, line);
	}
	// Buttons, the words that roll beside the column, and small pictures that are read: as whole boxes
	for (const el of main.querySelectorAll('.btn, [data-fact], a img, .mark, [data-go] a'))
		add(texts, el, el.getBoundingClientRect());

	// Where lines stand close, there is no room for a bird between them: these are kept clear as a whole
	const blocks: Box[] = [];
	for (const el of main.querySelectorAll(
		'h1, #film h1 ~ p, #fragen > div + div, #handy dl, #fusszeile > div',
	))
		add(blocks, el, el.getBoundingClientRect());

	// The app on its column stands in the middle of its stage
	const column = stages.findIndex((s) => !!s.el.querySelector('canvas, [data-fact]') && !s.house);
	const show = stages[column];
	if (show)
		texts.push({
			x0: show.w * (narrow ? 0.14 : 0.34),
			y0: show.h * (narrow ? 0.3 : 0.04),
			x1: show.w * (narrow ? 0.86 : 0.66),
			y1: show.h,
			on: column,
		});

	for (const img of main.querySelectorAll<HTMLImageElement>('img[data-art]')) {
		const spots = FACES[img.dataset.art as string];
		if (!spots || !img.getClientRects().length) continue;
		const r = img.getBoundingClientRect();
		const flip = getComputedStyle(img).scale.startsWith('-1');
		for (const [fx, fy, fr] of spots) {
			const cx = r.left + (flip ? 1 - fx : fx) * r.width;
			const cy = r.top + fy * r.height;
			const rad = fr * r.width;
			add(faces, img, { left: cx - rad, top: cy - rad, right: cx + rad, bottom: cy + rad });
		}
	}

	/** Top and foot of every block of ink in the page, in pairs. */
	const nights: number[] = [];
	for (const el of main.querySelectorAll<HTMLElement>('.night')) {
		if (stages.some((s) => s.el.contains(el))) continue;
		const r = el.getBoundingClientRect();
		nights.push(r.top + y, r.bottom + y);
	}

	const keys: { y: number; spots: Roost }[] = [];
	for (const roost of narrow ? NARROW : WIDE) {
		const el = main.querySelector(roost[0]);
		if (!el) continue;
		const r = el.getBoundingClientRect();
		keys.push({ y: r.top + y + roost[1] * r.height, spots: roost });
	}
	keys.sort((a, b) => a.y - b.y);

	const end = main.querySelector('#bild-6')?.getBoundingClientRect();
	const finale = end ? { top: end.top + y, h: end.height } : null;

	const ground: Ground = {
		night: new Float32Array(NIGHTS * 2),
		nights: 0,
		circle: new Float32Array(3),
	};
	const keep = new Float32Array(MOST_KEEPS * 4);
	const roost = new Float32Array(6);
	const found = { ground, keep, keeps: 0, words: 0, roost, finale };
	/** Top of each stage in the window. */
	const tops = new Float32Array(stages.length);

	const put = (box: Box, scroll: number, h: number) => {
		const lift = box.on < 0 ? -scroll : (tops[box.on] as number);
		const top = box.y0 + lift;
		const foot = box.y1 + lift;
		if (foot < -40 || top > h + 40 || found.keeps >= MOST_KEEPS) return;
		keep[found.keeps * 4] = box.x0;
		keep[found.keeps * 4 + 1] = top;
		keep[found.keeps * 4 + 2] = box.x1;
		keep[found.keeps * 4 + 3] = foot;
		found.keeps++;
	};

	const band = (top: number, foot: number, h: number) => {
		if (foot < 0 || top > h || ground.nights >= NIGHTS) return;
		ground.night[ground.nights * 2] = top;
		ground.night[ground.nights * 2 + 1] = foot;
		ground.nights++;
	};

	/** Fills found for a scroll position in a window of w by h pixels. */
	const look = (scroll: number, w: number, h: number) => {
		ground.nights = 0;
		ground.circle[2] = 0;
		for (let i = 0; i < nights.length; i += 2)
			band((nights[i] as number) - scroll, (nights[i + 1] as number) - scroll, h);
		for (let i = 0; i < stages.length; i++) {
			const s = stages[i] as Stage;
			const free = s.top - scroll;
			const top = Math.max(free, Math.min(free + s.stays, s.low ? h - s.h : 0));
			tops[i] = top;
			if (top > h || top + s.h < 0) continue;
			if (s.house) {
				// the circle of House.module.css: clip-path: circle(night × 124.5% at 86% 12%)
				const night = Number(s.way.style.getPropertyValue('--night') || 0);
				ground.circle[0] = s.w * 0.86;
				ground.circle[1] = top + s.h * 0.12;
				ground.circle[2] = night * 1.245 * Math.hypot(s.w, s.h) * Math.SQRT1_2;
			} else if (s.el.classList.contains('night')) band(top, top + s.h, h);
		}

		found.keeps = 0;
		for (const box of texts) put(box, scroll, h);
		found.words = found.keeps;
		for (const box of blocks) put(box, scroll, h);
		for (const box of faces) put(box, scroll, h);

		// The roosts for the middle of the window: between the two entries round it
		const middle = scroll + h / 2;
		let n = 0;
		while (n < keys.length - 1 && (keys[n + 1] as (typeof keys)[number]).y < middle) n++;
		const a = keys[n];
		const b = keys[Math.min(n + 1, keys.length - 1)];
		if (!a || !b) return found;
		let t = a === b ? 0 : Math.min(1, Math.max(0, (middle - a.y) / (b.y - a.y || 1)));
		t = t * t * (3 - 2 * t);
		for (let g = 0; g < 3; g++) {
			const from = a.spots[(g + 2) as 2 | 3 | 4];
			const to = b.spots[(g + 2) as 2 | 3 | 4];
			roost[g * 2] = (from[0] + (to[0] - from[0]) * t) * w;
			roost[g * 2 + 1] = (from[1] + (to[1] - from[1]) * t) * h;
		}
		return found;
	};

	return { look };
}

export type Survey = ReturnType<typeof survey>;
