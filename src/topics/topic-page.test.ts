import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { GUIDES_DE_MONEY } from './de/guides-money.ts';
import { GUIDES_EN_MONEY } from './en/guides-money.ts';

// Long tokens (URLs, commands) in the body text must wrap, or the open-source pages scroll
// sideways at 320 px. `anywhere` also lowers the min-content width, which `break-words` does not.
test('topic body text wraps long tokens', () => {
	const source = readFileSync(new URL('./topic-page.tsx', import.meta.url), 'utf8');
	const classNames = source.match(/[^"`]*max-w-\[62ch\][^"`]*/g) ?? [];
	assert.equal(classNames.length, 3);
	for (const cls of classNames) assert.match(cls, /\[overflow-wrap:anywhere\]/);
});

test('settle-up calculator CTA tells visitors to invite the flatmates in both languages', () => {
	assert.equal(
		GUIDES_EN_MONEY['who-owes-whom-calculator']?.createCtaLabel,
		'Create your flat and invite your flatmates',
	);
	assert.equal(
		GUIDES_DE_MONEY['wer-schuldet-wem-rechner']?.createCtaLabel,
		'WG erstellen und Mitbewohner einladen',
	);
	assert.equal(GUIDES_EN_MONEY['who-owes-whom-calculator']?.updated, '2026-12-25');
	assert.equal(GUIDES_DE_MONEY['wer-schuldet-wem-rechner']?.updated, '2026-12-25');

	const pageSource = readFileSync(new URL('./topic-page.tsx', import.meta.url), 'utf8');
	const frameSource = readFileSync(new URL('./frame.tsx', import.meta.url), 'utf8');
	assert.match(pageSource, /<TopicCta locale=\{locale\} createLabel=\{t\.createCtaLabel\}/);
	assert.match(pageSource, /t\.createCtaLabel \?\? txt\.ctaTopCreate/);
	assert.match(frameSource, /createLabel \?\? t\.ctaTopCreate/);
});
