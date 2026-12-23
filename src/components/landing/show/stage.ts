// How things are placed round the column: in the window as the eye sees it.

import { gaze, type Phone, type Pose, type Shot, type Vec3 } from './gl';
import { SCREENS } from './sheets';

export const TAU = Math.PI * 2;
/** Below this width to height the words stand above the column, not beside it (Show.module.css says the same). */
export const NARROW = 1.2;
export const clamp = (x: number) => Math.min(1, Math.max(0, x));
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
/** From 0 at a to 1 at b, with a soft start and a soft end. */
export const ease = (a: number, b: number, x: number) => {
	const t = clamp((x - a) / (b - a));
	return t * t * t * (t * (6 * t - 15) + 10);
};

/** The window as the things see it, and the way from there into the room. */
export interface Stage {
	/** A pose at x, y (-1 to 1 within the window) and so far from the eye, facing it. */
	over: (x: number, y: number, depth: number) => Pose & { frame: Float32Array };
	/** How large something this high has to be drawn at that depth to take this share of the height of the window. */
	tall: (share: number, height: number, depth: number) => number;
}
export function stage(shot: Omit<Shot, 'things'>, aspect: number): Stage {
	const { frame, eye } = gaze(shot);
	const half = Math.tan(shot.fov / 2);
	const over: Stage['over'] = (x, y, depth) => {
		const [u, v] = [
			(x - shot.shift[0]) * half * aspect * depth,
			(y - shot.shift[1]) * half * depth,
		];
		const at = eye.map(
			(e, i) =>
				e +
				(frame[i] as number) * u +
				(frame[3 + i] as number) * v -
				(frame[6 + i] as number) * depth,
		) as Vec3;
		return { at, frame };
	};
	return { over, tall: (share, height, depth) => (share * 2 * half * depth) / height };
}

// ---- the phone ----
const PX = 2.55 / 352.8; // one pixel of the app in units

/** A phone, a screen of 390 by 844 in a frame of 11, facing the eye. screen is where it stands in the row of screens:
 * between two whole numbers the next one is pushing in. */
export const phone = (
	pose: Pose,
	row: readonly (typeof SCREENS)[number][],
	screen: number,
): Phone => {
	const i = Math.min(row.length - 1, Math.max(0, Math.floor(screen)));
	const next = Math.min(row.length - 1, i + 1);
	return {
		kind: 'phone',
		w: 412 * PX,
		h: 866 * PX,
		r: 62 * PX,
		d: 0.3,
		screen: SCREENS.indexOf(row[i] as (typeof SCREENS)[number]),
		next: SCREENS.indexOf(row[next] as (typeof SCREENS)[number]),
		slide: ease(0, 1, screen - i),
		...pose,
	};
};
