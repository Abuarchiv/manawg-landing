import { type APIRequestContext, expect, type Page, test } from '@playwright/test';
import { SYSTEM } from '../src/content/system';
import { HOME_ONLY, homePath, LANGUAGES, LOCALES, type Locale } from '../src/lib/locale';

// Smoke test of the production build (`pnpm build && pnpm test:e2e`, see playwright.config.ts).
//
// The language register (src/lib/locale.ts) drives the loops below, so a new language is covered without a
// change here. The tests check structure, never the wording of a language: its copy changes without notice.
// German pages send a visitor whose browser prefers another language away (src/proxy.ts), so tests that need
// a German page set the language cookie or the browser language.

const COOKIE = 'manawg_locale';

/** Collects page errors, console errors and failed requests to the site itself. */
function watch(page: Page, baseURL: string | undefined) {
	if (!baseURL) throw new Error('Missing test base URL');
	const origin = new URL(baseURL).origin;
	const problems: string[] = [];
	page.on('pageerror', (e) => problems.push(`pageerror: ${e.message}`));
	page.on('console', (m) => {
		if (m.type() === 'error') problems.push(`console: ${m.text()}`);
	});
	page.on('response', (r) => {
		if (r.status() >= 400 && new URL(r.url()).origin === origin)
			problems.push(`${r.status()} ${r.url()}`);
	});
	return problems;
}

/** Scrolls from the top to the foot of the page, a window at a time, and waits for the footer. */
async function scrollThrough(page: Page) {
	const { height, step } = await page.evaluate(() => ({
		height: document.documentElement.scrollHeight,
		step: Math.round(innerHeight * 0.9),
	}));
	for (let y = 0; y <= height; y += step) {
		await page.evaluate((top) => window.scrollTo(0, top), y);
		await page.waitForTimeout(120);
	}
	await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
	await expect(page.locator('#fusszeile')).toBeInViewport();
}

/** The page reports ready once the scroll drives it; `?qa=1` switches the hook on. */
const homeReady = (page: Page) => page.waitForFunction(() => window.__landing?.ready === true);

/** Path of an absolute or relative address (a Location header may be either). */
const pathOf = (url: string | null) => (url ? new URL(url, 'http://site.test').pathname : null);

// ---------------------------------------------------------------------------------------------------------
// The home page in every language

for (const locale of LOCALES) {
	const { lang, tag, og } = LANGUAGES[locale];

	test.describe(`home page in ${locale}`, () => {
		// A visitor whose system speaks the language of the page: German addresses do not redirect them.
		test.use({ locale: tag });

		test('answers with its language, title and alternates', async ({ page }) => {
			const res = await page.goto(homePath(locale));
			expect(res?.status()).toBe(200);
			await expect(page.locator('html')).toHaveAttribute('lang', lang);
			await expect(page).toHaveTitle(/\S/);
			await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /\S/);
			await expect(page.locator('meta[property="og:locale"]')).toHaveAttribute('content', og);
			await expect(page.locator('h1')).toHaveCount(1);
			// "light" alone does not stop Safari 27.3 from recolouring the page on a dark phone
			await expect(page.locator('meta[name="color-scheme"]')).toHaveAttribute(
				'content',
				'only light',
			);
			expect(pathOf(await page.locator('link[rel="canonical"]').getAttribute('href'))).toBe(
				homePath(locale),
			);
			// Every language points at every language, and the German address is the default
			for (const other of LOCALES) {
				const link = page.locator(`link[rel="alternate"][hreflang="${other}"]`);
				await expect(link).toHaveCount(1);
				expect(pathOf(await link.getAttribute('href'))).toBe(homePath(other));
			}
			const fallback = page.locator('link[rel="alternate"][hreflang="x-default"]');
			expect(pathOf(await fallback.getAttribute('href'))).toBe('/');
		});

		test('animated sentences are sent and read out as sentences', async ({ page }) => {
			const response = await page.goto(homePath(locale));
			const texts = await page.evaluate(
				(html) => {
					const doc = new DOMParser().parseFromString(html, 'text/html');
					const split = doc.querySelectorAll('h1, [data-scrub], :has(> [data-shown])');
					return [...split]
						.filter((el) => !el.closest('h1 *'))
						.map((el) => {
							const drawn = [...el.querySelectorAll('[data-shown]')]
								.map((row) => row.textContent)
								.join('');
							// What is left for a screen reader, piece by piece
							const nodes = doc.createTreeWalker(el, NodeFilter.SHOW_TEXT);
							const spoken: string[] = [];
							while (nodes.nextNode())
								if (!nodes.currentNode.parentElement?.closest('[aria-hidden="true"]'))
									spoken.push(nodes.currentNode.nodeValue ?? '');
							return {
								title: el.tagName === 'H1',
								scrub: el.matches('[data-scrub]'),
								drawn,
								spoken,
							};
						});
				},
				(await response?.text()) ?? '',
			);
			expect(texts.filter(({ scrub }) => scrub).length).toBeGreaterThan(1);
			// The title is drawn in rows and read out with the name before it
			const words = (text: string) => text.replace(/\s/g, '');
			for (const { title, drawn, spoken } of texts)
				expect(spoken.map(words)).toEqual([words(title ? `ManaWG. ${drawn}` : drawn)]);
		});

		test('scrolls to the end without errors', async ({ page, baseURL }) => {
			const problems = watch(page, baseURL);
			await page.goto(`${homePath(locale)}?qa=1`);
			await homeReady(page);
			await expect(page.locator('h1')).toBeVisible();
			await scrollThrough(page);
			const overflow = await page.evaluate(
				() => document.documentElement.scrollWidth - document.documentElement.clientWidth,
			);
			expect(overflow).toBeLessThanOrEqual(0);
			// The stage of the column clips its titles, so a title too long for the window shows up only here
			const cut = await page.locator('#bild-2 h2 [data-shown]').evaluateAll((titles) =>
				titles.flatMap((title) => {
					const text = document.createRange();
					text.selectNodeContents(title);
					const { left, right } = text.getBoundingClientRect();
					return left < 0 || right > innerWidth ? [title.textContent] : [];
				}),
			);
			expect(cut).toEqual([]);
			expect(problems).toEqual([]);
		});
	});
}

