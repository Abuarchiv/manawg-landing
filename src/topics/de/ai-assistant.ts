// German page on using ManaWG from AI assistants. English counterpart: ../en/ai-assistant.ts.
// Facts come from the README of the MCP server (github.com/Abuarchiv/manawg-mcp) and the app README.
import type { Topic } from '../types.ts';

export const AI_ASSISTANT_DE: Record<string, Topic> = {
	'ki-assistent': {
		link: 'ManaWG mit KI-Assistent',
		updated: '2026-12-28',
		published: '2026-12-11',
		title: 'WG-App mit KI-Assistent: Claude, ChatGPT, Cursor | ManaWG',
		description:
			'ManaWG lässt sich mit Claude, ChatGPT oder Cursor verbinden: Fälliges abfragen, Ausgaben buchen, Einkauf ergänzen. Per MCP und OAuth, ohne Schlüssel, jederzeit trennbar.',
		h1: 'ManaWG mit einem KI-Assistenten nutzen',
		intro:
			'Der ManaWG-MCP-Server verbindet einen KI-Assistenten wie Claude, ChatGPT oder Cursor mit eurer WG. Der Assistent arbeitet dann so, wie ihr es in der App tut: Er liest, was ansteht, bucht, was ihr gerade bezahlt habt, setzt Milch auf die Einkaufsliste und sagt euch, was ihr schuldet und wer euch noch etwas schuldet. Das Ganze ist freiwillig und aus, solange ihr nichts verbindet. Den gehosteten Server erreicht ihr unter https://mcp.manawg.com/mcp, ihr meldet euch mit eurem ManaWG-Konto an, es gibt keinen Schlüssel zu kopieren und nichts zu installieren.',
		sources: [
			['ManaWG MCP (GitHub)', 'https://github.com/Abuarchiv/manawg-mcp'],
			[
				'Alle Tools, Ressourcen und Prompts (GitHub, Englisch)',
				'https://github.com/Abuarchiv/manawg-mcp/blob/main/docs/tools.md',
			],
			['ManaWG-App-Repository (GitHub)', 'https://github.com/Abuarchiv/manawg'],
			[
				'MCP-Spezifikation: Autorisierung',
				'https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization',
			],
		],
		sections: [
			[
				'Was der Assistent kann',
				'Der Assistent handelt als euer Konto, in allen euren WGs und mit denselben Rechten wie in der App. Er kann alles lesen, was ihr seht, und Ausgaben, Fixkosten, Einkaufsliste, Vorräte, Putzplan, Pinnwand, Chat, Termine und Abwesenheiten anlegen und ändern. Auch Schulden gleicht er so aus, wie es die App tut.\nTypische Fragen: „Was steht diese Woche in der WG an?“, „Ich habe 42,80 € für Einkäufe bezahlt, teile es auf alle außer Jonas auf.“, „Was schulde ich, und wer schuldet mir noch etwas?“, „Setz Hafermilch und Spülmittel auf die Einkaufsliste.“, „Ich bin vom 12. bis 19. weg, nimm mich aus dem Putzplan.“, „Schreib eine freundliche Erinnerung für die offenen Beträge, aber schick sie nicht ab.“',
			],
			[
				'Was er nicht kann',
				'Eine WG löschen, euer Konto oder die Anmeldung ändern oder Geld bewegen kann der Assistent nicht. ManaWG bewegt nie Geld, Ausgleiche halten nur fest, was ihr einander gezahlt habt.\nVor 21 Aktionen fragt der Server euch im Assistenten um Bestätigung: Einträge löschen oder zurücknehmen, Zugänge widerrufen, jemanden ausziehen lassen, eine Einladung per E-Mail schicken, an eine Zahlung oder eine Aufgabe erinnern und einen Einkauf ankündigen. Gewöhnliche Einträge wie Chatnachrichten, Ausgaben oder Artikel auf der Einkaufsliste benachrichtigen die anderen wie in der App, ohne Rückfrage. Kann euer Client nicht nachfragen, bleiben diese Aktionen der App vorbehalten. Stellt ihr den Client so ein, dass er alles selbst genehmigt, gilt das auch hier. Lesende Werkzeuge sind als schreibgeschützt markiert, sodass Clients vor jedem anderen Aufruf nachfragen können.',
			],
			[
				'So verbindet ihr den Assistenten',
				'1. Legt bei Bedarf unter app.manawg.com ein Konto und eine WG an. Der Assistent kann nach der Anmeldung auch selbst eine WG anlegen.\n2. Tragt in eurem Client die Adresse https://mcp.manawg.com/mcp ein, wie die Tabelle zeigt.\n3. Der Client öffnet den Browser. Meldet euch bei ManaWG an und erlaubt den Assistenten auf der Zustimmungsseite.\n4. Fragt den Assistenten nach eurer WG, zum Beispiel was diese Woche ansteht.',
			],
			[
				'Anmeldung und Zustimmung',
				'Der Server nutzt OAuth 2.1, wie es die MCP-Spezifikation für Autorisierung beschreibt. Der Client registriert sich und startet die Anmeldung, die App zeigt eine Zustimmungsseite, und erst wenn ihr erlaubt, bekommt der Client ein Zugriffstoken. Die Anmeldung läuft über Supabase Auth, das auch die Anmeldung der App erledigt.\nDer MCP-Server speichert nichts. Er prüft jedes Token und reicht die Anfrage an die App weiter, die dieselben Mitgliedschaftsprüfungen anwendet wie für euer Handy. Geldbeträge laufen als ganze Zahlen in der kleinsten Einheit der Währung, beim Euro in Cent, wiederholt wird eine Schreibanfrage nur, wenn die App sie wiedererkennt und nichts doppelt bucht, und Fehler kommen als feste Fehlercodes zurück.',
			],
			[
				'Kontrolle behalten',
				'Jeden verbundenen Assistenten seht ihr in der App unter Einstellungen, Zugang, und dort trennt ihr ihn auch wieder. Ein getrennter Assistent hat keinen Zugriff mehr. Die Datenschutzerklärung beschreibt, was dabei verarbeitet wird und wer die Empfänger sind. Bedenkt, dass der Anbieter des Assistenten sieht, was dieser aus eurer WG liest.',
			],
			[
				'Selbst hosten und Quellcode',
				'Der MCP-Server ist Open Source unter Apache-2.0, im Repository Abuarchiv/manawg-mcp auf GitHub. Wer ManaWG selbst betreibt, lässt ihn lokal über stdio laufen, hinter einem API-Schlüssel über HTTP oder als eigenen OAuth-Server vor der eigenen Instanz, auch per Docker (ghcr.io/abuarchiv/manawg-mcp). Die App dazu beschreibt die Seite [Open-Source-WG-App](/open-source-wg-app). Insgesamt gibt es 90 Werkzeuge, 3 Ressourcen und 4 Prompts (Tagesüberblick, Einkaufsrunde, Zahlungserinnerung und Ausgleichsplan), die vollständige Liste steht in den Quellen.',
			],
		],
		tables: [
			{
				after: 'So verbindet ihr den Assistenten',
				title: 'Assistent mit ManaWG verbinden',
				header: ['Client', 'So fügt ihr ihn hinzu'],
				rows: [
					['Claude Code', 'claude mcp add --transport http manawg https://mcp.manawg.com/mcp'],
					[
						'Claude (Web, Desktop)',
						'claude.ai/customize/connectors, Add, Add custom connector, Adresse https://mcp.manawg.com/mcp, Anmeldung OAuth',
					],
					[
						'ChatGPT',
						'chatgpt.com/plugins, Plus-Knopf, Add custom MCP server, dann die Adresse und OAuth (laut OpenAI für Business, Enterprise und Edu, nur im Web)',
					],
					[
						'Cursor, VS Code, andere',
						'Einen Streamable-HTTP-Server mit der Adresse https://mcp.manawg.com/mcp hinzufügen',
					],
				],
				note: 'Angaben nach der README des ManaWG-MCP-Servers. Menünamen der Clients ändern sich, die Bezeichnungen stehen hier auf Englisch wie in den Clients.',
			},
		],
		faq: [
			[
				'Kann ich ManaWG mit Claude oder ChatGPT benutzen?',
				'Ja, über den ManaWG-MCP-Server unter https://mcp.manawg.com/mcp. Ihr tragt die Adresse in Claude, ChatGPT, Cursor oder einem anderen MCP-Client ein, meldet euch bei ManaWG an und erlaubt den Assistenten. Einen Schlüssel braucht ihr nicht.',
			],
			[
				'Kostet die Verbindung etwas?',
				'ManaWG berechnet nichts dafür. Was euer Assistent oder dessen Abo kostet, bestimmt der Anbieter des Assistenten.',
			],
			[
				'Kann der Assistent etwas löschen oder Geld überweisen?',
				'Einzelne Einträge kann er löschen, aber erst nach eurer Bestätigung. Geld überweisen kann er nicht, ManaWG bewegt nie Geld. Der Assistent kann eine WG nicht löschen und euer Konto nicht ändern.',
			],
			[
				'Wie trenne ich einen Assistenten wieder?',
				'In der App unter Einstellungen, Zugang. Dort steht jeder verbundene Assistent, und ihr trennt ihn mit einem Tipp.',
			],
			[
				'Funktioniert das auch mit einer selbst gehosteten ManaWG-Instanz?',
				'Ja. Der MCP-Server lässt sich selbst betreiben, lokal über stdio, mit API-Schlüssel über HTTP oder als eigener OAuth-Server vor eurer Instanz. Die Anleitung steht im Repository Abuarchiv/manawg-mcp.',
			],
		],
	},
};
