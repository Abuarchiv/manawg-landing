import { ANDROID_APP } from '../../content/android-app.ts';
import type { Topic } from '../types.ts';

const { version, sha256 } = ANDROID_APP;
const size = `${ANDROID_APP.sizeMb}\u00a0MB`;

export const ANDROID_EN: Record<string, Topic> = {
	android: {
		link: 'Android app',
		updated: '2026-12-28',
		published: '2026-12-27',
		title: 'ManaWG app for Android: free APK download',
		description:
			'ManaWG as an Android app: download the APK from manawg.com and install it in four steps. Free, no ads, open source, for Android 7 or newer.',
		h1: 'ManaWG as an app for Android',
		download: {
			label: 'Download the app',
			note: `Version ${version}, ${size}, for Android 7 or newer`,
		},
		intro:
			'The Android app puts your flat’s shopping, cleaning rota and expenses on your phone as an app of its own. It is free, has no ads and is [open source](https://github.com/Abuarchiv/manawg). You download it here as a file; it is not on Google Play. Nobody has to install anything: ManaWG still runs in the browser at app.manawg.com, with the same account and the same data.',
		sections: [
			[
				'How to install the app',
				'1. Open this page on your Android phone and tap “Download the app”. The browser warns you about the file, because it does not come from Google Play. Tap “Download anyway”.\n2. Tap “Open”. If the message is already gone, swipe down from the top edge and tap “manawg.apk”.\n3. The first time: tap “Settings” and turn on “Allow from this source”.\n4. Tap “Install”. If Google suggests a scan, let it run and then tap “Install” again.',
			],
			[
				'How to get new versions',
				'The app does not update itself. Download the new file from this page and install it over the app you have. Your data is kept, because it is stored in your account.',
			],
			[
				'What the app can do',
				'In the app: creating or joining a flat, start page, shopping, cleaning rota, expenses, settling up and members.\nIn the browser: chat, noticeboard, calendar and supplies. The app opens them there.\nNotifications: about chores, shopping, expenses and new people in the flat. The switch is under “Flat and account”.\nSigning in: with a code by email or with a password. The app has no Google button. If you usually sign in with Google, have the code sent to the same address.',
			],
		],
		faq: [
			[
				'How do I use ManaWG on an iPhone?',
				'In the browser at app.manawg.com. You can also add ManaWG to the home screen from there; the steps are on [Flat-share app](/flat-share-app).',
			],
			[
				'How do I check that the file is unchanged?',
				`Calculate the SHA-256 checksum of the downloaded file. For version ${version} (${size}) it has to be: \`${sha256}\``,
			],
		],
	},
};