// ---------------------------------------------------------------------------------------------------------
// The two ways to the app

test('the app badges open a window that fits the device', async ({ page, isMobile }) => {
	await page.route('**/download/manawg.apk', (route) =>
		route.fulfill({
			body: 'apk',
			contentType: 'application/vnd.android.package-archive',
			headers: { 'Content-Disposition': 'attachment' },
		}),
	);
	await page.goto('/en?qa=1');
	await homeReady(page);
	const android = page.locator('dialog#android');
	const iphone = page.locator('dialog#iphone');
	const iphoneBadge = page.locator('h1 ~ div a[href="/en/flat-share-app"]');
	await expect(android).toBeHidden();
	await page.locator('h1 ~ div a[href="/en/android"]').click();
	await expect(android).toBeVisible();
	// The guide in pictures stays in sight after the download
	await expect(android.locator('ol > li')).toHaveCount(4);
	const file = android.locator('a[download]');
	if (isMobile) {
		const download = page.waitForEvent('download');
		await file.click();
		expect((await download).suggestedFilename()).toBe('manawg.apk');
	} else {
		await expect(file).toHaveCount(0);
		await expect(android.locator('img[src="/app-qr.svg"]')).toBeVisible();
	}
	await android.locator('form button').click();
	await expect(android).toBeHidden();
	if (isMobile) {
		// An Android phone shows only its own badge
		await expect(iphoneBadge).toBeHidden();
	} else {
		await iphoneBadge.click();
		await expect(iphone).toBeVisible();
		await expect(iphone.locator('ol > li')).toHaveCount(4);
		await expect(iphone.locator('img[src="/app-qr.svg"]')).toBeVisible();
	}
	// Where the code leads: a phone opens its own window, whichever was asked for
	await page.goto('/en?qa=1#iphone');
	await page.reload();
	await expect(isMobile ? android : iphone).toBeVisible();
});

// ---------------------------------------------------------------------------------------------------------
// Which language a visitor gets

