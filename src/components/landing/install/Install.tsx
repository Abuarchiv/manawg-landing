import type { CSSProperties } from 'react';
import { AppLink } from '../../apps/AppBadges';
import { useDict } from '../dict';
import f from '../film/Film.module.css';
import { Art, scene } from '../film/parts';
import s from './Install.module.css';

// On the phone: ManaWG is a web app, so on an iPhone the way onto the home screen leads through Safari's own menu; for
// Android there is an app to download. Under the title the three ways, small, and after them the winged sandal, which
// flies across the window as the page is scrolled. No button: the page asks for one thing only.

/** Plate width in hundredths of the window. */
const PLATE = 104;

export function Install() {
	const { install } = useDict();
	return (
		<div className={s.install}>
			<dl className={s.ways}>
				{install.ways.map((way) => (
					<div key={way.name} data-reveal="96">
						<dt className={s.name} data-cue="rise">
							{way.name}
						</dt>
						<dd className={s.steps} data-cue="rise" style={{ '--d': '0.08s' } as CSSProperties}>
							{way.steps}
							{way.name === 'iPhone' && <AppLink system="iphone" className={s.more} />}
							{way.name === 'Android' && <AppLink system="android" className={s.more} />}
						</dd>
					</div>
				))}
			</dl>
			<div className={`${f.scene} ${s.plate}`} data-p="" style={scene(PLATE / 1.5, 50, 1)}>
				<Art name="sandal" w={PLATE} x={19} y={2} narrow={1.7} />
			</div>
		</div>
	);
}
