import type { HomeCopy } from './types.ts';

// German copy of the home page.
export const de: HomeCopy = {
	meta: {
		title: 'Kostenlose WG-App: Ausgaben, Putzplan & Einkauf | ManaWG',
		description:
			'Die kostenlose, werbefreie WG-App auf Deutsch: Ausgaben teilen, Putzplan organisieren und gemeinsam einkaufen. Für eure WG im Browser, ohne App Store.',
		imageAlt:
			'Die kostenlose WG-App: Titel und Knopf zwischen grünen Kupferstichen mit Haus, Figuren und Schiff',
	},
	skip: 'Zum Inhalt springen',
	header: { cta: 'WG erstellen' },
	hero: {
		title: ['Kostenlose ', 'WG-App'],
		sub: 'Ausgaben, Einkauf und Putzplan gemeinsam verwalten. Ohne Werbung, direkt im Browser.',
		create: 'WG erstellen',
		next: 'Zum nächsten Abschnitt',
	},
	android: {
		system: 'Für Android',
		install: 'App installieren',
		facts: 'Kostenlos, {size}\u00a0MB, ab Android\u00a07',
		download: 'App herunterladen',
		steps: [
			'Der Browser warnt vor der Datei. Tippt auf „Trotzdem herunterladen“.',
			'Tippt auf „Öffnen“. Ist die Meldung schon weg, wischt vom oberen Rand nach unten und tippt auf „manawg.apk“.',
			'Beim ersten Mal: Tippt auf „Einstellungen“ und schaltet „Dieser Quelle vertrauen“ ein.',
			'Tippt auf „Installieren“. Schlägt Google einen Scan vor, lasst ihn laufen und tippt danach noch einmal auf „Installieren“.',
		],
		ui: {
			anyway: 'Trotzdem herunterladen',
			open: 'Öffnen',
			allow: 'Dieser Quelle vertrauen',
			install: 'Installieren',
		},
		why: 'Android fragt bei jeder App nach, die nicht von Google Play kommt.',
		scan: 'Scannt den Code mit der Kamera eures Android-Handys.',
		more: 'Mehr zur Android-App',
		close: 'Schließen',
	},
	iphone: {
		system: 'Für iPhone',
		facts: 'Kostenlos, ohne App Store',
		open: 'ManaWG öffnen',
		steps: [
			'Öffnet ManaWG in Safari. Tippt in der Adresszeile auf das Menü und dann auf „Teilen“.',
			'Tippt auf „Mehr anzeigen“.',
			'Tippt auf „Zum Home-Bildschirm“.',
			'Tippt auf „Hinzufügen“. Danach öffnet ihr ManaWG wie jede andere App.',
		],
		ui: { share: 'Teilen', more: 'Mehr anzeigen', home: 'Zum Home-Bildschirm', add: 'Hinzufügen' },
		older:
			'Bei älterem iOS liegt „Teilen“ in der Leiste am unteren Rand: das Quadrat mit dem Pfeil.',
		scan: 'Scannt den Code mit der Kamera eures iPhones.',
	},
	film: {
		banquet: {
			title: 'So funktioniert ManaWG',
			text: 'Wer was bezahlt hat, was eingekauft werden muss und wer das Bad putzt, steht für alle an einem Ort.',
		},
		house: {
			title: 'Offener Quellcode',
			text: 'Ohne Abo, ohne Werbung, mit offenem Quellcode.',
		},
		ship: {
			title: 'Von Splitwise wechseln',
			text: 'Ladet eure Ausgaben aus Splitwise, Splid oder Settle Up als CSV-Datei hoch.',
		},
	},
	show: [
		{
			name: 'Ausgaben',
			text: 'Ihr tragt ein, wer bezahlt hat, auch bei der Miete, teilt gleich, nach Anteilen oder festen Beträgen, und ManaWG rechnet aus, wer wem wie viel schuldet.',
		},
		{
			name: 'Einkauf',
			text: 'Alle tragen ein und haken ab, knappe Vorräte kommen von selbst auf die Liste.',
		},
		{
			name: 'Putzplan',
			text: 'Die nächste Aufgabe bekommt, wer bisher am wenigsten gemacht hat.',
		},
		{
			name: 'Pinnwand',
			text: 'Fragen, Bitten und Ankündigungen an die ganze WG, dazu ein Chat.',
		},
		{
			name: 'Kalender',
			text: 'Termine und Putzaufgaben, auf Wunsch im Handykalender.',
		},
		{
			name: 'Bilanz',
			text: 'Am Monatsanfang alle Ausgaben des Vormonats, auch per E-Mail.',
		},
	],
	install: {
		title: 'Ohne App Store',
		lead: 'ManaWG läuft im Browser und lässt sich zum Startbildschirm hinzufügen.',
		ways: [
			{
				name: 'iPhone',
				steps: 'Über Safari auf den Home-Bildschirm, ohne App Store.',
			},
			{
				name: 'Android',
				steps: 'Als App zum Herunterladen, ohne Google Play. Für Android\u00a07 oder neuer.',
			},
			{
				name: 'Computer',
				steps:
					'Chrome und Edge: „Installieren“ in der Adressleiste. Safari: „Ablage“, „Zum Dock hinzufügen“.',
			},
		],
	},
	faq: [
		[
			'Wie melden wir uns an?',
			'Mit Google oder mit einem Code per E-Mail. Eingeladene melden sich über den Einladungslink an.',
		],
		[
			'Wie bezahlen wir unsere Schulden?',
			'Bar oder per Überweisung. ManaWG schlägt vor, wer wem wie viel zahlt, danach tragt ihr die Zahlung ein.',
		],
	],
	faqTitle: 'Häufige Fragen',
	finale: { title: ['Kostenlos für', 'eure WG'], create: 'WG erstellen', invite: 'WG beitreten' },
	footer: {
		copyright: '© 2026 ManaWG',
		languages: 'Sprache',
		product: 'Produkt',
		questions: 'Fragen',
		guides: 'Ratgeber',
		account: 'Konto',
		login: 'Anmelden',
		legal: 'Rechtliches',
		legalNotice: 'Impressum',
		privacy: 'Datenschutz',
		terms: 'AGB',
	},
	schema: {
		description:
			'Mit ManaWG teilt ihr Ausgaben, führt Einkaufsliste und Putzplan und plant im Kalender. Die App ist kostenlos und läuft im Browser.',
		featureList: ['Ausgaben teilen', 'Einkaufsliste', 'Putzplan', 'Pinnwand', 'Kalender', 'Chat'],
		browserRequirements: 'Aktueller Browser, installierbar als PWA',
	},
};
