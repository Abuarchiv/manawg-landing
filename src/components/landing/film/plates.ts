// Measured from the artwork: width and height in pixels of every picture of the home page (name.avif;
// name-s.avif is half that, name-n.avif is printed for a block of ink), and a hash of its files for its address.
export const PLATES = {
	bath: [1920, 1280, '425746cb'],
	band: [2880, 489, '21e9786e'],
	banquet: [2880, 1920, '0908af70'],
	messenger: [2200, 1467, '3b16f393'],
	garden: [1365, 2048, '813b1657'],
	frieze: [4096, 1168, 'a047a29b'],
	cornucopia: [2200, 1467, 'f4069c70'],
	'opening-1': [719, 2401, 'f1e3b20b'],
	'opening-10': [1296, 1107, '28cfd193'],
	'opening-12': [1112, 984, '26bf62c6'],
	'opening-2': [1536, 939, '0d135f42'],
	'opening-6': [1376, 640, 'ab7ea435'],
	'opening-7': [1320, 995, '4df03f6a'],
	'opening-8': [832, 256, 'eef4adba'],
	'opening-9': [1208, 704, '7d17197f'],
	house: [2880, 1920, '937176a8'],
	kitchen: [1920, 1280, '23bc75b7'],
	labyrinth: [2200, 1467, '043db848'],
	lyre: [1600, 1156, '36a96375'],
	market: [1920, 1280, '8d52566b'],
	nyx: [2880, 1920, '4e202d74'],
	arrow: [318, 800, '91539ec7'],
	pegasus: [2200, 1467, '3eccbfc8'],
	sandal: [2400, 1600, '43df195b'],
	ship: [2880, 1920, '77fe3caf'],
	sphinx: [1600, 2400, '1a9a8762'],
	theatre: [1920, 1280, 'ffe7243d'],
	scales: [2200, 1467, '06d777e7'],
	loom: [2200, 1467, 'c8b29429'],
	'wave-1': [2880, 326, '1cda04fe'],
	'wave-2': [2880, 354, '94d81489'],
} as const;

export type Plate = keyof typeof PLATES;

/** The address of a picture: its file, and the hash of that file, so that a reprint is fetched again. */
export const plate = (name: Plate, cut = '') => `/film/${name}${cut}.avif?v=${PLATES[name][2]}`;

/** A srcset of a plate: the half size (name-s) and the full size. */
export const plateSrcSet = (name: Plate, cut = '') =>
	`${plate(name, `${cut}-s`)} ${Math.round(PLATES[name][0] / 2)}w, ${plate(name, cut)} ${PLATES[name][0]}w`;