test.describe('language of the arrival', () => {
	const get = (request: APIRequestContext, path: string, headers: Record<string, string>) =>
		request.get(path, { headers, maxRedirects: 0 });

	test('a system in another language is sent to that language, once', async ({ request }) => {
		const redirected = async (acceptLanguage: string, path = '/') => {
			const res = await get(request, path, { 'Accept-Language': acceptLanguage });
			return res.status() === 307 ? pathOf(res.headers().location ?? null) : res.status();
		};
		for (const locale of HOME_ONLY)
			expect(await redirected(LANGUAGES[locale].tag)).toBe(`/${locale}`);
		expect(await redirected('en-GB,en;q=0.9')).toBe('/en');
		// The first language on offer wins, whatever its place in the header
		expect(await redirected('ja;q=1,fr;q=0.5,es;q=0.9')).toBe('/es');
		// A language the site does not offer ends up on English
		expect(await redirected('ja')).toBe('/en');
		// German systems and requests without a preference stay
		expect(await redirected('de-DE,de;q=0.9')).toBe(200);
		expect((await request.get('/', { maxRedirects: 0 })).status()).toBe(200);
		// A page that exists in German and English only falls back to English
		expect(await redirected('es', '/ratgeber')).toBe('/en/guides');
	});

	test('an address in a language of its own is never redirected', async ({ request }) => {
		for (const path of ['/en', '/en/guides', ...HOME_ONLY.map((l) => `/${l}`)]) {
			const res = await get(request, path, { 'Accept-Language': 'de-DE' });
			expect(res.status(), path).toBe(200);
		}
	});

	test('the stored choice beats the system, crawlers keep the address', async ({ request }) => {
		const cookie = await get(request, '/', {
			'Accept-Language': 'de-DE',
			Cookie: `${COOKIE}=fr`,
		});
		expect(cookie.status()).toBe(307);
		expect(pathOf(cookie.headers().location ?? null)).toBe('/fr');
		const german = await get(request, '/', { 'Accept-Language': 'es', Cookie: `${COOKIE}=de` });
		expect(german.status()).toBe(200);
		const crawler = await get(request, '/', {
			'Accept-Language': 'es',
			'User-Agent': 'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)',
		});
		expect(crawler.status()).toBe(200);
	});

	test('the old home address of a language moves to its own', async ({ request }) => {
		for (const locale of HOME_ONLY) {
			const res = await request.get(`/home/${locale}`, { maxRedirects: 0 });
			expect(res.status()).toBe(308);
			expect(pathOf(res.headers().location ?? null)).toBe(`/${locale}`);
		}
	});

	test.describe('a browser in Spanish', () => {
		test.use({ locale: 'es-ES' });

		test('arrives on /es and the language menu stores the choice', async ({ page, context }) => {
			await page.goto('/?qa=1');
			await expect(page).toHaveURL(/\/es\?qa=1$/);
			await expect(page.locator('html')).toHaveAttribute('lang', LANGUAGES.es.lang);
			await homeReady(page);
			// The menu lists every other language, each as a link to its home page in its own name
			await page.locator('#fusszeile').scrollIntoViewIfNeeded();
			const menu = page.locator('#fusszeile a[data-lang-link]');
			await expect(menu).toHaveCount(LOCALES.length - 1);
			await menu.filter({ hasText: LANGUAGES.de.name }).click();
			await expect(page).toHaveURL(/\/$/);
			const stored = async () => (await context.cookies()).find((c) => c.name === COOKIE)?.value;
			await expect.poll(stored).toBe('de');
			// The browser still prefers Spanish, but a choice made by hand wins from now on
			await page.goto('/');
			await expect(page).toHaveURL(/\/$/);
			await expect(page.locator('html')).toHaveAttribute('lang', LANGUAGES.de.lang);
		});
	});
});

test.describe('the offer of a language', () => {
	test.use({ locale: 'es-ES' });
	const offer = (page: Page) => page.locator('aside[lang]');

	test('appears for a visitor whose language differs and stays away once closed', async ({
		page,
		context,
	}) => {
		await page.goto('/en?qa=1');
		await homeReady(page);
		await expect(offer(page)).toBeVisible();
		await expect(offer(page)).toHaveAttribute('lang', LANGUAGES.es.lang);
		await expect(offer(page).locator('a[data-lang-link]')).toHaveAttribute('href', '/es');
		await offer(page).getByRole('button').click();
		await expect(offer(page)).toHaveCount(0);
		// Closing is not a choice: the cookie would send the visitor to English from every German address
		expect((await context.cookies()).some((c) => c.name === COOKIE)).toBe(false);

		await page.reload();
		await homeReady(page);
		await page.waitForTimeout(500);
		await expect(offer(page)).toHaveCount(0);
		// Nor on another page of the same language
		await page.goto('/en/guides');
		await page.waitForTimeout(500);
		await expect(offer(page)).toHaveCount(0);
	});

	test('does not appear where the page already speaks the visitor language', async ({ page }) => {
		await page.goto('/es?qa=1');
		await homeReady(page);
		await page.waitForTimeout(500);
		await expect(offer(page)).toHaveCount(0);
	});

	test('following it leads to the page in that language and stores the choice', async ({
		page,
		context,
	}) => {
		await page.goto('/en');
		await offer(page).locator('a[data-lang-link]').click();
		await expect(page).toHaveURL(/\/es$/);
		await expect(page.locator('html')).toHaveAttribute('lang', LANGUAGES.es.lang);
		const stored = (await context.cookies()).find((c) => c.name === COOKIE)?.value;
		expect(stored).toBe('es');
	});
});

