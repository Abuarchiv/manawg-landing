'use client';

import {
	type CSSProperties,
	type MouseEvent,
	type ReactNode,
	useEffect,
	useRef,
	useState,
} from 'react';
import { appUrl } from '@/lib/app-origin';
import { letters, Split } from '../core/Split';
import { useDict } from '../dict';
import { Install } from '../install/Install';
import { Show } from '../show/Show';
import { drive } from './drive';
import s from './Film.module.css';
import { open } from './opening';
import { Art, BLANK, fit, plate } from './parts';
import { PLATES, type Plate } from './plates';

// The home page: engraved plates printed large on the paper in one green ink, one after the other, each with a title and
// a sentence. It stays day until the last plate, where the night is drawn up (closing/Closing.tsx). The engravings
// stand still while the page stands. One scene stands still while the scroll plays it: the column with the
// phone (show/).

declare global {
	interface Window {
		/** Read-only hook for the tests (?qa=1): true once the page is driven by the scroll. */
		__landing?: { ready: boolean } | undefined;
	}
}

/** One motif of the opening: its number (the picture is opening-<number>), left edge, top edge and width in
 *  hundredths of the drawing's width, and how many pixels it shifts after the pointer. The drawing is 100 wide and
 *  66.7 high. The motifs overlap, a later one lies over an earlier one, and the window cuts the outer ones. */
const MOTIFS: readonly (readonly [number, number, number, number, number])[] = [
	[1, -7.5, -1.5, 29, 2], // the house
	[6, 29, -4, 42, 3], // the garland
	[12, 67, 12, 39.5, 2], // the temple
	[8, 75, 12.8, 29, 2], // the ground under the horse
	[9, 69, -2.5, 34, 3], // the winged horse
	[10, 58.5, 35.5, 46, 4], // the ship
	[2, -6, 47, 46, 4], // the procession
	[7, 36, 54, 28, 3], // the lemon tree
];
/** The drawing laid out for the window: every motif stands at the edge it touched or lay closest to in the
 *  drawing, and those between the edges stay around the middle, so the drawing opens up in a window wider or
 *  higher than itself and is never cut. clear is the white that holds the title: under the motif that hangs
 *  from the top in the middle, above the one that stands at the foot. */
