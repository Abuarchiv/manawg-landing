// Run with: pnpm test (node test runner, no framework)
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { languageDecision, localeCookie, preferredLocale } from './language.ts';
import { LOCALES, languageAlternates, localeOfPath, pageLanguages } from './locale.ts';

const visit = (over: Partial<Parameters<typeof languageDecision>[0]> = {}) => {
	const { redirect, remember } = languageDecision({
		path: '/',
		cookie: undefined,
		acceptLanguage: 'en-US,en;q=0.9',
		userAgent: 'Mozilla/5.0 (Macintosh) Chrome/140',
		referer: null,
		origin: 'https://manawg.com',
		...over,
	});
	return redirect ?? (remember ? `remember ${remember}` : 'stay');
};

test('preferredLocale: the first language on offer wins, English for every other language', () => {
	const best = (header: string | null) => preferredLocale(header, LOCALES);
	assert.equal(best('de-DE,de;q=0.9,en;q=0.8'), 'de');
	assert.equal(best('en-GB,de;q=0.5'), 'en');
	assert.equal(best('fr-CA,fr;q=0.9'), 'fr');
	assert.equal(best('pt-BR'), 'pt');
	assert.equal(best('uk,tr;q=0.8'), 'tr');
	assert.equal(best('fr;q=0.5,de;q=0.9'), 'de');
	assert.equal(best('ja-JP'), 'en');
	assert.equal(best('ja,en;q=0'), null);
	assert.equal(best('constructor'), null);
	for (const nothing of ['', null, '*']) assert.equal(best(nothing), null);
	// a page that exists in two languages only
	assert.equal(preferredLocale('fr-FR,de;q=0.4', ['de', 'en']), 'de');
	assert.equal(preferredLocale('fr-FR', ['de', 'en']), 'en');
});

test('a visitor from outside gets the page in the language of the system', () => {
	assert.equal(visit(), '/en');
	for (const l of LOCALES)
		assert.equal(visit({ acceptLanguage: l }), l === 'de' ? 'stay' : `/${l}`);
	assert.equal(visit({ acceptLanguage: 'ja' }), '/en');
	assert.equal(visit({ path: '/putzplan' }), '/en/cleaning-rota');
	assert.equal(visit({ path: '/putzplan', acceptLanguage: 'fr' }), '/en/cleaning-rota');
	assert.equal(visit({ path: '/datenschutz' }), '/en/privacy');
});

test('German systems, crawlers and addresses with a language of their own stay', () => {
	assert.equal(visit({ acceptLanguage: 'de-DE,de;q=0.9' }), 'stay');
	assert.equal(visit({ acceptLanguage: null }), 'stay');
	assert.equal(visit({ userAgent: 'Mozilla/5.0 (compatible; bingbot/2.0)' }), 'stay');
	assert.equal(visit({ userAgent: 'WhatsApp/2.23' }), 'stay');
	assert.equal(visit({ userAgent: 'Mozilla/5.0 (Linux; Cubot P50) Chrome/140' }), '/en');
	assert.equal(visit({ path: '/en/cleaning-rota', acceptLanguage: 'de' }), 'stay');
	assert.equal(visit({ path: '/fr', acceptLanguage: 'es' }), 'stay');
	assert.equal(visit({ path: '/gibt-es-nicht' }), 'stay');
});

test('a stored choice beats the system language', () => {
	assert.equal(visit({ cookie: 'de' }), 'stay');
	assert.equal(visit({ cookie: 'tr', acceptLanguage: 'de-DE' }), '/tr');
	assert.equal(visit({ cookie: 'tr', path: '/putzplan' }), '/en/cleaning-rota');
	assert.equal(visit({ cookie: 'xx', acceptLanguage: 'it' }), '/it');
});

test('navigation inside the site is never redirected; the language menu stores the choice', () => {
	const from = (referer: string, path: string) => visit({ referer, path, acceptLanguage: 'de' });
	assert.equal(visit({ path: '/wg-app', referer: 'https://manawg.com/ratgeber' }), 'stay');
	assert.equal(from('https://manawg.com/en/cleaning-rota', '/putzplan'), 'remember de');
	assert.equal(from('https://manawg.com/putzplan', '/en/cleaning-rota'), 'remember en');
	assert.equal(from('https://manawg.com/', '/pl'), 'remember pl');
	assert.equal(from('https://manawg.com/', '/'), 'stay');
	assert.equal(
		visit({ path: '/putzplan', referer: 'https://evil.example/en/cleaning-rota' }),
		'/en/cleaning-rota',
	);
});

test('cookie', () => {
	const base = 'manawg_locale=de; Path=/; Max-Age=31536000; SameSite=Lax';
	assert.equal(localeCookie('de', true), `${base}; Secure`);
	assert.equal(localeCookie('de', false), base);
});

test('pages in other languages point at one another', () => {
	const home = languageAlternates('/');
	assert.equal(Object.keys(home ?? {}).length, LOCALES.length + 1);
	assert.equal(home?.['x-default'], '/');
	for (const l of LOCALES) assert.deepEqual(languageAlternates(l === 'de' ? '/' : `/${l}`), home);
	assert.deepEqual(pageLanguages('/en/demo'), { de: '/demo', en: '/en/demo' });
	assert.deepEqual(pageLanguages('/en/cleaning-rota'), pageLanguages('/putzplan'));
	assert.deepEqual(pageLanguages('/gibt-es-nicht'), {});
	assert.equal(localeOfPath('/english'), 'de');
	assert.equal(localeOfPath('/en/x'), 'en');
});
