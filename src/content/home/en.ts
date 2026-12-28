import type { HomeCopy } from './types.ts';

// English copy of the home page: en-GB, sentence case, calm tone, glossary terms of the app.
export const en: HomeCopy = {
	meta: {
		title: 'Free roommate app: split bills, chores & shopping | ManaWG',
		description:
			'The free, ad-free and open-source app for flatmates and roommates: split bills, run a cleaning rota and shop together. In English, in the browser.',
		imageAlt:
			'The free app for shared flats: title and button between green engravings of a house, figures and a ship',
	},
	skip: 'Skip to content',
	header: { cta: 'Create a flat' },
	hero: {
		title: ['Free app ', 'for shared flats'],
		sub: 'Manage bills, shopping and chores together. No ads, right in the browser.',
		create: 'Create a flat',
		next: 'To the next section',
	},
	android: {
		system: 'For Android',
		install: 'Install the app',
		facts: 'Free, {size}\u00a0MB, Android\u00a07 or newer',
		download: 'Download the app',
		steps: [
			'The browser warns you about the file. Tap “Download anyway”.',
			'Tap “Open”. If the message is already gone, swipe down from the top edge and tap “manawg.apk”.',
			'The first time: tap “Settings” and turn on “Allow from this source”.',
			'Tap “Install”. If Google suggests a scan, let it run and then tap “Install” again.',
		],
		ui: {
			anyway: 'Download anyway',
			open: 'Open',
			allow: 'Allow from this source',
			install: 'Install',
		},
		why: 'Android asks about every app that does not come from Google Play.',
		scan: 'Scan the code with the camera of your Android phone.',
		more: 'More about the Android app',
		close: 'Close',
	},
	iphone: {
		system: 'For iPhone',
		facts: 'Free, no App Store',
		open: 'Open ManaWG',
		steps: [
			'Open ManaWG in Safari. Tap the menu in the address bar, then “Share”.',
			'Tap “View More”.',
			'Tap “Add to Home Screen”.',
			'Tap “Add”. From then on ManaWG opens like any other app.',
		],
		ui: { share: 'Share', more: 'View More', home: 'Add to Home Screen', add: 'Add' },
		older:
			'On older versions of iOS, “Share” is in the bar at the bottom: the square with the arrow.',
		scan: 'Scan the code with the camera of your iPhone.',
	},
	film: {
		banquet: {
			title: 'How ManaWG works',
			text: 'Who paid for what, what needs buying and who cleans the bathroom, all in one place for everyone.',
		},
		house: {
			title: 'Open source',
			text: 'No subscription, no ads, open source code.',
		},
		ship: {
			title: 'Switch from Splitwise',
			text: 'Upload your expenses from Splitwise, Splid or Settle Up as a CSV file.',
		},
	},
	show: [
		{
			name: 'Expenses',
			text: 'Enter who paid, rent included, split it evenly, by shares or by fixed amounts, and ManaWG works out who owes whom how much.',
		},
		{
			name: 'Shopping list',
			text: 'Everyone adds items and ticks them off, and supplies running low land on the list by themselves.',
		},
		{
			name: 'Cleaning rota',
			text: 'The next chore goes to whoever has done the least so far.',
		},
		{
			name: 'Noticeboard',
			text: 'Questions, requests and notices to the whole flat, plus a chat.',
		},
		{
			name: 'Calendar',
			text: 'Events and chores, in your phone’s calendar if you like.',
		},
		{
			name: 'Statement',
			text: 'At the start of the month, all of last month’s expenses, also by email.',
		},
	],
	install: {
		title: 'No app store needed',
		lead: 'ManaWG runs in the browser and can be added to your home screen.',
		ways: [
			{
				name: 'iPhone',
				steps: 'Through Safari onto the home screen, no App Store needed.',
			},
			{
				name: 'Android',
				steps:
					'Download the app from this site, no Google Play needed. For Android\u00a07 or newer.',
			},
			{
				name: 'Computer',
				steps: 'Chrome and Edge: “Install” in the address bar. Safari: “File”, “Add to Dock”.',
			},
		],
	},
	faq: [
		[
			'How do we sign in?',
			'With Google or with a code by email. If you were invited, sign in through the invite link.',
		],
		[
			'How do we pay each other back?',
			'In cash or by bank transfer. ManaWG suggests who pays whom how much, then you record the payment.',
		],
	],
	faqTitle: 'Common questions',
	finale: { title: ['Free for', 'your flat'], create: 'Create a flat', invite: 'Join a flat' },
	footer: {
		copyright: '© 2026 ManaWG',
		languages: 'Language',
		product: 'Product',
		questions: 'Questions',
		guides: 'Guides',
		account: 'Account',
		login: 'Sign in',
		legal: 'Legal',
		legalNotice: 'Legal notice',
		privacy: 'Privacy policy',
		terms: 'Terms',
	},
	schema: {
		description:
			'ManaWG is a free, open-source flat-share app for flatmates and roommates: split bills, organise shopping and share tasks on the cleaning rota. It runs in the browser and can be self-hosted with Docker.',
		featureList: [
			'Split bills and shared expenses',
			'Shopping list',
			'Cleaning rota (chore chart)',
			'Noticeboard',
			'Calendar',
			'Chat',
		],
		browserRequirements: 'Current browser, installable as a PWA',
	},
};
