'use client';

import { useEffect, useState } from 'react';
import { ANDROID_APK_PATH } from '@/content/android-app';
import { appUrl } from '@/lib/app-origin';
import { useDict } from '../landing/dict';
import { SitePage } from '../landing/SitePage';
import s from './Android.module.css';
import { AndroidSteps, facts } from './AndroidSteps';

const ID = 'android';

/** Opens the window with the focus on its name; the browser's own choice, the close button, would stand ringed. */
const show = () => {
	const dialog = document.getElementById(ID) as HTMLDialogElement | null;
	dialog?.showModal();
	dialog?.querySelector('h2')?.focus();
};

/** Without scripts the link leads to the page about the app. */
const open = (e: React.MouseEvent) => {
	e.preventDefault();
	show();
};

/** The robot of Android. Google shares it under CC BY 3.0, see THIRD-PARTY-NOTICES.md. */
const Robot = () => (
	<svg viewBox="0 5 24 14" className={s.robot} aria-hidden="true">
		<path d="M18.4395 5.5586c-.675 1.1664-1.352 2.3318-2.0274 3.498-.0366-.0155-.0742-.0286-.1113-.043-1.8249-.6957-3.484-.8-4.42-.787-1.8551.0185-3.3544.4643-4.2597.8203-.084-.1494-1.7526-3.021-2.0215-3.4864a1.1451 1.1451 0 0 0-.1406-.1914c-.3312-.364-.9054-.4859-1.379-.203-.475.282-.7136.9361-.3886 1.5019 1.9466 3.3696-.0966-.2158 1.9473 3.3593.0172.031-.4946.2642-1.3926 1.0177C2.8987 12.176.452 14.772 0 18.9902h24c-.119-1.1108-.3686-2.099-.7461-3.0683-.7438-1.9118-1.8435-3.2928-2.7402-4.1836a12.1048 12.1048 0 0 0-2.1309-1.6875c.6594-1.122 1.312-2.2559 1.9649-3.3848.2077-.3615.1886-.7956-.0079-1.1191a1.1001 1.1001 0 0 0-.8515-.5332c-.5225-.0536-.9392.3128-1.0488.5449zm-.0391 8.461c.3944.5926.324 1.3306-.1563 1.6503-.4799.3197-1.188.0985-1.582-.4941-.3944-.5927-.324-1.3307.1563-1.6504.4727-.315 1.1812-.1086 1.582.4941zM7.207 13.5273c.4803.3197.5506 1.0577.1563 1.6504-.394.5926-1.1038.8138-1.584.4941-.48-.3197-.5503-1.0577-.1563-1.6504.4008-.6021 1.1087-.8106 1.584-.4941z" />
	</svg>
);

/** The way to the app in the form everyone knows from the stores: the mark of the system and two lines. */
export function AndroidBadge({ className = '' }: { className?: string | undefined }) {
	const { android, links } = useDict();
	return (
		<a href={links.android} onClick={open} className={`btn btn--big ${s.badge} ${className}`}>
			<Robot />
			<span className={s.lines}>
				<span className={s.small}>{android.system}</span>
				<span>{android.install}</span>
			</span>
		</a>
	);
}

/** The same way as a link in running text. */
export function AndroidLink({ className }: { className?: string | undefined }) {
	const { android, links } = useDict();
	return (
		<a href={links.android} onClick={open} className={className}>
			{android.install}
		</a>
	);
}

/**
 * The window about the app, once per page. On an Android device it is what a page in a store is: icon, name, one
 * button, and under it what the phone will ask, in pictures. A computer shows a code to scan with the phone, an
 * iPhone its own way. The address with #android opens it at once: that is where the code leads.
 */
export function AndroidDialog() {
	const { android, install, links } = useDict();
	const [device, setDevice] = useState<'android' | 'iphone' | 'computer'>('computer');
	useEffect(() => {
		const ua = navigator.userAgent;
		setDevice(/Android/i.test(ua) ? 'android' : /iPhone|iPad/.test(ua) ? 'iphone' : 'computer');
		if (location.hash === `#${ID}`) show();
	}, []);
	const [iphone] = install.ways;
	return (
		// biome-ignore lint/a11y/useKeyWithClickEvents: the keyboard closes a dialog with Escape
		<dialog
			id={ID}
			className={s.dialog}
			aria-labelledby="android-name"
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
						<h2 id="android-name" tabIndex={-1}>
							ManaWG
						</h2>
						<p>{facts(android.facts)}</p>
					</div>
				</div>
				{device === 'android' ? (
					<>
						<a href={ANDROID_APK_PATH} download className={`btn btn--big ${s.get}`}>
							{android.download}
						</a>
						<AndroidSteps copy={android} />
					</>
				) : (
					<>
						{device === 'computer' && (
							<div className={s.scan}>
								<img src="/android-qr.svg" width={148} height={148} alt="" />
								<p>{android.scan}</p>
							</div>
						)}
						{iphone && (
							<div className={s.iphone}>
								<h3>{iphone.name}</h3>
								<p>{android.iphone}</p>
								<p>{iphone.steps}</p>
								{device === 'iphone' && (
									<a href={appUrl('/')} data-cta="android_iphone_open" className={`btn ${s.get}`}>
										{android.open}
									</a>
								)}
							</div>
						)}
					</>
				)}
				<SitePage href={links.android} className={s.more}>
					{android.more}
				</SitePage>
			</div>
		</dialog>
	);
}
