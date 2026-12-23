import type { CSSProperties } from 'react';
import { useDict } from '../dict';
import f from '../film/Film.module.css';
import { Art } from '../film/parts';
import s from './Install.module.css';

// On the phone: ManaWG is a web app, so the way onto a home screen leads through the browser's own menu. Under the
// title the three ways in the words the systems themselves use, and beside both the winged sandal, which flies in
// from the right edge of the window as the page is scrolled (on a phone it follows the ways). No button: the page asks for one thing only.

/** Plate width in hundredths of the window. */
const PLATE = 80;

export function Install() {
	const { install } = useDict();
	return (
		<div className={s.install}>
			<div
				className={`${f.scene} ${s.plate}`}
				data-p=""
				style={{ '--h': PLATE / 1.5, '--focus': 50, '--narrow': 1 } as CSSProperties}
			>
				<Art name="sandal" w={PLATE} x={74} y={14} to={[42, -2]} span={[0, 0.5]} narrow={1.7} />
			</div>
			<dl className={s.ways}>
				{install.ways.map((way) => (
					<div key={way.name} data-reveal="87">
						<dt className={s.name} data-cue="rise">
							{way.name}
						</dt>
						<dd className={s.steps} data-cue="rise" style={{ '--d': '0.15s' } as CSSProperties}>
							{way.steps}
						</dd>
					</div>
				))}
			</dl>
		</div>
	);
}
