'use client';

import { type ReactNode, useEffect, useRef } from 'react';
import film from '../Film.module.css';
import { Art } from '../parts';
import s from './Dawn.module.css';
import { sunrise } from './sunrise';

/** Olympus and the sun's chariot under the title, on a stage where the day breaks (sunrise.ts). */
export function Dawn({ title }: { title: ReactNode }) {
	const way = useRef<HTMLDivElement>(null);
	useEffect(() => {
		let stop = sunrise(way.current as HTMLDivElement);
		const still = matchMedia('(prefers-reduced-motion: reduce)');
		const again = () => {
			stop();
			stop = sunrise(way.current as HTMLDivElement);
		};
		still.addEventListener('change', again);
		return () => {
			still.removeEventListener('change', again);
			stop();
		};
	}, []);
	return (
		<div ref={way} className={s.way}>
			<div className={s.stage}>
				<div className={s.title}>{title}</div>
				<div className={`${film.scene} ${s.scene}`} data-p="" data-live="">
					<Art name="olympus" w={30} x={68} y={-12} wide />
					<Art name="helios" w={62} x={-10} y={-2} to={[14, -2]} span={[0.1, 0.62]} narrow={2.2} />
				</div>
			</div>
		</div>
	);
}