// ---------------------------------------------------------------------------------------------------------
// Keyboard and reduced motion

test.describe('keyboard', () => {
	test('the skip link is the first stop and moves the focus to the content', async ({ page }) => {
		await page.goto('/en?qa=1');
		await homeReady(page);
		await page.keyboard.press('Tab');
		const skip = page.locator('a.skip-link');
		await expect(skip).toBeFocused();
		await expect(skip).toBeInViewport({ ratio: 1 });
		await page.keyboard.press('Enter');
		await expect(page).toHaveURL(/#content$/);
		await expect(page.locator('#content')).toBeFocused();
	});
});

test.describe('reduced motion', () => {
	test.use({ reducedMotion: 'reduce' });

	test('shows the still picture of the column instead of the canvas', async ({ page, baseURL }) => {
		const problems = watch(page, baseURL);
		await page.goto('/en?qa=1');
		await homeReady(page);
		const way = page.locator('#bild-2 [data-still]');
		await way.scrollIntoViewIfNeeded();
		await expect(way).toHaveCount(1);
		await expect(way.locator('canvas')).toHaveCount(0);
		const picture = way.locator('img');
		await picture.scrollIntoViewIfNeeded();
		await expect
			.poll(() => picture.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth))
			.toBeGreaterThan(0);
		await scrollThrough(page);
		expect(problems).toEqual([]);
	});
});

test('Nyx spans the window and her cloth runs into the night without a seam', async ({ page }) => {
	await page.goto('/en?qa=1');
	await homeReady(page);
	const [nyx, night, width] = await page.evaluate(() => {
		const box = (el: Element | null) => (el as HTMLElement).getBoundingClientRect();
		const plate = box(document.querySelector('[data-art="nyx"]'));
		return [
			{ left: plate.left, right: plate.right, bottom: plate.bottom },
			{ top: box(document.getElementById('bild-5')).top },
			document.documentElement.clientWidth,
		] as const;
	});
	expect(nyx.left).toBeLessThanOrEqual(0);
	expect(nyx.right).toBeGreaterThanOrEqual(width);
	expect(nyx.bottom).toBeGreaterThanOrEqual(night.top - 1);
});

test('animation loop stops while the tab is hidden', async ({ page }) => {
	await page.addInitScript(() => {
		const w = window as unknown as { __raf: number };
		w.__raf = 0;
		const raf = window.requestAnimationFrame.bind(window);
		window.requestAnimationFrame = (cb) => {
			w.__raf++;
			return raf(cb);
		};
	});
	await page.goto('/en?qa=1');
	await homeReady(page);
	const count = () => page.evaluate(() => (window as unknown as { __raf: number }).__raf);
	await page.evaluate(() => {
		Object.defineProperty(document, 'hidden', { configurable: true, get: () => true });
		document.dispatchEvent(new Event('visibilitychange'));
	});
	const before = await count();
	await page.waitForTimeout(500);
	expect((await count()) - before).toBeLessThanOrEqual(1);
});

// ---------------------------------------------------------------------------------------------------------
// Pages, guides, calculators and the demo

