import type { CSSProperties, ReactNode } from 'react';

// A text split for core/reveal.ts: every letter or every word in its own span, numbered in --i. The spans are only
// drawn: screen readers, and whoever takes the text out of the document, get it whole from a copy before them that is
// not drawn. Spaces stay text, so the lines break where they did before; the non-breaking spaces and word joiners of
// typeset() stay inside their word.

export function Split({
	text,
	by,
	from = 0,
	spoken = true,
	of,
}: {
	text: string;
	by: 'letter' | 'word';
	/** Number of the first letter, when one title is split over several rows */
	from?: number;
	/** false where the element carries the whole text itself, as a title split over several rows does */
	spoken?: boolean;
	/** Letters of the whole title, when it is split over several rows */
	of?: number;
}) {
	let i = from;
	const parts = text.split(/([ \n\t]+)/).flatMap((piece, k): ReactNode[] => {
		if (!piece) return [];
		if (/^[ \n\t]+$/.test(piece)) return [piece];
		const units = by === 'word' ? [piece] : [...piece];
		return units.map((unit, u) => (
			<span key={`${k}-${u}`} style={{ '--i': i++ } as CSSProperties}>
				{unit}
			</span>
		));
	});
	return (
		<>
			{spoken && <span className="sr-only select-none">{text}</span>}
			<span aria-hidden="true" data-shown="" style={{ '--n': of ?? i - from } as CSSProperties}>
				{parts}
			</span>
		</>
	);
}

/** How many letters a text gives, to number the next row on. */
export const letters = (text: string) => [...text.replace(/[ \n\t]+/g, '')].length;
