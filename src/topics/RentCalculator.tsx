'use client';

import { useState } from 'react';
import type { FullLocale } from '@/lib/locale';
import { LANGUAGES } from '@/lib/locale';
import { glueNumber } from './glue-number';
import { euro, rentShares } from './rent-calculator';
import { parseCents } from './settle-up';

const fieldCls =
	'min-h-[44px] px-3 rounded border border-(--ink) bg-transparent text-(--text) text-[16px] aria-invalid:border-(--ink) aria-invalid:border-2';
const cellCls = 'px-2 sm:px-3 first:pl-0 last:pr-0 py-2 border-b border-[rgb(var(--ink-rgb)/0.14)]';
const mono = 'text-[12px] tracking-[0.01em] tabular-nums text-(--text)';

const TEXT: Record<
	FullLocale,
	{
		rent: string;
		common: string;
		rooms: string;
		roomLabel: (n: number) => string;
		add: string;
		remove: string;
		caption: string;
		room: string;
		area: string;
		share: string;
		total: string;
		hint: string;
		invalid: string;
	}
> = {
	de: {
		rent: 'Miete im Monat in Euro',
		common: 'Gemeinschaftsfläche in m²',
		rooms: 'Zimmer in m² (2 bis 8)',
		roomLabel: (n) => `Zimmer ${n} in m²`,
		add: 'Zimmer hinzufügen',
		remove: 'Zimmer entfernen',
		caption: 'Mietanteil je Zimmer',
		room: 'Zimmer',
		area: 'Fläche',
		share: 'Miete im Monat',
		total: 'Summe',
		hint: 'Tragt die Miete und mindestens zwei Zimmer ein.',
		invalid:
			'Mindestens ein Feld ist keine gültige Zahl oder größer als 1.000.000. Es ist markiert.',
	},
	en: {
		rent: 'Monthly rent in euros',
		common: 'Shared area in m²',
		rooms: 'Room sizes in m² (2 to 8 rooms)',
		roomLabel: (n) => `Room ${n} in m²`,
		add: 'Add a room',
		remove: 'Remove a room',
		caption: 'Rent share per room',
		room: 'Room',
		area: 'Area',
		share: 'Monthly rent',
		total: 'Total',
		hint: 'Enter the rent and at least two rooms.',
		invalid: 'At least one field is not a valid number or above 1,000,000. It is marked.',
	},
};

