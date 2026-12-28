'use client';

import { useState } from 'react';
import { ANDROID_APK_PATH } from '@/content/android-app';
import { useDict } from './dict';
import { SitePage } from './SitePage';

/**
 * The Android app, one tap away: on an Android device the tap downloads the file right here, and the link gives way
 * to what to do with it. Anywhere else the file is of no use, so the link leads to the page about the app.
 */
export function AndroidLink({
	className,
	note,
}: {
	className?: string | undefined;
	note?: string | undefined;
}) {
	const { android, links } = useDict();
	const [started, setStarted] = useState(false);
	return (
		<>
			{!started && (
				<a
					href={links.android}
					className={className}
					onClick={(e) => {
						if (!/Android/i.test(navigator.userAgent)) return;
						e.preventDefault();
						// The server sends the file as an attachment, so the page stays
						location.assign(ANDROID_APK_PATH);
						setStarted(true);
					}}
				>
					{android.link}
				</a>
			)}
			{/* In the page from the start, so that a screen reader announces what appears in it */}
			<div role="status">
				{started && (
					<p className={note}>
						{android.started} <SitePage href={links.android}>{android.help}</SitePage>
					</p>
				)}
			</div>
		</>
	);
}
