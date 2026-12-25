// Class strings shared by the calculators (RentCalculator, RotaGenerator, SettleUp, DaySplit).

export const mono = 'text-[12px] tracking-[0.01em] tabular-nums text-(--text)';

/** Input base: the caller adds its horizontal padding. */
export const fieldBase =
	'min-h-[44px] rounded border border-(--ink) bg-transparent text-(--text) text-[16px]';
/** The red of the app, so that a wrong entry does not look like the focused field. */
export const invalidCls = 'aria-invalid:border-[#c22f1d] aria-invalid:border-2';

export const removeCls =
	'inline-flex items-center justify-center size-[44px] border border-(--ink) bg-transparent text-(--text) text-[20px] leading-none cursor-pointer hover:bg-[rgb(var(--ink-rgb)/0.1)] transition-colors disabled:opacity-40 disabled:cursor-default';
/** Table cell of the person lists (SettleUp, DaySplit). */
export const cellCls =
	'px-2 first:pl-0 last:pr-0 py-2 border-b border-[rgb(var(--ink-rgb)/0.14)] align-top [overflow-wrap:anywhere]';
