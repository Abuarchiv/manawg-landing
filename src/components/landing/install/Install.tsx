import type { CSSProperties } from 'react';
import { appUrl } from '@/lib/app-origin';
import { useDict } from '../dict';
import f from '../film/Film.module.css';
import { Art } from '../film/parts';
import s from './Install.module.css';

// On the phone: ManaWG is a web app, so the way onto a home screen leads through the browser's own menu. The
// button opens the app, under it the three ways in the words the systems themselves use, and beside them the
// winged sandal, large enough to leave the window.

/** Plate width in hundredths of the window. */
const PLATE = 84;

export function Install() {
	const { install, links } = useDict();
	return (
		<div className={s.install}>
			<div
				className={`${f.scene} ${s.plate}`}
				data-p=""
				style={{ '--h': PLATE / 1.5, '--focus': 50, '--narrow': 1 } as CSSProperties}
			>
				<Art name="sandal" w={PLATE} x={36} y={0} to={[28, 0]} span={[0.05, 0.42]} narrow={1.7} />
			</div>
			<div className={s.text}>
				<div data-reveal="87" data-cue="rise">
					<a href={appUrl(links.open)} data-cta="install_open" className={`btn btn--big ${s.go}`}>
						{install.open}
					</a>
				</div>
				<dl className={s.ways}>
					{install.ways.map((way) => (
						<div key={way.name} className={s.way} data-reveal="87" data-cue="rule">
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
		</div>
	);
}
