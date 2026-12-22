import type { HomeCopy } from './types.ts';

// English copy of the home page: en-GB, sentence case, calm tone, glossary terms of the app.
export const en: HomeCopy = {
	meta: {
		title: 'Free roommate app: split bills, chores & shopping | ManaWG',
		description:
			'The free, ad-free and open-source app for flatmates and roommates: split bills, run a cleaning rota and shop together. In English, in the browser.',
		imageAlt:
			'The flat app that counts: the title in the clearing of a garden engraved in green, with gods, a house and a ship',
	},
	skip: 'Skip to content',
	header: { cta: 'Create a flat' },
	hero: {
		title: ['The flat app ', 'that counts'],
		sub: 'Bills, shopping and a cleaning rota for your flat. Free and without ads.',
		create: 'Create a flat',
		next: 'To the first picture',
	},
	film: {
		lines: [
			'Your old lists come along',
			'Everyone carries a share',
			'Four gods show you the app',
			'One house for all',
			'Even gods share a kitchen',
			'How to get ManaWG on your phone',
		],
		notes: [
			'ManaWG imports expenses from Splitwise, Splid and Settle Up as CSV.',
			'You split expenses evenly, by shares or by amount. The next chore goes to whoever has the least on their plate.',
		],
		statement:
			'ManaWG is the app for your flat. It keeps track of who pays, who shops and who cleans. There is a calendar, a noticeboard and a chat too. The source code is open.',
		olympus:
			'Zeus pays for the olive oil, Hera buys the cheese, Dionysus forgets the bottle bank. You still have to enter things yourselves. At the end of the month it is clear who owes whom what.',
	},
	show: {
		facts: [
			{
				name: 'Expenses',
				text: 'Whoever paid enters it. ManaWG works out who owes whom how much, and books fixed costs such as the rent every month.',
			},
			{
				name: 'The shopping list',
				text: 'Everyone in the flat adds to it. ManaWG suggests what you buy often, and low supplies put themselves on the list.',
			},
			{
				name: 'The cleaning rota',
				text: 'ManaWG weighs the effort and passes every task on by itself. Anyone marked as away is skipped.',
			},
			{
				name: 'The noticeboard',
				text: 'Requests, questions and notices stay here until they are dealt with. For everything else there is the chat.',
			},
			{
				name: 'The calendar',
				text: 'You see events and chores, get a reminder the day before and can subscribe on your phone through iCal.',
			},
			{
				name: 'The monthly statement',
				text: 'It arrives when the month ends, by email too. You pay in cash or by transfer, and the app records it.',
			},
		],
		end: {
			name: 'All in one app',
			text: 'ManaWG runs in the browser on every phone. The app is free and has no ads.',
		},
	},
	install: {
		lead: 'ManaWG needs no app store. You open app.manawg.com and put the app on your home screen.',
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
			'How do the others join the flat?',
			'With an invite link. One of you creates the flat and sends the link. The others sign in with Google or an email code, and they are in.',
		],
		[
			'Do we need to get anything from a store?',
			'No. ManaWG runs in the browser at app.manawg.com. From the home screen it opens like any other app. ManaWG is not in the App Store or on Google Play at the moment.',
		],
		[
			'What does ManaWG cost?',
			'Nothing. ManaWG is free, with no subscription and no ads. The source code is open, and anyone who likes can run the app themselves.',
		],
		[
			'Who cleans next?',
			'Whoever has the least on their plate. ManaWG goes by effort. Anyone marked as away is skipped. There is no fixed order.',
		],
		[
			'How do we settle up?',
			'With as few payments as possible. You enter shared expenses in euros and split them between the people involved. ManaWG shows who owes whom how much and suggests how to settle it. You pay outside the app.',
		],
	],
	questions: {
		title: 'Ask the sphinx',
		short: [
			'With an invite link.',
			'No.',
			'Nothing.',
			'Whoever has the least on their plate.',
			'With as few payments as possible.',
		],
	},
	finale: { title: ['Move', 'in'], create: 'Create a flat', invite: 'Accept an invitation' },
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
