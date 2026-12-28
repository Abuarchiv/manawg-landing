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
		link: 'Installa l’app per Android',
		started: 'Il download è iniziato. Poi aprite il file e toccate «Installa».',
		help: 'Istruzioni',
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
				steps: 'Safari: «Menu della pagina», «Condividi», «Aggiungi alla schermata Home».',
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
