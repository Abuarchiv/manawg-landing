import { ANDROID_APP } from '@/content/android-app';
import type { HomeCopy } from '@/content/home/types';
import s from './Apps.module.css';
import { Bar, Steps, Tap } from './Steps';

/** The line under the name; the size comes from the one place that knows the file. */
export const facts = (text: string) => text.replace('{size}', String(ANDROID_APP.sizeMb));

/** Between the download and the finished app: the windows of Chrome and Android. */
export function AndroidSteps({ copy: { steps, ui, why } }: { copy: HomeCopy['android'] }) {
	return (
		<Steps
			steps={steps}
			note={why}
			pictures={[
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
			]}
		/>
	);
}