const PAGES = [
	'/ratgeber',
	'/putzplan-vorlage',
	'/wg-miete-rechner',
	'/wer-schuldet-wem-rechner',
	'/nebenkosten-tagesgenau-rechner',
	'/open-source-splitwise-alternativen',
	'/putzplan-selbst-hosten',
	'/ki-assistent',
	'/android',
	'/sachen-einlagern-auslandssemester',
	'/wg-anmeldung',
	'/impressum',
	'/datenschutz',
	'/en/guides',
	'/en/split-flat-costs',
	'/en/who-owes-whom-calculator',
	'/en/split-bill-by-days-calculator',
	'/en/open-source-splitwise-alternatives',
	'/en/self-hosted-chore-tracker',
	'/en/ai-assistant',
	'/en/android',
	'/en/anmeldung-shared-flat',
	'/en/privacy',
];

for (const path of PAGES) {
	test(`page ${path} renders`, async ({ page, baseURL }) => {
		const problems = watch(page, baseURL);
		const res = await page.goto(path);
		expect(res?.status()).toBe(200);
		await expect(page.locator('h1')).toBeVisible();
		expect(problems).toEqual([]);
	});
}

test('flatmate handover demo link keeps its locale and is counted', async ({
	page,
	context,
	baseURL,
}) => {
	if (!baseURL) throw new Error('Missing test base URL');
	await context.addCookies([{ name: 'manawg_locale', value: 'de', url: baseURL }]);
	for (const [path, name, href, alternateLang, alternateHref] of [
		[
			'/mitbewohner-kuendigen',
			'ManaWG-Demo',
			'/demo',
			'en',
			'https://manawg.com/en/asking-a-flatmate-to-leave',
		],
		[
			'/en/asking-a-flatmate-to-leave',
			'ManaWG demo',
			'/en/demo',
			'de',
			'https://manawg.com/mitbewohner-kuendigen',
		],
	] as const) {
		const response = await page.goto(path);
		expect(response?.status()).toBe(200);
		await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
			'href',
			`https://manawg.com${path}`,
		);
		await expect(
			page.locator(`link[rel="alternate"][hreflang="${alternateLang}"]`),
		).toHaveAttribute('href', alternateHref);
		const demo = page.getByRole('link', { name, exact: true });
		await expect(demo).toHaveAttribute('href', href);
		await expect(demo).toHaveAttribute('data-cta', 'topic_text_demo');
	}
});

test('WG registration handoff links are localized and counted', async ({
	page,
	context,
	baseURL,
}) => {
	if (!baseURL) throw new Error('Missing test base URL');
	await context.addCookies([{ name: 'manawg_locale', value: 'de', url: baseURL }]);
	for (const [
		path,
		sectionId,
		expenseLabel,
		expenseHref,
		demoLabel,
		demoHref,
		title,
		description,
	] of [
		[
			'/wg-anmeldung',
			'die-erste-gemeinsame-ausgabe-teilen',
			'WG-Kasse von ManaWG',
			'/wg-kasse',
			'ManaWG-Demo',
			'/demo',
			'WG-Anmeldung: Wer stellt die Wohnungsgeberbestätigung aus?',
			'Bei Untermiete stellt der Hauptmieter die Wohnungsgeberbestätigung aus, binnen zwei Wochen. Mit Muster und Hilfe, falls er sich weigert (bis 1.000 € Bußgeld).',
		],
		[
			'/en/anmeldung-shared-flat',
			'split-your-first-shared-purchase',
			'shared expenses',
			'/en/shared-expenses',
			'ManaWG demo',
			'/en/demo',
			'Anmeldung in a flat share: deadline and form | ManaWG',
			'Register your address (Anmeldung) in a German flat share: the two-week deadline, who issues the landlord’s move-in confirmation and what to do if it is refused.',
		],
	] as const) {
		const response = await page.goto(path);
		expect(response?.status()).toBe(200);
		await expect(page).toHaveTitle(title);
		await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', description);
		const handoff = page.locator(`#${sectionId}`);
		await expect(handoff.getByRole('link', { name: expenseLabel, exact: true })).toHaveAttribute(
			'href',
			expenseHref,
		);
		const demo = handoff.getByRole('link', { name: demoLabel, exact: true });
		await expect(demo).toHaveAttribute('href', demoHref);
		await expect(demo).toHaveAttribute('data-cta', 'topic_text_demo');
		for (const href of [expenseHref, demoHref]) {
			const linkedPage = await page.request.get(new URL(href, baseURL).toString());
			expect(linkedPage.status()).toBe(200);
		}
	}
});

