'use client';

import { type CSSProperties, useEffect, useRef, useState } from 'react';
import { APP_LOCALES } from '@/lib/locale';
import { loop, onFrame } from '../core/loop';
import { Split } from '../core/Split';
import { useDict } from '../dict';
import { renderer } from './gl';
import s from './Show.module.css';
import { at, away, crossing, paced, papered, STONE, spoken } from './scene';
import { ease, NARROW } from './stage';
import { screenAt } from './stations';

// The app on a column: an engraved column stands in the window, and the scroll walks down along it. In front of it one
// phone shows the app, a screen for every station (scene.ts says where everything is, gl.ts draws it), and beside it one
// text at a time. In a narrow window the text stands above, on paper that runs out over the column. Without WebGL, and for
// whoever asked for less motion, one picture and the six facts stand there instead.

/** Where the words of each station stand in a wide window, and how large its title may be (Show.module.css). */
const AT = ['high', 'low', 'middle', 'low', 'high', 'middle'];
const SIZE = ['large', 'huge', 'small', 'large', 'small', 'huge'];

/** The screens come in the languages the app speaks. */
const SPOKEN = ['de', 'en', 'es'];
/** Room under the words for the ornament the paper ends on, in pixels (Show.module.css). */
const EDGE = 38;
/** How long one screen takes to push the other one out, in milliseconds. */
const SLIDE = 380;

/** A wide window lower than this is a phone held sideways (Show.module.css has the same number). */
const LOW = 500;

/** Largest area the canvas draws in pixels: a 5K window gets a smaller density. */
const MOST_PIXELS = 8e6;

