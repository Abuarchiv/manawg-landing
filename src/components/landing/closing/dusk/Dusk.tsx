'use client';

// Night falls as cloth: between the questions and the night, Selene's cloak sweeps in from the upper right
// corner, covers the window in deep folds and smooths out into the sky in which she rides (fall.ts, cloth.ts).

import { useEffect, useRef } from 'react';
import s from './Dusk.module.css';
import { nightfall } from './fall';

export function Dusk() {
	const root = useRef<HTMLDivElement>(null);
	useEffect(() => (root.current ? nightfall(root.current) : undefined), []);
	return (
		<div ref={root} className={s.dusk} aria-hidden="true">
			<div className={s.stage} />
		</div>
	);
}