test('moving-out and house-rules guides link contextually to the flatmate notice guide', async ({
	page,
	context,
	baseURL,
}) => {
	if (!baseURL) throw new Error('Missing test base URL');
	await context.addCookies([{ name: 'manawg_locale', value: 'de', url: baseURL }]);
	for (const [path, name, href] of [
		['/wg-auszug-checkliste', 'Mitbewohner kündigen', '/mitbewohner-kuendigen'],
		['/wg-regeln', 'Mitbewohner kündigen', '/mitbewohner-kuendigen'],
		['/en/moving-out-checklist', 'asking a flatmate to leave', '/en/asking-a-flatmate-to-leave'],
		['/en/house-rules', 'asking a flatmate to leave', '/en/asking-a-flatmate-to-leave'],
	] as const) {
		const response = await page.goto(path);
		expect(response?.status()).toBe(200);
		await expect(page.locator(`main section a[href="${href}"]`).first()).toHaveText(name);
		await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
			'href',
			`https://manawg.com${path}`,
		);
	}
});

test('roommate guide offers a next step from the move-in checklist', async ({
	page,
	context,
	baseURL,
}) => {
	if (!baseURL) throw new Error('Missing test base URL');
	await context.addCookies([{ name: 'manawg_locale', value: 'de', url: baseURL }]);
	await page.goto('/mitbewohner-finden');
	await expect(
		page.getByRole('heading', { name: 'Mitbewohner gesucht: Textvorlage für die WG-Anzeige' }),
	).toBeVisible();
	const checklist = page.locator('#vor-dem-einzug');
	await expect(checklist.getByRole('listitem')).toHaveCount(4);
	await expect(
		checklist.getByRole('link', { name: 'kostenlose Putzplan-Vorlage' }),
	).toHaveAttribute('href', '/putzplan-vorlage');
	await expect(checklist.getByRole('link', { name: 'WG-Kasse' })).toHaveAttribute(
		'href',
		'/wg-kasse',
	);
	await expect(checklist.getByRole('link', { name: 'Erstellt kostenlos eure WG' })).toHaveAttribute(
		'href',
		'https://app.manawg.com/signup?action=create',
	);
	await checklist.getByRole('link', { name: 'Demo ohne Konto' }).click();
	await expect(page).toHaveURL(/\/demo$/);
	await expect(page.locator('iframe[title="ManaWG-Demo mit Beispieldaten"]')).toBeVisible();
});

// One static 404 page holds every language and shows the one of the address; German addresses carry none,
// so a German system gets German there.
for (const [path, locale] of [
	['/gibts-nicht', 'de'],
	['/en/does-not-exist', 'en'],
	...HOME_ONLY.map((l) => [`/${l}/unknown`, l] as const),
] as readonly (readonly [string, Locale])[]) {
	test.describe(`unknown path ${path}`, () => {
		test.use({ locale: LANGUAGES[locale].tag });

		test('answers 404 in its language', async ({ page }) => {
			const res = await page.goto(path);
			expect(res?.status()).toBe(404);
			await expect(page.locator('html')).toHaveAttribute('lang', LANGUAGES[locale].lang);
			await expect(page.locator('h1:visible')).toHaveText(SYSTEM[locale].notFound.title);
		});
	});
}

test('machine-readable files', async ({ request }) => {
	for (const path of [
		'/feed.xml',
		'/en/feed.xml',
		'/llms.txt',
		'/en/llms.txt',
		'/llms-full.txt',
		'/en/llms-full.txt',
		'/sitemap.xml',
		'/robots.txt',
	]) {
		const res = await request.get(path);
		expect(res.status(), path).toBe(200);
		expect((await res.text()).length, path).toBeGreaterThan(100);
	}
});

test('the sitemap lists the home page of every language with all its alternates', async ({
	request,
}) => {
	const xml = await (await request.get('/sitemap.xml')).text();
	const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => pathOf(m[1] ?? null));
	for (const locale of LOCALES) {
		expect(locs, locale).toContain(homePath(locale));
		expect(xml, locale).toMatch(new RegExp(`hreflang="${locale}" href="[^"]*${homePath(locale)}"`));
	}
});