/** One up whenever a sheet or a still picture is made anew: a browser may keep the old one for a week. */
const EDITION = 9;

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
	const app = APP_LOCALES.includes(locale) && SPOKEN.includes(locale) ? locale : 'en';
	const way = useRef<HTMLDivElement>(null);
	const stage = useRef<HTMLDivElement>(null);
	const canvas = useRef<HTMLCanvasElement>(null);
	const [still, setStill] = useState(false);
	// All station titles have one size, set so that the longest word of any of them fits. --em is the width of that word
	// in ems: guessed from its letters for the first paint, then measured in the font.
	const longest = Math.max(...show.flatMap(({ name }) => name.split(' ').map((w) => w.length)));

	// biome-ignore lint/correctness/useExhaustiveDependencies: the titles are measured anew when the words change
	useEffect(() => {
		const frame = stage.current;
		if (!frame) return;
		let off = false;
		document.fonts.ready.then(() => {
			if (off) return;
			const widths = [...frame.querySelectorAll('h2')].map((title) => {
				const size = () => title.scrollWidth / Number.parseFloat(getComputedStyle(title).fontSize);
				title.style.width = 'min-content';
				const word = size();
				title.style.width = 'max-content';
				const whole = size();
				title.style.width = '';
				return { word, whole };
			});
			frame.style.setProperty('--em', (Math.max(...widths.map((w) => w.word)) * 1.03).toFixed(3));
			// in motion each title is set for itself: a short word stands larger, but no title takes a third row
			const facts = frame.querySelectorAll<HTMLElement>('[data-fact]');
			widths.forEach(({ word, whole }, i) => {
				facts[i]?.style.setProperty('--own', (Math.max(word, whole * 0.68) * 1.03).toFixed(3));
			});
		});
		return () => {
			off = true;
		};
	}, [show]);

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
			// half way down a wide window comes close to the carving: its friezes are loaded in full
			const smallBands = small && innerWidth < innerHeight * NARROW;
			const [lines, depth, art, sheet, pedestal, meander, ...bands] = await Promise.all([
				fetch('/show/athena-lines.bin', { priority: 'low' })
					.then((reply) => reply.arrayBuffer())
					.then((bytes) => new Int16Array(bytes)),
				load('athena-depth', false), // one size for every window: it is small
				...['figures', `screens-${app}`].map((n) => load(n, small)),
				...['pedestal', 'meander'].map((n) => load(n, smallBands)),
				...Array.from({ length: 6 }, (_, i) => load(`band-${i}`, smallBands)),
			]);
			if (off || !lines || !depth || !art || !sheet || !pedestal || !meander) return;
			// the screens lie three by three on their sheet
			const [width, height] = [sheet.width / 3, sheet.height / 3];
			const screens = await Promise.all(
				Array.from({ length: 9 }, (_, i) =>
					createImageBitmap(sheet, (i % 3) * width, Math.floor(i / 3) * height, width, height, {
						premultiplyAlpha: 'none',
						colorSpaceConversion: 'none',
					}),
				),
			);
			const sheets = { art, bands, screens, depth, lines, pedestal, meander };
			draw = await renderer(cv, STONE, sheets);
			for (const picture of [depth, art, sheet, pedestal, meander, ...screens, ...bands])
				picture.close();
			if (off) return draw?.dispose();
			if (!draw) {
				setStill(true);
				return;
			}
			let seen = '';
			let size = '';
			let cut = 0; // share of a narrow window that the words take
			let screen = -1;
			let lean = 0;
			let tick = 0;
			let on = -2;
			let was = -2; // the place of the frame before
			stop();
			stop = onFrame((frameTime) => {
				const box = root.getBoundingClientRect();
				const W = frame.clientWidth;
				const H = frame.clientHeight;
				if (box.top > loop.vh * 1.1 || box.bottom < -loop.vh * 0.1) return;
				const { q, turned, out, back, part } = paced(-box.top / H, box.height / H - 1, W / H);
				const dpr = Math.max(
					1,
					Math.min(devicePixelRatio, 2, Math.sqrt(MOST_PIXELS / (W * H))) * loop.quality,
				);
				const since = Math.min(64, frameTime - tick);
				tick = frameTime;
				// The statue comes after the pointer, softly, and only while she is in the picture
				lean += (aim - lean) * (1 - Math.exp(-since / 220));
				if (Math.abs(aim - lean) < 0.004) lean = aim;
				const after = q < 0.6 ? lean : 0;
				// A jump (an anchor, a flick) sets screen and words at once: nothing old lingers over the statue
				const jumped = Math.abs(q - was) > 1;
				was = q;
				frame.toggleAttribute('data-jump', jumped);
				// A screen pushes in whole, however slowly the page is scrolled: it never rests halfway
				const want = screenAt(q);
				// A narrow window changes the screen at once, with the words: half of one screen beside half of the next, on a
				// small phone, looks like two phones
				if (screen < 0 || jumped || W / H < NARROW) screen = want;
				screen = Math.min(want + 1, Math.max(want - 1, screen));
				screen =
					want > screen
						? Math.min(want, screen + since / SLIDE)
						: Math.max(want, screen - since / SLIDE);
				// one text at a time: none beside the statue, the last one stays
				const word =
					q < spoken(W / H) || crossing(q, W / H)
						? -1
						: Math.min(words.length - 1, Math.floor(q + 0.5));
				if (word !== on) {
					on = word;
					words.forEach((el, i) => {
						el.toggleAttribute('data-on', i === word);
					});
				}
				const em = frame.style.getPropertyValue('--em'); // the words grow or shrink with it
				const now = `${q.toFixed(4)} ${turned.toFixed(4)} ${screen.toFixed(3)} ${W} ${H} ${dpr} ${after.toFixed(3)} ${out.toFixed(3)} ${back.toFixed(4)} ${part.toFixed(4)} ${em}`;
				if (now === seen || !draw) return;
				seen = now;
				const w = Math.round(W * dpr);
				const h = Math.round(cv.clientHeight * dpr);
				if (cv.width !== w || cv.height !== h) {
					cv.width = w;
					cv.height = h;
				}
				const aspect = W / H;
				if (size !== `${W} ${H} ${em}`) {
					size = `${W} ${H} ${em}`;
					const under = Math.max(...words.map((el) => el.offsetTop + el.offsetHeight)) + EDGE;
					cut = aspect < NARROW ? under / H : 0;
					frame.style.setProperty('--cut', `${under}px`);
				}
				// for the closing picture the words leave upwards. In a narrow window they ride on their paper, which leaves
				// for it too, and whenever the phone does: words and phone are never seen one without the other
				const narrow = aspect < NARROW;
				const paper = papered(q) * (narrow ? (1 - out) * (1 - away(q, aspect)) : 1);
				frame.style.setProperty('--paper-in', paper.toFixed(4));
				frame.style.setProperty('--out', ease(0, 1, out).toFixed(4)); // the phone's own curve (scene.ts)
				// beside the column each text rises with it, from below its place to above it (Show.module.css)
				words.forEach((el, i) => {
					// the last one stays at the middle: it leaves with the stage
					const top = i < words.length - 1 ? 0.5 : 0;
					el.style.setProperty('--ride', Math.min(top, Math.max(-0.5, q - i)).toFixed(4));
				});
				const low = aspect >= NARROW && H < LOW;
				draw.draw(at(q, aspect, cut, screen, turned, after, low, out, back, part), dpr);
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
			<div
				ref={stage}
				className={s.stage}
				style={{ '--em': (longest * 0.45).toFixed(3) } as CSSProperties}
			>
				{!still && <div className={s.sheet} aria-hidden="true" />}
				{show.map(({ name, text }, i) => (
					// the second half of the stations stands on the other side of the column (scene.ts)
					<div
						key={name}
						data-fact
						data-side={i > 2 || undefined}
						data-at={AT[i]}
						data-size={SIZE[i]}
						className={s.fact}
					>
						{/* a title may break between words */}
						<h2 data-cue="letters">
							<span>
								<Split text={name} by="letter" />
							</span>
						</h2>
						<p data-cue="lines">
							<Split text={text} by="word" />
						</p>
					</div>
				))}
				{still ? (
					<picture>
						<source
							media="(max-aspect-ratio: 6/5)"
							srcSet={`/show/still-${app}-s.avif?v=${EDITION}`}
						/>
						<img
							src={`/show/still-${app}.avif?v=${EDITION}`}
							alt=""
							loading="lazy"
							draggable={false}
						/>
					</picture>
				) : (
					<canvas ref={canvas} aria-hidden="true" />
				)}
			</div>
		</div>
	);
}
