'use client';

import { type CSSProperties, type MouseEvent, useEffect, useRef, useState } from 'react';
import { appUrl } from '@/lib/app-origin';
import { useDict } from '../dict';
import { House } from '../house/House';
import { Install } from '../install/Install';
import { Show } from '../show/Show';
import { drive } from './drive';
import s from './Film.module.css';
import { live } from './live';
import { open } from './opening';
import { Art, BLANK, fit, plate, Type, Words } from './parts';
import { PLATES, type Plate } from './plates';

// The home page: engraved plates printed large on the paper in one green ink, one after the other, with a line of type between
// them. In a scene at most one picture travels across the others, and the type appears letter by letter as the
// scroll reaches it (drive.ts); what is cloth, wing or water in a plate stirs in the wind (live.ts). The product has one
// stage of its own: the column (show/), which the scroll turns.

declare global {
	interface Window {
		/** Read-only hook for the tests (?qa=1): true once the page is driven by the scroll. */
		__landing?: { ready: boolean } | undefined;
	}
}

/** One motif of the opening: its number (the picture is opening-<number>), left edge, top edge and width in
 *  hundredths of the drawing's width. The drawing is 100 wide and 66.7 high. The last three say how it answers:
 *  how many pixels it shifts after the pointer (the nearer it is meant to be, the more), and where it has gone
 *  when the opening has left the window, sideways in hundredths of the window's width and against the way of the
 *  page in hundredths of its height (negative: ahead of the page). */
const MOTIFS: readonly (readonly [number, number, number, number, number, number, number])[] = [
	[1, 0, 0, 19.53, 7, -24, 14], // the house
	[2, 2.15, 43.75, 37.5, 15, -50, 4], // the procession
	[3, 15.63, 19.92, 16.99, 4, -42, -18], // the sun
	[4, 15.82, 33.79, 13.87, 9, -52, -4], // the shrub under it
	[5, 16.21, 0, 26.17, 11, -46, -30], // the victory
	[6, 41.21, -3, 33.59, 17, 0, -34], // the garland
	[7, 39.1, 44.81, 29, 13, 0, 2], // the lemon tree
	[8, 69.34, 13.67, 20.31, 8, 46, -24], // the ground under the horse
	[9, 70.51, 0, 29.49, 11, 44, -32], // the winged horse
	[10, 68.36, 39.65, 31.64, 16, 52, 4], // the ship
	[11, 72.46, 16.02, 26.76, 12, 48, -14], // the eagle
	[12, 72.85, 19.73, 27.15, 5, 34, 0], // the temple
];
/** How far the axis of the title lies right of the middle of the drawing. */
const AXIS = 2;

/** The drawing laid out for the window: every motif stands at the edge it touched or lay closest to in the
 *  drawing, and those between the edges stay around the middle, so the drawing opens up in a window wider or
 *  higher than itself and is never cut. clear is the white that holds the title: under the motif that hangs
 *  from the top in the middle, above the one that stands at the foot. */
