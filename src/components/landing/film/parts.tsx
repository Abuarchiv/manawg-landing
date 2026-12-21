import type { CSSProperties } from 'react';
import s from './Film.module.css';
import { PLATES, type Plate } from './plates';

/** A row of display type has room for so many letters; a language that needs more sets them smaller. */
export const fit = (letters: number, ...rows: string[]) =>
	({
		'--fit': Math.min(1, letters / Math.max(...rows.map((r) => r.trim().length))),
	}) as CSSProperties;

// The parts every picture of the home page is set from: one engraving placed in a scene and a line whose
// letters appear one after the other. Both read --p from drive.ts.

const vars = (o: Record<string, number | undefined>) => o as CSSProperties;

/** A picture of one transparent pixel: a window that does not show a picture fetches this instead of it. */
export const BLANK = 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';

/** The address of a picture: its file, and the hash of that file, so that a reprint is fetched again. */
export const plate = (name: Plate, cut = '') => `/film/${name}${cut}.avif?v=${PLATES[name][2]}`;

/**
 * One engraving inside a scene. Measures are hundredths of the scene width: w wide, x from the left, y from
 * the top. k lets it lag behind the page (or run ahead of it, negative) by that much over the whole pass.
 * to, turn and span make it a flyer: it travels to [x, y] while it turns from one angle to the other, within
 * the part [from, length] of the pass. flip mirrors it; wide shows it in wide windows only, where the margins
 * it stands in exist. night is a plate on a block of ink, printed the other way round. soon is fetched ahead of
 * its use, held not yet fetched at all. narrow is how many times larger its scene is set in a narrow window (Film.tsx, scene).
 */
export function Art({
	name,
	w,
	x,
	y,
	k,
	to,
	turn = [0, 0],
	span = [0, 1],
	soon,
	held,
	flip,
	wide,
	night,
	narrow = 1.75,
}: {
	name: Plate;
	w: number;
	x: number;
	y: number;
	k?: number;
	to?: readonly [number, number];
	turn?: readonly [number, number];
	span?: readonly [number, number];
	soon?: boolean;
	held?: boolean;
	flip?: boolean;
	wide?: boolean;
	night?: boolean;
	narrow?: number;
}) {
	const [pw, ph] = PLATES[name];
	const cut = night ? '-n' : '';
	return (
		<img
			src={held ? undefined : plate(name, cut)}
			srcSet={
				held
					? undefined
					: `${plate(name, `${cut}-s`)} ${Math.round(pw / 2)}w, ${plate(name, cut)} ${pw}w`
			}
			sizes={`(max-aspect-ratio: 4/5) ${Math.round(w * narrow)}vw, ${Math.round(w)}vw`}
			width={pw}
			height={ph}
			alt=""
			loading={soon ? 'eager' : 'lazy'}
			decoding="async"
			draggable={false}
			data-art={name}
			className={`${s.art} ${to ? s.fly : k ? s.drift : ''} ${flip ? s.flip : ''} ${wide ? s.wide : ''}`}
			style={vars(
				to
					? {
							'--w': w,
							'--x': x,
							'--y': y,
							'--dx': to[0] - x,
							'--dy': to[1] - y,
							'--r0': turn[0],
							'--r1': turn[1],
							'--a': span[0],
							'--d': span[1],
						}
					: { '--w': w, '--x': x, '--y': y, '--k': k },
			)}
		/>
	);
}

/** A line whose letters appear one after the other while --p runs from 0 to 1. from continues a count. */
export function Type({ text, from = 0, of }: { text: string; from?: number; of?: number }) {
	let n = from;
	const words = text.trim().split(' ');
	return (
		<span aria-hidden="true" style={vars({ '--n': of ?? text.replace(/ /g, '').length })}>
			{words.map((word, w) => (
				<span key={`${w}${word}`} className={s.word}>
					{[...word].map((ch) => {
						const i = n++;
						return (
							<span key={i} className={s.letter} style={vars({ '--i': i })}>
								{ch}
							</span>
						);
					})}
					{w < words.length - 1 ? ' ' : ''}
				</span>
			))}
		</span>
	);
}

/** A paragraph whose words fill with ink one after the other while --p runs from 0 to 1. */
export function Words({ text }: { text: string }) {
	const words = text.trim().split(' ');
	return (
		<span style={vars({ '--n': words.length })}>
			{words.map((word, i) => (
				<span key={`${i}${word}`} className={s.ink} style={vars({ '--i': i })}>
					{word}
					{i < words.length - 1 ? ' ' : ''}
				</span>
			))}
		</span>
	);
}