// The printable templates linked from the template pages must exist (generated by pnpm templates).
for (const path of ['/putzplan-vorlage', '/en/cleaning-rota-template']) {
	test(`template downloads linked on ${path} are served`, async ({ page, request }) => {
		await page.goto(path);
		const links = await page
			.locator('a[href*="/vorlagen/"]')
			.evaluateAll((anchors) => anchors.map((a) => (a as HTMLAnchorElement).pathname));
		expect(links).toHaveLength(8);
		for (const link of links) {
			const res = await request.get(link);
			expect(res.status(), link).toBe(200);
			expect(res.headers()['content-type'], link).toMatch(
				link.endsWith('.pdf') ? /application\/pdf/ : /spreadsheetml\.sheet/,
			);
			expect((await res.body()).length, link).toBeGreaterThan(1000);
		}
	});
}

// A table may scroll sideways inside its own region: the region must be reachable by keyboard and have a name.
for (const [path, locale] of [
	['/wg-miete-rechner', 'de-DE'],
	['/putzplan-erstellen', 'de-DE'],
	['/en/rent-split-calculator', 'en-GB'],
	['/en/open-source-splitwise-alternatives', 'en-GB'],
] as const) {
	test.describe(`tables on ${path}`, () => {
		test.use({ locale });

		test('sit in labelled, focusable regions', async ({ page }) => {
			await page.setViewportSize({ width: 390, height: 844 });
			await page.goto(path);
			await expect(page.locator('table').first()).toBeAttached();
			const regions = await page.locator('table').evaluateAll((tables) =>
				tables.map((table) => {
					const region = table.closest('[role="region"]');
					return {
						found: region !== null,
						tabindex: region?.getAttribute('tabindex') ?? null,
						label: region?.getAttribute('aria-label') ?? '',
					};
				}),
			);
			for (const region of regions) {
				expect(region.found).toBe(true);
				expect(region.tabindex).toBe('0');
				expect(region.label).not.toBe('');
			}
		});
	});
}

// The demo is the real app on sample data: it scrolls by itself, and what a visitor does changes the flat.
test('the demo app works', async ({ page }) => {
	const errors: string[] = [];
	page.on('pageerror', (error) => errors.push(error.message));
	await page.goto('/en/demo');
	const app = page.frameLocator('iframe');
	await expect(app.getByText('You get back from Lea and Mika')).toBeVisible();
	await page.locator('iframe').hover();
	await page.mouse.wheel(0, 300);
	await expect
		.poll(() => app.locator('html').evaluate((html) => html.scrollTop))
		.toBeGreaterThan(50);

	await app.getByRole('link', { name: 'Shopping', exact: true }).click();
	await app.getByRole('button', { name: 'I am going shopping' }).click();
	await expect(app.getByRole('button', { name: 'The others know' })).toBeVisible();
	const item = app.getByRole('textbox', { name: 'Item name' });
	await item.fill('Tomatoes');
	await item.press('Enter');
	await expect(app.getByRole('checkbox', { name: /Tomatoes/ })).toBeVisible();

	// The legal pages are those of this site, in a tab of their own.
	await page.context().route('https://manawg.com/**', (route) => route.fulfill({ body: '' }));
	await app.getByRole('link', { name: 'Home', exact: true }).click();
	await app.locator('a[href$="/settings"]').first().click();
	await app.locator('a[href="#data"]').click();
	const popup = page.waitForEvent('popup');
	await app.getByRole('link', { name: 'Legal notice' }).click();
	await expect(await popup).toHaveURL('https://manawg.com/en/legal-notice');

	// A reload starts over, in the language of the page.
	await app.locator('html').evaluate(() => setTimeout(() => location.reload()));
	await expect(app.getByText('You get back from Lea and Mika')).toBeVisible();
	// Nothing of it stays on the device or leaves it.
	expect(await page.evaluate(() => [document.cookie, localStorage.length])).toEqual(['', 0]);
	expect(errors).toEqual([]);
});

// Areas count in tenths of a square metre: a room below that has no share, instead of "NaN €".
test.describe('rent calculator', () => {
	test.use({ locale: 'de-DE' });

	test('leaves out rooms that round to nothing', async ({ page }) => {
		await page.goto('/wg-miete-rechner');
		await page.getByLabel('Gemeinschaftsfläche in m²').fill('0');
		const rooms = page.locator('fieldset input');
		for (const i of [0, 1, 2]) await rooms.nth(i).fill('0,04');
		await expect(page.getByText('Tragt die Miete und mindestens zwei Zimmer ein.')).toBeVisible();
		await expect(page.getByText(/NaN/)).toHaveCount(0);
	});
});

