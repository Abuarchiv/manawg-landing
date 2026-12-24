import type { CSSProperties } from 'react';
import s from './Film.module.css';
import { PLATES, type Plate, plate, plateSrcSet } from './plates';

/** A row of display type has room for so many letters; a language that needs more sets them smaller. */
export const fit = (letters: number, ...rows: string[]) =>
	({
		'--fit': Math.min(1, letters / Math.max(...rows.map((r) => r.trim().length))),
	}) as CSSProperties;

// The part every picture of the home page is set from: one engraving placed in a scene. It reads --p from drive.ts.

const vars = (o: Record<string, number>) => o as CSSProperties;

/** The line screen a plate is printed through: full ink behind, then lines that get finer towards the front, down
 *  to a hairline, and bare paper ahead. --front is moved one line at a time, so the lines stay where they are and
 *  swell. */
const SCREEN = (() => {
	const lines = 40;
	const at = (k: number, w = 0) => `calc(var(--front) + ${+(k + w).toFixed(3)} * var(--line))`;
	const stops = Array.from({ length: lines }, (_, k) => {
		const w = (1 - k / lines) ** 1.4;
		return `#000 ${at(k)} ${at(k, w)}, #0000 ${at(k, w)} ${at(k + 1)}`;
	});
	return `radial-gradient(circle at var(--from), #000 var(--front), ${stops.join(', ')})`;
})();
export const screen = { '--screen': SCREEN } as CSSProperties;

/** A picture of one transparent pixel: a window that does not show a picture fetches this instead of it. */
export const BLANK = 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';

/** Height of a scene in hundredths of its width; the part of it a narrow window looks at, and how many
 *  hundredths of the window width one hundredth of the scene measures there. */
export const scene = (h: number, focus = 50, narrow = 1.75) =>
	({ '--h': h, '--focus': focus, '--narrow': narrow }) as CSSProperties;

/**
 * One engraving inside a scene. Measures are hundredths of the scene width: w wide, x from the left, y from
 * the top. to and span make it a flyer: it travels to [x, y] within the part [from, length] of the pass. night is a plate
 * on a block of ink, printed the other way round. held is not yet fetched. narrow is how many times larger its scene is
 * set in a narrow window (Film.tsx, scene). print is printed through the line screen as the scroll brings it in.
 */
export function Art({
	name,
	w,
	x,
	y,
	to,
	span = [0, 1],
	held,
	night,
	print,
	narrow = 1.75,
}: {
	name: Plate;
	w: number;
	x: number;
	y: number;
	to?: readonly [number, number];
	span?: readonly [number, number];
	held?: boolean;
	night?: boolean;
	print?: boolean;
	narrow?: number;
}) {
	const [pw, ph] = PLATES[name];
	const cut = night ? '-n' : '';
	return (
		<img
			src={held ? undefined : plate(name, cut)}
			srcSet={held ? undefined : plateSrcSet(name, cut)}
			sizes={`(max-aspect-ratio: 4/5) ${Math.round(w * narrow)}vw, ${Math.round(w)}vw`}
			width={pw}
			height={ph}
			alt=""
			loading="lazy"
			decoding="async"
			draggable={false}
			data-art={name}
			className={[s.art, to && s.fly, print && s.print].filter(Boolean).join(' ')}
			style={{
				...vars(
					to
						? {
								'--w': w,
								'--x': x,
								'--y': y,
								'--dx': to[0] - x,
								'--dy': to[1] - y,
								'--a': span[0],
								'--d': span[1],
							}
						: { '--w': w, '--x': x, '--y': y },
				),
				...(print ? screen : undefined),
			}}
		/>
	);
}
