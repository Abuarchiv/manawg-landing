// The demo on /demo is the real ManaWG app (scripts/build-app-demo.mjs). This file is the server it talks to:
// a sample flat in memory that answers the API, forgets everything on reload and never sends a request.
(() => {
	const BASE = '/app-demo';
	const CODE = 'MTE8PZAT';
	const HOME = `${BASE}/wg/${CODE}`;
	const APP = 'https://app.manawg.com';
	const LANGS = ['de', 'en', 'es'];
	const lang = LANGS.find((l) => location.pathname.startsWith(`${BASE}/${l}/`)) ?? 'de';
	let leaving = false;
	const restart = (l = lang) => {
		leaving = true;
		location.replace(`${BASE}/${l}/index.html`);
		return new Promise(() => {});
	};

	// A reload inside the demo is redirected to the German page: go back to the language of the site.
	const site = frameElement?.src.split('/').at(-2);
	if (site !== lang && LANGS.includes(site) && performance.getEntriesByType('navigation')[0]?.redirectCount) restart(site);

	// ---------------------------------------------------------------- Browser
	// Nothing of the demo stays on the device: storage and cookies live as long as the page.
	const memory = (start = {}) => {
		const map = new Map(Object.entries(start));
		const api = {
			getItem: (k) => map.get(String(k)) ?? null,
			setItem: (k, v) => void map.set(String(k), String(v)),
			removeItem: (k) => void map.delete(String(k)),
			clear: () => map.clear(),
			key: (i) => [...map.keys()][i] ?? null,
		};
		return new Proxy(api, {
			get: (o, k) => (k === 'length' ? map.size : (o[k] ?? map.get(k))),
			set: (_, k, v) => !!map.set(k, String(v)),
			deleteProperty: (_, k) => map.delete(k) || true,
			ownKeys: () => [...map.keys()],
			getOwnPropertyDescriptor: (_, k) =>
				map.has(k) ? { value: map.get(k), enumerable: true, configurable: true } : undefined,
		});
	};
	const now = Date.now();
	const MIN = 60_000;
	const H = 60 * MIN;
	const D = 24 * H;
	const WG_ID = '989ac820-58b7-431f-9c65-28721264f333';
	const ME = '7d898f9e-5ad7-4f5d-abed-8c3e99a76973';
	const define = (target, key, descriptor) =>
		Object.defineProperty(target, key, { configurable: true, ...descriptor });
	const local = memory({
		'manawg-theme': 'light',
		'manawg-install-dismissed-at': String(now),
		[`manawg:start-last-seen:${WG_ID}:${ME}`]: new Date(now - 3 * D).toISOString(),
	});
	const session = memory();
	define(window, 'localStorage', { get: () => local });
	define(window, 'sessionStorage', { get: () => session });
	define(document, 'cookie', {
		get: () => `manawg_locale=${lang}`,
		// The language switch in the settings: each language is a page of its own here.
		set: (value) => {
			const choice = /^manawg_locale=([^;]*)/.exec(value);
			if (!choice) return;
			const next = choice[1] || navigator.language.slice(0, 2);
			if (next !== lang) restart(LANGS.includes(next) ? next : 'en');
		},
	});
	if (navigator.serviceWorker) navigator.serviceWorker.register = () => new Promise(() => {});
	// The frame has round corners, at the foot only as a phone beside the page: the app keeps clear of them.
	document.documentElement.style.setProperty('--sai-top', '14px');
	if (parent.innerWidth >= 760) document.documentElement.style.setProperty('--sai-bottom', '18px');
	history.replaceState(null, '', HOME);

	// Everything outside the sample flat (sign-in, a second flat) belongs to the real app.
	const outside = (path) => window.open(APP + path.replace(BASE, ''), '_blank', 'noopener');
	addEventListener(
		'click',
		(event) => {
			const link = event.target.closest?.('a[href^="/"], a[href^="http"]');
			if (!link || link.download || link.pathname.startsWith(HOME)) return;
			event.preventDefault();
			event.stopPropagation();
			if (link.pathname.startsWith(BASE)) outside(link.pathname + link.search);
			// The legal pages and the FAQ of this site. A visit from here is none from the app, so its tags go.
			else window.open(link.href.replace(/\?utm_.*/, ''), '_blank', 'noopener');
		},
		true,
	);

	// ---------------------------------------------------------------- Sample flat
	const say = (...words) => words[LANGS.indexOf(lang)];
	let count = 0;
	const uid = () => `00000000-0000-4000-8000-${String(++count).padStart(12, '0')}`;
	const iso = (ms = Date.now()) => new Date(ms).toISOString();
	const at = (days, hour, minute = 0) => {
		const d = new Date(now);
		d.setDate(d.getDate() + days);
		d.setHours(hour, minute, 0, 0);
		return d.toISOString();
	};
	const weekday = (day) => (day - new Date(now).getDay() + 7) % 7 || 7;
	// The roster the pages were recorded with, see scripts/build-app-demo.mjs.
	const members = [
		[ME, 'Jona', '#6d5efc'],
		['0ab8c8f2-5d03-4a84-aadc-4c5d7e8abf55', 'Mika', '#0f766e'],
		['3b1f0a52-7c4e-4f0b-9a7e-2d6c1e5b8a10', 'Lina', '#c2410c'],
		['9e4d2c71-1a3b-4c5d-8e6f-7a8b9c0d1e2f', 'Lea', '#0369a1'],
	].map(([id, name, color], i) => ({
		id,
		name,
		color,
		active: true,
		isAdmin: i === 0,
		hasAccount: true,
	}));
	const [jona, mika, lina, lea] = members;
	const member = (id) => members.find((m) => m.id === id);
	const row = (ago, fields) => ({
		id: uid(),
		wgId: WG_ID,
		createdAt: iso(now - ago),
		updatedAt: iso(now - ago),
		...fields,
	});
	const share = (cents, n, i) => Math.floor(cents / n) + (i < cents % n ? 1 : 0);
	const expense = (description, payer, amountCents, category, ago, settled = false) => {
		const time = iso(now - ago);
		return row(ago, {
			description,
			category,
			amountCents,
			currency: 'EUR',
			paidByMemberId: payer.id,
			imageUrl: null,
			occurredAt: time,
			splits: members.map((m, i) => ({
				id: uid(),
				debtorMemberId: m.id,
				amountCents: share(amountCents, 4, i),
				settledAt: settled || m === payer ? time : null,
			})),
		});
	};
	const word = {
		power: say('Strom', 'Electricity', 'Electricidad'),
		shop: say('Wocheneinkauf', 'Weekly shop', 'Compra semanal'),
		pizza: say('Pizzaabend', 'Pizza night', 'Noche de pizza'),
		radio: say('Rundfunkbeitrag', 'Broadcasting fee', 'Cuota de radiodifusión'),
		paper: say('Toilettenpapier', 'Toilet paper', 'Papel higiénico'),
		soap: say('Spülmittel', 'Washing-up liquid', 'Lavavajillas'),
	};
	const lastMonth = (day) => {
		const d = new Date(now);
		return now - new Date(d.getFullYear(), d.getMonth() - 1, day, 12).getTime();
	};
	const nextDay = (day) => {
		const d = new Date(now);
		return new Date(d.getFullYear(), d.getMonth() + (d.getDate() >= day ? 1 : 0), day, 12);
	};
	const packs = say('2 Packungen', '2 packs', '2 paquetes');
	const payments = [];
	const db = {
		expenses: [
			expense(
				say('Blumen für den Balkon', 'Flowers for the balcony', 'Flores para el balcón'),
				lea,
				1890,
				'household',
				3 * H,
			),
			expense(word.pizza, mika, 2840, 'groceries', 26 * H),
			expense(word.shop, lina, 4685, 'groceries', 2 * D),
			expense('Internet', jona, 2999, 'housing', 3 * D),
			expense(
				say(
					'Putzmittel & Schwämme',
					'Cleaning supplies & sponges',
					'Productos de limpieza y esponjas',
				),
				jona,
				1236,
				'household',
				4 * D,
			),
			expense(word.power, mika, 8400, 'housing', 5 * D, true),
			expense(word.shop, lina, 3920, 'groceries', 9 * D, true),
			expense(word.radio, lina, 1836, 'housing', 11 * D, true),
			// Last month, all of it settled: what the monthly statement shows.
			expense('Internet', jona, 2999, 'housing', lastMonth(3), true),
			expense(word.power, mika, 8400, 'housing', lastMonth(3), true),
			expense(word.radio, lina, 1836, 'housing', lastMonth(3), true),
			expense('Spotify Family', lea, 1799, 'leisure', lastMonth(3), true),
			expense(word.shop, lea, 5264, 'groceries', lastMonth(8), true),
			expense(word.pizza, mika, 3150, 'groceries', lastMonth(18), true),
		],
		'recurring-expenses': [
			['Internet', jona, 2999, 'housing'],
			[word.power, mika, 8400, 'housing'],
			[word.radio, lina, 1836, 'housing'],
			['Spotify Family', lea, 1799, 'leisure'],
		].map(([description, payer, amountCents, category]) =>
			row(90 * D, {
				description,
				category,
				amountCents,
				currency: 'EUR',
				paidByMemberId: payer.id,
				intervalMonths: 1,
				nextDueAt: nextDay(3).toISOString(),
				anchorAt: nextDay(3).toISOString(),
				lastCreatedAt: iso(now - 20 * D),
				pausedAt: null,
				splits: members.map((m, i) => ({
					debtorMemberId: m.id,
					amountCents: share(amountCents, 4, i),
				})),
			}),
		),
		inventory: [
			[word.paper, 2, 'pack', 1, 'bathroom'],
			[say('Duschgel', 'Shower gel', 'Gel de ducha'), 1, 'piece', 1, 'bathroom'],
			[say('Zahnpasta', 'Toothpaste', 'Pasta de dientes'), 2, 'piece', 1, 'bathroom'],
			[say('Müllbeutel', 'Bin bags', 'Bolsas de basura'), 3, 'roll', 1, 'kitchen'],
			[say('Kaffee', 'Coffee', 'Café'), 1, 'pack', 1, 'kitchen'],
			[say('Olivenöl', 'Olive oil', 'Aceite de oliva'), 1, 'piece', 1, 'kitchen'],
			[say('Reis', 'Rice', 'Arroz'), 2, 'pack', 1, 'kitchen'],
			[word.soap, 2, 'piece', 1, 'cleaning'],
			[
				say('Spülmaschinentabs', 'Dishwasher tablets', 'Pastillas para el lavaplatos'),
				24,
				'piece',
				10,
				'cleaning',
			],
		].map(([name, quantity, unit, threshold, category]) =>
			row(2 * D, {
				name,
				quantity,
				unit,
				threshold,
				category,
				lastDecrementedAt: iso(now - 2 * D),
				decrementCount30d: 3,
			}),
		),
		chores: [
			[say('Bad putzen', 'Clean the bathroom', 'Limpiar el baño'), lea, 0, 7, 4, jona],
			[say('Küche wischen', 'Mop the kitchen', 'Fregar la cocina'), mika, 1, 7, 6, lina],
			[say('Müll runterbringen', 'Take out the bins', 'Sacar la basura'), lina, 2, 3, 1, mika],
			[say('Flur saugen', 'Hoover the hallway', 'Aspirar el pasillo'), jona, 4, 7, 5, lina],
			[say('Pflanzen gießen', 'Water the plants', 'Regar las plantas'), lea, 3, 4, 2, lea],
			[
				say('Altglas wegbringen', 'Take the glass to the bottle bank', 'Llevar el vidrio'),
				mika,
				6,
				14,
				8,
				lina,
			],
		].map(([title, who, due, intervalDays, doneAgo, doneBy]) =>
			row(3 * D, {
				title,
				intervalDays,
				recurrenceType: 'days',
				scheduleMode: 'floating',
				notes: null,
				effort: 1,
				assignedMemberId: who.id,
				nextDueAt: at(due, 20),
				anchorAt: at(due, 20),
				lastCompletedAt: iso(now - doneAgo * D),
				lastCompletedByName: doneBy.name,
				openGapCountForAssignee: 0,
			}),
		),
		shopping: [
			[say('Hafermilch', 'Oat milk', 'Leche de avena'), packs, mika, 30 * H],
			[say('Bananen', 'Bananas', 'Plátanos'), say('6 Stück', '6', '6'), lea, 28 * H],
			[word.paper, packs, lina, 24 * H],
			[
				say('Basilikum', 'Basil', 'Albahaca'),
				say('1 Topf', '1 pot', '1 maceta'),
				lea,
				6 * H,
			],
			[say('Kaffeebohnen', 'Coffee beans', 'Café en grano'), '500 g', jona, 4 * H],
			[say('Parmesan', 'Parmesan', 'Parmesano'), null, mika, 2 * H],
			[word.soap, say('1 Flasche', '1 bottle', '1 botella'), jona, 26 * H, 3 * H],
		].map(([name, quantity, by, ago, bought]) =>
			row(ago, {
				name,
				quantity,
				addedByMemberId: by.id,
				boughtAt: bought ? iso(now - bought) : null,
				boughtByMemberId: bought ? jona.id : null,
			}),
		),
		events: [
			[
				say('Heizungsableser', 'Meter reading for the heating', 'Lectura de la calefacción'),
				at(2, 10),
				jona,
			],
			[
				say('Putzplan-Check', 'Chores check', 'Repaso del plan de limpieza'),
				at(weekday(5), 18),
				mika,
			],
			[
				say('Pasta & Filmabend', 'Pasta & film night', 'Noche de pasta y cine'),
				at(weekday(6), 19, 30),
				lina,
			],
			[
				say('Flohmarkt Mauerpark', 'Mauerpark flea market', 'Mercadillo de Mauerpark'),
				at(weekday(0), 11),
				lea,
			],
		].map(([title, startsAt, by]) =>
			row(5 * D, {
				title,
				description: null,
				startsAt,
				endsAt: null,
				allDay: false,
				location: null,
				recurrence: null,
				createdByMemberId: by.id,
			}),
		),
		announcements: [],
		absences: [],
	};
	const post = (author, kind, content, ago = 0, reactionCounts = {}, takers = []) =>
		row(ago, {
			authorMemberId: author.id,
			authorName: author.name,
			authorColor: author.color,
			content,
			imageUrl: null,
			kind,
			status: 'open',
			source: 'manual',
			sourcePath: null,
			pinnedAt: null,
			resolvedAt: null,
			resolvedByMemberId: null,
			reactionCounts,
			myReactions: [],
			myAcknowledgedAt: null,
			takers,
			comments: [],
		});
	const comment = (on, author, content, ago = 0) => {
		const entry = {
			id: uid(),
			announcementId: on.id,
			memberId: author.id,
			authorName: author.name,
			authorColor: author.color,
			content,
			createdAt: iso(Date.now() - ago),
		};
		on.comments.push(entry);
		return entry;
	};
	const nextMonth = new Intl.DateTimeFormat(lang, { month: 'long' }).format(
		new Date(new Date(now).getFullYear(), new Date(now).getMonth() + 1, 1),
	);
	db.announcements.push(
		post(
			jona,
			'info',
			say(
				'Übergabe am Freitag\nSchlüssel liegen im Flur bereit.',
				'Handover on Friday\nThe keys are ready in the hallway.',
				'Entrega el viernes\nLas llaves están en el pasillo.',
			),
			5 * H,
			{ seen: 2 },
		),
		post(
			mika,
			'problem',
			say(
				'Die Spülmaschine piept wieder.\nKann sich das jemand ansehen?',
				'The dishwasher is beeping again.\nCan someone take a look?',
				'El lavavajillas vuelve a pitar.\n¿Puede mirarlo alguien?',
			),
			20 * H,
			{ take: 1 },
			[{ memberId: lina.id, name: lina.name, color: lina.color }],
		),
		post(
			lina,
			'question',
			say(
				'Wer kommt Sonntag mit zum Flohmarkt im Mauerpark?',
				'Who is coming to the Mauerpark flea market on Sunday?',
				'¿Quién viene el domingo al mercadillo de Mauerpark?',
			),
			30 * H,
			{ seen: 3 },
		),
		post(
			lea,
			'decision',
			say(
				`Ab ${nextMonth} kommt Biomüll in den grünen Eimer unter der Spüle.`,
				`From ${nextMonth}, food waste goes in the green bin under the sink.`,
				`Desde ${nextMonth}, los restos orgánicos van al cubo verde bajo el fregadero.`,
			),
			72 * H,
			{ ok: 3 },
		),
	);
	const [, beeping, market] = db.announcements;
	const answers = [
		[
			beeping,
			lina,
			say('Ich schau heute Abend rein.', 'I will look at it this evening.', 'Lo miro esta tarde.'),
			18,
		],
		[
			market,
			lea,
			say(
				'Ich! Ich brauche noch einen Spiegel.',
				'Me! I still need a mirror.',
				'¡Yo! Todavía necesito un espejo.',
			),
			28,
		],
		[
			market,
			mika,
			say(
				'Bin dabei, wenn wir um elf los.',
				'Count me in if we leave at eleven.',
				'Me apunto si salimos a las once.',
			),
			26,
		],
	];
	for (const [on, author, content, ago] of answers) comment(on, author, content, ago * H);

	const message = (sender, body, ago = 0, replyToMessageId = null) => ({
		id: uid(),
		wgId: WG_ID,
		senderMemberId: sender.id,
		kind: 'text',
		body,
		imageUrl: null,
		replyToMessageId,
		systemKind: null,
		systemPayload: null,
		createdAt: iso(Date.now() - ago),
		editedAt: null,
		deletedAt: null,
	});
	const messages = [
		[
			lina,
			say(
				'Hat jemand meinen Schirm gesehen?',
				'Has anyone seen my umbrella?',
				'¿Alguien ha visto mi paraguas?',
			),
			1560,
		],
		[
			mika,
			say('Hängt an der Garderobe.', 'It is on the coat rack.', 'Está en el perchero.'),
			1540,
		],
		[lina, say('Danke dir!', 'Thank you!', '¡Gracias!'), 1530],
		[
			lea,
			say(
				'Hab Basilikum auf die Liste gesetzt.',
				'I put basil on the list.',
				'He puesto albahaca en la lista.',
			),
			95,
		],
		[mika, say('Pizza heute Abend?', 'Pizza tonight?', '¿Pizza esta noche?'), 62],
		[jona, say('Bin dabei.', 'I am in.', 'Me apunto.'), 41],
		[lina, say('Ich bring Salat mit.', 'I will bring a salad.', 'Yo llevo ensalada.'), 30],
		[lea, say('Bin um acht wieder da.', 'Back by eight.', 'Vuelvo a las ocho.'), 14],
	].map(([who, body, ago]) => message(who, body, ago * MIN));
	const [pizza, inFor, salad] = messages.slice(4);
	inFor.replyToMessageId = pizza.id;
	const lastReadAt = messages.at(-1).createdAt;
	const reactions = [
		[pizza, lina, '🍕'],
		[pizza, lea, '🍕'],
		[pizza, jona, '👍'],
		[salad, mika, '❤️'],
	].map(([on, by, emoji]) => ({ messageId: on.id, memberId: by.id, emoji }));
	const reminders = [];
	const [bath, , bins, hall, plants] = db.chores;
	const done = [
		[bins, mika, 1],
		[plants, lea, 2],
		[bath, jona, 4],
		[hall, lina, 5],
	].map(([chore, who, ago]) => ({ chore, title: chore.title, who, at: iso(now - ago * D) }));
	const settings = {
		pushOptIn: false,
		notifyAnnouncements: true,
		notifyChores: true,
		notifyExpenses: true,
		notifyShopping: true,
		notifyInventory: true,
		notifyReminders: true,
		notifyChat: true,
		notifyChatLevel: 'all',
		notifyEvents: true,
		notifyStatementEmail: true,
		choreReminderLeadDays: 0,
		quietStartHour: null,
		quietEndHour: null,
		pushConfigured: false,
	};
	const wg = {
		id: WG_ID,
		shareCode: CODE,
		name: say('WG Lindenstraße', 'Linden Street Flat', 'Piso Calle Tilo'),
		createdAt: iso(now - 200 * D),
	};
	const versions = { data: 0, members: 0, chat: 0 };

	// ---------------------------------------------------------------- Who owes whom (same rules as the app)
	const open = () =>
		db.expenses.flatMap((e) =>
			e.splits
				.filter((s) => !s.settledAt && s.amountCents > 0 && s.debtorMemberId !== e.paidByMemberId)
				.map((s) => ({ split: s, expense: e, from: s.debtorMemberId, to: e.paidByMemberId })),
		);
	const net = () => {
		const cents = new Map(members.map((m) => [m.id, 0]));
		const move = (from, to, amount) => {
			cents.set(from, cents.get(from) - amount);
			cents.set(to, cents.get(to) + amount);
		};
		for (const o of open()) move(o.from, o.to, o.split.amountCents);
		for (const p of payments) move(p.toMemberId, p.fromMemberId, p.amountCents);
		return cents;
	};
	const sum = (rows) => rows.reduce((total, o) => total + o.split.amountCents, 0);
	/** Largest debts against largest credits. Among four people that needs the fewest payments, as the app's own rule. */
	const debts = () => {
		const side = (sign) =>
			[...net()]
				.map(([id, cents]) => ({ id, cents: cents * sign }))
				.filter((x) => x.cents > 0)
				.sort((a, b) => b.cents - a.cents || (a.id < b.id ? -1 : 1));
		const [owing, owed] = [side(-1), side(1)];
		const list = [];
		while (owing[0] && owed[0]) {
			const cents = Math.min(owing[0].cents, owed[0].cents);
			list.push({ from: owing[0].id, to: owed[0].id, cents });
			for (const rest of [owing, owed]) {
				rest[0].cents -= cents;
				if (rest[0].cents === 0) rest.shift();
			}
		}
		return list;
	};
	const scope = (from, to) => {
		const netCents = debts().find((d) => d.from === from && d.to === to)?.cents ?? 0;
		const splits = [];
		let rest = netCents;
		for (const o of open().sort((a, b) => a.expense.occurredAt.localeCompare(b.expense.occurredAt)))
			if (o.from === from && o.to === to && o.split.amountCents <= rest) {
				splits.push({
					id: o.split.id,
					expenseId: o.expense.id,
					amountCents: o.split.amountCents,
				});
				rest -= o.split.amountCents;
			}
		return {
			currency: 'EUR',
			netCents,
			settleableCents: netCents - rest,
			remainingCents: rest,
			splits,
			...(splits.length === 0 && { reason: 'no_direct_splits' }),
		};
	};

	// ---------------------------------------------------------------- Reads
	const newest = (key) => (a, b) => b[key].localeCompare(a[key]);
	const oldest = (key) => (a, b) => a[key].localeCompare(b[key]);
	const news = () => {
		const entry = (id, kind, change, timestamp, memberId, subject, href, more) => ({
			id,
			kind,
			change,
			timestamp,
			memberId,
			memberName: member(memberId)?.name ?? '',
			text: subject,
			subject,
			href,
			...more,
		});
		return [
			...db.expenses.map((e) =>
				entry(
					e.id,
					'expense',
					'paid',
					e.createdAt,
					e.paidByMemberId,
					e.description,
					`/expenses?highlight=${e.id}`,
					{ amountCents: e.amountCents, currency: e.currency },
				),
			),
			...db.shopping
				.filter((s) => s.boughtAt)
				.map((s) =>
					entry(
						s.id,
						'shopping',
						'bought',
						s.boughtAt,
						s.boughtByMemberId,
						s.name,
						`/shopping?highlight=${s.id}`,
					),
				),
			...db.announcements.map((a) => {
				const last = a.comments.at(-1);
				return entry(
					a.id,
					'announcement',
					'posted',
					a.createdAt,
					a.authorMemberId,
					a.content,
					`/pinboard#announcement-${a.id}`,
					{
						postKind: a.kind,
						comments: a.comments.length,
						...(last && {
							answer: {
								memberName: last.authorName,
								text: last.content,
								timestamp: last.createdAt,
							},
						}),
					},
				);
			}),
			...done.map((c) =>
				entry(
					`done-${c.at}`,
					'chore',
					'done',
					c.at,
					c.who.id,
					c.title,
					`/chores?highlight=${c.chore.id}`,
				),
			),
		]
			.sort(newest('timestamp'))
			.slice(0, 24);
	};
	const openItems = () => db.shopping.filter((s) => !s.boughtAt).sort(oldest('createdAt'));
	const count30 = () =>
		Object.fromEntries(
			members.map((m) => [m.id, done.filter((c) => c.who === m).length]),
		);
	const reads = {
		'': () => ({
			wg,
			members,
			currentMember: { memberId: ME, name: jona.name, authUserId: 'demo' },
		}),
		members: () => ({ members }),
		changes: () =>
			Object.fromEntries(Object.entries(versions).map(([key, value]) => [key, String(value)])),
		dashboard: () => {
			const cents = net();
			const owed = (who) => sum(open().filter(who));
			const spent = (since) => ({
				EUR: db.expenses
					.filter((e) => Date.parse(e.occurredAt) >= since)
					.reduce((total, e) => total + e.amountCents, 0),
			});
			const today = new Date();
			return {
				generatedAt: iso(),
				balances: members.map((m) => ({
					memberId: m.id,
					memberName: m.name,
					color: m.color,
					currency: 'EUR',
					paidCents: owed((o) => o.to === m.id),
					owedCents: owed((o) => o.from === m.id),
					balanceCents: cents.get(m.id),
				})),
				spendByDay: [],
				totalSpendByCurrency: spent(0),
				weekSpendByCurrency: spent(Date.now() - 7 * D),
				monthSpendByCurrency: spent(new Date(today.getFullYear(), today.getMonth(), 1).getTime()),
				openShoppingCount: openItems().length,
				openShoppingTop: openItems()
					.slice(0, 3)
					.map((s) => s.name),
				dueChores: db.chores.map((c) => ({
					id: c.id,
					title: c.title,
					nextDueAt: c.nextDueAt,
					overdue: Date.parse(c.nextDueAt) < today.setHours(0, 0, 0, 0),
					assignedMemberId: c.assignedMemberId,
					assignedMemberName: member(c.assignedMemberId)?.name ?? null,
					assignedColor: member(c.assignedMemberId)?.color ?? null,
				})),
				activity: news().map((entry) => ({ ...entry, href: `/wg/${CODE}${entry.href}` })),
				myOpenAnnouncements: [],
				dueRecurringExpenses: [],
				absentMembers: [],
				setup: {
					choreCount: db.chores.length,
					hasExpense: true,
					hasShoppingItem: true,
					hasAnnouncement: true,
					notificationsEnabled: true,
				},
			};
		},
		activity: () => ({ items: news(), reminders: [] }),
		expenses: () => ({ expenses: [...db.expenses].sort(newest('occurredAt')), payments }),
		'expenses/settle-batch': (query) => scope(query.get('fromMemberId'), query.get('toMemberId')),
		'recurring-expenses': () => ({ recurringExpenses: db['recurring-expenses'] }),
		chores: () => ({
			chores: [...db.chores].sort(oldest('nextDueAt')),
			monthCompletions: count30(),
		}),
		absences: () => ({ absences: db.absences }),
		shopping: () => ({
			items: [...openItems(), ...db.shopping.filter((s) => s.boughtAt).sort(newest('boughtAt'))],
		}),
		inventory: () => ({
			items: db.inventory,
			grouped: Object.fromEntries(
				['kitchen', 'bathroom', 'cleaning', 'other'].map((category) => [
					category,
					db.inventory.filter((i) => i.category === category),
				]),
			),
		}),
		announcements: () => ({
			announcements: [...db.announcements].sort(
				(a, b) => !!b.pinnedAt - !!a.pinnedAt || newest('createdAt')(a, b),
			),
		}),
		events: () => ({ events: [...db.events].sort(oldest('startsAt')) }),
		'calendar-subscription': () => ({ subscription: null }),
		'chat/messages': (query) => ({
			messages: query.has('beforeId') ? [] : messages,
			refreshedMessages: [],
			reads: members.slice(1).map((m) => ({ memberId: m.id, lastReadAt })),
			readMarker: { messageId: messages.at(-1).id, createdAt: messages.at(-1).createdAt },
			reactions,
			mentions: [],
		}),
		'chat/unread-count': () => ({ count: 0, exactCount: 0, overflow: false }),
		reminders: () => ({ reminders }),
		'reminders/balances': () => ({
			balances: debts()
				.filter((d) => d.to === ME)
				.map((d) => ({
					debtor_id: d.from,
					debtor_name: member(d.from).name,
					amount_cents: d.cents,
					currency: 'EUR',
					oldest_age_days: 4,
				})),
		}),
		notifications: () => settings,
		invites: () => ({ mailConfigured: false, invites: [] }),
		imports: () => ({ imports: [] }),
		export: (query) => {
			const sections = {
				members,
				expenses: db.expenses,
				expensePayments: payments,
				recurringExpenses: db['recurring-expenses'],
				shoppingItems: db.shopping,
				chores: db.chores,
				choreCompletions: done.map((c) => ({
					title: c.title,
					name: c.who.name,
					completedAt: c.at,
				})),
				inventory: db.inventory,
				absences: db.absences,
				announcements: db.announcements,
				announcementComments: db.announcements.flatMap((a) => a.comments),
				events: db.events,
				chatMessages: messages,
			};
			if (query.has('summary'))
				return {
					counts: Object.fromEntries(Object.entries(sections).map(([k, v]) => [k, v.length])),
				};
			if (!query.has('section')) return { wg, exportedAt: iso(), sections };
			const rows = sections[query.get('section')] ?? [];
			const cells = (list) =>
				list
					.map(
						(v) =>
							`"${String(typeof v === 'object' ? JSON.stringify(v) : v).replaceAll('"', '""')}"`,
					)
					.join(',');
			return new Response(
				[Object.keys(rows[0] ?? {}), ...rows.map(Object.values)].map(cells).join('\r\n'),
			);
		},
	};

	// ---------------------------------------------------------------- Writes
	const fail = (error, status = 400) => ({ error, status });
	const ONE = {
		shopping: 'item',
		inventory: 'item',
		chores: 'chore',
		events: 'event',
		'recurring-expenses': 'recurringExpense',
		absences: 'absence',
		announcements: 'announcement',
	};
	const values = (body) =>
		Object.fromEntries(Object.entries(body).filter(([key]) => !key.startsWith('expected')));
	const create = {
		shopping: (b) => ({
			quantity: null,
			addedByMemberId: ME,
			boughtAt: null,
			boughtByMemberId: null,
			...b,
		}),
		inventory: (b) => ({
			unit: 'piece',
			threshold: 1,
			category: 'other',
			quantity: 1,
			lastDecrementedAt: null,
			decrementCount30d: 0,
			...b,
		}),
		chores: (b) => ({
			intervalDays: 7,
			recurrenceType: 'days',
			scheduleMode: 'floating',
			notes: null,
			effort: 1,
			assignedMemberId: null,
			nextDueAt: at(1, 18),
			anchorAt: b.nextDueAt ?? at(1, 18),
			lastCompletedAt: null,
			lastCompletedByName: null,
			openGapCountForAssignee: 0,
			...b,
		}),
		events: (b) => ({
			description: null,
			endsAt: null,
			allDay: false,
			location: null,
			recurrence: null,
			createdByMemberId: ME,
			...b,
		}),
		'recurring-expenses': (b) => ({
			currency: 'EUR',
			intervalMonths: 1,
			anchorAt: b.nextDueAt,
			lastCreatedAt: null,
			pausedAt: null,
			...b,
		}),
		absences: (b) => ({ reason: null, memberName: member(b.memberId)?.name, ...b }),
		announcements: (b) => ({ ...post(jona, b.kind ?? 'info', b.content), ...b }),
	};
	const book = (body, before) => {
		const time = iso();
		const payer = body.paidByMemberId ?? ME;
		return row(now - Date.now(), {
			category: 'other',
			currency: 'EUR',
			imageUrl: null,
			occurredAt: time,
			...before,
			...values(body),
			paidByMemberId: payer,
			splits: (body.splits ?? before?.splits ?? []).map((s) => ({
				settledAt: s.debtorMemberId === payer ? time : null,
				...s,
				id: s.id ?? uid(),
			})),
		});
	};
	const advance = (template) => {
		const next = new Date(template.nextDueAt);
		next.setMonth(next.getMonth() + template.intervalMonths);
		Object.assign(template, { nextDueAt: next.toISOString(), lastCreatedAt: iso() });
	};
	/** The flatmate with the fewest open chores takes the next turn, as in the app. */
	const turn = (chore) => {
		const load = (m) => db.chores.filter((c) => c.assignedMemberId === m.id).length;
		const from = members.findIndex((m) => m.id === chore.assignedMemberId);
		const order = members.map((_, i) => members[(from + 1 + i) % 4]).slice(0, 3);
		const next = order.sort((a, b) => load(a) - load(b))[0];
		const due = new Date(Math.max(Date.parse(chore.nextDueAt), Date.now() - D));
		due.setDate(due.getDate() + chore.intervalDays);
		Object.assign(chore, {
			assignedMemberId: next.id,
			nextDueAt: due.toISOString(),
			anchorAt: due.toISOString(),
			updatedAt: iso(),
		});
	};
	const restock = (item) => {
		const listed = openItems().some((s) => s.name === item.name);
		if (item.quantity > item.threshold || listed) return null;
		const entry = row(now - Date.now(), create.shopping({ name: item.name }));
		db.shopping.push(entry);
		return entry.id;
	};
	const change = (kind, entry, body) => {
		const next = values(body);
		if (kind === 'shopping' && 'bought' in next) {
			next.boughtAt = next.bought ? iso() : null;
			next.boughtByMemberId = next.bought ? ME : null;
			delete next.bought;
		}
		if (kind === 'inventory' && 'quantityDelta' in next) {
			next.quantity = Math.max(0, entry.quantity + next.quantityDelta);
			delete next.quantityDelta;
		}
		if (kind === 'recurring-expenses' && 'paused' in next) {
			next.pausedAt = next.paused ? iso() : null;
			delete next.paused;
		}
		if (kind === 'announcements') {
			if ('pinned' in next) next.pinnedAt = next.pinned ? iso() : null;
			if ('status' in next) next.resolvedAt = next.status === 'resolved' ? iso() : null;
			delete next.pinned;
		}
		Object.assign(entry, next, { updatedAt: iso() });
	};

	const write = (method, path, body, query) => {
		const [kind, id, action, sub] = path.split('/');
		const list = db[kind];
		const entry = list?.find((x) => x.id === id);
		if (path === '') {
			if (method === 'DELETE') return restart();
			Object.assign(wg, body);
			versions.members++;
			return { wg };
		}
		if (kind === 'chat') {
			if (id === 'read') return { ok: true, applied: false };
			versions.chat++;
			const target = messages.find((m) => m.id === action);
			if (!action) {
				const sent = message(jona, body.body, 0, body.replyToMessageId);
				messages.push(sent);
				return { message: sent, mentions: body.mentionMemberIds ?? [], warning: null };
			}
			if (!target) return fail('message_not_found', 404);
			if (sub === 'reactions') {
				const emoji = body?.emoji ?? query.get('emoji');
				const mine = reactions.findIndex(
					(r) => r.messageId === action && r.memberId === ME && r.emoji === emoji,
				);
				if (method === 'DELETE' && mine >= 0) reactions.splice(mine, 1);
				if (method === 'POST' && mine < 0)
					reactions.push({ messageId: action, memberId: ME, emoji });
				return { ok: true };
			}
			if (method === 'DELETE') {
				Object.assign(target, { deletedAt: iso(), body: null });
				return { deleted: true };
			}
			Object.assign(target, { body: body.body, editedAt: iso() });
			return { message: target };
		}
		if (kind === 'notifications') {
			if (method === 'PATCH') Object.assign(settings, body);
			return { ok: true };
		}
		if (kind === 'members' && method === 'PATCH') {
			Object.assign(member(id), body);
			versions.members++;
			return { member: member(id) };
		}
		if (kind === 'invites' && method === 'POST')
			return {
				id: uid(),
				url: `${APP}/signup?action=create`,
				expiresAt: iso(Date.now() + 7 * D),
			};
		if (kind === 'payments') {
			if (method === 'DELETE') {
				payments.splice(
					payments.findIndex((p) => p.id === action),
					1,
				);
				return { deleted: true };
			}
			const { netCents } = scope(body.fromMemberId, body.toMemberId);
			const payment = {
				id: uid(),
				fromMemberId: body.fromMemberId,
				toMemberId: body.toMemberId,
				amountCents: netCents,
				currency: 'EUR',
				completedAt: iso(),
			};
			payments.push(payment);
			return {
				paymentId: payment.id,
				amountCents: netCents,
				currency: 'EUR',
				debtor: body.fromMemberId,
				creditor: body.toMemberId,
			};
		}
		if (kind === 'reminders') {
			const reminder = row(now - Date.now(), { ...body, sentAt: iso(), oldestDebtAgeDays: 4 });
			reminders.push(reminder);
			return { reminder, warning: null };
		}
		if (path === 'expenses/settle-batch') {
			const plan = scope(body.fromMemberId, body.toMemberId);
			const ids = new Set(plan.splits.map((s) => s.id));
			for (const o of open()) if (ids.has(o.split.id)) o.split.settledAt = iso();
			return {
				settled: ids.size,
				settledCents: plan.settleableCents,
				remainingCents: plan.remainingCents,
				...(plan.reason && { reason: plan.reason }),
			};
		}
		if (kind === 'expenses') {
			if (!id) {
				const created = book(body);
				list.push(created);
				const template = db['recurring-expenses'].find((r) => r.id === body.recurringExpenseId);
				if (template) advance(template);
				return {
					expense: created,
					...(template && { recurringExpense: template }),
					warning: null,
				};
			}
			if (!entry) return fail('expense_not_found', 404);
			if (action === 'splits') {
				const split = entry.splits.find((s) => s.id === sub);
				split.settledAt = body.settled ? iso() : null;
				return { split };
			}
			if (method === 'DELETE') {
				list.splice(list.indexOf(entry), 1);
				return { deleted: true };
			}
			Object.assign(entry, { ...book(body, entry), id: entry.id, createdAt: entry.createdAt });
			return entry;
		}
		if (path === 'shopping/trip') return { sent: members.length - 1, warning: null };
		if (path === 'chores/restart') {
			for (const { id: chore, nextDueAt } of body.chores)
				Object.assign(
					list.find((c) => c.id === chore),
					{ nextDueAt, updatedAt: iso() },
				);
			return { moved: body.chores.map((c) => c.id), skipped: [] };
		}
		if (!list) return null;
		const one = ONE[kind];
		if (!id) {
			if (method === 'POST') {
				const created = row(now - Date.now(), create[kind](values(body)));
				if (created.bought) Object.assign(created, { boughtAt: iso(), boughtByMemberId: ME });
				list.push(created);
				return { [one]: created, warning: null };
			}
			// The two list routes that name their entry in the body, and "clear all bought items".
			const named = list.find((x) => x.id === body?.id);
			if (kind === 'shopping') {
				const kept = list.filter((s) => !s.boughtAt);
				const deleted = list.length - kept.length;
				db.shopping = kept;
				return { deleted };
			}
			if (!named) return fail('not_found', 404);
			if (method === 'DELETE') {
				list.splice(list.indexOf(named), 1);
				return { deleted: true };
			}
			const { id: _, ...rest } = values(body);
			if (Object.keys(rest).length === 0) advance(named);
			else change(kind, named, rest);
			return { [one]: named };
		}
		if (!entry) return fail('not_found', 404);
		if (action === 'remind') return { delivered: true, warning: null };
		if (action === 'handover') {
			for (const { choreId, toMemberId } of body.handovers)
				Object.assign(
					db.chores.find((c) => c.id === choreId),
					{ assignedMemberId: toMemberId, updatedAt: iso() },
				);
			return { handedOver: body.handovers.map((h) => h.choreId), skipped: [] };
		}
		if (action === 'complete' && sub === 'undo') {
			Object.assign(entry, body.previous);
			done.splice(
				done.findIndex((c) => c.chore === entry),
				1,
			);
			return { chore: entry };
		}
		if (action === 'complete' || action === 'skip') {
			const { nextDueAt, assignedMemberId, anchorAt } = entry;
			turn(entry);
			if (action === 'skip') return { chore: entry };
			const time = iso();
			Object.assign(entry, { lastCompletedAt: time, lastCompletedByName: jona.name });
			done.unshift({ chore: entry, title: entry.title, who: jona, at: time });
			return {
				chore: entry,
				completion: { id: uid(), previous: { nextDueAt, assignedMemberId, anchorAt } },
			};
		}
		if (action === 'consume') {
			const quantity = Math.max(0, entry.quantity - Math.abs(body.delta));
			change(kind, entry, { quantity, lastDecrementedAt: iso() });
			return {
				item: entry,
				clamped: false,
				autoPushedShoppingItemId: restock(entry),
				warning: null,
			};
		}
		if (action === 'reactions') {
			const { reaction, active } = body;
			const mine = new Set(entry.myReactions);
			mine[active ? 'add' : 'delete'](reaction);
			entry.myReactions = [...mine];
			entry.reactionCounts = {
				...entry.reactionCounts,
				[reaction]: Math.max(0, (entry.reactionCounts[reaction] ?? 0) + (active ? 1 : -1)),
			};
			if (reaction === 'take')
				entry.takers = active ? [{ memberId: ME, name: jona.name, color: jona.color }] : [];
			return { reaction, active, warning: null };
		}
		if (action === 'comments') {
			if (method === 'POST') return { comment: comment(entry, jona, body.content), warning: null };
			const own = entry.comments.find((c) => c.id === sub);
			if (method === 'PATCH') return { comment: Object.assign(own, body) };
			entry.comments.splice(entry.comments.indexOf(own), 1);
			return { deleted: true };
		}
		if (action === 'occurrence') {
			const { action: what, occurrenceStartsAt: _, ...rest } = values(body);
			if (what !== 'detach') return fail('occurrence_changed', 409);
			const created = row(now - Date.now(), create.events(rest));
			list.push(created);
			return { event: entry, created };
		}
		if (method === 'DELETE') {
			list.splice(list.indexOf(entry), 1);
			return { deleted: true };
		}
		change(kind, entry, body);
		return { [one]: entry, warning: null };
	};

	const answer = (method, url, body) => {
		const path = url.pathname;
		if (path === '/api/auth/sign-out') return restart();
		if (path === '/api/account')
			return method === 'DELETE' ? restart() : { locale: body?.locale ?? lang };
		if (path === '/api/auth/agent-grants') return { agents: [] };
		if (path === '/api/auth/identities') return { identities: [], email: null };
		if (path === '/api/wg/mine')
			return { wgs: [{ id: WG_ID, code: CODE, name: wg.name, memberId: ME }] };
		const prefix = `/api/wg/${CODE}`;
		if (!path.startsWith(prefix)) return null;
		const rest = path.slice(prefix.length + 1);
		if (method !== 'GET') {
			versions.data++;
			return write(method, rest, body, url.searchParams);
		}
		if (Object.hasOwn(reads, rest)) return reads[rest](url.searchParams);
		const [kind, id, sub] = rest.split('/');
		const entry = db[kind]?.find((x) => x.id === id);
		if (entry) return sub === 'comments' ? { comments: entry.comments } : { [ONE[kind]]: entry };
		if (kind === 'members' && member(id)) {
			const { name, active } = member(id);
			const cents = net().get(id);
			return {
				member: { id, name, active },
				openBalances: cents ? [{ currency: 'EUR', balanceCents: cents }] : [],
				finalMail: false,
			};
		}
		return null;
	};

	// ---------------------------------------------------------------- Network
	const send = window.fetch.bind(window);
	window.fetch = async (input, init = {}) => {
		const request = input instanceof Request ? input : null;
		const url = new URL(request?.url ?? String(input), location.origin);
		const method = (init.method ?? request?.method ?? 'GET').toUpperCase();
		if (url.origin !== location.origin) return Response.error();
		// The app must not reload its own address while the frame moves on.
		if (leaving) return new Promise(() => {});
		if (url.pathname.startsWith('/api/')) {
			const text = init.body ?? (request && method !== 'GET' ? await request.text() : null);
			const body = typeof text === 'string' && text ? JSON.parse(text) : null;
			const result = await answer(method, url, body);
			if (result instanceof Response) return result;
			if (!result) return Response.json({ error: 'server_error' }, { status: 503 });
			return Response.json(result, { status: result.error ? result.status : 200 });
		}
		// The pages of the app: recorded once per language.
		const headers = new Headers(init.headers ?? request?.headers);
		if (headers.has('rsc')) {
			if (headers.has('next-router-prefetch')) return new Response(null, { status: 404 });
			if (url.pathname !== HOME && !url.pathname.startsWith(`${HOME}/`)) {
				outside(url.pathname + url.search.replace(/[?&]_rsc=[^&]*/, ''));
				return new Promise(() => {});
			}
			const page = url.pathname.slice(HOME.length + 1) || 'home';
			const response = await send(`${BASE}/${lang}/${page}.txt`);
			const flight = new Response(response.body, {
				status: response.status,
				headers: { 'content-type': 'text/x-component' },
			});
			return define(flight, 'url', { value: url.href });
		}
		return send(input, init);
	};
})();
