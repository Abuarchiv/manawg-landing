import type { CSSProperties } from 'react';
import { Split } from '../core/Split';
import { useDict } from '../dict';
import f from '../film/Film.module.css';
import { Art } from '../film/parts';
import s from './Install.module.css';

// On the phone: ManaWG is a web app, so the way onto a home screen leads through the browser's own menu. Under the
// title the three ways, each name very large and its steps small beside it in the words the systems use, then the
// winged sandal, which flies across the window as the page is scrolled. No button: the page asks for one thing only.

/** Plate width in hundredths of the window. */
const PLATE = 104;

export function Install() {
	const { install } = useDict();
	return (
		<div className={s.install}>
			<dl className={s.ways}>
				{install.ways.map((way) => (
					<div key={way.name} data-reveal="96">
						<dt className={s.name} data-cue="letters">
							<Split text={way.name} by="letter" />
						</dt>
						<dd className={s.steps} data-cue="rise" style={{ '--d': '0.08s' } as CSSProperties}>
							{way.steps}
						</dd>
					</div>
				))}
			</dl>
			<div
				className={`${f.scene} ${s.plate}`}
				data-p=""
				style={{ '--h': PLATE / 1.5, '--focus': 50, '--narrow': 1 } as CSSProperties}
			>
				<Art name="sandal" w={PLATE} x={19} y={2} narrow={1.7} />
			</div>
		</div>
	);
}