const { pieces, clear } = (() => {
	const v = (n: number) => `calc(${+n.toFixed(2)} * var(--v))`;
	let top = 0;
	let foot = 0;
	const pieces = MOTIFS.map(([n, x, y, w, d]) => {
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
	const clear = { '--ct': +top.toFixed(2), '--cb': +foot.toFixed(2) };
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

/** A section title is set smaller when it would not fit two rows of a wide window, or three of a narrow one
 *  (about 12 letters of the display face to a row there, and the longest word has to fit one). */
const rows = (title: string) =>
	({
		'--wide': Math.min(1, 38 / title.length),
		'--small': Math.min(
			1,
			32 / title.length,
			10.6 / Math.max(...title.split(' ').map((w) => w.length)),
		),
	}) as CSSProperties;

/** The title of a picture and what there is to say beside it. */
function Head({ title, text }: { title: string; text: string }) {
	return (
		<div className={s.head} data-reveal="">
			<h2 className={`display ${s.line}`} data-cue="letters" style={rows(title)}>
				<Split text={title} by="letter" />
			</h2>
			<p className={s.note} data-cue="lines" style={{ '--d': '0.2s' } as CSSProperties}>
				<Split text={text} by="word" />
			</p>
		</div>
	);
}

/** Some pictures are introduced by one large statement instead; its title is only read out. next is a statement
 *  further down the page, with no motif of the opening hanging into it. */
function Statement({
	title,
	text,
	next,
	children,
}: {
	title: string;
	text: string;
	next?: boolean;
	children?: ReactNode;
}) {
	return (
		<div className={next ? `${s.statement} ${s.next}` : s.statement}>
			<h2 className="sr-only">{title}</h2>
			<p data-scrub="">
				<Split text={text} by="letter" />
			</p>
			{children}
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
	const { hero, links, film, install } = useDict();
	const root = useRef<HTMLDivElement>(null);
	useEffect(() => {
		const page = root.current?.closest('#final') as HTMLElement;
		const stops = [drive(page), open(page.querySelector(`.${s.wreath}`) as HTMLElement)];
		if (new URLSearchParams(location.search).get('qa') === '1') window.__landing = { ready: true };
		return () => {
			for (const stop of stops) stop();
			window.__landing = undefined;
		};
	}, []);
	// The print of the opening waits for its pictures, so that on a slow line it does not run over bare paper and
	// let them all pop in afterwards. The title and the button keep their own time.
	const opening = useRef<HTMLDivElement>(null);
	useEffect(() => {
		const scene = opening.current;
		if (!scene) return;
		const shown = [...scene.querySelectorAll('img')].filter(
			(img) => img.getClientRects().length > 0,
		);
		const print = () => scene.setAttribute('data-ready', '');
		const late = setTimeout(print, 2500);
		void Promise.all(shown.map((img) => img.decode().catch(() => {}))).then(print);
		return () => clearTimeout(late);
	}, []);
	// On a slow line plates that load together all arrive late: the opening has it to itself until it is there or the
	// visitor scrolls.
	const [opened, setOpened] = useState(false);
	useEffect(() => {
		const next = () => setOpened(true);
		if (document.readyState === 'complete') return next();
		addEventListener('load', next);
		addEventListener('scroll', next, { passive: true });
		return () => {
			removeEventListener('load', next);
			removeEventListener('scroll', next);
		};
	}, []);
	// One sentence to a line
	const sentences = hero.sub.match(/[^.]+\.\s*/g) ?? [hero.sub];

	// A narrow window breaks the title between words, but never after an article or a short word that leads
	// to the next one; there the longest piece, or most of the longest row, sets the size
	const rows = hero.title.map((row) =>
		row.trim().replace(/(?<=^| )(Die|The|De|La|A|a|el|la|pour|per|Ev|için) /g, '$1\u00a0'),
	);
	const words = rows.flatMap((row) => row.split(' '));

	return (
		<div ref={root} className={s.film}>
			{/* The opening: the motifs of one drawing stand along the edges of the window, the title in the white
			    between them. They are printed outwards from the title as the page opens, give a little after the
			    pointer and leave with the page as one picture. A narrow window shows one upright plate instead. */}
			<section id="film" data-sec="film" tabIndex={-1} className={s.hero}>
				<div ref={opening} className={s.scene} data-p="" style={{ ...scene(66.7), ...clear }}>
					<div className={s.wreath} style={screen}>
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
					{/* A narrow window has the garland above the title as well, cut by the upper edge */}
					<picture className={s.crown} style={screen}>
						<source media="(min-aspect-ratio: 4/5)" srcSet={BLANK} />
						<img
							src={plate('opening-6')}
							srcSet={`${plate('opening-6', '-s')} 688w, ${plate('opening-6')} 1376w`}
							sizes="112vw"
							width={PLATES['opening-6'][0]}
							height={PLATES['opening-6'][1]}
							alt=""
							fetchPriority="high"
							decoding="async"
							draggable={false}
							data-art="crown"
						/>
					</picture>
					<picture className={s.garden} style={screen}>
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
							className={`display display--caps ${s.title}`}
							style={
								{
									...fit(14, ...hero.title),
									'--fit-word': Math.min(
										1,
										10.6 /
											Math.max(...words.map((w) => w.length), ...rows.map((r) => r.length * 0.8)),
									),
								} as CSSProperties
							}
							aria-label={`ManaWG. ${hero.title.join('')}`}
						>
							{rows.map((row, k) => (
								<span key={row} className={s.titleRow}>
									<Split
										text={row}
										by="letter"
										from={rows.slice(0, k).reduce((n, r) => n + letters(r), 0)}
										of={rows.reduce((n, r) => n + letters(r), 0)}
										spoken={false}
									/>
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

			{/* The kitchen of the gods: the table on the clouds, and a rope ladder down from it */}
			<section id="bild-1" tabIndex={-1} className={s.act}>
				<Statement {...film.banquet} />
				<div className={s.scene} data-p="" style={scene(75, 50, 1.3)}>
					<Art held={!opened} name="banquet" w={112} x={-6} y={-3} to={[-6, 3]} narrow={1.3} />
				</div>
			</section>

			{/* The app on the column */}
			<section id="bild-2" tabIndex={-1} className={s.act}>
				<Show />
			</section>

			{/* The move: the ship with the whole household, and in the sky over its bow what comes along */}
			<section id="bild-3" tabIndex={-1} className={s.act}>
				<Head {...film.ship} />
				{/* It sails the whole pass, in from the left edge and on towards the right one, the water running
				    against it. Half way it stands where a narrow window looks */}
				<div className={s.scene} data-p="" style={scene(80, 50, 1.5)}>
					<Art name="wave-1" w={118} x={-2} y={62} to={[-14, 62]} narrow={1.5} />
					<Art name="ship" w={112} x={-29} y={3} to={[17, 1]} narrow={1.5} />
					<Art name="wave-2" w={118} x={-14} y={65} to={[-2, 65]} narrow={1.5} />
				</div>
			</section>

			{/* The house, cut open, under what ManaWG costs: the rent is split under the expenses on the column. A
			    narrow window walks along it */}
			<section id="bild-4" tabIndex={-1} className={s.act}>
				<Statement {...film.house} next>
					{/* The one way into the app between the opening and the last plate */}
					<div className={s.start} data-reveal="">
						<a
							href={appUrl(links.create)}
							data-cta="story_create"
							data-cue="rise"
							className="btn btn--big"
						>
							{hero.create}
						</a>
					</div>
				</Statement>
				<div className={`${s.scene} ${s.walk}`} data-p="" style={scene(78, 50, 2)}>
					<Art name="house" w={118} x={-9} y={-3} to={[-9, 3]} narrow={2} />
				</div>
			</section>

			{/* On the phone: the winged sandal carries the household; beside it the ways onto a home screen */}
			<section id="handy" tabIndex={-1} className={s.act}>
				<Head title={install.title} text={install.lead} />
				<Install />
			</section>
		</div>
	);
}
