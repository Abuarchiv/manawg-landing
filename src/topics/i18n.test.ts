// Run with: pnpm test (node test runner, no framework)
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { TOPIC_SLUG_EN, toEnglishSlug, toGermanSlug } from '../lib/locale.ts';
import { TOPICS_DE } from './de/index.ts';
import { TOPICS_EN } from './en/index.ts';
import { related, topics } from './registry.ts';

const heading = (t: { sections: Array<[string, string]> }, h: string) =>
	t.sections.some(([kopf]) => kopf === h);

// German-only pages (guest posts) have no English slug, so the language redirect never points at a missing page.
test('slug map is a bijection over the German topics that have an English page', () => {
	const translated = Object.keys(TOPICS_DE).filter((de) => !TOPICS_DE[de]?.guest);
	assert.deepEqual(Object.keys(TOPIC_SLUG_EN).sort(), translated.sort());
	const english = Object.values(TOPIC_SLUG_EN);
	assert.equal(new Set(english).size, english.length);
	for (const [de, en] of Object.entries(TOPIC_SLUG_EN)) {
		assert.equal(toEnglishSlug(de), en);
		assert.equal(toGermanSlug(en), de);
	}
});

test('every English topic key is a value of the slug map', () => {
	const values = new Set(Object.values(TOPIC_SLUG_EN));
	for (const slug of Object.keys(TOPICS_EN)) assert.ok(values.has(slug), slug);
});

test('English markdown links point to /, /guides or a mapped slug', () => {
	const values = new Set(Object.values(TOPIC_SLUG_EN));
	for (const [slug, t] of Object.entries(TOPICS_EN)) {
		const texts = [
			t.intro,
			...t.sections.map(([, text]) => text),
			...(t.faq ?? []).map(([, text]) => text),
		];
		for (const text of texts) {
			for (const m of text.matchAll(
				/\]\((\/[a-z0-9-]*|\/demo\?utm_source=seo_wg_wechsel&utm_medium=referral&utm_campaign=2026-12-15)\)/g,
			)) {
				const target = m[1] ?? '';
				const path = target.split('?')[0] ?? '';
				assert.ok(
					path === '/' || path === '/guides' || path === '/demo' || values.has(path.slice(1)),
					`${slug} -> ${target}`,
				);
			}
		}
	}
});

test('flatmate handover demo CTA retains its campaign tags in both languages', () => {
	const expected = '/demo?utm_source=seo_wg_wechsel&utm_medium=referral&utm_campaign=2026-12-15';
	for (const [locale, slug] of [
		['de', 'mitbewohner-kuendigen'],
		['en', 'asking-a-flatmate-to-leave'],
	] as const) {
		const topic = topics(locale)[slug];
		assert.ok(topic);
		const handover = topic.sections.find(([heading]) =>
			heading.includes(locale === 'de' ? 'nicht ausziehen' : 'does not want to leave'),
		)?.[1];
		assert.ok(handover?.includes(`](${expected})`), `${locale}: demo campaign link`);
	}
});

test('English tables hang off the introduction or an existing heading', () => {
	for (const [slug, t] of Object.entries(TOPICS_EN)) {
		for (const tab of t.tables ?? []) {
			assert.ok(tab.after === 'intro' || heading(t, tab.after), `${slug}: ${tab.after}`);
		}
	}
});

test('related() gives three distinct, mapped slugs in both languages', () => {
	for (const locale of ['de', 'en'] as const) {
		for (const slug of Object.keys(topics(locale))) {
			const r = related(locale, slug);
			assert.equal(r.length, 3, `${locale}:${slug}`);
			assert.equal(new Set(r).size, 3, `${locale}:${slug}`);
			for (const target of r) {
				assert.notEqual(target, slug);
				if (locale === 'en') assert.ok(toGermanSlug(target), `${slug} -> ${target}`);
				else assert.ok(target in TOPICS_DE, `${slug} -> ${target}`);
			}
		}
	}
});

test('widget.after matches a heading', () => {
	for (const [slug, t] of [...Object.entries(TOPICS_DE), ...Object.entries(TOPICS_EN)]) {
		if (t.widget) assert.ok(heading(t, t.widget.after), `${slug}: ${t.widget.after}`);
	}
});

test('related() for an English slug mirrors the German list', () => {
	assert.deepEqual(related('en', 'cleaning-rota'), related('de', 'putzplan').map(toEnglishSlug));
});

test('self-hosting steps list stopped containers with docker compose ps -a', () => {
	for (const t of [...Object.values(TOPICS_DE), ...Object.values(TOPICS_EN)]) {
		const texts = [t.intro, ...t.sections.map(([, text]) => text)];
		for (const text of texts) {
			for (const m of text.matchAll(/docker compose ps\b(?! -a)/g)) {
				assert.fail(`plain "${m[0]}" hides the exited setup service`);
			}
		}
	}
});
