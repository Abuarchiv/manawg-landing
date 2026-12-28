import type { HomeCopy } from '@/content/home/types';
import s from './Apps.module.css';
import { Bar, Steps, Tap } from './Steps';

/** The signs of Safari that have to be found by eye, drawn after iOS 27. */
const SIGNS = {
	menu: 'M4 7h16M4 12h16M4 17h10',
	share: 'M8.5 9.5H6.5v11h11v-11h-2M12 15V3.5M8.5 7 12 3.5 15.5 7',
	more: 'm6 9.5 6 6 6-6',
	add: 'M12 8v8M8 12h8M7 3.5h10A3.5 3.5 0 0 1 20.5 7v10a3.5 3.5 0 0 1-3.5 3.5H7A3.5 3.5 0 0 1 3.5 17V7A3.5 3.5 0 0 1 7 3.5z',
};
const Sign = ({ d }: { d: string }) => (
	<svg viewBox="0 0 24 24" className={s.sign} aria-hidden="true">
		<path d={d} />
	</svg>
);

/** From the page in Safari to the app on the home screen: page menu, share sheet, and the window that adds it. */
export function IphoneSteps({ copy: { steps, ui, older } }: { copy: HomeCopy['iphone'] }) {
	return (
		<Steps
			steps={steps}
			note={older}
			pictures={[
				<>
					<div className={s.menu}>
						<Tap>
							<Sign d={SIGNS.share} />
							{ui.share}
						</Tap>
						<Bar w="70%" />
						<Bar w="54%" />
					</div>
					<div className={s.address}>
						<Tap>
							<Sign d={SIGNS.menu} />
						</Tap>
						<span>app.manawg.com</span>
					</div>
				</>,
				<div key="more" className={s.circles}>
					<i />
					<i />
					<i />
					<Tap>
						<Sign d={SIGNS.more} />
					</Tap>
					<span>{ui.more}</span>
				</div>,
				<div key="home" className={s.menu}>
					<Bar w="58%" />
					<Bar w="72%" />
					<Tap>
						<Sign d={SIGNS.add} />
						{ui.home}
					</Tap>
				</div>,
				<div key="add" className={s.row}>
					<div className={`${s.head} ${s.home}`}>
						<img src="/icon-192.png" width={40} height={40} alt="" />
						<span>ManaWG</span>
					</div>
					<Tap>{ui.add}</Tap>
				</div>,
			]}
		/>
	);
}
