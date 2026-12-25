// What passes by on the way down: what the one phone shows at which place, and the engravings that are set as plates.

import type { Plate, Pose, Relief } from './gl';
import { ART, type SCREENS } from './sheets';

export type Figure = keyof typeof ART;
export const plate = (name: Figure, w: number, pose: Pose): Plate => {
	const [l, t, width, height, ratio] = ART[name];
	return { kind: 'plate', w, h: w / ratio, art: [l, t, width, height], ...pose };
};
/** The statue, carved in the round and as large as the plate of her would be. */
export const statue = (w: number, pose: Pose): Relief => {
	const [l, t, width, height, ratio] = ART.statue;
	return { kind: 'relief', w, h: w / ratio, art: [l, t, width, height], ...pose };
};

/** The screens of the phone in their order, and from which place of the way on each one is shown. */
export const ROW: readonly (typeof SCREENS)[number][] = [
	'expenses',
	'recurring',
	'shopping',
	'chores',
	'pinboard',
	'chat',
	'calendar',
	'statement',
];
const FROM = [0.12, 0.5, 1.5, 2.5, 3.08, 3.5, 4.5];
/** Where in the row the phone should stand at the place q. */
export const screenAt = (q: number) => FROM.filter((from) => q >= from).length;
