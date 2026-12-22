import type { CSSProperties } from 'react';
import { appUrl } from '@/lib/app-origin';
import { useDict } from '../dict';
import f from '../film/Film.module.css';
import { Art, Words } from '../film/parts';
import s from './Install.module.css';

// On the phone: ManaWG is a web app, so the way onto a home screen leads through the browser's own menu.
// The three ways are told with the words the systems themselves use; the button opens the app, and the code
// beside it carries the same address from a desk to a phone.

/** Plate width in hundredths of the scene. */
const PLATE = 63;

export function Install() {
	const { install, links } = useDict();
	return (
		<div className={s.install}>
			<div className={s.text}>
				<p className={s.lead} data-p="0.1 0.36">
					<Words text={install.lead} />
				</p>
				<div className={s.go}>
					<a href={appUrl(links.open)} data-cta="install_open" className="btn btn--big">
						{install.open}
					</a>
					<div className={s.code}>
						<img
							src="/film/qr.svg?v=2"
							width={29}
							height={29}
							alt={install.codeAlt}
							loading="lazy"
						/>
						<p>{install.scan}</p>
					</div>
				</div>
			</div>
			<div
				className={`${f.scene} ${s.plate}`}
				data-p=""
				data-live=""
				style={
					{ '--h': PLATE / 1.5, '--focus': 39 + PLATE / 2, '--narrow': 96 / PLATE } as CSSProperties
				}
			>
				<Art
					name="sandal"
					w={PLATE}
					x={49}
					y={-4}
					to={[39, 0]}
					span={[0.05, 0.42]}
					narrow={96 / PLATE}
				/>
			</div>
			<dl className={s.ways}>
				{install.ways.map((way) => (
					<div key={way.name}>
						{/* Turkish capitals would put a dot on the I of these two names */}
						<dt
							className={`display ${s.name}`}
							lang={/^(iPhone|Android)$/.test(way.name) ? 'en' : undefined}
						>
							{way.name}
						</dt>
						<dd className={s.steps}>{way.steps}</dd>
					</div>
				))}
			</dl>
		</div>
	);
}
