import { ANDROID_APP } from '../../content/android-app.ts';
import type { Topic } from '../types.ts';

const { version, sha256 } = ANDROID_APP;
const size = `${ANDROID_APP.sizeMb.toLocaleString('de-DE')}\u00a0MB`;

export const ANDROID_DE: Record<string, Topic> = {
	android: {
		link: 'Android-App',
		updated: '2026-12-28',
		published: '2026-12-27',
		title: 'ManaWG-App für Android: APK kostenlos herunterladen',
		description:
			'ManaWG als Android-App: APK von manawg.com herunterladen und in vier Schritten installieren. Kostenlos, ohne Werbung, Open Source, ab Android 7.',
		h1: 'ManaWG als App für Android',
		download: {
			label: 'App herunterladen',
			note: `Version ${version}, ${size}, für Android 7 oder neuer`,
		},
		intro:
			'Mit der Android-App habt ihr Einkauf, Putzplan und Ausgaben eurer WG als eigene App auf dem Handy. Sie ist kostenlos, ohne Werbung und [Open Source](https://github.com/Abuarchiv/manawg). Ihr ladet sie hier als Datei, bei Google Play gibt es sie nicht. Installieren muss niemand etwas: ManaWG läuft weiterhin im Browser unter app.manawg.com, mit demselben Konto und denselben Daten.',
		sections: [
			[
				'So installiert ihr die App',
				'1. Öffnet diese Seite auf dem Android-Handy und tippt auf „App herunterladen“. Der Browser warnt vor der Datei, weil sie nicht von Google Play kommt. Tippt auf „Trotzdem herunterladen“.\n2. Tippt auf „Öffnen“. Ist die Meldung schon weg, wischt vom oberen Rand nach unten und tippt auf „manawg.apk“.\n3. Beim ersten Mal: Tippt auf „Einstellungen“ und schaltet „Dieser Quelle vertrauen“ ein.\n4. Tippt auf „Installieren“. Schlägt Google einen Scan vor, lasst ihn laufen und tippt danach noch einmal auf „Installieren“.',
			],
			[
				'So kommt ihr an neue Versionen',
				'Die App aktualisiert sich nicht von selbst. Ladet die neue Datei auf dieser Seite herunter und installiert sie über die vorhandene App. Eure Daten bleiben erhalten, denn sie liegen in eurem Konto.',
			],
			[
				'Was die App kann',
				'In der App: WG erstellen oder beitreten, Startseite, Einkauf, Putzplan, Ausgaben, Ausgleich und Mitglieder.\nIm Browser: Chat, Pinnwand, Kalender und Vorräte. Die App öffnet sie dort.\nMitteilungen: zu Aufgaben, Einkauf, Ausgaben und neuen Leuten in der WG. Den Schalter findet ihr unter „WG und Konto“.\nAnmeldung: mit einem Code per E-Mail oder mit Passwort. Einen Google-Knopf hat die App nicht. Wer sich sonst mit Google anmeldet, lässt sich den Code an dieselbe Adresse schicken.',
			],
		],
		faq: [
			[
				'Wie nutze ich ManaWG auf dem iPhone?',
				'Im Browser unter app.manawg.com. Dort könnt ihr ManaWG auch auf den Home-Bildschirm legen, die Schritte stehen unter [WG-App](/wg-app).',
			],
			[
				'Wie prüfe ich, ob die Datei unverändert ist?',
				`Berechnet die SHA-256-Prüfsumme der heruntergeladenen Datei. Für Version ${version} (${size}) muss sie so lauten: \`${sha256}\``,
			],
		],
	},
};
