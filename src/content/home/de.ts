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
		title: ['Die kostenlose ', 'WG-App'],
		sub: 'Ausgaben, Einkauf und Putzplan gemeinsam verwalten. Ohne Werbung, direkt im Browser.',
		create: 'WG erstellen',
		next: 'Zum nächsten Abschnitt',
	},
	film: {
		banquet: {
			title: 'So funktioniert ManaWG',
			text: 'Wer was bezahlt hat, was eingekauft werden muss und wer das Bad putzt, steht für alle an einem Ort. Eine Person erstellt die WG und schickt den anderen einen Link.',
		},
		house: {
			title: 'Kostenlos und offen',
			text: 'ManaWG kostet nichts, ohne Abo und ohne Werbung. Der Quellcode ist öffentlich, ihr könnt die App auch auf einem eigenen Server betreiben.',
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
			name: 'Einkaufsliste',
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
			name: 'Abrechnung',
			text: 'Am Monatsanfang alle Ausgaben des Vormonats, auch per E-Mail.',
		},
	],
	install: {
		title: 'Ohne App Store',
		lead: 'ManaWG läuft im Browser und lässt sich zum Startbildschirm hinzufügen.',
		ways: [
			{
				name: 'iPhone',
				steps: 'Safari: Seitenmenü, „Teilen“, „Mehr anzeigen“, „Zum Home-Bildschirm“.',
			},
			{
				name: 'Android',
				steps: 'Chrome: Menü, „Installieren und Verknüpfung erstellen“, „Installieren“.',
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
