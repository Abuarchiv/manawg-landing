import type { Topic } from '../types.ts';

/** Provider notice for comparison pages: not an independent ranking; evidence is in the linked sources, Without a cut-off date, the page shows t.updated. */
export const COMPARISON_NOTICE =
	'Dieser Vergleich wurde von ManaWG, dem Anbieter der hier vorgestellten WG-App, erstellt und ist keine unabhängige Rangliste. Aussagen zu anderen Anbietern stammen aus den verlinkten Quellen. Prüft den aktuellen Stand bei den Anbietern selbst.';

/** Rows and ManaWG column of the comparison tables; ManaWG cells are only backed by the app. */
export const COMPARISON_ROWS = [
	'Ausgaben teilen',
	'Putzplan',
	'Einkaufsliste',
	'Kalender',
	'Chat',
	'Währungen',
	'Preis',
];
export const MANAWG_CELLS = [
	'gleichmäßig, nach Anteilen oder mit eigenen Beträgen, Fixkosten, Monatsabrechnung',
	'mit fairer Verteilung, Abwesenheit und Erinnerung',
	'mit Vorräten',
	'mit Kalender-Abo',
	'Chat und Pinnwand',
	'Euro in der App, keine Umrechnung',
	'kostenlos, ohne Werbung',
];
/** Anything the page's sources do not support reads like this in the table. */
export const NOT_CHECKED = 'nicht geprüft';

/** Table of ManaWG against one provider; `cells` follows COMPARISON_ROWS, rows without a checked provider cell are left out. */
export function comparisonTable(
	provider: string,
	cells: string[],
	note: string,
): NonNullable<Topic['tables']>[number] {
	return {
		after: 'intro',
		title: `ManaWG und ${provider} im Vergleich`,
		header: ['Merkmal', 'ManaWG', provider],
		rows: COMPARISON_ROWS.map((row, i) => [
			row,
			MANAWG_CELLS[i] ?? NOT_CHECKED,
			cells[i] ?? NOT_CHECKED,
		]).filter((r) => r[2] !== NOT_CHECKED),
		note,
	};
}
