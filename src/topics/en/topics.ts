// English feature, comparison, FAQ and about pages. Keys are English slugs (see TOPIC_SLUG_EN).
// Internal links are written without the /en prefix; the renderer adds it.
import type { Topic } from '../types.ts';

/** Anything the cited sources do not support reads like this in a comparison table. */
const NC = 'not checked';

const COMPARISON_ROWS = [
	'Split expenses',
	'Cleaning rota',
	'Shopping list',
	'Calendar',
	'Chat',
	'Currencies',
	'Price',
];

/** The ManaWG column; every cell is backed by the app itself. */
const MANAWG_CELLS = [
	'equally, by shares or with custom amounts, fixed costs, monthly statement',
	'fair rotation, time away, reminders',
	'with supplies',
	'with calendar subscription',
	'chat and noticeboard',
	'one per flat, no conversion',
	'free, no ads',
];

/** ManaWG against one provider. `cells` follows COMPARISON_ROWS. */
function comparisonTable(
	provider: string,
	cells: string[],
	note: string,
): NonNullable<Topic['tables']>[number] {
	return {
		after: 'intro',
		title: `ManaWG and ${provider} compared`,
		header: ['Feature', 'ManaWG', provider],
		// Rows without a sourced provider cell compare nothing and are left out.
		rows: COMPARISON_ROWS.map((row, i) => [row, MANAWG_CELLS[i] ?? NC, cells[i] ?? NC]).filter(
			(cells) => cells[2] !== NC,
		),
		note: note,
	};
}

