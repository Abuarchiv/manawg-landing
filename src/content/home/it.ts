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
		title: ['L’app gratuita ', 'per coinquilini'],
		sub: 'Gestite insieme spese, lista della spesa e pulizie. Senza pubblicità, direttamente nel browser.',
		create: 'Crea una casa',
		next: 'Vai alla sezione successiva',
	},
	film: {
		banquet: {
			title: 'Come funziona ManaWG',
			text: 'Una persona crea la casa e invia un link d’invito. Poi tutti vedono e modificano le stesse spese, la stessa lista della spesa e gli stessi compiti.',
		},
		house: {
			title: 'Dividere affitto e spese',
			text: 'In parti uguali, per quote o con importi fissi. Per esempio, la stanza più grande può pagare un affitto più alto.',
		},
		ship: {
			title: 'Importare spese da altre app',
			text: 'Esportate i vostri dati da Splitwise, Splid o Settle Up come file CSV e caricatelo in ManaWG.',
		},
	},
	show: [
		{
			name: 'Spese',
			text: 'Inserite chi ha pagato cosa. ManaWG calcola chi deve quanto a chi. Le spese fisse, come l’affitto, vengono aggiunte ogni mese.',
		},
		{
			name: 'Lista della spesa',
			text: 'Tutti possono aggiungere prodotti e spuntarli. Quando una scorta sta per finire, ManaWG la mette automaticamente in lista.',
		},
		{
			name: 'Piano pulizie',
			text: 'Ogni compito va automaticamente alla persona con meno lavoro. Chi è assente viene saltato.',
		},
		{
			name: 'Bacheca',
			text: 'Per domande, richieste e avvisi a tutta la casa. Per le conversazioni c’è la chat.',
		},
		{
			name: 'Calendario',
			text: 'Mostra appuntamenti e pulizie. L’app vi ricorda gli appuntamenti il giorno prima, e potete abbonarvi dal telefono tramite iCal.',
		},
		{
			name: 'Rendiconto mensile',
			text: 'A inizio mese ricevete un riepilogo di tutte le spese del mese precedente, anche per e-mail. I pagamenti li inserite nell’app.',
		},
	],
	install: {
		title: 'Installare ManaWG',
		lead: 'ManaWG funziona nel browser. Potete anche aggiungere l’app alla schermata Home, senza passare da uno store.',
		ways: [
			{
				name: 'iPhone',
				steps: 'Safari: «Menu della pagina», «Condividi», «Aggiungi alla schermata Home».',
			},
			{
				name: 'Android',
				steps: 'Chrome: «Altro», «Installa e crea scorciatoia», «Installa».',
			},
			{
				name: 'Computer',
				steps:
					'Chrome e Edge: «Installa» nella barra degli indirizzi. Safari: «File», «Aggiungi al Dock».',
			},
		],
		open: 'Apri ManaWG',
	},
	faq: [
		['Come si accede?', 'Con Google o con un codice per e-mail. Chi è invitato accede dal link.'],
		[
			'Quanto costa ManaWG?',
			'Niente, senza abbonamento né pubblicità. Il codice è pubblico e potete usare un vostro server. L’app è solo in inglese, tedesco e spagnolo.',
		],
		[
			'Come ci si rimborsa?',
			'In contanti o con bonifico. ManaWG propone chi paga quanto a chi, in euro, poi inserite il pagamento.',
		],
	],
	faqTitle: 'Domande frequenti',
	finale: { title: ['Iniziate', 'ora'], create: 'Crea una casa', invite: 'Entra in una casa' },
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