const { pieces, clear } = (() => {
	const v = (n: number) => `calc(${+n.toFixed(2)} * var(--v))`;
	let top = 0;
	let foot = 0;
	const pieces = MOTIFS.map(([n, x, y, w, d, ox, oy]) => {
		const name = `opening-${n}` as Plate;
		const h = (w * PLATES[name][1]) / PLATES[name][0];
		const [cx, cy] = [x + w / 2, y + h / 2];
		const side =
			x < 1 || (cx < 34 && x + w < 99) ? 'left' : x + w > 99 || cx > 66 ? 'right' : 'middle';
		// A motif that runs off the foot of the drawing stands on the foot of the window, even one as high as the drawing
		const level =
			y + h > 65.7 || (cy > 44 && y >= 1) ? 'bottom' : y < 1 || cy < 22 ? 'top' : 'middle';
		if (side === 'middle' && level === 'top') top = Math.max(top, y + h);
		if (side === 'middle' && level === 'bottom') foot = Math.max(foot, 66.7 - y);
		// A motif cut by an edge of the drawing stands as far outside the window as it can shift, so it never shows the cut
		const out = (cut: boolean, to: number) => (cut ? `calc(${v(to)} - ${d}px)` : v(to));
		const at: Record<string, string | number> = {
			'--w': w,
			'--d': d,
			'--ox': ox,
			'--oy': oy,
			...(side === 'left'
				? { left: out(x < 1, x) }
				: side === 'right'
					? { right: out(x + w > 99, 100 - x - w) }
					: { left: `calc(50% + ${+(x - 50).toFixed(2)} * var(--v))` }),
			...(level === 'top'
				? { top: out(y < 1, y) }
				: level === 'bottom'
					? { bottom: out(y + h > 65.7, 66.7 - y - h) }
					: { top: `calc(50% + ${+(y - 33.35).toFixed(2)} * var(--v))` }),
		};
		return { name, w, at: at as CSSProperties };
	});
	const clear = { '--ax': AXIS, '--ct': +top.toFixed(2), '--cb': +foot.toFixed(2) };
	return { pieces, clear: clear as CSSProperties };
})();

/** The screen the opening is printed through: full ink behind, then lines that get finer towards the front, down to
 *  a hairline, and bare paper ahead. --q is the front, moved one line at a time, so the lines stay where they are
 *  and swell. */
const SCREEN = (() => {
	const lines = 40;
	const at = (k: number, w = 0) => `calc(var(--q) + ${+(k + w).toFixed(3)} * var(--line))`;
	const stops = Array.from({ length: lines }, (_, k) => {
		const w = (1 - k / lines) ** 1.4;
		return `#000 ${at(k)} ${at(k, w)}, #0000 ${at(k, w)} ${at(k + 1)}`;
	});
	return `radial-gradient(circle at var(--from), #000 var(--q), ${stops.join(', ')})`;
})();
const screen = { '--screen': SCREEN } as CSSProperties;

/** Height of a scene in hundredths of its width; the part of it a narrow window looks at, and how many
 *  hundredths of the window width one hundredth of the scene measures there. */
const scene = (h: number, focus = 50, narrow = 1.75) =>
	({ '--h': h, '--focus': focus, '--narrow': narrow }) as CSSProperties;

/** The title of a picture and, for the first pictures, a sentence of fact. */
function Head({ i }: { i: number }) {
	const { film } = useDict();
	const line = film.lines[i] as string;
	const note = film.notes[i];
	return (
		<div className={s.head}>
			<h2 className={`display ${s.line}`} style={fit(23, line)} data-p="0.04 0.3" aria-label={line}>
				<Type text={line} />
			</h2>
			{note && <p className={s.note}>{note}</p>}
		</div>
	);
}

/** A click on the arrow: it is drawn back and shoots down out of the window; then the click is let through to
 *  the scroll (core/scroll.ts), and the page follows it. It is back in its place once the opening is gone. */