// The settle-up calculator answers with the fewest transfers and never scrolls sideways on a phone.
for (const [path, locale, three, amountField] of [
	['/wer-schuldet-wem-rechner', 'de-DE', '3 Überweisungen', 'Bezahlt von Jonas in Euro'],
	['/en/who-owes-whom-calculator', 'en-GB', '3 transfers', 'Amount paid by Jonas in euros'],
] as const) {
	test.describe(`settle-up calculator on ${path}`, () => {
		// German pages redirect visitors whose browser prefers English.
		test.use({ locale });

		test('works at 320 px', async ({ page }) => {
			await page.setViewportSize({ width: 320, height: 640 });
			await page.goto(path);
			const result = page.getByRole('heading', { level: 3, name: three });
			await expect(result).toBeVisible();
			await page.getByLabel(amountField).fill('100');
			await expect(result).toHaveCount(0);
			await page.getByLabel(amountField).fill('20');
			await expect(result).toBeVisible();
			const overflow = await page.evaluate(
				() => document.documentElement.scrollWidth - document.documentElement.clientWidth,
			);
			expect(overflow).toBeLessThanOrEqual(0);
		});
	});
}

// The by-days calculator splits the example exactly and never scrolls sideways on a phone.
for (const [path, locale, caption, share, billField, personField] of [
	[
		'/nebenkosten-tagesgenau-rechner',
		'de-DE',
		'Anteil je Person nach Tagen',
		'255,37 €',
		'Betrag der Rechnung in Euro',
		'Bis, Ben: letzter Tag',
	],
	[
		'/en/split-bill-by-days-calculator',
		'en-GB',
		'Share per person by days',
		'€255.37',
		'Bill amount in euros',
		'To, Ben: last day',
	],
] as const) {
	test.describe(`by-days calculator on ${path}`, () => {
		// German pages redirect visitors whose browser prefers English.
		test.use({ locale });

		test('works at 320 px', async ({ page }) => {
			await page.setViewportSize({ width: 320, height: 640 });
			await page.goto(path);
			const table = page.getByRole('table', { name: caption, exact: true });
			await expect(table).toBeVisible();
			await expect(table.getByRole('cell', { name: share })).toBeVisible();
			await page.getByLabel(billField).fill('abc');
			await expect(table).toHaveCount(0);
			await page.getByLabel(billField).fill('1234.56');
			await page.getByLabel(personField).fill('2025-12-01');
			await expect(table).toBeVisible();
			const overflow = await page.evaluate(
				() => document.documentElement.scrollWidth - document.documentElement.clientWidth,
			);
			expect(overflow).toBeLessThanOrEqual(0);
		});
	});
}

// The comparison page keeps its tables inside their own scroll regions: the page itself never scrolls sideways on a phone.
for (const [path, locale] of [
	['/open-source-splitwise-alternativen', 'de-DE'],
	['/en/open-source-splitwise-alternatives', 'en-GB'],
] as const) {
	test.describe(`comparison page ${path}`, () => {
		// German pages redirect visitors whose browser prefers English.
		test.use({ locale });

		test('does not scroll sideways at 320 px', async ({ page }) => {
			await page.setViewportSize({ width: 320, height: 640 });
			await page.goto(path);
			await expect(page.getByRole('table')).toHaveCount(3);
			const overflow = await page.evaluate(
				() => document.documentElement.scrollWidth - document.documentElement.clientWidth,
			);
			expect(overflow).toBeLessThanOrEqual(0);
		});
	});
}

// The self-hosting page has one comparison table in its own scroll region.
for (const [path, locale] of [
	['/putzplan-selbst-hosten', 'de-DE'],
	['/en/self-hosted-chore-tracker', 'en-GB'],
] as const) {
	test.describe(`self-hosting page ${path}`, () => {
		test.use({ locale });

		test('does not scroll sideways at 320 px', async ({ page }) => {
			await page.setViewportSize({ width: 320, height: 640 });
			await page.goto(path);
			await expect(page.getByRole('table')).toHaveCount(1);
			const overflow = await page.evaluate(
				() => document.documentElement.scrollWidth - document.documentElement.clientWidth,
			);
			expect(overflow).toBeLessThanOrEqual(0);
		});
	});
}
