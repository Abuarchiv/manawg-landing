// The flight of the flock: a few rules (keep apart, fly as your neighbours do, stay together, follow your roost) on
// typed arrays, stepped at a fixed rate. Birds live in page coordinates (x to the right, y down the page, z towards the
// eye), so a quick scroll leaves them behind and they have to catch up.

import { cl } from '../core/math';

const GROUPS = 3;
/** Seconds of one step. */
export const STEP = 1 / 60;

/** What the page tells the flock for one step, in window coordinates. */
export interface Sky {
	w: number;
	h: number;
	scroll: number;
	/** Where each group is at home: x, y in the window. */
	roost: Float32Array;
	/** Radius of the circles flown round a roost. */
	spread: number;
	/** Boxes to stay out of: left, top, right, bottom. */
	keep: Float32Array;
	keeps: number;
	/** The page has stood still for so many seconds. */
	still: number;
}

export function flock(count: number, smallest: number, largest: number) {
	let seed = 7;
	const rnd = () => {
		seed = (seed * 16807) % 2147483647;
		return seed / 2147483647;
	};
	const column = () => new Float32Array(count);
	const birds = {
		count,
		x: column(),
		y: column(),
		z: column(),
		vx: column(),
		vy: column(),
		vz: column(),
		/** Span in pixels at the depth of the page. */
		size: column(),
		/** Where in its wing beat, in beats, and how hard it beats: 0 glides. */
		beat: column(),
		drive: column(),
		/** Roll into the turn, and how much of the bird's back the eye sees. */
		bank: column(),
		tilt: column(),
		/** Seconds of fright left. */
		fright: column(),
		/** Seconds before it sets out. */
		wait: column(),
		phase: column(),
		group: new Uint8Array(count),
	};
	// character: width of its circle, way round it, speed of wing
	const wide = column();
	const turning = column();
	const pace = column();
	const timer = column();
	const flapping = new Uint8Array(count);
	for (let i = 0; i < count; i++) {
		birds.group[i] = i % GROUPS;
		// more small ones than large: the flock has depth even before it turns into it
		birds.size[i] = smallest + (largest - smallest) * rnd() ** 1.5;
		birds.phase[i] = rnd() * Math.PI * 2;
		birds.beat[i] = rnd();
		birds.tilt[i] = -0.55 + rnd() * 1.25;
		birds.wait[i] = 0.1 + (i / count) * 2.2 + rnd() * 0.3;
		wide[i] = 0.35 + rnd() * 0.85;
		turning[i] = (0.3 + rnd() * 0.45) * (i % 7 < 4 ? 1 : -1);
		// a small bird beats faster
		pace[i] = 6.2 - ((birds.size[i] as number) - smallest) / (largest - smallest) + rnd() * 0.8;
	}
	let time = 0;

	/** Sets every bird outside the window, ready to fly in. */
	const gather = (sky: Sky) => {
		for (let i = 0; i < count; i++) {
			const g = birds.group[i] as number;
			const side = g === 0 ? -1 : g === 1 ? 1 : 0;
			birds.x[i] = side
				? sky.w / 2 + side * (sky.w / 2 + 90 + rnd() * 160)
				: sky.w * (0.2 + rnd() * 0.6);
			birds.y[i] = sky.scroll + (side ? sky.h * (0.05 + rnd() * 0.45) : -90 - rnd() * 160);
			birds.z[i] = -300 + rnd() * 400;
			birds.vx[i] = -side * 190;
			birds.vy[i] = side ? 20 : 180;
		}
	};

	/** A hand or a tap at a point of the window: whoever is near bursts away from it. */
	const startle = (x: number, y: number, reach: number, force: number, scroll: number) => {
		for (let i = 0; i < count; i++) {
			const dx = (birds.x[i] as number) - x;
			const dy = (birds.y[i] as number) - scroll - y;
			const d = Math.hypot(dx, dy);
			if (d > reach || (birds.fright[i] as number) > 0.5) continue;
			const k = (force * (1 - (0.6 * d) / reach)) / Math.max(1, d);
			birds.vx[i] = (birds.vx[i] as number) + dx * k;
			birds.vy[i] = (birds.vy[i] as number) + dy * k;
			birds.vz[i] = (birds.vz[i] as number) + (rnd() - 0.35) * force * 0.7;
			birds.fright[i] = 1 + rnd() * 0.6;
		}
	};

	const step = (sky: Sky) => {
		time += STEP;
		const { x, y, z, vx, vy, vz, size } = birds;
		for (let i = 0; i < count; i++) {
			if ((birds.wait[i] as number) > 0) {
				birds.wait[i] = (birds.wait[i] as number) - STEP;
				continue;
			}
			const g = birds.group[i] as number;
			const px = x[i] as number;
			const py = y[i] as number;
			const pz = z[i] as number;
			const ux = vx[i] as number;
			const uy = vy[i] as number;
			const uz = vz[i] as number;
			const fright = birds.fright[i] as number;
			const phase = birds.phase[i] as number;
			// Its place on a loose circle round the roost; the circles widen while the page stands
			const wider = 1 + cl((sky.still - 3) / 10, 0, 0.7);
			const a = time * (turning[i] as number) + phase;
			const r = sky.spread * (wide[i] as number) * wider;
			const tx = (sky.roost[g * 2] as number) + r * Math.cos(a);
			const ty =
				sky.scroll + (sky.roost[g * 2 + 1] as number) + r * 0.55 * Math.sin(a * 1.31 + phase * 2);
			const tz = -130 + 250 * Math.sin(time * 0.23 + phase * 3);
			const dx = tx - px;
			const dy = ty - py;
			const far = Math.hypot(dx, dy);
			// Near home it saunters, far behind it flies as fast as it takes
			const most = Math.min(2600, 250 + Math.max(0, far - 260) * 2.6);
			const speed = Math.min(most, 55 + far * 1.15);
			const home = fright > 0 ? 0.25 : far > 500 ? 2.6 : 1.5;
			let ax = ((dx / (far || 1)) * speed - ux) * home;
			let ay = ((dy / (far || 1)) * speed - uy) * home;
			let az = ((tz - pz) * 1.2 - uz) * 1.1;

			let n = 0;
			let mx = 0;
			let my = 0;
			let cx = 0;
			let cy = 0;
			for (let j = 0; j < count; j++) {
				if (j === i) continue;
				const ox = px - (x[j] as number);
				const oy = py - (y[j] as number);
				const oz = pz - (z[j] as number);
				const d2 = ox * ox + oy * oy + oz * oz * 0.3;
				if (d2 > 260 * 260) continue;
				const room = ((size[i] as number) + (size[j] as number)) * 1.3;
				if (d2 < room * room) {
					const d = Math.sqrt(d2) || 1;
					const push = (1 - d / room) * 900;
					ax += (ox / d) * push;
					ay += (oy / d) * push;
					az += (oz / d) * push * 0.5;
				}
				if (birds.group[j] !== g) continue;
				n++;
				mx += vx[j] as number;
				my += vy[j] as number;
				cx -= ox;
				cy -= oy;
			}
			if (n) {
				ax += (mx / n - ux) * 0.7 + (cx / n) * 0.35;
				ay += (my / n - uy) * 0.7 + (cy / n) * 0.35;
			}

			// Out of the way of words and faces: looking a moment ahead, it leaves a box by the nearest side
			const half = (size[i] as number) * 0.5 + 16;
			const sx = px + ux * 0.32;
			const sy = py - sky.scroll + uy * 0.32;
			for (let k = 0; k < sky.keeps; k++) {
				const l = (sky.keep[k * 4] as number) - half;
				const t = (sky.keep[k * 4 + 1] as number) - half;
				const rr = (sky.keep[k * 4 + 2] as number) + half;
				const b = (sky.keep[k * 4 + 3] as number) + half;
				if (sx < l || sx > rr || sy < t || sy > b) continue;
				const left = sx - l;
				const right = rr - sx;
				const up = sy - t;
				const down = b - sy;
				const near = Math.min(left, right, up, down);
				const push = 900 + Math.min(1600, near * 22);
				if (near === left) ax -= push;
				else if (near === right) ax += push;
				else if (near === up) ay -= push;
				else ay += push;
			}

			let nx = ux + ax * STEP;
			let ny = uy + ay * STEP;
			const nz = uz + az * STEP;
			// A swallow cannot hang in the air
			const v = Math.hypot(nx, ny) || 1;
			const want = cl(v, 70, fright > 0 ? 760 : most);
			// a fright, or a bird far behind, slows down again by and by instead of at once
			const hold = v > want ? v + (want - v) * 0.06 : want;
			nx *= hold / v;
			ny *= hold / v;
			vx[i] = nx;
			vy[i] = ny;
			vz[i] = cl(nz, -420, 420);
			x[i] = px + nx * STEP;
			y[i] = py + ny * STEP;
			z[i] = cl(pz + (vz[i] as number) * STEP, -560, 230);

			// Left far behind by a leap of the page: it comes again from just outside the window
			const at = (y[i] as number) - sky.scroll;
			if (at < -0.8 * sky.h || at > 1.8 * sky.h) {
				const above = at < 0;
				y[i] = sky.scroll + (above ? -60 - rnd() * 240 : sky.h + 60 + rnd() * 240);
				x[i] = (sky.roost[g * 2] as number) + (rnd() - 0.5) * sky.w * 0.35;
				vx[i] = (rnd() - 0.5) * 160;
				vy[i] = above ? 420 : -420;
			}

			// Turning, it rolls into the turn
			const turn = (nx * ay - ny * ax) / (nx * nx + ny * ny + 900);
			birds.bank[i] =
				(birds.bank[i] as number) +
				(cl(turn * 0.75, -1.15, 1.15) - (birds.bank[i] as number)) * 0.07;

			// Beats and glides by turns; climbing, frightened or behind it has to beat
			timer[i] = (timer[i] as number) - STEP;
			if ((timer[i] as number) <= 0) {
				flapping[i] = flapping[i] ? 0 : 1;
				timer[i] = flapping[i] ? 0.5 + rnd() * 1.6 : 0.35 + rnd() * (sky.still > 3 ? 2.2 : 0.9);
			}
			const must = fright > 0 || far > 420 || ny < -110;
			const drive = must || flapping[i] ? 1 : 0;
			birds.drive[i] = (birds.drive[i] as number) + (drive - (birds.drive[i] as number)) * 0.09;
			birds.beat[i] =
				((birds.beat[i] as number) +
					STEP *
						(pace[i] as number) *
						(0.45 + 0.55 * (birds.drive[i] as number)) *
						(must ? 1.25 : 1)) %
				1;
			birds.fright[i] = Math.max(0, fright - STEP);
		}
	};

	return { birds, gather, startle, step, time: () => time };
}