const shoot = (event: MouseEvent<HTMLAnchorElement>) => {
	const link = event.currentTarget;
	const arrow = link.lastElementChild;
	const plain = !(event.metaKey || event.ctrlKey || event.shiftKey || event.altKey);
	if (!arrow || !plain || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
	if (arrow.getAnimations().some(({ id }) => id === 'shot')) return;
	event.preventDefault();
	arrow.animate(
		[
			{ transform: 'none', easing: 'cubic-bezier(0.3, 0, 0.3, 1)' },
			{ transform: 'translateY(-20px)', offset: 0.13, easing: 'cubic-bezier(0.6, 0, 0.9, 0.6)' },
			{ transform: 'translateY(220vh)', offset: 0.3 },
			{ transform: 'translateY(220vh)' },
		],
		{ id: 'shot', duration: 1800 },
	);
	setTimeout(() => link.click(), 460);
};

export function Film() {
	const { hero, links, film } = useDict();
	const root = useRef<HTMLDivElement>(null);
	useEffect(() => {
		const page = root.current?.closest('#final') as HTMLElement;
		const stops = [
			drive(page),
			live(page),
			open(page.querySelector(`.${s.wreath}`) as HTMLElement),
		];
		if (new URLSearchParams(location.search).get('qa') === '1') window.__landing = { ready: true };
		return () => {
			for (const stop of stops) stop();
			window.__landing = undefined;
		};
	}, []);
	// On a slow line plates that load together all arrive late. The opening has it to itself until it is there or the
	// visitor scrolls, then comes the first scene, and the second one when the first is complete.
	const [released, release] = useState(0);
	useEffect(() => {
		const next = () => release((n) => Math.max(n, 1));
		if (document.readyState === 'complete') return next();
		addEventListener('load', next);
		addEventListener('scroll', next, { passive: true });
		return () => {
			removeEventListener('load', next);
			removeEventListener('scroll', next);
		};
	}, []);
	useEffect(() => {
		if (released !== 1) return;
		const next = () => release(2);
		const shown = [...document.querySelectorAll<HTMLImageElement>('#bild-1 img')].filter(
			(img) => img.getClientRects().length > 0,
		);
		void Promise.allSettled(shown.map((img) => img.decode())).then(next);
		// Whoever arrives further down the page does not wait for a scene above
		const late = setTimeout(next, 3000);
		return () => clearTimeout(late);
	}, [released]);
	// One sentence to a line
	const sentences = hero.sub.match(/[^.]+\.\s*/g) ?? [hero.sub];

	return (
		<div ref={root} className={`day ${s.film}`}>
			{/* The opening: the motifs of one drawing stand along the edges of the window, the title in the white
			    between them. They are printed outwards from the title as the page opens, shift after the pointer and
			    part like a curtain as the page is scrolled. A narrow window shows one upright plate instead. */}
			<section id="film" data-sec="film" tabIndex={-1} className={s.hero}>
				<div className={s.scene} data-p="" style={{ ...scene(66.7), ...clear }}>
					<div className={s.wreath} style={screen} data-live="late">
						{pieces.map(({ name, w, at }) => (
							<picture key={name}>
								<source media="(max-aspect-ratio: 4/5)" srcSet={BLANK} />
								<img
									className={s.piece}
									style={at}
									src={plate(name)}
									srcSet={`${plate(name, '-s')} ${Math.round(PLATES[name][0] / 2)}w, ${plate(name)} ${PLATES[name][0]}w`}
									sizes={`${Math.round(w)}vw`}
									width={PLATES[name][0]}
									height={PLATES[name][1]}
									alt=""
									fetchPriority="high"
									draggable={false}
									data-art={name}
								/>
							</picture>
						))}
					</div>
					<picture className={s.garden} style={screen} data-live="late">
						<source media="(min-aspect-ratio: 4/5)" srcSet={BLANK} />
						<img
							src={plate('garden')}
							srcSet={`${plate('garden', '-s')} 800w, ${plate('garden')} 1365w`}
							sizes="100vw"
							width={PLATES.garden[0]}
							height={PLATES.garden[1]}
							alt=""
							fetchPriority="high"
							decoding="async"
							draggable={false}
							data-art="garden"
						/>
					</picture>
					<div className={s.opening}>
						<p className={s.brand}>
							<span className={s.mark} />
							ManaWG
						</p>
						<h1
							className={`display ${s.title}`}
							style={fit(12, ...hero.title)}
							aria-label={`ManaWG. ${hero.title.join('')}`}
						>
							{hero.title.map((row) => (
								<span key={row} className={s.titleRow}>
									{row.trim()}
								</span>
							))}
						</h1>
						<p className={s.lead}>
							{sentences.map((sentence) => (
								<span key={sentence}>{sentence}</span>
							))}
						</p>
						<a
							href={appUrl(links.create)}
							data-cta="hero_create"
							className={`btn btn--big ${s.go}`}
						>
							{hero.create}
						</a>
						<a href="#bild-1" className={s.down} onClickCapture={shoot}>
							<span className="sr-only">{hero.next}</span>
							<img
								src={plate('arrow', '-s')}
								width={PLATES.arrow[0]}
								height={PLATES.arrow[1]}
								alt=""
								draggable={false}
							/>
						</a>
					</div>
				</div>
			</section>

			{/* The crossing: the ship sails on while the page passes; the sea ends on the edge of the ink */}
			<section id="bild-1" tabIndex={-1} className={s.act}>
				<Head i={0} />
				<div className={s.voyage}>
					<div
						className={`${s.scene} ${s.cut} ${s.stand}`}
						data-p="stand"
						data-live=""
						data-sea="41"
						style={scene(57, 63, 1.5)}
					>
						<Art held={released < 1} name="nike" w={27} x={72} y={-18} flip wide />
						<Art held={released < 1} name="cloud" w={22} x={80} y={3} narrow={1.5} />
						<Art held={released < 1} name="wind" w={44} x={-3} y={0} narrow={1.5} />
						<Art held={released < 1} name="wave-1" w={104} x={-2} y={43.5} narrow={1.5} />
						<Art
							held={released < 1}
							name="ship"
							w={64}
							x={22}
							y={12}
							to={[112, 12]}
							span={[0, 0.42]}
							narrow={1.5}
						/>
						<Art
							held={released < 1}
							name="poseidon"
							w={64}
							x={18}
							y={58}
							to={[18, 11.5]}
							span={[0.14, 0.38]}
							narrow={1.5}
						/>
						<Art held={released < 1} name="crest" w={100} x={0} y={60} narrow={1.5} />
						<Art held={released < 1} name="wave-2" w={104} x={-2} y={46.5} narrow={1.5} />
					</div>
				</div>
			</section>

			{/* The procession: a band of figures passes along the foot of a block of ink */}
			<section id="bild-2" tabIndex={-1} className={`night ${s.panel}`}>
				<Head i={1} />
				<div className={s.scene} data-p="" data-live="" style={scene(37.1, 50, 2.3)}>
					<Art
						held={released < 2}
						name="dolphin"
						w={24}
						x={58}
						y={-10}
						to={[74, -24]}
						span={[0, 0.5]}
						wide
					/>
					<Art
						held={released < 2}
						name="frieze"
						w={130}
						x={-1}
						y={0}
						to={[-29, 0]}
						span={[0.05, 0.9]}
						night
						narrow={2.3}
					/>
				</div>
			</section>

			{/* The app on the column: the title stands in the sky over the statue */}
			<section id="bild-3" tabIndex={-1} className={`${s.act} ${s.sky}`}>
				<Head i={2} />
				<Show />
			</section>

			{/* The house, cut open: the day turns into night, and the lights go out */}
			<section id="bild-4" tabIndex={-1} className={s.act}>
				<House />
				<div className="night">
					<p className={s.say} data-p="0.06 0.34">
						<Words text={film.statement} />
					</p>
				</div>
			</section>

			{/* Olympus: the sun's chariot crosses above the table; a rope ladder hangs down from the clouds */}
			<section id="bild-5" tabIndex={-1} className={s.act}>
				<Head i={4} />
				<div className={s.scene} data-p="" data-live="" style={scene(110, 50, 1.3)}>
					<Art name="olympus" w={31} x={74} y={-12} wide />
					<Art name="helios" w={62} x={-10} y={-2} to={[14, -2]} span={[0.1, 0.62]} narrow={1.3} />
					<Art name="banquet" w={104} x={-2} y={40} narrow={1.3} />
				</div>
				<p className={`${s.say} ${s.aside}`} data-p="0.06 0.34">
					<Words text={film.olympus} />
				</p>
			</section>

			{/* On the phone: the winged sandal carries the household; beside it the ways onto a home screen */}
			<section id="handy" tabIndex={-1} className={s.act}>
				<Head i={5} />
				<Install />
			</section>
		</div>
	);
}
