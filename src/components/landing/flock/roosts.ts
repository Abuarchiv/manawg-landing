// Where the flock is at home along the page: for every stretch of it three places in the empty sky and the margins of
// the pictures, as shares of the window's width and height. Each holds a third of the birds. Between two entries the
// places move with the scroll; OUT takes the flock out of the window, where a scene needs the room.

/** A block of the page, the share of its height at the middle of the window, and the three places then. */
export type Roost = readonly [
	selector: string,
	at: number,
	a: readonly [number, number],
	b: readonly [number, number],
	c: readonly [number, number],
];

const OUT = [
	[-0.2, 0.18],
	[1.2, 0.1],
	[0.4, -0.3],
] as const;

export const WIDE: readonly Roost[] = [
	// the white round the title, under the victory and beside the arrow
	['#film', 0.5, [0.32, 0.36], [0.67, 0.5], [0.34, 0.74]],
	// the sky over the ship
	['#bild-1', 0.3, [0.56, 0.3], [0.7, 0.44], [0.34, 0.4]],
	['#bild-1', 0.6, [0.45, 0.3], [0.68, 0.2], [0.16, 0.34]],
	// the ship has risen: beside it, not across it
	['#bild-1', 0.92, [0.1, 0.24], [0.93, 0.34], [0.14, 0.46]],
	// over the procession, paper on ink
	['#bild-2', 0.45, [0.55, 0.3], [0.74, 0.4], [0.4, 0.42]],
	['#bild-2', 0.9, [0.6, 0.2], [0.84, 0.3], [0.3, 0.3]],
	// the clouds round the statue; then the column has the stage to itself
	['#bild-3', 0.03, [0.28, 0.42], [0.72, 0.26], [0.3, 0.7]],
	['#bild-3', 0.12, ...OUT],
	// the house goes dark: they are gone to roost
	['#bild-4', 0, ...OUT],
	['#bild-4', 0.72, ...OUT],
	// beside the words in the night
	['#bild-4', 0.95, [0.86, 0.22], [0.8, 0.7], [0.93, 0.45]],
	// between the chariot and the table of the gods
	['#bild-5', 0.3, [0.68, 0.24], [0.45, 0.4], [0.86, 0.46]],
	['#bild-5', 0.65, [0.6, 0.2], [0.3, 0.28], [0.9, 0.3]],
	// the sky over the winged sandal
	['#handy', 0.45, [0.55, 0.2], [0.74, 0.15], [0.44, 0.4]],
	// beside the sphinx
	['#fragen', 0.08, [0.56, 0.22], [0.44, 0.34], [0.93, 0.6]],
	// the rows of questions fill the window: they keep to its edges
	['#fragen', 0.6, [0.99, 0.2], [0.01, 0.42], [0.97, 0.72]],
	['#fragen', 0.95, [0.99, 0.3], [0.01, 0.55], [0.95, 0.85]],
	// up into the chart
	['#bild-6', 0.25, [0.12, 0.34], [0.88, 0.3], [0.84, 0.66]],
	['#bild-6', 0.7, [0.11, 0.22], [0.89, 0.26], [0.16, 0.6]],
];

export const NARROW: readonly Roost[] = [
	['#film', 0.5, [0.1, 0.44], [0.9, 0.4], [0.82, 0.1]],
	['#bild-1', 0.4, [0.18, 0.38], [0.78, 0.34], [0.5, 0.45]],
	['#bild-2', 0.5, [0.25, 0.42], [0.8, 0.5], [0.6, 0.36]],
	['#bild-3', 0.03, [0.14, 0.38], [0.86, 0.3], [0.8, 0.6]],
	['#bild-3', 0.14, ...OUT],
	['#bild-4', 0, ...OUT],
	['#bild-4', 0.75, ...OUT],
	['#bild-4', 0.96, [0.9, 0.18], [0.1, 0.8], [0.85, 0.85]],
	['#bild-5', 0.4, [0.75, 0.28], [0.25, 0.4], [0.6, 0.45]],
	['#handy', 0.25, [0.8, 0.22], [0.2, 0.3], [0.62, 0.36]],
	['#handy', 0.75, [0.92, 0.3], [0.08, 0.5], [0.9, 0.7]],
	['#fragen', 0.12, [0.85, 0.22], [0.14, 0.14], [0.9, 0.55]],
	['#fragen', 0.6, [1, 0.3], [0, 0.55], [0.98, 0.75]],
	['#fragen', 0.95, [1, 0.3], [0, 0.55], [0.98, 0.75]],
	['#bild-6', 0.2, [0.2, 0.3], [0.8, 0.34], [0.5, 0.2]],
	['#bild-6', 0.7, [0.14, 0.18], [0.86, 0.24], [0.5, 0.08]],
];

/** Faces in the plates, which no bird flies before: middle and radius as shares of the picture's width and height (the
 *  radius of its width). */
export const FACES: Partial<Record<string, readonly (readonly [number, number, number])[]>> = {
	// the sun of the opening
	'opening-3': [[0.5, 0.48, 0.36]],
	nike: [[0.59, 0.22, 0.09]],
	ship: [
		[0.45, 0.08, 0.06],
		[0.86, 0.5, 0.06],
	],
	wind: [[0.61, 0.27, 0.09]],
	helios: [[0.22, 0.27, 0.09]],
	banquet: [
		[0.17, 0.26, 0.08],
		[0.36, 0.25, 0.1],
		[0.63, 0.26, 0.07],
		[0.8, 0.27, 0.08],
	],
	sphinx: [[0.36, 0.1, 0.14]],
	selene: [[0.43, 0.17, 0.08]],
	messenger: [[0.49, 0.09, 0.07]],
	twins: [[0.5, 0.12, 0.2]],
};
