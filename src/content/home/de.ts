import type { HomeCopy } from './types.ts';

// German copy of the home page.
export const de: HomeCopy = {
	meta: {
		title: 'Kostenlose WG-App: Ausgaben, Putzplan & Einkauf | ManaWG',
		description:
			'Die kostenlose, werbefreie WG-App auf Deutsch: Ausgaben teilen, Putzplan organisieren und gemeinsam einkaufen. Für eure WG im Browser, ohne App Store.',
		imageAlt:
			'Die WG-App, die mitzählt: der Titel in der Lichtung eines grün gestochenen Gartens mit Göttern, Haus und Schiff',
	},
	skip: 'Zum Inhalt springen',
	header: { cta: 'WG erstellen' },
	hero: {
		title: ['Die WG-App, ', 'die mitzählt'],
		sub: 'Ausgaben, Einkauf und Putzplan für eure WG. Kostenlos und ohne Werbung.',
		create: 'WG erstellen',
		next: 'Zum ersten Bild',
	},
	film: {
		lines: [
			'Eure alten Ausgaben kommen mit',
			'Jeder trägt seinen Teil',
			'Vier Götter zeigen die App',
			'Ein Haus für alle',
			'Auch Götter teilen sich die Küche',
			'So kommt ManaWG aufs Handy',
		],
		notes: [
			'ManaWG liest Ausgaben aus Splitwise, Splid und Settle Up als CSV ein.',
			'Ausgaben teilt ihr gleichmäßig, nach Anteilen oder nach Betrag. Aufgaben bekommt, wer gerade am wenigsten zu tun hat.',
		],
		statement:
			'ManaWG ist die App für eure WG. Sie hält fest, wer zahlt, wer einkauft und wer putzt. Dazu kommen Kalender, Pinnwand und Chat. Der Quellcode ist offen.',
		olympus:
			'Zeus zahlt das Olivenöl, Hera kauft den Käse, Dionysos vergisst das Altglas. Eintragen müsst ihr selbst. Am Monatsende steht fest, wer wem was schuldet.',
	},
	show: {
		facts: [
			{
				name: 'Die Ausgaben',
				text: 'Wer bezahlt hat, trägt es ein. ManaWG rechnet aus, wer wem wie viel schuldet, und bucht Fixkosten wie die Miete jeden Monat selbst.',
			},
			{
				name: 'Die Einkaufsliste',
				text: 'Alle in der WG schreiben mit. Was ihr oft kauft, schlägt ManaWG vor, und knappe Vorräte kommen von selbst dazu.',
			},
			{
				name: 'Der Putzplan',
				text: 'ManaWG zählt den Aufwand mit und gibt jede Aufgabe von selbst weiter. Wer abwesend ist, wird übersprungen.',
			},
			{
				name: 'Die Pinnwand',
				text: 'Hier stehen Bitten, Fragen und Ankündigungen, bis sie erledigt sind. Für alles andere habt ihr den Chat.',
			},
			{
				name: 'Der Kalender',
				text: 'Ihr seht Termine und Putzaufgaben, werdet am Vortag erinnert und könnt alles per iCal auf dem Handy abonnieren.',
			},
			{
				name: 'Die Abrechnung',
				text: 'Sie kommt zum Monatswechsel, auch per E-Mail. Ihr zahlt bar oder per Überweisung, und die App vermerkt den Ausgleich.',
			},
		],
		end: {
			name: 'Alles in einer App',
			text: 'ManaWG läuft im Browser auf jedem Handy. Die App ist kostenlos und ohne Werbung.',
		},
	},
	install: {
		lead: 'ManaWG braucht keinen App Store. Ihr öffnet app.manawg.com und legt die App auf den Startbildschirm.',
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
			'Wie kommen die anderen in die WG?',
			'Per Einladungslink. Eine Person erstellt die WG und schickt den Link. Die anderen melden sich mit Google oder per E-Mail-Code an und sind drin.',
		],
		[
			'Müssen wir etwas aus dem Store laden?',
			'Nein. ManaWG läuft im Browser unter app.manawg.com. Vom Startbildschirm öffnet ihr es wie jede andere App. Im App Store und im Play Store gibt es ManaWG derzeit nicht.',
		],
		[
			'Was kostet ManaWG?',
			'Nichts. ManaWG ist kostenlos, ohne Abo und ohne Werbung. Der Quellcode ist offen, und wer will, betreibt die App selbst.',
		],
		[
			'Wer putzt als Nächstes?',
			'Wer am wenigsten zu tun hat. ManaWG rechnet dabei nach Aufwand. Wer als abwesend eingetragen ist, wird übersprungen. Eine feste Reihenfolge gibt es nicht.',
		],
		[
			'Wie rechnen wir ab?',
			'Mit möglichst wenigen Zahlungen. Ihr tragt gemeinsame Ausgaben ein und verteilt sie auf die Beteiligten. ManaWG zeigt, wer wem wie viel schuldet, und schlägt vor, wie ihr das ausgleicht. Gezahlt wird außerhalb der App.',
		],
	],
	questions: {
		title: 'Fragt die Sphinx',
		short: [
			'Per Einladungslink.',
			'Nein.',
			'Nichts.',
			'Wer am wenigsten zu tun hat.',
			'Mit möglichst wenigen Zahlungen.',
		],
	},
	finale: { title: ['Zieht', 'ein'], create: 'WG erstellen', invite: 'WG beitreten' },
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
