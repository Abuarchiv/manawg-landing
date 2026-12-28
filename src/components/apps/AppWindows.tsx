'use client';

import { type ReactNode, useEffect, useState } from 'react';
import { ANDROID_APK_PATH } from '@/content/android-app';
import { appUrl } from '@/lib/app-origin';
import { useDict } from '../landing/dict';
import { SitePage } from '../landing/SitePage';
import { AndroidSteps, facts } from './AndroidSteps';
import { type System, show } from './AppBadges';
import s from './Apps.module.css';
import { IphoneSteps } from './IphoneSteps';

/** Only iOS knows the touch callout; the stylesheet sorts the badges by the same question. */
const thisDevice = (): System | 'computer' =>
	CSS.supports('-webkit-touch-callout', 'none')
		? 'iphone'
		: /Android/i.test(navigator.userAgent)
			? 'android'
			: 'computer';

/** What a page in a store is: icon, name, one button, and under it what the phone will ask. */
function AppWindow({
	system,
	facts,
	children,
}: {
	system: System;
	facts: string;
	children: ReactNode;
}) {
	const { android } = useDict();
	return (
		// biome-ignore lint/a11y/useKeyWithClickEvents: the keyboard closes a dialog with Escape
		<dialog
			id={system}
			className={s.dialog}
			aria-labelledby={`${system}-name`}
			data-lenis-prevent=""
			onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
		>
			<div className={s.sheet}>
				<form method="dialog" className={s.close}>
					<button type="submit">{android.close}</button>
				</form>
				<div className={s.app}>
					<img src="/icon-192.png" width={72} height={72} alt="" />
					<div>
						<h2 id={`${system}-name`} tabIndex={-1}>
							ManaWG
						</h2>
						<p>{facts}</p>
					</div>
				</div>
				{children}
			</div>
		</dialog>
	);
}

/** On a computer a code to scan stands in the place of the button; it opens the window of the phone it meets. */
const Scan = ({ children }: { children: string }) => (
	<div className={s.scan}>
		<img src="/app-qr.svg" width={148} height={148} alt="" />
		<p>{children}</p>
	</div>
);

/**
 * The windows about the two ways to the app, once per page: the file for Android, and for the iPhone the way onto the
 * home screen, since there is no app in the App Store. The addresses with #android and #iphone open a window at once,
 * on a phone always its own.
 */
export function AppWindows() {
	const { android, iphone, links } = useDict();
	const [device, setDevice] = useState<ReturnType<typeof thisDevice>>('computer');
	useEffect(() => {
		const here = thisDevice();
		setDevice(here);
		const asked = location.hash.slice(1);
		if (asked === 'android' || asked === 'iphone') show(here === 'computer' ? asked : here);
	}, []);
	return (
		<>
			<AppWindow system="iphone" facts={iphone.facts}>
				{device === 'iphone' ? (
					<a href={appUrl('/')} data-cta="iphone_open" className={`btn btn--big ${s.get}`}>
						{iphone.open}
					</a>
				) : (
					<Scan>{iphone.scan}</Scan>
				)}
				<IphoneSteps copy={iphone} />
			</AppWindow>
			<AppWindow system="android" facts={facts(android.facts)}>
				{device === 'android' ? (
					<a href={ANDROID_APK_PATH} download className={`btn btn--big ${s.get}`}>
						{android.download}
					</a>
				) : (
					<Scan>{android.scan}</Scan>
				)}
				<AndroidSteps copy={android} />
				<SitePage href={links.android} className={s.more}>
					{android.more}
				</SitePage>
			</AppWindow>
		</>
	);
}
