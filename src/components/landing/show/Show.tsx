'use client';

import { useEffect, useRef, useState } from 'react';
import { APP_LOCALES } from '@/lib/locale';
import { loop, onFrame } from '../core/loop';
import { useDict } from '../dict';
import { fit } from '../film/parts';
import { renderer } from './gl';
import s from './Show.module.css';
import { at, paced, STONE } from './scene';
import { SCREENS } from './sheets';
import type { Lang } from './stage';
import { SIDES } from './stations';

// The app on a column: an engraved column stands in the window, and the scroll walks down along it. Round it come
// real pieces of the app, one station after the other (scene.ts says where everything is, gl.ts draws it). The words
// stand behind the canvas, so that what passes in front of them does pass in front of them. Without WebGL, and for
// whoever asked for less motion, one picture and the six facts stand there instead.

/** Largest area the canvas draws in pixels: a 5K window gets a smaller density. */
const MOST_PIXELS = 8e6;

/** One up whenever a sheet is laid out anew: a browser may keep the old one for a week, and sheets.ts would cut it wrong. */
const EDITION = 2;

const load = async (name: string, small: boolean) => {
	const reply = await fetch(`/show/${name}${small ? '-s' : ''}.avif?v=${EDITION}`, {
		priority: 'low', // the plates before the column come first
	});
	return createImageBitmap(await reply.blob(), {
		premultiplyAlpha: 'none',
		colorSpaceConversion: 'none',
	});
};

