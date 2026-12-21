// Run: pnpm test (Node test runner, no framework)
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { LOCALES, type Locale } from '../../lib/locale.ts';
import { SYSTEM } from '../system.ts';
import type { HomeCopy } from './types.ts';

const COPY = Object.fromEntries(
	await Promise.all(
		LOCALES.map(async (l) => [l, (await import(`./${l}.ts`))[l] as HomeCopy] as const),
	),
) as Record<Locale, HomeCopy>;

/** Shape of a value: object keys recursively, array lengths, leaf type. */
function shape(v: unknown): unknown {
	if (Array.isArray(v)) return v.map(shape);
	if (v && typeof v === 'object')
		return Object.fromEntries(
			Object.entries(v)
				.sort(([a], [b]) => a.localeCompare(b))
				.map(([k, x]) => [k, shape(x)]),
		);
	return typeof v;
}

/** Every string of a value with its path. */
function strings(v: unknown, path = ''): [string, string][] {
	if (typeof v === 'string') return [[path, v]];
	if (v && typeof v === 'object')
		return Object.entries(v).flatMap(([k, x]) => strings(x, path ? `${path}.${k}` : k));
	return [];
}

for (const locale of LOCALES) {
	const copy = COPY[locale];

	test(`${locale}: every string is there`, () => {
		assert.deepEqual(shape(copy), shape(COPY.de));
		for (const [path, s] of strings({ copy, system: SYSTEM[locale] })) {
			assert.ok(s.trim(), `${path} is empty`);
			assert.ok(!/[\u2013\u2014]/.test(s), `${path} contains a dash: ${s}`);
			assert.equal(s, s.normalize('NFC'), `${path}: letters are animated one by one`);
		}
	});

	test(`${locale}: the titles fit their places`, () => {
		for (const l of copy.hero.title) assert.ok(l.trim().length <= 16, `${l} is too long`);
		for (const l of copy.finale.title) assert.ok(l.length <= 9, `${l} is too long`);
		assert.ok(copy.meta.title.length <= 62, `${copy.meta.title.length} characters`);
		assert.ok(copy.meta.description.length <= 165, `${copy.meta.description.length} characters`);
	});

	test(`${locale}: every answer opens with its short form`, () => {
		copy.faq.forEach(([question, answer], i) => {
			assert.match(question, /[?]$/);
			const short = copy.questions.short[i] as string;
			assert.ok(answer.startsWith(short), `${short} / ${answer}`);
		});
	});

	if (locale !== 'en')
		test(`${locale}: nothing is left in English`, () => {
			const english = new Map(strings(COPY.en));
			for (const [path, s] of strings(copy))
				if (s.split(' ').length > 2 && path !== 'footer.copyright')
					assert.notEqual(s, english.get(path), path);
		});
}

test('German answers address the group, not one reader', () => {
	const singular = /(^|[^\p{L}])(du|dein\w*|dir|dich)(?![\p{L}])/iu;
	for (const [path, s] of strings(COPY.de)) assert.doesNotMatch(s, singular, path);
});
