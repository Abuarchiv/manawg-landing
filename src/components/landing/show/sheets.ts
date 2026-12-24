// Measured from the sheets in public/show.

/** The screens of the running app, three by three on a sheet. */
export const SCREENS = [
	'expenses',
	'recurring',
	'shopping',
	'chores',
	'pinboard',
	'chat',
	'calendar',
	'statement',
	'settled',
] as const;

/** The engravings: left, top, width and height as shares of the sheet, and the width by the height. */
export const ART = {
	statue: [0.67842, 0.00571, 0.30324, 0.65667, 0.62364],
	wolke: [0.00423, 0.00571, 0.66996, 0.6119, 1.4786],
	bank: [0.00423, 0.86667, 0.66996, 0.12619, 7.16981],
	knaeuel: [0.00423, 0.6219, 0.317, 0.2305, 1.8583],
} as const satisfies Record<string, readonly [number, number, number, number, number]>;