export function Show() {
	const { show, locale } = useDict();
	const app = (APP_LOCALES.includes(locale) ? locale : 'en') as Lang; // the cards show the app in a language it speaks
	const way = useRef<HTMLDivElement>(null);
	const stage = useRef<HTMLDivElement>(null);
	const canvas = useRef<HTMLCanvasElement>(null);
	const [still, setStill] = useState(false);

	useEffect(() => {
		const root = way.current;
		const frame = stage.current;
		const cv = canvas.current;
		if (!root || !frame || !cv || still) return;
		// A window this low (a page zoomed to 400 percent) has no room for the words above the column
		if (matchMedia('(prefers-reduced-motion: reduce), (max-height: 300px)').matches) {
			setStill(true);
			return;
		}
		const words = [...frame.querySelectorAll<HTMLElement>('[data-fact]')];
		let off = false;
		let stop = () => {};
		let draw: Awaited<ReturnType<typeof renderer>> = null;
		let aim = 0; // where the mouse stands: -1 left, 1 right
		const follow = (event: PointerEvent) => {
			if (event.pointerType === 'mouse') aim = (event.clientX / innerWidth) * 2 - 1;
		};
		addEventListener('pointermove', follow, { passive: true });

		const start = async () => {
			const small = Math.max(innerWidth, innerHeight) * Math.min(devicePixelRatio, 2) < 2000;
			const [lines, depth, ui, art, sheet, back, ...bands] = await Promise.all([
				fetch('/show/athena-lines.bin', { priority: 'low' })
					.then((reply) => reply.arrayBuffer())
					.then((bytes) => new Int16Array(bytes)),
				load('athena-depth', false), // one size for every window: it is small
				...[
					`app-${app}`,
					'figures',
					`screens-${app}`,
					'back',
					...Array.from({ length: 6 }, (_, i) => `band-${i}`),
				].map((n) => load(n, small)),
			]);
			if (off || !lines || !depth || !ui || !art || !sheet || !back) return;
			// the screens lie three by three on their sheet, all as large as the back of the phone
			const { width, height } = back;
			const screens = await Promise.all(
				SCREENS.slice(0, -1).map((_, i) =>
					createImageBitmap(sheet, (i % 3) * width, Math.floor(i / 3) * height, width, height, {
						premultiplyAlpha: 'none',
						colorSpaceConversion: 'none',
					}),
				),
			);
			screens.push(back);
			draw = await renderer(cv, STONE, { ui, art, bands, screens, depth, lines });
			for (const picture of [depth, ui, art, sheet, ...screens, ...bands]) picture.close();
			if (off) return draw?.dispose();
			if (!draw) {
				setStill(true);
				return;
			}
			let seen = '';
			let size = '';
			let head = 0;
			let last = { q: 0, time: 0 };
			let lean = 0;
			let tick = 0;
			stop();
			stop = onFrame((frameTime) => {
				const box = root.getBoundingClientRect();
				const W = frame.clientWidth;
				const H = frame.clientHeight;
				if (box.top > loop.vh * 1.1 || box.bottom < -loop.vh * 0.1) return;
				const { q, turned } = paced(-box.top / H, box.height / H - 1);
				const dpr = Math.max(
					1,
					Math.min(devicePixelRatio, 2, Math.sqrt(MOST_PIXELS / (W * H))) * loop.quality,
				);
				// The statue comes after the pointer, softly, and only while she is in the picture
				lean += (aim - lean) * (1 - Math.exp((tick - frameTime) / 220));
				tick = frameTime;
				if (Math.abs(aim - lean) < 0.004) lean = aim;
				const after = q < 0.6 ? lean : 0;
				const now = `${q.toFixed(4)} ${turned.toFixed(4)} ${W} ${H} ${dpr} ${after.toFixed(3)}`;
				if (now === seen || !draw) return;
				seen = now;
				const w = Math.round(W * dpr);
				const h = Math.round(cv.clientHeight * dpr);
				if (cv.width !== w || cv.height !== h) {
					cv.width = w;
					cv.height = h;
				}
				if (size !== `${W} ${H}`) {
					size = `${W} ${H}`;
					head = Math.max(...words.map((word) => word.offsetTop + word.offsetHeight)) / H;
				}
				const shot = at(q, W / H, app, head, turned, after);
				// The faster the scroll, the faster the words roll: they are gone before the column stands in their place
				const time = performance.now();
				const speed = (Math.abs(q - last.q) / Math.max(1, time - last.time)) * 1000;
				last = { q, time };
				const pace = `${Math.min(0.7, Math.max(0.12, 0.14 / speed)).toFixed(2)}s`;
				words.forEach((word, i) => {
					// a word rolls up into its place, stands, and rolls on: in one go, so it never rests cut in half.
					// The last one stays
					const end = i === words.length - 1;
					const t = q - i;
					const roll = t < -0.42 ? '1' : t > 0.42 && !end ? '-1' : '0';
					if (roll === word.style.getPropertyValue('--roll')) return;
					// A word that was scrolled past in one leap changes sides without crossing the others
					word.toggleAttribute(
						'data-leap',
						roll !== '0' && word.style.getPropertyValue('--roll') !== '0',
					);
					word.style.setProperty('--pace', pace);
					word.style.setProperty('--roll', roll);
				});
				draw.draw(shot, dpr);
			});
		};
		// Set up when its turn comes (film/drive.ts), or when it is near because someone jumped there
		const begin = () => {
			near.disconnect();
			cv.removeEventListener('ahead', begin);
			start().catch((error) => {
				console.error(error);
				setStill(true);
			});
		};
		const near = new IntersectionObserver(([entry]) => entry?.isIntersecting && begin(), {
			rootMargin: '30% 0px', // no more: on a phone the column begins less than a window under the opening
		});
		cv.addEventListener('ahead', begin);
		near.observe(root);
		// a phone may take the graphics away from a page in the background: everything is set up once more
		const lost = (event: Event) => event.preventDefault();
		const back = () => void start().catch(() => setStill(true));
		cv.addEventListener('webglcontextlost', lost);
		cv.addEventListener('webglcontextrestored', back);
		return () => {
			off = true;
			near.disconnect();
			removeEventListener('pointermove', follow);
			cv.removeEventListener('ahead', begin);
			cv.removeEventListener('webglcontextlost', lost);
			cv.removeEventListener('webglcontextrestored', back);
			stop();
			draw?.dispose();
		};
	}, [still, app]);

	return (
		<div ref={way} className={s.way} data-still={still || undefined}>
			<div ref={stage} className={s.stage}>
				{show.map(({ name, text }, i) => (
					<div key={name} data-fact={SIDES[i] === 1 ? 'left' : 'right'} className={s.fact}>
						{/* The foot of the column leaves room for a longer name */}
						<h2 style={fit(i === show.length - 1 ? 16 : 14, name)}>
							<span>{name}</span>
						</h2>
						<p>
							<span>{text}</span>
						</p>
					</div>
				))}
				{still ? (
					<picture>
						<source media="(max-aspect-ratio: 6/5)" srcSet={`/show/still-${app}-s.avif`} />
						<img src={`/show/still-${app}.avif`} alt="" loading="lazy" draggable={false} />
					</picture>
				) : (
					<canvas ref={canvas} aria-hidden="true" />
				)}
			</div>
		</div>
	);
}
