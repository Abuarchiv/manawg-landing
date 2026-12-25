// Topic copy quotes labels and mail kinds exactly as the app shows them.
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

const read = (lang: 'de' | 'en') =>
	readdirSync(new URL(`./${lang}/`, import.meta.url))
		.filter((f) => f.endsWith('.ts') && !f.endsWith('.test.ts'))
		.map((f) => [f, readFileSync(new URL(`./${lang}/${f}`, import.meta.url), 'utf8')] as const);

const de = read('de');
const en = read('en');
const source = (files: ReadonlyArray<readonly [string, string]>, name: string) =>
	files.find(([f]) => f === name)?.[1] ?? '';

test('German topics name only mail kinds, labels and pages the app has', () => {
	const banned = [/\bDigest\b/i, /Nächste:r/, /Seite Mahnungen/, /3 Monate \(Quartal\)/];
	for (const [file, text] of de) {
		for (const re of banned) assert.ok(!re.test(text), `${file} matches ${re}`);
	}
});

test('Fixed-cost rhythms use the app labels', () => {
	const german = source(de, 'guides-money.ts');
	assert.ok(german.includes('„Alle 3 Monate“') && german.includes('„Jedes Jahr“'));
	const english = source(en, 'guides-money.ts');
	assert.ok(english.includes('“Every 3 months”') && english.includes('“Every year”'));
});

test('No topic says the app counts the people a chore skips', () => {
	for (const [file, text] of [...de, ...en]) {
		assert.ok(!/wie viele Personen[^.]*ausgelassen|how many people were left out/.test(text), file);
	}
});
