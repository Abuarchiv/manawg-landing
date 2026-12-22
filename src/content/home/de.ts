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
			text: 'Eine Person erstellt die WG und verschickt einen Einladungslink. Danach sehen und bearbeiten alle dieselben Ausgaben, Einkäufe und Aufgaben.',
		},
		house: {
			title: 'Miete und Kosten aufteilen',
			text: 'Gleichmäßig, nach Anteilen oder mit festen Beträgen. So zahlt zum Beispiel das größere Zimmer mehr Miete.',
		},
		ship: {
			title: 'Ausgaben aus anderen Apps importieren',
			text: 'Exportiert eure Daten aus Splitwise, Splid oder Settle Up als CSV-Datei und ladet sie in ManaWG hoch.',
		},
	},
	show: [
		{
			name: 'Ausgaben',
			text: 'Tragt ein, wer was bezahlt hat. ManaWG berechnet, wer wem wie viel schuldet. Fixkosten wie die Miete bucht die App jeden Monat.',
		},
		{
			name: 'Einkaufsliste',
			text: 'Alle können Artikel eintragen und abhaken. Geht ein Vorrat zur Neige, setzt ManaWG ihn automatisch auf die Liste.',
		},
		{
			name: 'Putzplan',
			text: 'Jede Aufgabe geht automatisch an die Person mit der wenigsten Arbeit. Wer abwesend ist, wird übersprungen.',
		},
		{
			name: 'Pinnwand',
			text: 'Für Fragen, Bitten und Ankündigungen an die ganze WG. Für Gespräche gibt es den Chat.',
		},
		{
			name: 'Kalender',
			text: 'Zeigt Termine und Putzaufgaben. An Termine erinnert euch die App am Vortag, und ihr könnt sie per iCal auf dem Handy abonnieren.',
		},
		{
			name: 'Monatsabrechnung',
			text: 'Am Monatsanfang bekommt ihr eine Übersicht aller Ausgaben des Vormonats, auch per E-Mail. Zahlungen tragt ihr in der App ein.',
		},
	],
	install: {
		title: 'ManaWG installieren',
		lead: 'ManaWG läuft im Browser. Ihr könnt die App auch zum Startbildschirm hinzufügen, ohne App Store.',
		ways: [
			{
				name: 'iPhone',
				steps:
					'Öffnet app.manawg.com in Safari. Tippt im Seitenmenü auf „Teilen“, dann auf „Mehr anzeigen“ und „Zum Home-Bildschirm“.',
			},
			{
				name: 'Android',
				steps:
					'Öffnet app.manawg.com in Chrome. Tippt im Menü auf „Installieren und Verknüpfung erstellen“ und bestätigt mit „Installieren“.',
			},
			{
				name: 'Computer',
				steps:
					'In Chrome und Edge klickt ihr in der Adressleiste auf „Installieren“. In Safari wählt ihr „Ablage“ und „Zum Dock hinzufügen“.',
			},
		],
		open: 'ManaWG öffnen',
		scan: 'Oder mit dem Handy scannen',
		codeAlt: 'QR-Code: app.manawg.com',
	},
	faq: [
		[
			'Wie melden wir uns an?',
			'Mit Google oder mit einem Code, den ihr per E-Mail bekommt. Wer eingeladen ist, öffnet den Einladungslink und meldet sich dort an.',
		],
		[
			'Was kostet ManaWG?',
			'ManaWG ist kostenlos, ohne Abo und ohne Werbung. Der Quellcode ist öffentlich, und ihr könnt die App auch auf einem eigenen Server betreiben.',
		],
		[
			'Wie bezahlen wir unsere Schulden?',
			'Bar oder per Überweisung, außerhalb der App. ManaWG schlägt vor, wer wem wie viel zahlt, mit möglichst wenigen Zahlungen. Danach tragt ihr die Zahlung in der App ein.',
		],
	],
	faqTitle: 'Häufige Fragen',
	finale: { title: ['Jetzt', 'starten'], create: 'WG erstellen', invite: 'WG beitreten' },
	footer: {
		copyright: '© 2026 ManaWG',
		languages: 'Sprache',
		product: 'Produkt',
		questions: 'Fragen',
		guides: 'Ratgeber',
		account: 'Konto',
		invite: 'WG beitreten',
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
