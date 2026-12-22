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
		title: ['The free app ', 'for shared flats'],
		sub: 'Manage bills, shopping and chores together. No ads, right in the browser.',
		create: 'Create a flat',
		next: 'To the next section',
	},
	film: {
		banquet: {
			title: 'How ManaWG works',
			text: 'One person creates the flat and sends an invite link. After that, everyone sees and edits the same expenses, shopping list and chores.',
		},
		house: {
			title: 'Split the rent and other costs',
			text: 'Evenly, by shares or by fixed amounts. For example, the larger room can pay more rent.',
		},
		ship: {
			title: 'Import expenses from other apps',
			text: 'Export your data from Splitwise, Splid or Settle Up as a CSV file and upload it to ManaWG.',
		},
	},
	show: [
		{
			name: 'Expenses',
			text: 'Enter who paid for what. ManaWG works out who owes whom how much. Fixed costs such as the rent are added every month.',
		},
		{
			name: 'Shopping list',
			text: 'Everyone can add items and tick them off. When a supply runs low, ManaWG puts it on the list automatically.',
		},
		{
			name: 'Cleaning rota',
			text: 'Each chore automatically goes to the person with the least work. Anyone marked as away is skipped.',
		},
		{
			name: 'Noticeboard',
			text: 'For questions, requests and notices to the whole flat. For conversations there is a chat.',
		},
		{
			name: 'Calendar',
			text: 'Shows events and chores. The app reminds you of events the day before, and you can subscribe to them on your phone through iCal.',
		},
		{
			name: 'Monthly statement',
			text: 'At the start of each month you get an overview of last month’s expenses, also by email. You record payments in the app.',
		},
	],
	install: {
		title: 'Install ManaWG',
		lead: 'ManaWG runs in the browser. You can also add it to your home screen, without an app store.',
		ways: [
			{
				name: 'iPhone',
				steps:
					'Open app.manawg.com in Safari. In the page menu tap “Share”, then “View More” and “Add to Home Screen”.',
			},
			{
				name: 'Android',
				steps:
					'Open app.manawg.com in Chrome. In the menu tap “Install and create shortcut” and confirm with “Install”.',
			},
			{
				name: 'Computer',
				steps:
					'In Chrome and Edge, click “Install” in the address bar. In Safari, choose “File” and “Add to Dock”.',
			},
		],
		open: 'Open ManaWG',
		scan: 'Or scan with your phone',
		codeAlt: 'QR code: app.manawg.com',
	},
	faq: [
		[
			'How do we sign in?',
			'With Google or with a code sent to you by email. If you were invited, open the invite link and sign in there.',
		],
		[
			'What does ManaWG cost?',
			'ManaWG is free, with no subscription and no ads. The source code is public, and you can also run the app on your own server.',
		],
		[
			'How do we pay each other back?',
			'In cash or by bank transfer, outside the app. ManaWG suggests who pays whom how much in euros, with as few payments as possible. You then record the payment in the app.',
		],
	],
	faqTitle: 'Common questions',
	finale: { title: ['Get', 'started'], create: 'Create a flat', invite: 'Accept an invitation' },
	footer: {
		copyright: '© 2026 ManaWG',
		languages: 'Language',
		product: 'Product',
		questions: 'Questions',
		guides: 'Guides',
		account: 'Account',
		invite: 'Accept an invitation',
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
