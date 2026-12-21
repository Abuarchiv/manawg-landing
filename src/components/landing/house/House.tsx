'use client';

import { useEffect, useRef } from 'react';
import { loop, onFrame } from '../core/loop';
import { cl } from '../core/math';
import { useDict } from '../dict';
import f from '../film/Film.module.css';
import { Art, Type } from '../film/parts';
import s from './House.module.css';

// A house for everyone: the house stands in the window while the scroll turns the day into night. The night
// spreads from the vine across the page; the house goes dark, but its rooms are lit. Then the lights go out,
// one room after the other, until only the fire in the kitchen burns. The night is a second layer over the
// day with the same title and the same house in the colours of the night; it is cut to a circle that grows.

/** The rooms in percent of the plate, in the order in which their light goes out: left, top, right, foot. */
const ROOMS = [
	[63.5, 60, 85.2, 80], // bath
	[63.5, 43.9, 85.2, 58.9], // store
	[39.9, 41.8, 60.7, 74], // courtyard
	[55.2, 19, 85.4, 40.7], // dining room
	[40, 19, 52.6, 34.9], // loggia
	[30.8, 44, 36.5, 74.6], // stairs
	[13.7, 20, 36.6, 41.7], // bedroom
	[10.2, 44, 28, 74], // kitchen
] as const;

/** The woman who scrubs the floor of the bath kneels half in front of the pillar: the light goes round her back. */
const BACK =
	'85.2% 71%, 85.7% 71.5%, 86.5% 72.5%, 86.9% 73.5%, 87.2% 74.4%, 87.4% 75.6%, 87.4% 76.8%, 87.9% 77.9%, 88.9% 79.3%, 88.8% 79.7%, ';

/** One polygon round all rooms from the given one on: from the corner of the plate round each room and back. */
const lit = (from: number) =>
	`polygon(${ROOMS.slice(from)
		.map(
			([l, t, r, b], i) =>
				`0 0, ${l}% ${t}%, ${r}% ${t}%, ${from + i ? '' : BACK}${r}% ${b}%, ${l}% ${b}%, ${l}% ${t}%, 0 0`,
		)
		.join(', ')})`;

/** The way in parts: the night falls between the first two, the lights go out between the last two. */
const [DUSK, NIGHT, FIRST, LAST] = [0.05, 0.46, 0.49, 0.93];

export function House() {
	const { film } = useDict();
	const way = useRef<HTMLDivElement>(null);
	const night = useRef<HTMLDivElement>(null);
	const rooms = useRef<HTMLDivElement>(null);
	const line = film.lines[2];

	useEffect(() => {
		const root = way.current;
		const dark = night.current;
		const lights = rooms.current;
		if (!root || !dark || !lights || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
		let was = -1;
		let on = -1;
		return onFrame(() => {
			const box = root.getBoundingClientRect();
			if (box.top > loop.vh || box.bottom < 0) return;
			const q = cl(-box.top / (box.height - loop.vh));
			if (q === was) return;
			was = q;
			root.style.setProperty('--q', q.toFixed(4));
			const t = cl((q - DUSK) / (NIGHT - DUSK));
			root.style.setProperty('--night', (t * t * (3 - 2 * t)).toFixed(4));
			const out = Math.floor(cl((q - FIRST) / (LAST - FIRST)) * (ROOMS.length - 1));
			if (out !== on) {
				on = out;
				lights.style.clipPath = lit(out);
			}
		});
	}, []);

	const title = `display ${f.line} ${s.title}`;
	const layer = (dark: boolean) => (
		<>
			{dark ? (
				<p aria-hidden="true" className={title} data-p="0.04 0.3">
					<Type text={line} />
				</p>
			) : (
				<h2 className={title} data-p="0.04 0.3" aria-label={line}>
					<Type text={line} />
				</h2>
			)}
			<div className={`${s.sky} ${dark ? '' : s.day}`}>
				{dark ? (
					<Art name="twins" w={100} x={0} y={0} night />
				) : (
					<Art name="cloud" w={118} x={-14} y={8} />
				)}
			</div>
			<div className={s.house}>
				{!dark && <Art name="vine" w={26} x={77} y={-20} flip wide />}
				<div className={s.plate}>
					<Art name="house" w={100} x={0} y={0} night={dark} />
				</div>
				{dark && (
					<div ref={rooms} className={s.rooms} style={{ clipPath: lit(0) }}>
						<Art name="house" w={100} x={0} y={0} />
					</div>
				)}
			</div>
		</>
	);
	return (
		<div ref={way} className={s.way}>
			<div className={s.stage} data-p="">
				{layer(false)}
				<div ref={night} className={`night ${s.night}`}>
					{layer(true)}
				</div>
			</div>
		</div>
	);
}
