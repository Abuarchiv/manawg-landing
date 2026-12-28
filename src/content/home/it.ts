import type { HomeCopy } from './types.ts';

// Italian copy of the home page: voi form, casa for the shared flat, coinquilini for flatmates.
export const it: HomeCopy = {
	meta: {
		title: 'App gratis per coinquilini: spese, pulizie e spesa | ManaWG',
		description:
			'L’app gratuita e senza pubblicità per coinquilini: dividete le spese, organizzate il piano pulizie e fate la spesa insieme, dal browser.',
		imageAlt:
			'L’app gratuita per coinquilini: titolo e pulsante tra incisioni verdi di una casa, figure e una nave',
	},
	skip: 'Vai al contenuto',
	header: { cta: 'Crea una casa' },
	hero: {
		title: ['App gratuita ', 'per coinquilini'],
		sub: 'Gestite insieme spese, lista della spesa e pulizie. Senza pubblicità, direttamente nel browser.',
		create: 'Crea una casa',
		next: 'Vai alla sezione successiva',
	},
	android: {
		system: 'Per Android',
		install: 'Installa l’app',
		facts: 'Gratis, {size}\u00a0MB, da Android\u00a07 in poi',
		download: 'Scarica l’app',
		steps: [
			'Il browser vi avvisa sul file. Toccate «Scarica comunque».',
			'Toccate «Apri». Se il messaggio è già sparito, scorrete verso il basso dal bordo superiore e toccate «manawg.apk».',
			'La prima volta: toccate «Impostazioni» e attivate «Consenti da questa origine».',
			'Toccate «Installa». Se Google propone una scansione, lasciatela finire e toccate di nuovo «Installa».',
		],
		ui: {
			anyway: 'Scarica comunque',
			open: 'Apri',
			allow: 'Consenti da questa origine',
			install: 'Installa',
		},
		why: 'Android lo chiede per ogni app che non arriva da Google Play.',
		scan: 'Scansionate il codice con la fotocamera del vostro telefono Android.',
		more: 'Altro sull’app per Android',
		close: 'Chiudi',
	},
	iphone: {
		system: 'Per iPhone',
		facts: 'Gratis, senza App Store',
		open: 'Apri ManaWG',
		steps: [
			'Aprite ManaWG in Safari. Toccate il menu nella barra degli indirizzi, poi «Condividi».',
			'Toccate «Visualizza altro».',
			'Toccate «Aggiungi alla schermata Home».',
			'Toccate «Aggiungi». Da quel momento ManaWG si apre come qualsiasi altra app.',
		],
		ui: {
			share: 'Condividi',
			more: 'Visualizza altro',
			home: 'Aggiungi alla schermata Home',
			add: 'Aggiungi',
		},
		older:
			'Nelle versioni precedenti di iOS «Condividi» è nella barra in basso: il quadrato con la freccia.',
		scan: 'Scansionate il codice con la fotocamera del vostro iPhone.',
	},
	film: {
		banquet: {
			title: 'Come funziona ManaWG',
			text: 'Chi ha pagato cosa, cosa c’è da comprare e chi pulisce il bagno, tutto in un unico posto per tutti.',
		},
		house: {
			title: 'Codice aperto',
			text: 'Senza abbonamento, senza pubblicità, con codice aperto.',
		},
		ship: {
			title: 'Lasciare Splitwise',
			text: 'Caricate le spese da Splitwise, Splid o Settle Up come file CSV.',
		},
	},
	show: [
		{
			name: 'Spese',
			text: 'Inserite chi ha pagato, affitto compreso, dividete in parti uguali, per quote o con importi fissi, e ManaWG calcola chi deve quanto a chi.',
		},
		{
			name: 'Lista della spesa',
			text: 'Tutti aggiungono e spuntano, e le scorte quasi finite entrano in lista da sole.',
		},
		{
			name: 'Piano pulizie',
			text: 'Il prossimo compito va a chi finora ha fatto di meno.',
		},
		{
			name: 'Bacheca',
			text: 'Domande, richieste e avvisi a tutta la casa, e in più una chat.',
		},
		{
			name: 'Calendario',
			text: 'Appuntamenti e pulizie, se volete anche nel calendario del telefono.',
		},
		{
			name: 'Riepilogo',
			text: 'A inizio mese, tutte le spese del mese precedente, anche per e-mail.',
		},
	],
	install: {
		title: 'Senza App Store',
		lead: 'ManaWG funziona nel browser e si aggiunge alla schermata Home.',
		ways: [
			{
				name: 'iPhone',
				steps: 'Da Safari alla schermata Home, senza App Store.',
			},
			{
				name: 'Android',
				steps:
					'App da scaricare da questo sito, senza Google Play. Per Android\u00a07 o versioni successive.',
			},
			{
				name: 'Computer',
				steps:
					'Chrome e Edge: «Installa» nella barra degli indirizzi. Safari: «File», «Aggiungi al Dock».',
			},
		],
	},
	faq: [
		['Come si accede?', 'Con Google o con un codice per e-mail. Chi è invitato accede dal link.'],
		[
			'Come ci si rimborsa?',
			'In contanti o con bonifico. ManaWG propone chi paga quanto a chi, poi inserite il pagamento.',
		],
	],
	faqTitle: 'Domande frequenti',
	finale: {
		title: ['Gratis per', 'la casa'],
		create: 'Crea una casa',
		invite: 'Entra in una casa',
	},
	footer: {
		copyright: '© 2026 ManaWG',
		languages: 'Lingua',
		product: 'Prodotto',
		questions: 'Domande',
		guides: 'Guide',
		account: 'Account',
		login: 'Accedi',
		legal: 'Informazioni legali',
		legalNotice: 'Note legali',
		privacy: 'Informativa sulla privacy',
		terms: 'Termini e condizioni',
	},
	schema: {
		description:
			'Con ManaWG dividete le spese, tenete la lista della spesa e il piano pulizie e organizzate tutto nel calendario. L’app è gratuita e funziona nel browser.',
		featureList: [
			'Dividere le spese',
			'Lista della spesa',
			'Piano pulizie',
			'Bacheca',
			'Calendario',
			'Chat',
		],
		browserRequirements: 'Browser aggiornato, installabile come PWA',
	},
};