// No storage and no account: inputs and result live in the browser only.
export default function RentCalculator({ locale }: { locale: FullLocale }) {
	const t = TEXT[locale];
	const [rent, setRent] = useState('900');
	const [areas, setAreas] = useState(['12', '18', '24']);
	const [shared, setShared] = useState('18');

	const rentCent = parseCents(rent, locale);
	// Areas count in tenths of a square metre, like the table shows them
	const tenths = (area: string) => {
		const value = parseCents(area, locale);
		return value === null ? null : Math.round(value / 10);
	};
	const sharedArea = tenths(shared);
	const sizes = areas.map(tenths);
	const valid = rentCent !== null && sharedArea !== null && !sizes.includes(null);
	// A room without an area does not count yet.
	const rooms = sizes.flatMap((size, i) => (size ? [{ n: i + 1, area: size / 10 }] : []));
	const shares =
		valid && rentCent > 0 && rooms.length >= 2
			? rentShares(
					rentCent,
					rooms.map((room) => room.area),
					sharedArea / 10,
				)
			: null;
	const bad = (value: number | null) => (value === null ? true : undefined);
	const describe = (value: number | null) => (value === null ? 'rent-status' : undefined);
	// The button that has just reached its limit is disabled: focus moves to the other one.
	const other = (button: HTMLButtonElement) =>
		((button.nextElementSibling ?? button.previousElementSibling) as HTMLElement).focus();

	return (
		<div className="pb-10 md:pb-14 md:grid md:grid-cols-12 md:gap-8">
			<div className="md:col-start-6 md:col-span-6 min-w-0">
				<div className="mb-6 grid grid-cols-2 gap-3">
					<label className="flex flex-col justify-end gap-2">
						<span className={mono}>{t.rent}</span>
						<input
							className={fieldCls}
							type="text"
							inputMode="decimal"
							value={rent}
							aria-invalid={bad(rentCent)}
							aria-describedby={describe(rentCent)}
							onChange={(e) => setRent(e.target.value)}
						/>
					</label>
					<label className="flex flex-col justify-end gap-2">
						<span className={mono}>{t.common}</span>
						<input
							className={fieldCls}
							type="text"
							inputMode="decimal"
							value={shared}
							aria-invalid={bad(sharedArea)}
							aria-describedby={describe(sharedArea)}
							onChange={(e) => setShared(e.target.value)}
						/>
					</label>
				</div>
				<fieldset className="m-0 mb-6 p-0 border-0">
					<legend className={`${mono} mb-3 p-0`}>{t.rooms}</legend>
					<div className="grid grid-cols-2 gap-3">
						{areas.map((f, i) => (
							<input
								key={i}
								className={fieldCls}
								type="text"
								inputMode="decimal"
								value={f}
								aria-invalid={bad(sizes[i] ?? null)}
								aria-describedby={describe(sizes[i] ?? null)}
								aria-label={t.roomLabel(i + 1)}
								onChange={(e) => setAreas(areas.map((x, j) => (j === i ? e.target.value : x)))}
							/>
						))}
					</div>
					<div className="mt-3 flex flex-wrap gap-3">
						<button
							type="button"
							className="btn btn--line"
							disabled={areas.length >= 8}
							onClick={(e) => {
								if (areas.length === 7) other(e.currentTarget);
								setAreas([...areas, '']);
							}}
						>
							{t.add}
						</button>
						<button
							type="button"
							className="btn btn--line"
							disabled={areas.length <= 2}
							onClick={(e) => {
								if (areas.length === 3) other(e.currentTarget);
								setAreas(areas.slice(0, -1));
							}}
						>
							{t.remove}
						</button>
					</div>
				</fieldset>
				<p id="rent-status" role="status" className={`${mono} m-0`}>
					{shares ? '' : valid ? t.hint : t.invalid}
				</p>
			</div>

			<div className="md:col-start-6 md:col-span-6 min-w-0" aria-live="polite">
				{shares && (
					// biome-ignore lint/a11y/useSemanticElements: scrollable table needs a labelled region
					<div
						className="overflow-x-auto"
						role="region"
						aria-label={t.caption}
						// biome-ignore lint/a11y/noNoninteractiveTabindex: scrollable region must be reachable by keyboard
						tabIndex={0}
					>
						<table className="w-full border-collapse text-left">
							<caption className="sr-only">{t.caption}</caption>
							<thead>
								<tr>
									<th scope="col" className={`${cellCls} text-left font-normal`}>
										{t.room}
									</th>
									<th scope="col" className={`${cellCls} text-left font-normal`}>
										{t.area}
									</th>
									<th scope="col" className={`${cellCls} text-left font-normal`}>
										{t.share}
									</th>
								</tr>
							</thead>
							<tbody>
								{rooms.map((room, i) => (
									<tr key={room.n}>
										<th scope="row" className={`${cellCls} text-left font-normal`}>
											{glueNumber(`${t.room} ${room.n}`)}
										</th>
										<td className={`${cellCls} whitespace-nowrap`}>
											{room.area.toLocaleString(LANGUAGES[locale].tag)} m²
										</td>
										<td className={`${cellCls} whitespace-nowrap`}>
											{euro(shares[i] ?? 0, locale)}
										</td>
									</tr>
								))}
								<tr>
									<th scope="row" className={`${cellCls} text-left font-normal`}>
										{t.total}
									</th>
									<td className={cellCls} />
									<td className={`${cellCls} whitespace-nowrap`}>{euro(rentCent ?? 0, locale)}</td>
								</tr>
							</tbody>
						</table>
					</div>
				)}
			</div>
		</div>
	);
}
