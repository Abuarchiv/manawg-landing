import type { ReactNode } from 'react';
import { ANDROID_APP } from '@/content/android-app';
import type { HomeCopy } from '@/content/home/types';
import s from './Android.module.css';

type Copy = HomeCopy['android'];

/** The line under the name; the size comes from the one place that knows the file. */
export const facts = (text: string) => text.replace('{size}', String(ANDROID_APP.sizeMb));

const Bar = ({ w }: { w: string }) => <i className={s.bar} style={{ width: w }} />;
const Tap = ({ children }: { children: string }) => <b className={s.tap}>{children}</b>;

/**
 * What the phone asks between the download and the finished app, one picture for each question. The pictures repeat
 * the windows of Android and Chrome in outline; only the place to tap is written out, in the words of the system.
 */
export function AndroidSteps({ copy }: { copy: Copy }) {
	const { ui } = copy;
	const pictures: ReactNode[] = [
		<>
			<Bar w="62%" />
			<Bar w="84%" />
			<div className={s.actions}>
				<Bar w="52px" />
				<Tap>{ui.anyway}</Tap>
			</div>
		</>,
		<div key="open" className={s.row}>
			<span>manawg.apk</span>
			<Tap>{ui.open}</Tap>
		</div>,
		<div key="allow" className={s.row}>
			<span>{ui.allow}</span>
			<i className={s.switch} />
		</div>,
		<>
			<div className={s.head}>
				<img src="/icon-192.png" width={28} height={28} alt="" />
				<span>ManaWG</span>
			</div>
			<div className={s.actions}>
				<Bar w="52px" />
				<Tap>{ui.install}</Tap>
			</div>
		</>,
	];
	return (
		<>
			<ol className={s.steps}>
				{copy.steps.map((step, k) => (
					<li key={step}>
						<p>{step}</p>
						<div className={s.picture} aria-hidden="true">
							{pictures[k]}
						</div>
					</li>
				))}
			</ol>
			<p className={s.why}>{copy.why}</p>
		</>
	);
}
