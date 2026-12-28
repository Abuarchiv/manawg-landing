import type { ReactNode } from 'react';
import s from './Apps.module.css';

/** A line of text in a picture, only hinted at, and the place to tap, written out. */
export const Bar = ({ w }: { w: string }) => <i className={s.bar} style={{ width: w }} />;
export const Tap = ({ children }: { children: ReactNode }) => <b className={s.tap}>{children}</b>;

/**
 * What the phone asks on the way to the app, one picture for each step. The pictures repeat the windows of the system
 * in outline; only the place to tap is written out, in the words of the system.
 */
export function Steps({
	steps,
	pictures,
	note,
}: {
	steps: readonly string[];
	pictures: readonly ReactNode[];
	note: string;
}) {
	return (
		<>
			<ol className={s.steps}>
				{steps.map((step, k) => (
					<li key={step}>
						<p>{step}</p>
						<div className={s.picture} aria-hidden="true">
							{pictures[k]}
						</div>
					</li>
				))}
			</ol>
			<p className={s.why}>{note}</p>
		</>
	);
}
