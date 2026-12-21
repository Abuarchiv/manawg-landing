import { type FullLocale, LANGUAGES } from '../lib/locale.ts';

/**
 * Rent share per room in cents: rent × (room + shared / n) / (Σ rooms + shared).
 * Areas in m², rounded to 0.1 m². Shares are rounded to cents, the remainder goes to the largest
 * fractional parts, so the sum always equals the rent exactly.
 */
export function rentShares(rentCent: number, rooms: number[], shared: number): number[] {
	const n = rooms.length;
	const z = rooms.map((m) => Math.round(m * 10));
	const g = Math.round(shared * 10);
	const denominator = (z.reduce((a, b) => a + b, 0) + g) * n;
	const numerators = z.map((m) => rentCent * (m * n + g));
	const shares = numerators.map((x) => (x - (x % denominator)) / denominator);
	const rest = numerators.map((x) => x % denominator);
	const remaining = rentCent - shares.reduce((a, b) => a + b, 0);
	const order = [...rest.keys()].sort((a, b) => (rest[b] ?? 0) - (rest[a] ?? 0) || a - b);
	for (const i of order.slice(0, remaining)) shares[i] = (shares[i] ?? 0) + 1;
	return shares;
}

/** Cents as euro text, e.g. 22500 becomes "225,00 €" (de) or "€225.00" (en). */
export const euro = (cent: number, locale: FullLocale = 'de'): string => {
	if (locale === 'de') {
		return `${new Intl.NumberFormat('de-DE', { minimumFractionDigits: 2 }).format(cent / 100)} €`;
	}
	const amount = new Intl.NumberFormat(LANGUAGES[locale].tag, { minimumFractionDigits: 2 }).format(
		Math.abs(cent) / 100,
	);
	return `${cent < 0 ? '-' : ''}€${amount}`;
};
