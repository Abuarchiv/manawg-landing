/** Binds a trailing number to the word before it ("Woche 1"), so a narrow cell never wraps between them. */
export const glueNumber = (s: string) => s.replace(/(\S) (\d+)$/, '$1\u00a0$2');

/** Keeps what belongs together on one line in running text: "§ 551", "42,80 €", "12 m²", "E-Mail", "KI-Assistent". */
export const glue = (s: string) =>
	s
		.replace(/(§§?|Art\.|Abs\.|Nr\.) (?=\d)/g, '$1\u00a0')
		.replace(/(\d) (?=€|Euro\b|EUR\b|m²|%|Prozent\b)/g, '$1\u00a0')
		.replace(/\b(E|KI)-(?=[A-Z])/g, '$1-\u2060');
