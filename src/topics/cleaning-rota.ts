/**
 * Round-robin rotation: in week w, person (a - w) mod n takes task a.
 * Every week each person moves on by one task. With more tasks than people,
 * a person carries several tasks per week; with more people, someone has the week off.
 */
export function cleaningRota(
	names: string[],
	tasks: string[],
	weeks = names.length,
	weekLabel = 'Woche',
) {
	const n = names.length;
	return {
		header: [weekLabel, ...tasks],
		rows: Array.from({ length: weeks }, (_, w) => [
			`${weekLabel} ${w + 1}`,
			...tasks.map((_, a) => names[(((a - w) % n) + n) % n] ?? ''),
		]),
	};
}

/**
 * Table as CSV (separator `sep`, semicolon by default; CRLF, BOM first), shared by the generator and
 * the download. A name that starts like a formula gets an apostrophe, so a spreadsheet reads it as text.
 */
export function tableToCsv(header: string[], rows: string[][], sep = ';'): string {
	const field = (raw: string): string => {
		const value = /^[=+\-@\t]/.test(raw) ? `'${raw}` : raw;
		return value.includes(sep) || /["\r\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value;
	};
	return `\uFEFF${[header, ...rows].map((row) => row.map(field).join(sep)).join('\r\n')}\r\n`;
}
