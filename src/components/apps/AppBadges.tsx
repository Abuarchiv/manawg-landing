'use client';

import type { ReactNode } from 'react';
import { useDict } from '../landing/dict';
import s from './Apps.module.css';

export type System = 'android' | 'iphone';

/** Opens a window with the focus on its name; the browser's own choice, the close button, would stand ringed. */
export const show = (system: System) => {
	const dialog = document.getElementById(system) as HTMLDialogElement | null;
	dialog?.showModal();
	dialog?.querySelector('h2')?.focus();
};

/** Without scripts the links lead to the pages that carry the same steps. */
const opens = (system: System) => (e: React.MouseEvent) => {
	e.preventDefault();
	show(system);
};

/** The robot of Android. Google shares it under CC BY 3.0, see THIRD-PARTY-NOTICES.md. */
const Robot = () => (
	<svg viewBox="0 5 24 14" className={s.robot} aria-hidden="true">
		<path d="M18.4395 5.5586c-.675 1.1664-1.352 2.3318-2.0274 3.498-.0366-.0155-.0742-.0286-.1113-.043-1.8249-.6957-3.484-.8-4.42-.787-1.8551.0185-3.3544.4643-4.2597.8203-.084-.1494-1.7526-3.021-2.0215-3.4864a1.1451 1.1451 0 0 0-.1406-.1914c-.3312-.364-.9054-.4859-1.379-.203-.475.282-.7136.9361-.3886 1.5019 1.9466 3.3696-.0966-.2158 1.9473 3.3593.0172.031-.4946.2642-1.3926 1.0177C2.8987 12.176.452 14.772 0 18.9902h24c-.119-1.1108-.3686-2.099-.7461-3.0683-.7438-1.9118-1.8435-3.2928-2.7402-4.1836a12.1048 12.1048 0 0 0-2.1309-1.6875c.6594-1.122 1.312-2.2559 1.9649-3.3848.2077-.3615.1886-.7956-.0079-1.1191a1.1001 1.1001 0 0 0-.8515-.5332c-.5225-.0536-.9392.3128-1.0488.5449zm-.0391 8.461c.3944.5926.324 1.3306-.1563 1.6503-.4799.3197-1.188.0985-1.582-.4941-.3944-.5927-.324-1.3307.1563-1.6504.4727-.315 1.1812-.1086 1.582.4941zM7.207 13.5273c.4803.3197.5506 1.0577.1563 1.6504-.394.5926-1.1038.8138-1.584.4941-.48-.3197-.5503-1.0577-.1563-1.6504.4008-.6021 1.1087-.8106 1.584-.4941z" />
	</svg>
);

/** A phone with one app on its home screen. The apple is Apple's to use, so it does not stand here. */
const Phone = () => (
	<svg viewBox="0 0 20 34" className={s.phone} aria-hidden="true">
		<rect x="1.25" y="1.25" width="17.5" height="31.5" rx="4.5" />
		<path d="M7.75 5h4.5M7 29.4h6" />
		<rect className={s.tile} x="5.5" y="11" width="9" height="9" rx="2.4" />
	</svg>
);

/** The way to the app in the form everyone knows from the stores: a mark for the system and two lines. */
function Badge({
	system,
	name,
	href,
	children,
}: {
	system: System;
	name: string;
	href: string;
	children: ReactNode;
}) {
	const { android } = useDict();
	return (
		<a href={href} onClick={opens(system)} className={`btn btn--big ${s.badge} ${s[system]}`}>
			{children}
			<span className={s.lines}>
				<span className={s.small}>{name}</span>
				<span>{android.install}</span>
			</span>
		</a>
	);
}

/** One badge for each kind of phone; a phone shows only its own (Apps.module.css), a computer both. */
export function AppBadges() {
	const { android, iphone, links } = useDict();
	return (
		<>
			<Badge system="iphone" name={iphone.system} href={links.iphone}>
				<Phone />
			</Badge>
			<Badge system="android" name={android.system} href={links.android}>
				<Robot />
			</Badge>
		</>
	);
}

/** The same way as a link in running text. */
export function AppLink({ system, className }: { system: System; className?: string | undefined }) {
	const { android, links } = useDict();
	return (
		<a href={links[system]} onClick={opens(system)} className={className}>
			{android.install}
		</a>
	);
}
