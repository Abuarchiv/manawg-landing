'use client';

import { useEffect, useRef } from 'react';
import { loop, onFrame } from '../core/loop';
import { cl } from '../core/math';
import { useDict } from '../dict';
import { fit, plate, Type } from '../film/parts';
import { PLATES, type Plate } from '../film/plates';
import s from './Riddles.module.css';

// The questions, as riddles of the sphinx. Beside them stands a drinking cup, seen into from above, as on the cup in
// the Vatican with Oedipus before her: white figures on a ground of ink, a running key round the rim. The rim turns
// with the page, and the picture of each question swings round as its words come up. The words are plain text in the page, nothing has to
// be opened. A narrow window has a cup of its own for every question, over the words.

/** The sphinx beside the title, then the picture of each question. */
const PICTURES: readonly Plate[] = [
	'sphinx',
	'messenger',
	'pegasus',
	'cornucopia',
	'bath',
	'scales',
];
/** How far apart the pictures stand on the wheel that carries them past, in degrees; its axis lies under the cup. */
const STEP = 44;
/** The rim repeats itself nine times: it turns by one repeat with every question. */
const RIM = 40;

function Picture({ name }: { name: Plate }) {
	const [width, height] = PLATES[name];
	return (
		<img
			className={height > width ? s.tall : undefined}
			src={plate(name)}
			srcSet={`${plate(name, '-s')} ${Math.round(width / 2)}w, ${plate(name)} ${width}w`}
			sizes={`(max-aspect-ratio: 4/5) ${height > width ? 50 : 75}vw, ${height > width ? 30 : 46}vw`}
			width={width}
			height={height}
			alt=""
			loading="lazy"
			decoding="async"
			draggable={false}
		/>
	);
}

function Cup({ pictures, turns }: { pictures: readonly Plate[]; turns?: boolean }) {
	return (
		<div className={s.cup} data-p={turns ? undefined : ''} aria-hidden="true">
			<img
				className={s.rim}
				src="/film/cup.svg"
				width={1000}
				height={1000}
				alt=""
				loading="lazy"
				draggable={false}
			/>
			<div className={s.bowl}>
				{pictures.map((name) => (
					<Picture key={name} name={name} />
				))}
			</div>
		</div>
	);
}

export function Riddles() {
	const { faq, questions } = useDict();
	const wheel = useRef<HTMLDivElement>(null);
	const words = useRef<HTMLDivElement>(null);

	useEffect(() => {
		const stage = wheel.current;
		const text = words.current;
		if (!stage || !text) return;
		const still = matchMedia('(prefers-reduced-motion: reduce)');
		const [rim, ...pictures] = [...stage.querySelectorAll('img')] as [
			HTMLImageElement,
			...HTMLImageElement[],
		];
		let middles: number[] = [];
		let was = Number.NaN;
		// Where the wheel stands, in pictures, and how fast it goes
		let at = Number.NaN;
		let speed = 0;
		let then = 0;
		const measure = () => {
			middles = [...text.children].map((el) => {
				const { offsetTop, offsetHeight } = el as HTMLElement;
				return offsetTop + offsetHeight / 2;
			});
			was = Number.NaN;
		};
		const resized = new ResizeObserver(measure);
		resized.observe(text);
		const stop = onFrame((time) => {
			const { top, bottom } = text.getBoundingClientRect();
			if (top > loop.vh * 1.5 || bottom < -loop.vh * 0.5 || !stage.offsetWidth) return;
			// Which riddle stands in the middle of the window, and how far it is on the way to the next one
			const y = loop.vh / 2 - top;
			const next = middles.findIndex((middle) => middle > y);
			const i = next < 0 ? middles.length - 1 : Math.max(0, next - 1);
			const from = middles[i] as number;
			const way = cl((y - from) / ((middles[i + 1] ?? from + 1) - from));
			const now = Math.round((i + (next < 0 ? 0 : way)) * 1000) / 1000;
			const dt = Math.min(0.05, (time - then) / 1000);
			then = time;
			if (now === was && !speed) return;
			was = now;
			// The cup always comes to rest on a whole picture, which leans a little towards the next one
			const nearest = Math.round(now);
			const goal = still.matches ? nearest : nearest + (now - nearest) * 0.16;
			if (still.matches || Number.isNaN(at)) at = goal;
			speed += (60 * (goal - at) - 15 * speed) * dt;
			at += speed * dt;
			if (Math.abs(goal - at) + Math.abs(speed) < 0.001) [at, speed] = [goal, 0];
			rim.style.rotate = still.matches ? '' : `${(-now * RIM).toFixed(2)}deg`;
			pictures.forEach((picture, n) => {
				const off = n - at;
				const shown = Math.abs(off) < 1;
				picture.style.visibility = shown ? 'visible' : 'hidden';
				if (shown) picture.style.rotate = `${(off * STEP).toFixed(2)}deg`;
			});
		});
		return () => {
			stop();
			resized.disconnect();
		};
	}, []);

	return (
		<section
			id="fragen"
			data-sec="fragen"
			tabIndex={-1}
			aria-labelledby="faq-title"
			className={s.riddles}
		>
			<div ref={words} className={s.words}>
				<div className={s.head}>
					<h2
						id="faq-title"
						className={`display ${s.title}`}
						style={fit(8.4, ...questions.title.split(' '))}
						data-p="0.04 0.3"
						aria-label={questions.title}
					>
						<Type text={questions.title} />
					</h2>
					<Cup pictures={['sphinx']} />
				</div>
				{faq.map(([question, answer], i) => {
					const short = questions.short[i] as string;
					return (
						<div key={question} className={s.riddle}>
							<Cup pictures={[PICTURES[i + 1] as Plate]} />
							<h3>{question}</h3>
							<p className={`display ${s.short}`} style={fit(13, ...short.split(' '))}>
								{short.replace(/\.$/, '')}
							</p>
							<p className={s.rest}>
								{answer.startsWith(short) ? answer.slice(short.length).trim() : answer}
							</p>
						</div>
					);
				})}
			</div>
			<div ref={wheel} className={s.wheel}>
				<Cup pictures={PICTURES} turns />
			</div>
		</section>
	);
}
