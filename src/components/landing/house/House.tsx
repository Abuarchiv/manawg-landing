'use client';

import { useEffect, useRef } from 'react';
import { loop, onFrame } from '../core/loop';
import { cl } from '../core/math';
import { useDict } from '../dict';
import f from '../film/Film.module.css';
import { Art, Type } from '../film/parts';
import s from './House.module.css';
import { BACK, ROOMS } from './lamp';
import { carry } from './lantern';

// A house for everyone: the house stands in the window while the scroll turns the day into night. The night
// spreads from the vine across the page; the house goes dark, but its rooms are lit. Then the lights go out,
// one room after the other, until only the fire in the kitchen burns. The night is a second layer over the
// day with the same title and the same house in the colours of the night; it is cut to a circle that grows.
// In the night the visitor carries an oil lamp (lantern.ts) that shows the day wherever its light falls.

/** One polygon round all rooms from the given one on: from the corner of the plate round each room and back.
 *  It lights the rooms where the canvas with the lamp (lamp.ts) cannot be had. */
const lit = (from: number) =>
	`polygon(${ROOMS.slice(from)
		.map(([l, t, r, b], i) => {
			const back = from + i ? [] : BACK;
			const round = back.map(([x, y]) => `${x}% ${y}%`).join(', ');
			const foot = back.length ? round : `${r}% ${b}%`;
			return `0 0, ${l}% ${t}%, ${r}% ${t}%, ${foot}, ${l}% ${b}%, ${l}% ${t}%, 0 0`;
		})
		.join(', ')})`;

/** The way in parts: the night falls between the first two, the lights go out between the last two. */
const [DUSK, NIGHT, FIRST, LAST] = [0.05, 0.46, 0.49, 0.93];

export function House() {
	const { film } = useDict();
	const way = useRef<HTMLDivElement>(null);
	const night = useRef<HTMLDivElement>(null);
	const rooms = useRef<HTMLDivElement>(null);
	const line = film.lines[3];

	useEffect(() => {
		const root = way.current;
		const dark = night.current;
		const lights = rooms.current;
		if (!root || !dark || !lights || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
		const lamp = carry(root, lights);
		let was = -1;
		let on = -1;
		const stop = onFrame((now) => {
			const box = root.getBoundingClientRect();
			if (box.bottom < 0 || box.top > 3 * loop.vh) return;
			lamp.prepare();
			if (box.top > loop.vh) return;
			const q = cl(-box.top / (box.height - loop.vh));
			const out = cl((q - FIRST) / (LAST - FIRST)) * (ROOMS.length - 1);
			lamp.frame(now, q, out, box);
			if (q === was) return;
			was = q;
			root.style.setProperty('--q', q.toFixed(4));
			const t = cl((q - DUSK) / (NIGHT - DUSK));
			root.style.setProperty('--night', (t * t * (3 - 2 * t)).toFixed(4));
			if (Math.floor(out) !== on) {
				on = Math.floor(out);
				lights.style.clipPath = lit(on);
			}
		});
		return () => {
			stop();
			lamp.destroy();
		};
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