export const TOPICS_EN_CORE: Record<string, Topic> = {
	'flat-share-app': {
		link: 'Flat-share app',
		updated: '2026-12-28',
		published: '2026-10-29',
		title: 'Free flatmate app: split bills, rota, shopping | ManaWG',
		description:
			'ManaWG is a free flat-share app for flatmates and roommates, not a room search: expenses, cleaning rota, shopping list, calendar and chat in your browser.',
		h1: 'The flat-share app for money, cleaning, shopping and plans',
		intro:
			'ManaWG brings expenses, cleaning rota, shopping, supplies, calendar, chat and noticeboard into one free app for flatmates and roommates in shared flats (WGs, as they are called in Germany), in nine languages. One flatmate creates the flat and shares an invite link. Once the others join, you can use the app together.',
		sections: [
			[
				'Why an app instead of notes and WhatsApp',
				'A note cannot work out a balance, and in a group chat the question about the cleaning rota slips away between other messages. In ManaWG, amounts are calculated, tasks move on and events sit in the calendar. Everything stays traceable, so a new flatmate sees straight away how the flat is organised. Which criteria matter when choosing an app is covered on [Best flat-share app](/best-flat-share-app). Coming from Flatastic? See the [Flatastic alternative without Premium](/flatastic-alternative).',
			],
			[
				'Room search or everyday life: what a flat-share app is',
				'People who search for a “flat-share app” sometimes want a portal for rooms and flatmates, and sometimes an app for daily life in a flat they already share. ManaWG is the second kind: you split expenses, keep a cleaning rota and a shopping list, plan events and talk things through. ManaWG does not match rooms or flatmates. For the search, [Find a flatmate](/find-a-flatmate) and the [WG-Casting questions](/wg-casting-questions) help, and [Start a flat share](/start-a-flat-share) shows how to set one up.',
			],
			[
				'Split expenses and settle up',
				'[Shared expenses](/shared-expenses) can be split equally, by shares or with custom amounts, and each belongs to one of six categories, such as groceries or housing. The shares always add up to exactly the amount. ManaWG suggests settlements with as few transfers as possible. You mark them as paid, because the app does not move money itself. If you add an expense for someone else, your own share has to be more than €0. The guide to [splitting flat costs with an app](/app-to-split-flat-costs) shows how shared bills and repayments fit together.',
			],
			[
				'Fixed costs and the monthly statement',
				'You enter rent and internet once as fixed costs, repeating in whole months, and ManaWG books them automatically as expenses. The monthly statement shows the total, the expenses per category and the suggested transfers. It covers the past month and arrives by email on the first of the next month; each person can switch that off. Fixed costs can be paused, and with an equal split the odd cent moves on from one booking to the next.',
			],
			[
				'Cleaning rota, shopping and supplies',
				'The [cleaning rota app](/cleaning-rota) repeats tasks every few days or months and picks who is next according to workload. Anyone who is away enters their dates and is skipped at the next assignment. Read more about the [free cleaning rota app for flat shares](/free-cleaning-rota-app). On the [shared shopping list](/shopping-list) you tick items off and can then record the shop as an expense. When a supply reaches its threshold, ManaWG puts it on the shopping list. Reminders for due tasks arrive as push notifications.',
			],
			[
				'Calendar, noticeboard and chat',
				'The calendar handles repeating events and can be subscribed to from Apple Calendar or Google Calendar, in that direction only. ManaWG sends a push notification the day before an event. The noticeboard is for announcements, questions and decisions, and the chat for quick exchanges with replies, reactions and mentions. You switch push notifications on or off for each area.',
			],
			[
				'Who ManaWG is for',
				'Student flats, professional flat shares and a couple sharing with a flatmate: up to 20 active members fit in one flat. People join through an invite link, and invitations can also go out by email. You sign up with Google or with your name, email address and an 8-digit code from the email; no password is needed. Whoever opens an invite link sees who is inviting them to which flat before signing up. The app runs in the browser and can be added to your home screen. The interface is in nine languages and follows the language of your device.',
			],
			[
				'How your flat gets started',
				'One person signs up with Google or with name, email address and the 8-digit code from the email, creates the flat and shares the invite link. The others sign up too and join through the link. Start with one concrete everyday problem: record the [first shared expense](/shared-expenses) or add a repeating cleaning task.',
			],
			[
				'Installing ManaWG: iPhone, Android, desktop',
				'iPhone: in Safari, tap ≡, then Share, then Show More, choose “Add to Home Screen” and tap Add. Then open ManaWG from the home screen and sign in once.\nAndroid: download the [Android app](/android). Or add ManaWG from the browser: in Chrome, tap the menu ⋮, choose “Install and create shortcut”, then “Install” and confirm.\nDesktop: click the “Install” icon on the right of the address bar, then “Install” in the dialog.',
			],
			[
				'Working without a connection',
				'If the network drops while you are out, ManaWG saves new entries on your device and sends them as soon as you are back online. That covers shopping entries, time away, new and completed cleaning tasks, expenses and fixed costs. Settings show how many actions are still waiting. After about seven days, actions that were left behind are no longer sent automatically but shown to you for review.',
			],
			[
				'Taking your data and statements with you',
				'Any member can download the flat’s data from Settings under Data: everything as JSON, or single areas as CSV, for example expenses, fixed costs, shopping, cleaning rota, supplies, events, noticeboard or chat. You can page through the monthly statement month by month and print it or save it as a PDF.',
			],
		],
		tables: [
			{
				after: 'intro',
				title: 'What the ManaWG flat-share app covers',
				header: ['Area', 'What you can do', 'Limits'],
				rows: [
					[
						'Expenses',
						'split equally, by shares or with custom amounts, book fixed costs automatically, suggested transfers, monthly statement as PDF',
						'one currency per flat, you transfer the money yourselves',
					],
					[
						'Cleaning rota',
						'repeat every few days or months, distribution by workload, “Next up” preview, time away, push reminders',
						'no fixed order, no points',
					],
					[
						'Shopping',
						'shared list, supplies, turn a shop into an expense',
						'entries made offline are sent later',
					],
					[
						'Calendar',
						'repeating events, subscription in Apple or Google Calendar, push the day before',
						'subscription works in one direction only',
					],
					[
						'Chat and noticeboard',
						'replies, reactions, mentions, announcements and decisions',
						'push can be switched off per area',
					],
					[
						'Data',
						'import from Splitwise, Splid, Tricount or Settle Up CSV or from a screenshot, export as JSON and CSV',
						'no import from Flatastic',
					],
					[
						'Access',
						'in the browser, installable on the home screen, as an app for Android, join by invite link or email invitation',
						'no app store, nine languages, up to 20 active members',
					],
				],
				note: 'Details from the app, as of 27 October 2026.',
			},
		],
		faq: [
			[
				'How much does the ManaWG flat-share app cost?',
				'Nothing. ManaWG is free and shows no ads. There is no paid tier or subscription, and every area is open to every flat.',
			],
			[
				'Is ManaWG in the App Store, and is it available in English?',
				'It is available in English, but not in the App Store. You open app.manawg.com in the browser and add it to your home screen. For Android there is also an [app to download](/android). The interface is in nine languages, and each flat chooses one of about 150 currencies.',
			],
			[
				'How many people fit in one flat?',
				'Up to 20 active members. People who have moved out do not count, and their history is kept. Admins can revoke invitations at any time.',
			],
			[
				'Can I switch from Splitwise, Splid, Tricount or Settle Up?',
				'Yes, with a CSV import from Splitwise, Splid, Tricount or Settle Up that has a preview and an undo. Tricount removed its export in 2024, so for Tricount only an older file works. Each row keeps the currency named in the file. Rows with an unknown currency are rejected one by one without stopping the whole import.',
			],
			[
				'Does ManaWG work without internet?',
				'In part. If the network drops, ManaWG saves new entries on your device and sends them once you are back online: shopping entries, time away, new and completed cleaning tasks, expenses and fixed costs. After about seven days, actions that were left behind are no longer sent automatically but shown to you for review.',
			],
			[
				'Can I export our flat’s data?',
				'Yes. Any member downloads the flat’s data from Settings under Data, everything as JSON or single areas as CSV, such as expenses, fixed costs, shopping or cleaning rota. The monthly statement can be printed or saved as a PDF.',
			],
			[
				'Is ManaWG an app for roommates to split bills and chores?',
				'Yes. Whether you say flatmates, roommates or housemates, ManaWG shows who owes whom and whose turn it is. Expenses are split with suggested settle-up transfers, and the cleaning rota hands each task to whoever has the lowest workload.',
			],
			[
				'Is ManaWG an app for finding a room?',
				'No. ManaWG matches neither rooms nor flatmates. It organises a flat that already exists. For the search, [Find a flatmate](/find-a-flatmate) and the [WG-Casting questions](/wg-casting-questions) help.',
			],
			[
				'Can I use ManaWG on a laptop?',
				'Yes. ManaWG runs in the browser at app.manawg.com, on a laptop just as on a phone. On both you can also install it as an app.',
			],
		],
	},
	'cleaning-rota': {
		link: 'Cleaning rota app',
		updated: '2026-12-27',
		published: '2026-10-29',
		title: 'Cleaning rota & chore app for flatmates & roommates | ManaWG',
		description:
			'Free cleaning rota and chore chart app for flatmates: tasks repeat on a set rhythm, the app shares them fairly, skips anyone away and reminds whoever is next.',
		h1: 'Cleaning rota app: tasks, fair rotation and time away',
		intro:
			'You add the tasks once, and ManaWG works out the dates and who is responsible and takes time away into account. It is a free chore app for flatmates and roommates that runs in the browser. If you want a rota to print, use the [cleaning rota template](/cleaning-rota-template). The steps to your own plan are in [Make a cleaning rota](/make-a-cleaning-rota). The short answer with an app comparison is on [Free cleaning rota app](/free-cleaning-rota-app).',
		sections: [
			[
				'Tasks on a fixed rhythm',
				'Every task repeats every few days or months, for example the bathroom every seven days or the windows every three months. Monthly intervals stay true to the calendar, and dates are worked out in Berlin time. A task can be assigned to a member, and every completion goes into the history. That way you can see later who did what and when.',
			],
			[
				'Rotation by fairness',
				'When a task is done, ManaWG picks the person with the lowest workload. Assigned tasks count by effort and frequency, and overdue ones count more. The app shows the same prediction in advance as “Next up”, so you know who is next before it happens. If you clean with Flatastic today, the [ad-free Flatastic alternative](/flatastic-alternative) shows the difference.',
			],
			[
				'Entering time away',
				'Holiday, internship, a visit home: members enter their dates with a reason. Anyone who is away is skipped at the next assignment. If tasks of your own are due in that time, the app shows after saving who would take them, and “Hand over” passes them on. Without that step they stay marked as away, and someone else can take them with “I’ll do it”. As soon as the period ends, the person counts as present again.',
			],
			[
				'Reminders on your phone',
				'Every day ManaWG sends a push notification for assigned tasks on the due day and the day after, and the day before if you choose. It arrives at most every 18 hours for each task. After that the task stays visible in the plan, and flatmates can send one push a day with “Remind”. Each member can switch off cleaning rota notifications. The app asks for permission before sending push. Tasks without an assigned person are announced to the whole flat, also on the due day and the day after.',
			],
			[
				'Template or app',
				'A [printable cleaning rota template](/cleaning-rota-template) is a good start if your flat is small and the week is predictable. It does not carry on by itself and knows nothing about time away, so you enter every change yourself. If you do not want to keep the order up to date all the time, an app that carries responsibility and dates forward is the better fit. How to set tasks, rhythm and responsibilities is explained in [Make a cleaning rota](/make-a-cleaning-rota).',
			],
			[
				'Setting up and scope',
				'Members join through an invite link or an email invitation, and up to 20 active people fit in one flat. ManaWG is free, has no ads and is available in nine languages. You install it as a PWA through the browser or as an [Android app](/android), and there is no app store listing. Besides the cleaning rota there are expenses, shopping, supplies, calendar, chat and noticeboard. All areas are introduced on [Flat-share app](/flat-share-app). If you want to run the cleaning rota on a machine of your own, read [Self-hosted chore tracker](/self-hosted-chore-tracker).',
			],
		],
		faq: [
			[
				'What is the difference between a cleaning rota app and a template?',
				'A printable template only holds what you write in by hand and does not carry on by itself. In the app you add the tasks directly, and the rhythm, responsibility and history of completions are built in. The printable version is on the cleaning rota template page.',
			],
			[
				'How does the fair rotation work?',
				'When a task is completed, ManaWG picks the person with the lowest workload. Assigned tasks count by effort and frequency, overdue ones count more, and anyone who is away is skipped. In the interface you see this prediction in advance as “Next up”.',
			],
			[
				'What happens when someone is on holiday?',
				'The person enters the dates as time away. At the next assignment after a task is completed, they are skipped. They can hand their own tasks due in that time to flatmates as they do so. Otherwise those stay with them and are marked as away.',
			],
			[
				'Is this a chore chart app for roommates?',
				'Yes. A roommate chore chart and a flat-share cleaning rota are the same thing under two names. ManaWG keeps the chart up to date by itself: tasks repeat on their rhythm, the next person is picked by workload, and whoever is away is skipped.',
			],
			[
				'Does the cleaning rota app cost anything?',
				'No. ManaWG is free and shows no ads. The app is available in nine languages, and a flat can have at most 20 active members.',
			],
			[
				'Is the app in the App Store?',
				'No. You install ManaWG as a PWA through the browser. iOS and Firefox offer no install prompt, so there you follow the manual steps. In the browser you can switch push notifications on or off for each area. For Android there is also an [app to download](/android).',
			],
		],
		tables: [
			{
				after: 'Template or app',
				title: 'Printable template and ManaWG compared',
				header: ['Feature', 'Printable template', 'ManaWG'],
				rows: [
					['Distribution', 'by hand', 'by workload'],
					['Time away', 'enter it yourself', 'skipped at assignment'],
					['Reminders', 'none', 'reminder to whoever is responsible'],
				],
			},
		],
	},
	'shared-expenses': {
		link: 'Shared expenses',
		updated: '2026-12-28',
		published: '2026-10-29',
		title: 'Split bills with roommates and flatmates: free app | ManaWG',
		description:
			'Free app to split bills with flatmates or roommates equally, by shares or with custom amounts. Fixed costs such as rent, few transfers, monthly statement.',
		h1: 'The shared expenses app for costs, fixed costs and statements',
		intro:
			'ManaWG is a free shared expenses app in nine languages for a WG (shared flat). Every expense lands in everyone’s balance at once, with no notes and no spreadsheet. The short answer with a comparison to Splitwise, Tricount and Flatastic is on [App to split flat costs](/app-to-split-flat-costs).',
		tables: [
			{
				after: 'intro',
				title: 'Share expenses in three steps',
				header: ['Step', 'What to do'],
				rows: [
					['1', 'Create a flat in ManaWG.'],
					['2', 'Send the invite link to your flatmates.'],
					['3', 'Once they join, you can all add expenses and see each person’s balance.'],
				],
			},
		],
		sections: [
			[
				'Splitting expenses in a flat',
				'You enter the amount, who paid and who took part, and pick one of six categories, such as groceries or household. You split equally, by shares (a weight of 1 to 9 per person) or with custom amounts. ManaWG works in whole cents: with an equal split the shares differ by one cent at most, and the total is always exact. A photo of the receipt can be attached straight to the expense.',
			],
			[
				'Worked example: €120 for three people',
				'A fictional example: Lea pays €90 for shared groceries, Jona pays €30 for household supplies and Lina has paid nothing yet. Both purchases are split equally between all three. Together that is €120, so €40 per person. Lea has paid €50 more than her share, Jona is €10 short and Lina €40. To settle up, Jona pays Lea €10 and Lina pays Lea €40. You make these payments outside the app and then mark them as paid. More examples and rules for unequal shares are in the guide [Split flat costs](/split-flat-costs).',
			],
			[
				'Settling up with few transfers',
				'ManaWG works out a balance for each person and suggests payments that settle everyone’s balance with as few transfers as possible. The money moves outside the app, by bank or in cash. Afterwards you mark one share, or several together, as paid. There is no bank connection and no SEPA.',
			],
			[
				'Booking fixed costs automatically',
				'You enter rent, electricity, internet or streaming once as fixed costs. The interval counts in whole months, for example monthly or every three months. The app books due items itself as expenses each day. A date on the 31st moves to the 28th in February and then jumps back. A fixed cost can be paused. There are no weekly intervals. How to share the rent by room size is worked out by the [rent split calculator](/rent-split-calculator). Electricity, internet and back payments are covered in [Utilities and internet](/utilities-and-internet), and the broadcasting fee in [Rundfunkbeitrag in a shared flat](/rundfunkbeitrag-shared-flat).',
			],
			[
				'The monthly statement',
				'The statement shows the total, individual items and the expenses per category with a percentage share. For each member it shows what was paid, what the share was and what the balance is. It also lists the suggested transfers and says whether everything is settled. It covers the past month and arrives by email on the first of the next month; each member can switch that off.',
			],
			[
				'Payment reminders',
				'On the Reminders page a member can send a payment reminder with the Remind button. The same reminder can go out at most once every 48 hours. The balance stays visible to everyone at any time, for example in the monthly statement. The page is its own area of the flat, next to expenses, statement and activity. How to bring up open amounts without an argument is covered in [Flatmate debts](/flatmate-debts).',
			],
			[
				'Moving over from Splitwise, Splid, Tricount or Settle Up',
				'If your previous accounts exist as a CSV file, you bring them into your flat with the import, and the steps are in [Switch from Splitwise, Splid, Tricount or Settle Up](/switch-from-splitwise-or-splid). If the daily expense limit of the free Splitwise version is what drives you away, [Splitwise’s free limit](/splitwise-free-limit) sets out what Splitwise’s help page says. You see a preview first, an import history shows earlier runs, and an import can be undone. Each row keeps the currency named in the file, and nothing is converted. Rows with an unknown currency are rejected one by one. A photo or screenshot of an expense list can also be read in and corrected before saving. If you come from Tricount, the differences are on [Tricount alternative](/tricount-alternative).',
			],
			[
				'What ManaWG is not',
				'ManaWG is meant for flats with up to 20 active members, is available in nine languages and keeps one currency per flat. It is installed as a PWA through the browser or as an [Android app](/android), not through an app store. You sign in with Google or email. The app is free and has no ads. What the app offers beyond expenses is on [Flat-share app](/flat-share-app).',
			],
		],
		faq: [
			[
				'Is the shared expenses app free?',
				'Yes, ManaWG costs nothing and shows no ads. You use the app in the browser or install it as a PWA on your phone.',
			],
			[
				'How does settling up with few transfers work?',
				'ManaWG forms a net balance for each person from what they paid and what they owe, and suggests payments that settle everyone. You pay outside the app and then mark the amount as paid.',
			],
			[
				'Can I split fixed costs such as rent automatically?',
				'Yes, as a template with an interval in months. With an equal split, an odd cent moves on from one booking to the next person.',
			],
			[
				'Can I use ManaWG as a roommate expense tracker?',
				'Yes, and without a spreadsheet. Every expense updates each person’s balance at once, rent and other fixed costs are booked automatically on their monthly interval, and the monthly statement lists what each roommate paid, their share and the transfers that settle everything.',
			],
			[
				'Can I bring over data from Splitwise?',
				'If it exists as a CSV file, yes: through the CSV import from Splitwise, Splid, Tricount or Settle Up, with a preview and an undo. For Tricount this works only with exports from before version 8. Each row keeps the currency named in the file, and nothing is converted. Rows with an unknown currency are rejected one by one.',
			],
			[
				'How many people fit in one flat?',
				'Up to 20 active members. Anyone who moves out is deactivated and no longer counts, and their history is kept. Others join through an invite link or an email invitation.',
			],
		],
	},
	'shopping-list': {
		link: 'Shopping list',
		updated: '2026-12-28',
		published: '2026-10-29',
		title: 'Shared shopping list app for your flat | ManaWG',
		description:
			'The shared shopping list for a flat: everyone adds items, supplies flag what to restock, and a shop becomes a shared expense in one step. Free.',
		h1: 'One shopping list for the whole flat',
		intro:
			'ManaWG gives your flat one shopping list that looks the same on every phone, plus supplies and a way to turn a shop into an expense.',
		sections: [
			[
				'Everyone adds to it',
				'Anyone in the flat adds what is missing, with a quantity such as “2 packs” or “1 kg” if they like. Whoever goes shopping can tell the others by push with “I am going shopping” and ticks items off in the shop. Everyone else sees the current state. ManaWG remembers who ticked an item and spots duplicates before the same item appears twice. Which purchases you plan together and which stay private is worked out with the guide [Organise flat shopping](/organise-flat-shopping).',
			],
			[
				'Suggestions and tidying up',
				'As you type, ManaWG makes suggestions so you do not retype every item. Ticked entries stay on the list at first, so you can see what is already bought. When the list gets cluttered, you clear all ticked entries in one step through a dialog.',
			],
			[
				'Supplies',
				'For things that should never run out, you keep supplies with a name, quantity, unit and threshold. Whoever uses something logs it, and ManaWG keeps a usage log. “Quick restock” suggests items that are nearly empty and those used often in the last 30 days. When a supply reaches its threshold, ManaWG puts it on the shopping list.',
			],
			[
				'From shop to expense',
				'After ticking items off, the person who has just shopped sees a prompt to record the items straight away as an expense. It stays for 12 hours. The expense lands in [Shared expenses](/shared-expenses), gets the category groceries or household, and you can attach a photo of the receipt.',
			],
			[
				'Splitting to the cent',
				'ManaWG stores amounts in whole cents. With an equal split the shares add up to exactly the amount, and no share differs from another by more than one cent. With custom amounts, each person pays only the amount you enter for them. The balances then show who owes whom. Each flat has one currency, chosen when it is created or later in the settings by the admin. There are no exchange rates. Whether you pay from a shared pot or settle up afterwards is covered in [Household kitty](/household-kitty).',
			],
			[
				'Without a connection',
				'ManaWG runs in the browser at app.manawg.com and can be added to the home screen without an app store. If the network drops while you are out, the app keeps actions locally and sends them later. After about seven days, actions that were left behind are no longer sent automatically but shown to you for review. Each person switches push notifications for shopping and supplies on or off. What else the app can do is on [Flat-share app](/flat-share-app).',
			],
		],
		faq: [
			[
				'Is the shared shopping list free?',
				'Yes. ManaWG costs nothing, and there is no paid tier and no ads. The shopping list, supplies and every other area are open to every flat.',
			],
			[
				'How does a shop become an expense?',
				'After ticking items off, ManaWG shows the person who bought them a prompt to record the items as an expense. It stays for 12 hours. Then you enter the amount and split it.',
			],
			[
				'Do I need an app store for this?',
				'No. ManaWG runs in the browser at app.manawg.com. On iPhone and Android you can add it to the home screen. There is no app in the App Store or on Google Play. For Android there is also an [app to download](/android).',
			],
			[
				'How many people can use the list?',
				'A flat holds up to 20 active members. Members who have moved out do not count. Everyone sees the same shopping list and the same supplies.',
			],
			[
				'How do supplies work?',
				'You add supplies with a quantity, unit and threshold and log what is used. When a supply reaches its threshold, ManaWG puts it on the shopping list. “Quick restock” suggests items that are nearly empty or used often for you to buy again.',
			],
		],
	},
	'best-flat-share-app': {
		link: 'Best flat-share app',
		updated: '2026-12-28',
		published: '2026-10-29',
		title: 'Best roommate app 2026: Splitwise, Flatastic & more | ManaWG',
		description:
			'Which flatmate or roommate app suits you? Compared on expenses, chores, shopping and price: ManaWG, Flatastic, Splitwise, Splid, Tricount.',
		h1: 'The best flat-share app: 7 criteria for choosing',
		intro:
			'There are many apps for a WG (shared flat), and none is the best for every flat. Some only handle money, others only organise the household. This page is not an independent ranking but the view of ManaWG, the provider. These seven criteria help you find the app that fits your daily life before you ask every flatmate to switch.',
		sources: [
			['Splitwise Pro', 'https://www.splitwise.com/pro'],
			['Splid (English)', 'https://splid.app/english'],
			['Flatastic', 'https://www.flatastic-app.com/en/'],
			['Flatastic Premium', 'https://www.flatastic-app.com/en/premium'],
			['Tricount features', 'https://tricount.com/features'],
			[
				'Tricount on the App Store (UK)',
				'https://apps.apple.com/gb/app/tricount-split-group-expenses/id349866256',
			],
			['What is ManaWG?', 'https://manawg.com/en/about-manawg'],
		],
		tables: [
			{
				after: 'intro',
				title: 'Flat-share apps compared',
				header: ['Feature', 'Flatastic', 'ManaWG', 'Splid', 'Splitwise', 'Tricount'],
				// Columns are alphabetical so the table does not suggest a ranking.
				rows: COMPARISON_ROWS.map((row, i) => [
					row,
					...[
						[
							'finances, per the provider',
							'chores, per the provider',
							'shopping, per the provider',
							NC,
							'pinboard, per the provider',
							NC,
							'Premium is paid, per the provider',
						],
						MANAWG_CELLS,
						[
							'yes, in groups',
							NC,
							NC,
							NC,
							NC,
							'over 150, per the provider',
							'free, per the provider',
						],
						[
							'yes',
							NC,
							NC,
							NC,
							NC,
							'conversion in Pro, per the provider',
							'Pro plan, per the provider',
						],
						[
							'yes',
							NC,
							NC,
							NC,
							NC,
							'multiple currencies, per the provider',
							'free, per the provider',
						],
					].map((column) => column[i] ?? NC),
				]).filter(([, ...cells]) => cells.some((cell, i) => i !== 1 && cell !== NC)),
				note: 'Details on other providers come from their English pages, checked on 14 October 2026 (Tricount: 27 October 2026). Anything the sources do not support reads “not checked”. Columns are alphabetical, not a ranking.',
			},
		],
		sections: [
			[
				'1. What does the app really cost?',
				'Check whether features are unlocked only with a subscription, whether ads appear and whether there are limits on the number of entries. Plans change, so look at each provider yourself. The [free flat-share app ManaWG](/flat-share-app) has no ads and no paid tier. Splitwise Pro lists, among other things, unlimited expenses, no ads, receipt scanning and currency conversion. The limits of [the free version of Splitwise](/splitwise-free-limit) are covered on their own page. Splid says on its English page that it is free, with over 150 currencies, offline use and PDF and Excel export. Flatastic covers chores, shopping, finances and a pinboard, and offers a paid Premium with no ads and a cleaning history, among other things.',
			],
			[
				'2. Does it cover money and household?',
				'Pure expense apps solve the money problem, household apps organise tasks. ManaWG has both: expenses, fixed costs and a monthly statement, plus cleaning rota with time away, shopping list with supplies, calendar, noticeboard and chat.',
			],
			[
				'3. How good is the expense tracking?',
				'Good expense tracking splits unequally, handles fixed costs, shows balances and suggests settlements with few transfers. Also look at how odd cents are handled and whether you can import existing data from a file.',
			],
			[
				'4. How fair is the cleaning rota?',
				'What matters is fair rotation, repeating every few days or months, how time away is handled and reminders. ManaWG distributes by workload and has no points.',
			],
			[
				'5. Does everyone have to install an app?',
				'The higher the hurdle, the likelier someone does not join in. A web app that runs in the browser, which people join through a link, lowers that hurdle. ManaWG runs without an app store and can be added to the home screen.',
			],
			[
				'6. Privacy and language',
				'Where is the data stored, are there ads and tracking, and is the app in your language? With ManaWG the database is hosted in the EU (Frankfurt am Main), there are no ads, and the app is available in nine languages. The code is open source under Apache-2.0, and you can host it yourself, see [Open-source flat-share app](/open-source-flat-share-app). Other open-source apps you can self-host are compared in [Open-source Splitwise alternatives](/open-source-splitwise-alternatives). Each flat chooses one of about 150 currencies, and there is no conversion. If you split costs in many currencies internationally, an app with currency conversion is the better choice.',
			],
			[
				'7. How easy is switching?',
				'If you already have data from Splitwise, Splid, Tricount or Settle Up as a CSV file, you should be able to take it with you. ManaWG imports expenses from such CSV files and shows a preview first, and the steps are in [Switch from Splitwise, Splid, Tricount or Settle Up](/switch-from-splitwise-or-splid). Detailed comparisons are on [Splitwise alternative](/splitwise-alternative), [Splid alternative](/splid-alternative), [Flatastic alternative](/flatastic-alternative), [Tricount alternative](/tricount-alternative) and [OurHome alternative](/ourhome-alternative).',
			],
			[
				'Which app suits which flat?',
				'You mostly share money, also on trips and in several currencies: Splid lists over 150 currencies, Tricount multiple currencies and Splitwise conversion in its Pro plan, each per the provider. In ManaWG each flat has one currency, and there is no conversion.\nYou want money, cleaning rota, shopping, calendar and noticeboard in one app with no subscription and no app store, in nine languages: ManaWG has these.\nYou want points or rewards for cleaning: ManaWG does not offer that, as the cleaning rota distributes by workload.\nYou have old expenses from Splitwise, Splid, Tricount or Settle Up as a CSV file: ManaWG imports them with a preview, and the steps are in [Switch from Splitwise, Splid, Tricount or Settle Up](/switch-from-splitwise-or-splid).\nThere are more than 20 of you: a flat in ManaWG holds at most 20 active members.',
			],
		],
		faq: [
			[
				'Which flat-share app is free?',
				'ManaWG is completely free, with no ads and no paid tier. With other apps, what the free plan covers depends on the provider and can change.',
			],
			[
				'Is there a flat-share app with a cleaning rota and expenses in one?',
				'Yes. ManaWG combines expense splitting, cleaning rota, shopping list, calendar, noticeboard and chat in one app, in nine languages, with one currency per flat and for up to 20 members.',
			],
			[
				'Which app suits trips with several currencies?',
				'An expense app with exchange rates suits that better. In ManaWG each flat has one currency, and there is no conversion. The app is meant for everyday flat life.',
			],
			[
				'Where is ManaWG’s data stored?',
				'The database is hosted with Supabase in Frankfurt am Main (EU). Resend (USA) is used to send email. Which data goes to whom is set out in the privacy policy.',
			],
			[
				'Is there a flat-share app without an app store?',
				'Yes, for example ManaWG: the web app runs in the browser at app.manawg.com and can be added to the home screen.',
			],
			[
				'Flatastic or Splitwise: which suits a flat better?',
				'It depends on what you need. Splitwise is built around shared expenses. Flatastic combines cleaning rota, shopping list, finances and a pinboard per the provider, and offers a paid Premium. If you want money and household in a free web app with no ads, in nine languages, you will find that in the [ManaWG flat-share app](/flat-share-app), which converts no currencies and holds at most 20 members per flat.',
			],
		],
	},
	'splitwise-alternative': {
		link: 'Splitwise alternative',
		updated: '2026-12-28',
		published: '2026-10-29',
		title: 'Free Splitwise alternative: no ads, open source | ManaWG',
		description:
			'ManaWG is a free, open-source Splitwise alternative for flats: no ads, no paid tier, no daily expense limit, plus cleaning rota, shopping list and CSV import.',
		h1: 'A free, open-source Splitwise alternative with no paywall and no ads',
		intro:
			'Splitwise splits expenses and has a paid Pro plan. ManaWG costs nothing, shows no ads and has no paid tier. It also adds a cleaning rota, shopping list and calendar.',
		sources: [
			['Splitwise Pro', 'https://www.splitwise.com/pro'],
			['ManaWG flat-share app', 'https://manawg.com/en/flat-share-app'],
		],
		tables: [
			comparisonTable(
				'Splitwise',
				[
					'yes',
					NC,
					NC,
					NC,
					NC,
					'conversion in Pro, per the provider',
					'paid Pro plan, per the provider',
				],
				'Details on Splitwise come from the provider’s Pro page, checked on 14 October 2026.',
			),
		],
		sections: [
			[
				'What Splitwise Pro includes, per the provider',
				'The Splitwise Pro page lists unlimited expenses, an ad-free experience, receipt scanning with itemisation and conversion of bills into any currency, among other things. Transaction import from a card is described for the US only. The Pro page does not say where the free version stops; [Splitwise’s free limit](/splitwise-free-limit) sets out what Splitwise’s help page says.',
			],
			[
				'No paid tier, no ads',
				'In ManaWG every feature is open to every flat. There are no ads, no Pro subscription and no feature that unlocks only after a purchase. There is one limit: a flat holds at most 20 active members. Members who have moved out do not count, and their history is kept. ManaWG is also open source under the Apache License 2.0, and you can run your own copy; see [Open-source flat-share app](/open-source-flat-share-app). How ManaWG compares with Spliit, SplitPro, Cospend, IHateMoney and Abrechnung is in [Open-source Splitwise alternatives](/open-source-splitwise-alternatives).',
			],
			[
				'Reading expense lists from a photo',
				'In the import you choose the source Screenshot. ManaWG reads a photo or screenshot of an expense list with text recognition in the browser and shows a preview you can correct. Amounts are recognised in the currency of your flat, and reading can take up to 30 seconds. From a photo of a single receipt the expense form can read amount, shop and date, which you apply with one tap.',
			],
			[
				'CSV import, if your data exists as a file',
				'If your Splitwise expenses exist as a CSV file, you open your flat’s import and choose the source. Before anything is saved you see a preview of all recognised rows. Afterwards the import appears in the history and can be undone if something is wrong. The steps are in the guide [Switch from Splitwise, Splid, Tricount or Settle Up](/switch-from-splitwise-or-splid). Only flat admins may import other members’ history.',
			],
			[
				'One per flat, no conversion',
				'Each flat has one of about 150 currencies, chosen when it is created or in the settings by the admin. Nothing is converted; there are no exchange rates. Amounts already entered keep their currency, and in an import each row keeps the currency named in the file. For trips with several currencies an app with currency conversion is the better choice, and for everyday flat life in one currency ManaWG is enough. Amounts are stored in the smallest unit of the currency, and shares add up with no rounding remainder.',
			],
			[
				'Other features',
				'You split equally, by shares or with custom amounts, add fixed costs such as rent and get suggested transfers. On top of that come the monthly statement, a cleaning rota with fair rotation, a shopping list that turns into an expense, calendar subscription, noticeboard and chat. You make the transfers yourselves, and in ManaWG you mark single shares or everything at once as paid. There is no bank connection. The expenses in detail are on [Shared expenses](/shared-expenses), the cleaning rota on [Cleaning rota app](/cleaning-rota). To see Splitwise, Splid, Tricount and Flatastic side by side, look at [all flat-share apps compared](/best-flat-share-app).',
			],
		],
		faq: [
			[
				'Is ManaWG really free?',
				'Yes. There is no paid tier and no ads. Every feature is open to every flat, including import, fixed costs and the monthly statement. The main limit is 20 active members per flat, along with one currency per flat without conversion, and size limits on images.',
			],
			[
				'Can I take my Splitwise data with me?',
				'If it exists as a CSV file, yes, through the CSV import. You see a preview first, and the import can be undone from the history. Each row keeps the currency named in the file.',
			],
			[
				'Does ManaWG read receipts from a photo?',
				'Yes, amount, shop and date, but not the individual items. The expense form reads them from a photo of a receipt and you apply them with one tap. The import also reads photos or screenshots of expense lists and recognises amounts in the currency of your flat.',
			],
			[
				'Does ManaWG work with foreign currencies?',
				'Yes, with one currency per flat. You choose it when you create the flat, or later in the settings as admin, from about 150 currencies. ManaWG converts nothing, there are no exchange rates, and amounts already entered keep their currency. If you split costs in several currencies on trips, an app with currency conversion suits you better.',
			],
			[
				'Is there an app in the App Store?',
				'No. ManaWG runs in the browser at app.manawg.com and can be added to the home screen as a PWA, with push notifications that you can switch off for each area. For Android there is also an [app to download](/android).',
			],
		],
	},
	'splid-alternative': {
		link: 'Splid alternative',
		updated: '2026-12-28',
		published: '2026-10-29',
		title: 'Splid alternative with a cleaning rota and list | ManaWG',
		description:
			'ManaWG is a free Splid alternative for flats: split expenses plus a cleaning rota, shopping list, fixed costs and monthly statement, with no ads.',
		h1: 'A Splid alternative with a cleaning rota and shopping list',
		intro:
			'Splid splits expenses in groups and, on its English page, lists over 150 currencies, offline use and PDF and Excel export. ManaWG also has a cleaning rota and shopping list.',
		sources: [
			['Splid (English)', 'https://splid.app/english'],
			['ManaWG flat-share app', 'https://manawg.com/en/flat-share-app'],
		],
		tables: [
			comparisonTable(
				'Splid',
				['yes, in groups', NC, NC, NC, NC, 'over 150, per the provider', 'free, per the provider'],
				'Details on Splid come from the provider’s English page, checked on 14 October 2026.',
			),
		],
		sections: [
			[
				'What Splid does, per the provider',
				'The English Splid page lists over 150 currencies, groups that work offline or online and export as PDF or Excel, and says the app is free. In ManaWG each person signs in with Google or an email code; a password is optional. Expenses, balances and history belong to your flat, and flatmates join through an invite link or an email invitation.',
			],
			[
				'Expenses and household in one app',
				'In ManaWG tasks repeat every few days or months and go fairly to the person with the lowest workload, everyone sees the shopping list on their phone, and fixed costs are booked automatically as expenses. There are also supplies, calendar, noticeboard and chat if you need them. How the expenses work is shown on [Shared expenses](/shared-expenses). How the cleaning rota distributes tasks is on [Cleaning rota app](/cleaning-rota).',
			],
			[
				'Fixed costs and the monthly statement',
				'You enter rent, internet or electricity once as fixed costs. The interval counts in whole months, and a template can be paused. The monthly statement shows the total, expenses per category and suggested transfers for the past month. It arrives by email on the first of the next month, and each member can switch that off. With equally split fixed costs, the odd cent moves on to the next person.',
			],
			[
				'Moving over with a CSV import',
				'If your Splid expenses exist as a CSV file, you upload them under Import in your flat. You see a preview before anything is saved, and you can undo the import from the history. Each row keeps the currency named in the file, and nothing is converted. Rows with an unknown currency are rejected one by one. Only flat admins may import other people’s history. If you only have screenshots, you read in a photo of an expense list and correct it before saving. The guide [Switch from Splitwise, Splid, Tricount or Settle Up](/switch-from-splitwise-or-splid) walks through every step.',
			],
			[
				'Splitting and settling up',
				'You split expenses equally, by shares or with custom amounts. The cents add up exactly. ManaWG suggests who pays whom how much, with few payments. You make the transfer yourselves, outside the app, and then mark the amount as paid. There is also a reminder for open amounts, at most once every 48 hours.',
			],
			[
				'The limits of ManaWG',
				'A flat holds at most 20 active members. The app is available in nine languages and keeps one currency per flat. There is no app in the App Store: you use ManaWG in the browser at app.manawg.com and add it to your phone’s home screen. Calendar subscription and push notifications work that way too, with nothing to install from a store. For Android there is also an [app to download](/android). Still choosing between apps? Here are [all flat-share apps compared](/best-flat-share-app).',
			],
		],
		faq: [
			[
				'Does ManaWG need an account?',
				'Yes. Each person signs up with Google or with name, email address and an 8-digit code from the email, and no password is needed. Joining then works through an invite link or an email invitation.',
			],
			[
				'How do I bring my data over from Splid?',
				'If it exists as a CSV file, you upload the file under Import in your flat. After the preview you confirm the import. If something is wrong, you undo it from the history.',
			],
			[
				'What does ManaWG cost?',
				'Nothing. There is no paid tier and no ads. Every feature is open to every flat, including cleaning rota, shopping list and fixed costs, at no extra charge.',
			],
			[
				'Can I enter foreign currencies?',
				'Yes, as your flat’s currency: new entries are in the currency the flat has set. You choose it when you create the flat, or later in the settings as admin, from about 150 currencies. ManaWG converts nothing, there are no exchange rates, and amounts already entered keep their currency. In an import, each row keeps the currency named in the file.',
			],
			[
				'Is ManaWG in the App Store?',
				'No. ManaWG runs in the browser and can be added to the home screen as an app on iPhone and Android. No download from a store is needed. For Android there is also an [app to download](/android).',
			],
		],
	},
	'flatastic-alternative': {
		link: 'Flatastic alternative',
		updated: '2026-12-28',
		published: '2026-10-29',
		title: 'Flatastic alternative with no ads or Premium | ManaWG',
		description:
			'ManaWG is a free Flatastic alternative for flats: cleaning rota, shared expenses, shopping, calendar and chat, with no ads and no Premium tier.',
		h1: 'Flatastic alternative: a flat-share app with no ads or Premium',
		intro:
			'Flatastic covers chores, shopping, finances and a pinboard per the provider, and offers a paid Premium with no ads and a cleaning history, among other things. It is best to check the current state with Flatastic itself. ManaWG is free, with no ads and no paid tier.',
		sources: [
			['Flatastic', 'https://www.flatastic-app.com/en/'],
			['Flatastic Premium', 'https://www.flatastic-app.com/en/premium'],
			['ManaWG flat-share app', 'https://manawg.com/en/flat-share-app'],
		],
		tables: [
			comparisonTable(
				'Flatastic',
				[
					'finances, per the provider',
					'chores, per the provider',
					'shopping, per the provider',
					NC,
					'pinboard, per the provider',
					NC,
					'Premium is paid, per the provider',
				],
				'Details on Flatastic come from the provider’s English pages, checked on 14 October 2026.',
			),
			{
				after: 'What Flatastic Premium unlocks',
				title: 'Flatastic Premium and ManaWG',
				header: ['Feature', 'Flatastic, per the provider', 'ManaWG'],
				rows: [
					['Ads', 'no advertising with Premium', 'no ads'],
					['Cleaning history', 'Premium', 'history of every completion'],
					[
						'Earlier statements',
						'Premium (archive of budget breakdowns)',
						'monthly statement, page through months, print as PDF',
					],
					[
						'Export',
						'CSV of financial entries with Premium',
						'JSON and CSV for each area, for any member',
					],
					[
						'Images on expenses',
						'Premium',
						'receipt photo on an expense, amount, shop and date are read',
					],
				],
				note: 'Details on Flatastic come from the provider’s Premium page, checked on 27 October 2026.',
			},
		],
		sections: [
			[
				'Free, no ads, no Premium',
				'ManaWG shows no ads and has no paid tier: every flat uses expenses, cleaning rota, shopping, supplies, calendar, chat and noticeboard. Whether there are two of you or ten makes no difference, as long as the flat fits within the limit of 20 active members. Members who have moved out do not count, and their history is kept.',
			],
			[
				'What Flatastic Premium unlocks',
				'Flatastic can be used free and offers a paid Premium. The provider’s Premium page lists, among other things, no advertising, the history of the cleaning plan, access to earlier budget breakdowns in an archive, images on expense entries and a CSV export of financial entries (checked on 27 October 2026). We do not quote prices, because they change; you will find them with the provider. In ManaWG every area is open with no paid tier.',
			],
			[
				'Reminders',
				'Each member switches push notifications off for each area individually: noticeboard, cleaning rota, expenses, reminders, shopping, supplies, chat and calendar. The cleaning rota reminds about assigned tasks on the due day and the day after, and the day before if you choose, at most every 18 hours for each task. Tasks without an assigned person go to the whole flat. Events notify you the day before, repeating ones too. Emails such as the monthly statement or payment reminders can be switched off as well.',
			],
			[
				'A cleaning rota with fair rotation',
				'Tasks repeat every few days or months. When one is done, ManaWG decides by workload who is responsible next. Anyone who is away is skipped. Monthly intervals stay true to the calendar, and dates are worked out in Berlin time. Completed tasks go into the history. More is on [Cleaning rota app](/cleaning-rota). Flatastic describes a points system in its chore planner. ManaWG has none. If you would rather build a plan of your own first, see [Make a cleaning rota](/make-a-cleaning-rota).',
			],
			[
				'Shared expenses and switching',
				'You split expenses equally, by shares or with custom amounts, exact to the cent. ManaWG shows balances and suggests settlements with few transfers. Fixed costs and a monthly statement come on top. If your expenses from Splitwise, Splid, Tricount or Settle Up exist as a CSV file, they can be imported with a preview, see [Switch from Splitwise, Splid, Tricount or Settle Up](/switch-from-splitwise-or-splid). There is no Flatastic import, so you enter old data again by hand if you need it. The expenses are described on [Shared expenses](/shared-expenses).',
			],
			[
				'Shopping, noticeboard and chat',
				'The shopping list spots duplicates and, after ticking, suggests recording the shop straight away as an expense. When a supply reaches its threshold, ManaWG puts it on the shopping list. The noticeboard collects the flat’s information and decisions, and in the chat you reply, react with emojis and mention flatmates with @.',
			],
			[
				'What ManaWG cannot do',
				'The interface is in nine languages, each flat has one currency, and a flat holds at most 20 active members. There is no app in a store: you install ManaWG as a web app on the home screen or as an [Android app](/android) from this website. You mark settlements as paid yourselves, and the app does not trigger a transfer. The calendar is available as a subscription for Apple and Google Calendar, but in one direction only. How ManaWG and the other apps compare on seven criteria is on [Best flat-share app](/best-flat-share-app).',
			],
		],
		faq: [
			[
				'Is ManaWG really free?',
				'Yes. There is no paid tier and no feature you would have to unlock. Every area is open to every flat, from expenses to chat.',
			],
			[
				'Does ManaWG show ads?',
				'No. No ads appear in ManaWG, and no features are usable only after an upgrade.',
			],
			[
				'Can I bring my data over from Flatastic?',
				'There is no direct Flatastic import. If your expenses from Splitwise, Splid, Tricount or Settle Up exist as a CSV file, you import them with a preview, an import history and an undo. Each amount keeps the currency named in the file, and nothing is converted.',
			],
			[
				'Is ManaWG in the App Store?',
				'No. ManaWG runs in the browser at app.manawg.com and can be added to the home screen on iPhone and Android. No store download is needed. For Android there is also an [app to download](/android).',
			],
			[
				'Can I choose which notifications I get?',
				'Each member switches push notifications off for each area, for example cleaning rota, expenses or chat. Emails such as the monthly statement and payment reminders have an unsubscribe link.',
			],
			[
				'Is Flatastic free?',
				'Per the provider, Flatastic is free to use and offers a paid Premium. The Premium page lists, among other things, no advertising, the history of the cleaning plan, earlier budget breakdowns, images on expenses and the CSV export of financial entries (checked on 27 October 2026). ManaWG has no paid tier.',
			],
			[
				'Does Flatastic have a points system for cleaning?',
				'Per the provider’s website, yes: the chore planner includes a score system that shows how much each person has contributed (checked on 27 October 2026). ManaWG has no points: the cleaning rota distributes tasks by workload and shows in advance who is next. More on [Cleaning rota app](/cleaning-rota).',
			],
		],
	},
	'tricount-alternative': {
		link: 'Tricount alternative',
		updated: '2026-12-28',
		published: '2026-10-29',
		title: 'Tricount alternative for flats and fixed groups | ManaWG',
		description:
			'Tricount handles several currencies and suits trips. For a flat with rent, fixed costs and a cleaning rota, ManaWG is free, in the browser, with statements.',
		h1: 'Tricount alternative for flats and fixed groups',
		intro:
			'Tricount splits expenses in groups and, per the provider, works with several currencies. If you live together long term, you usually also need rent, fixed costs and a cleaning rota. ManaWG joins them in a free web app in nine languages. Details on Tricount come from the provider’s linked pages, checked on 27 October 2026.',
		sources: [
			['Tricount features', 'https://tricount.com/features'],
			[
				'Tricount on the App Store (UK)',
				'https://apps.apple.com/gb/app/tricount-split-group-expenses/id349866256',
			],
			['ManaWG flat-share app', 'https://manawg.com/en/flat-share-app'],
		],
		tables: [
			comparisonTable(
				'Tricount',
				['yes', NC, NC, NC, NC, 'multiple currencies, per the provider', 'free, per the provider'],
				'Details on Tricount come from the provider’s features page and App Store listing, checked on 27 October 2026.',
			),
		],
		sections: [
			[
				'What Tricount does well',
				'Per the provider, Tricount is free and works with several currencies. Expenses can be added without a signal and synced later. The provider also lists payment requests and a connection to a bunq card. Plans and features change, so check the current state with Tricount itself.',
			],
			[
				'When to stay with Tricount',
				'For trips with a foreign currency Tricount is the better choice, because ManaWG converts nothing and keeps one currency per flat. The same goes if you split costs for a group of more than 20 people. And if you are only sharing a single trip, you need neither fixed costs nor a cleaning rota. Which other app might fit is covered in [all flat-share apps compared](/best-flat-share-app).',
			],
			[
				'When ManaWG fits better',
				'You live together long term and split expenses every month.\nYou enter rent, internet and electricity once as fixed costs, repeating in whole months. ManaWG books them automatically.\nThe monthly statement shows the total, expenses per category and suggested transfers with few payments.\nYou can remind people of open amounts, at most once every 48 hours.\nCleaning rota, shopping list and calendar are in the same app, along with noticeboard and chat. The expenses are described in detail on [Shared expenses](/shared-expenses).',
			],
			[
				'Limits',
				'One currency per flat and no conversion.\nManaWG runs in the browser and can be added to the home screen. There is no app in a store; you download the [Android app](/android) from this website.\nA flat holds at most 20 active members.\nNo bank connection: you make the transfers yourselves and then mark amounts as paid.\nIncome from a Tricount or Settle Up file is not imported: it is listed as not imported, and you enter it by hand.',
			],
			[
				'Switching from Tricount',
				'It is best to settle open amounts in Tricount and start in ManaWG with a clean slate. Tricount removed its export in version 8 (2024). If you still have an Excel export from an earlier version, save it as a CSV file, choose the source Tricount CSV in the import and check the preview. Money transfers between people are marked as repayments, while income and rows with an unknown currency are listed as not imported. Without such a file, you can read in a screenshot of the expense list instead. Alternatively, for each person who is still owed money, enter one expense with that person as the payer and split it by hand across those who owe. How an import works is explained in the guide [Switch from Splitwise, Splid, Tricount or Settle Up](/switch-from-splitwise-or-splid).',
			],
		],
		faq: [
			[
				'Can I import data from Tricount into ManaWG?',
				'Only with an old file: Tricount removed its export in version 8 (2024). If you still have an Excel export from an earlier version, save it as CSV and choose the source Tricount CSV in the import. Otherwise read in a screenshot of the expense list, which you can correct before saving, or enter the balances by hand. You see a preview first, and the import can be undone. Each row keeps the currency named in the file. Money transfers between people are marked as repayments, while income and rows with an unknown currency are not imported.',
			],
			[
				'Can ManaWG handle foreign currencies?',
				'Yes, with one currency per flat. You choose it when you create the flat, or later in the settings as admin, from about 150 currencies. ManaWG converts nothing, there are no exchange rates, and amounts already entered keep their currency. For trips with several currencies Tricount suits you better.',
			],
			[
				'What does ManaWG cost?',
				'Nothing. There are no ads and no paid tier. Every feature is open to every flat.',
			],
			[
				'Is ManaWG in the App Store?',
				'No. ManaWG runs in the browser at app.manawg.com and can be added to the home screen on iPhone and Android. For Android there is also an [app to download](/android).',
			],
			[
				'How many people is ManaWG suited for?',
				'A flat holds up to 20 active members. Members who have moved out do not count, and their history is kept.',
			],
		],
	},
	'ourhome-alternative': {
		link: 'OurHome alternative',
		updated: '2026-12-28',
		published: '2026-10-29',
		title: 'OurHome no longer available? A free alternative | ManaWG',
		description:
			'OurHome is no longer in the App Store or on Google Play. ManaWG is a free alternative for flats: cleaning rota, shared expenses and shopping in the browser.',
		h1: 'An OurHome alternative for flats',
		intro:
			'OurHome can no longer be installed: the App Store link on the OurHome website no longer finds a listing, and Google Play reports the page as not found (checked on 1 November 2026). Apps with a similar name in the App Store come from other developers.',
		sources: [
			[
				'OurHome on Google Play (no longer available)',
				'https://play.google.com/store/apps/details?id=com.getfairshare.ourhome',
			],
			['ManaWG flat-share app', 'https://manawg.com/en/flat-share-app'],
		],
		sections: [
			[
				'Distribution by workload',
				'When someone completes a task, ManaWG looks at who has the lowest workload at the moment and assigns it to that person. Assigned tasks count by effort and frequency, and overdue ones count more. In the app, “Next up” shows who is next. Anyone who is away enters their dates and is skipped at the next assignment. They can hand over their own tasks from that time as they do so. There are no points or rewards. The feature in detail is on [Cleaning rota app](/cleaning-rota).',
			],
			[
				'A cleaning rota with a fixed rhythm',
				'Tasks repeat every few days or months and are assigned to a member. Bathroom, kitchen or bins: you decide how often a task comes back. Monthly intervals stay true to the calendar. Completed tasks stay visible as history. Whoever is responsible gets a push reminder in the morning on the due day and the day after, and the day before if you choose. To draw up a plan from scratch first, [Make a cleaning rota](/make-a-cleaning-rota) goes through it step by step.',
			],
			[
				'Expenses and cleaning rota in one app',
				'You split expenses equally, by shares or with custom amounts. ManaWG works in cents, and the shares always add up to exactly the amount. Each expense gets one of six categories, such as groceries or household. The app shows balances and suggests transfers so that few are needed. You mark amounts as paid by hand, and ManaWG itself does not transfer money. More on settling up is on [Shared expenses](/shared-expenses).',
			],
			[
				'Fixed costs and the monthly statement',
				'You add rent, internet and electricity as fixed costs. They are booked automatically as expenses every month. The monthly statement shows the total, expenses per category and who pays whom how much. It covers the past month and arrives by email on the first of the next month; each member can switch that off. Fixed costs can be paused. The interval counts in whole months, and there are no weekly fixed costs.',
			],
			[
				'Shopping, supplies and calendar',
				'The shopping list belongs to the whole flat. Whoever shops sees what is already ticked. After ticking, ManaWG asks whether you want to record the shop straight away as an expense. There is also a supplies overview, a calendar with a subscription for Apple or Google Calendar, a noticeboard and chat.',
			],
			[
				'In the browser, no app store',
				'ManaWG runs at app.manawg.com and can be installed on the home screen. The data is stored centrally on the server, not on a single device. The app remembers actions made offline and sends them later. You can sign in with Google or with a code sent by email, and no password is needed. Joining works through an invite link or an email invitation. If you are still choosing an app, [Best flat-share app](/best-flat-share-app) lists seven criteria.',
			],
		],
		faq: [
			[
				'Are there points or rewards in ManaWG?',
				'No. ManaWG distributes tasks by workload: assigned tasks count by effort and frequency, overdue ones count more, and anyone who is away is skipped. There are no points or rewards.',
			],
			[
				'Does ManaWG cost anything?',
				'No. ManaWG is free, shows no ads and has no paid tier. Every feature is open to every flat, including cleaning rota, expenses and calendar.',
			],
			[
				'Is ManaWG in the App Store?',
				'No. ManaWG is a web app. You open app.manawg.com in the browser and add the app to the home screen on iPhone or Android. For Android there is also an [app to download](/android).',
			],
			[
				'Is ManaWG available in English?',
				'Yes. The app is available in nine languages, English among them, follows the language of your device and can be switched in the app. You choose the currency per flat, when you create it or in the settings.',
			],
			[
				'How many people fit in one flat?',
				'A flat holds up to 20 active members. Members who have moved out do not count, and their history is kept. Admins can revoke invitations at any time.',
			],
		],
	},
	faq: {
		link: 'Frequently asked questions',
		updated: '2026-12-28',
		published: '2026-10-29',
		title: 'ManaWG FAQ: cost, sign-up, data location | ManaWG',
		description:
			'Is ManaWG free? Is it in the App Store? Answers on sign-up, cleaning rota, export, data in Frankfurt and importing from Splitwise, Splid, Tricount or Settle Up.',
		h1: 'Frequently asked questions about ManaWG',
		intro:
			'The essentials about ManaWG, the free [flat-share app](/flat-share-app) for a WG (shared flat): cost, installation, invitations, money, cleaning rota, time away, currency, data location, import and self-hosting.',
		sections: [],
		faq: [
			[
				'What does ManaWG cost?',
				'Nothing. ManaWG is free, with no ads and no paid tier. A flat holds up to 20 active members.',
			],
			[
				'Do I need an app store?',
				'No. ManaWG is a [web app](/flat-share-app) and runs in the browser at app.manawg.com. On your phone you can add the app to the home screen. For Android there is also an [app to download](/android). In the browser you switch push notifications on or off for each area.',
			],
			[
				'How do my flatmates join the flat?',
				'One person creates the flat and shares the invite link. The others sign in with Google or email and join through the link.',
			],
			[
				'The invite link has expired. How do I get a new one?',
				'An invite link is valid for 14 days. Any member of the flat creates a new one under Settings › Access › Invitations with “Invite”. You can also use “Invite flatmates” on the welcome card on the flat’s start page while the card is shown. The list under Invitations also lets you revoke links that are still valid.',
			],
			[
				'How are expenses split?',
				'For each expense you choose who took part and split equally, by shares or with custom amounts, exact to the cent. [Shared expenses](/shared-expenses) shows each person’s balance and suggests settlements with few transfers. The money moves outside the app, and you then mark the amount as paid.',
			],
			[
				'How does the cleaning rota work?',
				'In the [cleaning rota](/cleaning-rota) every task has a rhythm in days or months. When one is done, ManaWG picks the person with the lowest workload; assigned tasks count by effort and frequency, and overdue ones count more. Anyone who is away is skipped. There are no points or rewards.',
			],
			[
				'What happens when someone is away?',
				'Members enter a period of time away, for example for a holiday. Anyone who is away is skipped at the next assignment in the cleaning rota.',
			],
			[
				'Can I take data from Splitwise, Splid, Tricount or Settle Up with me?',
				'If your data exists as a CSV file, through the [CSV import with a preview](/switch-from-splitwise-or-splid); for Tricount only exports from before version 8 work. In the import you can also read in a photo or screenshot of an expense list with text recognition and correct it before saving; from a photo of a single receipt the expense form reads amount, shop and date.',
			],
			[
				'What is there besides money and cleaning?',
				'A [shared shopping list](/shopping-list) with supplies, fixed costs, a calendar you can also subscribe to, a noticeboard and a chat.',
			],
			[
				'How do I sign in?',
				'With Google or with an 8-digit code that you get by email: when you sign up, you give your name and email address, and no password is needed. You can set one later under Settings › Access. You join through an invite link or an email invitation from a flatmate.',
			],
			[
				'The code does not arrive. What can I do?',
				'Check your spam folder and whether the address is spelled correctly; you fix a typo with “Use a different email address”. After a short countdown you can tap “Resend code”. The code is only valid for a short time, so always use the newest one. Or sign in with Google, which needs no code.',
			],
			[
				'Does ManaWG work with other currencies?',
				'Yes, with one currency per flat. You choose it when you create the flat, or later in the settings as admin, from about 150 currencies. ManaWG converts nothing, there are no exchange rates, and amounts already entered keep their currency. If you split costs in several currencies on trips, an app with currency conversion suits you better. What matters when choosing an app is covered on [Best flat-share app](/best-flat-share-app).',
			],
			[
				'Does ManaWG transfer money automatically?',
				'No. ManaWG calculates suggestions, you transfer the money yourselves outside the app and mark amounts as paid. There is no bank connection.',
			],
			[
				'Where is my data stored?',
				'The database is hosted with Supabase in Frankfurt am Main (EU). Resend (USA) is used to send email. Which data goes to whom is set out in the privacy policy.',
			],
			[
				'Is ManaWG open source?',
				'Yes. ManaWG is licensed under the Apache License 2.0, and the source code is on GitHub at github.com/Abuarchiv/manawg. This website has its own repository, Abuarchiv/manawg-landing. More is on [Open-source flat-share app](/open-source-flat-share-app).',
			],
			[
				'Can I host ManaWG myself?',
				'Yes, with Docker Compose: the repository includes a setup that runs the app, PostgreSQL, sign-in and image storage on one machine, described in docs/self-hosting.md on GitHub. Most flats do not need it, because app.manawg.com is free, but if you want the data on a machine you control, the steps and limits are on [Open-source flat-share app](/open-source-flat-share-app).',
			],
			[
				'Does ManaWG work without internet?',
				'In part. If the network drops, ManaWG saves new entries on your device and sends them once you are back online: shopping entries, time away, new and completed cleaning tasks, expenses and fixed costs. After about seven days, actions that were left behind are no longer sent automatically but shown to you for review.',
			],
			[
				'Can I export our flat’s data?',
				'Yes. Any member downloads the flat’s data from Settings under Data, everything as JSON or single areas as CSV, such as expenses, fixed costs, shopping or cleaning rota. The monthly statement can be printed or saved as a PDF.',
			],
			[
				'How do I remind flatmates to pay?',
				'On the Reminders page there is a Remind button. A reminder about the same debt between the same two people can go out at most once every 48 hours.',
			],
			[
				'How do I install ManaWG on an iPhone?',
				'Open app.manawg.com in Safari, tap ≡, then Share, then Show More, choose “Add to Home Screen” and tap Add. Then open ManaWG from the home screen and sign in once.',
			],
			[
				'Who is behind ManaWG?',
				'The operator is Abubakar Abdi Tube, and there is more on [About ManaWG](/about-manawg). ManaWG is run privately and non-commercially. Contact: info@manawg.com.',
			],
			[
				'Does ManaWG have anything to do with WireGuard?',
				'No. WireGuard is a VPN protocol. ManaWG is a household app; WG is short for Wohngemeinschaft, a shared flat.',
			],
		],
	},
	'about-manawg': {
		link: 'About ManaWG',
		updated: '2026-12-28',
		published: '2026-10-29',
		title: 'What is ManaWG? The free flat-share app | ManaWG',
		description:
			'ManaWG is a free, open-source flat-share app for expenses, shopping, cleaning rota, calendar and chat, in nine languages. Facts, not WireGuard.',
		h1: 'What is ManaWG?',
		intro:
			'ManaWG is a free, open-source web app for a WG (Wohngemeinschaft, a shared flat), in nine languages. It brings together expense splitting, shopping list, cleaning rota, calendar, noticeboard and chat.',
		sources: [
			['Legal notice', '/en/legal-notice'],
			['Privacy policy', '/en/privacy'],
			['Terms', '/en/terms'],
		],
		sections: [
			[
				'In short',
				'ManaWG (also written Mana WG) is a household app for shared flats. Flatmates split expenses and settle balances with few transfers, keep a shared shopping list, keep a cleaning rota that shares tasks fairly and record agreements on a noticeboard. The app is free, ad-free and runs in the browser at app.manawg.com.',
			],
			[
				'Facts at a glance',
				'Price: free, no ads, no paid tier. Languages: English, German, Spanish, French, Italian, Dutch, Polish, Portuguese and Turkish. Currency: one per flat out of about 150, with no conversion. Platform: web app (PWA), installable on iPhone, Android and desktop, plus an [Android app](/android) to download, no app store. Sign-in: Google or email code, password optional. Size: up to 20 active members per flat. Data: database in the EU (Frankfurt am Main). Joining: by invite link or email invitation. Licence: Apache-2.0, source code on GitHub, self-hostable with Docker; see [Open-source flat-share app](/open-source-flat-share-app).',
			],
			[
				'Features',
				'Splitting expenses equally, by shares or with custom amounts, fixed costs and a monthly statement, import of suitable existing CSV files, shopping list with supplies, cleaning rota with fair rotation and time away, calendar you can subscribe to, noticeboard, chat and push reminders. There is no bank connection and no transfers from the app. The details are on [Flat-share app](/flat-share-app), the comparison with Splitwise is on [Splitwise alternative](/splitwise-alternative), and common questions are answered in the [FAQ](/faq).',
			],
			[
				'Operator and contact',
				'The operator is Abubakar Abdi Tube. ManaWG is run privately and non-commercially. Contact: info@manawg.com.',
			],
			[
				'Who the app is for',
				'For student flats, professional flat shares and anyone who shares a home and a household kitty. It is not meant for large groups of more than 20 members, trips with several currencies or company bookkeeping.',
			],
		],
		faq: [
			[
				'What is ManaWG?',
				'A free flat-share app in nine languages for expenses, shopping, cleaning rota, calendar, noticeboard and chat. It runs in the browser at app.manawg.com.',
			],
			[
				'Does ManaWG have anything to do with WireGuard?',
				'No. ManaWG is a household app for shared flats. WireGuard is a VPN protocol.',
			],
			[
				'Where is ManaWG’s data stored?',
				'The database and photos are stored with Supabase in Frankfurt am Main (EU). Email is sent through Resend (USA). Details are in the privacy policy.',
			],
		],
	},
};
