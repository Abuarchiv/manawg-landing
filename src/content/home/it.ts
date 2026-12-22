import type { HomeCopy } from './types.ts';

// Italian copy of the home page: voi form, casa for the shared flat, coinquilini for flatmates.
export const it: HomeCopy = {
	meta: {
		title: 'App gratis per coinquilini: spese, pulizie e spesa | ManaWG',
		description:
			'L’app gratuita e senza pubblicità per coinquilini: dividete le spese, organizzate il piano pulizie e fate la spesa insieme, dal browser.',
		imageAlt:
			'L’app che tiene i conti di casa: il titolo nella radura di un giardino inciso in verde, con dèi, una casa e una nave',
	},
	skip: 'Vai al contenuto',
	header: { cta: 'Crea una casa' },
	hero: {
		title: ['L’app che tiene ', 'i conti di casa'],
		sub: 'Spese, lista della spesa e piano pulizie per la vostra casa. Gratis e senza pubblicità.',
		create: 'Crea una casa',
		next: 'Alla prima immagine',
	},
	film: {
		lines: [
			'Le vecchie liste vengono con voi',
			'Ognuno porta la sua parte',
			'Quattro dèi mostrano l’app',
			'Una casa per tutti',
			'Anche gli dèi dividono la cucina',
			'Come portare ManaWG sul telefono',
		],
		notes: [
			'ManaWG importa le spese da Splitwise, Splid e Settle Up in formato CSV.',
			'Le spese si dividono in parti uguali, per quote o per importo. Il prossimo compito tocca a chi ha meno da fare.',
		],
		statement:
			'ManaWG è l’app per la vostra casa. Tiene il conto di chi paga, chi fa la spesa e chi pulisce. Ci sono anche calendario, bacheca e chat. Il codice sorgente è aperto.',
		olympus:
			'Zeus paga l’olio d’oliva, Era compra il formaggio, Dioniso si scorda di portare giù il vetro. Le spese però le segnate voi. A fine mese si sa chi deve cosa a chi.',
	},
	show: {
		facts: [
			{
				name: 'Le spese',
				text: 'Chi ha pagato inserisce la spesa. ManaWG calcola chi deve quanto a chi e registra ogni mese le spese fisse come l’affitto.',
			},
			{
				name: 'La lista della spesa',
				text: 'Ci scrive tutta la casa. ManaWG suggerisce quello che comprate spesso, e le scorte in esaurimento ci finiscono da sole.',
			},
			{
				name: 'Il piano pulizie',
				text: 'ManaWG tiene conto dell’impegno di ogni compito e lo passa da solo a chi tocca dopo. Chi è assente viene saltato.',
			},
			{
				name: 'La bacheca',
				text: 'Richieste, domande e avvisi restano qui finché non sono risolti. Per tutto il resto c’è la chat.',
			},
			{
				name: 'Il calendario',
				text: 'Vedete appuntamenti e pulizie, ricevete un promemoria il giorno prima e con iCal li avete nel calendario del telefono.',
			},
			{
				name: 'Il rendiconto',
				text: 'Arriva a ogni fine mese, anche per e-mail. Si paga in contanti o con bonifico, e l’app segna il conto come saldato.',
			},
		],
		end: {
			name: 'Tutto in un’app',
			text: 'ManaWG funziona nel browser di ogni telefono, gratis e senza pubblicità. L’app è disponibile solo in inglese, tedesco e spagnolo.',
		},
	},
	install: {
		lead: 'ManaWG non ha bisogno di uno store. Aprite app.manawg.com e mettete l’app nella schermata Home.',
		ways: [
			{
				name: 'iPhone',
				steps:
					'Aprite app.manawg.com in Safari. Toccate «Menu della pagina», poi «Condividi» e «Aggiungi alla schermata Home». Attivate «Apri come app web» e toccate «Aggiungi».',
			},
			{
				name: 'Android',
				steps:
					'Aprite app.manawg.com in Chrome. Toccate «Altro», poi «Installa e crea scorciatoia» (o «Installa») e seguite le istruzioni.',
			},
			{
				name: 'Computer',
				steps:
					'In Chrome e Edge cliccate su «Installa» nella barra degli indirizzi. In Safari scegliete «File» e «Aggiungi al Dock».',
			},
		],
		open: 'Apri ManaWG',
		scan: 'Oppure inquadrate il codice con il telefono',
		codeAlt: 'Codice QR: app.manawg.com',
	},
	faq: [
		[
			'Come entrano gli altri nella casa?',
			'Con un link d’invito. Uno di voi crea la casa e manda il link. Gli altri accedono con Google o con un codice ricevuto per e-mail e sono dentro.',
		],
		[
			'Dobbiamo scaricare qualcosa da uno store?',
			'No. ManaWG funziona nel browser su app.manawg.com. Dalla schermata Home si apre come qualsiasi altra app. Per ora non c’è né sull’App Store né su Google Play.',
		],
		[
			'Quanto costa ManaWG?',
			'Niente. ManaWG è gratis, senza abbonamento e senza pubblicità. Il codice sorgente è aperto e chi vuole può installarla su un proprio server. L’app è solo in inglese, tedesco e spagnolo.',
		],
		[
			'Chi pulisce la prossima volta?',
			'Chi ha meno da fare. ManaWG calcola in base all’impegno. Chi è segnato come assente viene saltato. Non esiste un ordine fisso.',
		],
		[
			'Come facciamo i conti?',
			'Con il minor numero di pagamenti. Inserite le spese comuni in euro e dividetele tra le persone coinvolte. ManaWG mostra chi deve quanto a chi e propone come pareggiare i conti. Si paga fuori dall’app.',
		],
	],
	questions: {
		title: 'Chiedete alla sfinge',
		short: [
			'Con un link d’invito.',
			'No.',
			'Niente.',
			'Chi ha meno da fare.',
			'Con il minor numero di pagamenti.',
		],
	},
	finale: { title: ['Entrate', 'in casa'], create: 'Crea una casa', invite: 'Entra in una casa' },
	footer: {
		copyright: '© 2026 ManaWG',
		languages: 'Lingua',
		product: 'Prodotto',
		questions: 'Domande',
		guides: 'Guide',
		account: 'Account',
		invite: 'Entra in una casa',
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
