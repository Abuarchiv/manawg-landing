import { expect, type Page, test } from '@playwright/test';

/** Collects page errors, console errors and failed same-origin requests. */
function watch(page: Page) {
	const problems: string[] = [];
	page.on('pageerror', (e) => problems.push(`pageerror: ${e.message}`));
	page.on('console', (m) => {
		if (m.type() === 'error') problems.push(`console: ${m.text()}`);
	});
	page.on('response', (r) => {
		if (r.status() >= 400 && r.url().startsWith(page.url().split('/').slice(0, 3).join('/')))
			problems.push(`${r.status()} ${r.url()}`);
	});
	return problems;
}

for (const path of ['/', '/en']) {
	test(`home ${path} scrolls to the end without errors`, async ({ page }) => {
		const problems = watch(page);
		await page.goto(`${path}?qa=1`);
		// The engine reports ready once the first hero frame (or its 2D fallback) is drawn
		await page.waitForFunction(() => window.__landing?.ready === true);
		await expect(page.locator('h1').first()).toBeVisible();
		const height = await page.evaluate(() => document.documentElement.scrollHeight);
		for (let y = 0; y <= height; y += 900) {
			await page.evaluate((top) => window.scrollTo(0, top), y);
			await page.waitForTimeout(120);
		}
		await expect(page.locator('#fusszeile')).toBeInViewport();
		expect(problems).toEqual([]);
	});
}

// The WebGL hero (hero.ts) requests the GPU probe and the mountain mask when it starts; the still hero does neither (#126)
const glRequests = (page: Page) => {
	const urls: string[] = [];
	page.on('request', (r) => {
		if (/\/gl-probe\.js|mountain-mask\.webp/.test(r.url())) urls.push(r.url());
	});
	return urls;
};

test('hero loads WebGL only on large screens without reduced motion', async ({ page }, info) => {
	const urls = glRequests(page);
	await page.goto('/?qa=1');
	await page.waitForFunction(() => window.__landing?.ready === true);
	await page.waitForTimeout(500);
	if (info.project.name === 'phone') expect(urls).toEqual([]);
	else expect(urls.length).toBeGreaterThan(0);
});

test('hero stays still with reduced motion', async ({ page }) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	const urls = glRequests(page);
	await page.goto('/?qa=1');
	await page.waitForFunction(() => window.__landing?.ready === true);
	await page.waitForTimeout(500);
	expect(urls).toEqual([]);
});

test('hero switches to the still image when reduced motion turns on after load', async ({
	page,
}) => {
	await page.setViewportSize({ width: 1440, height: 900 }); // large window: WebGL hero
	await page.goto('/?qa=1');
	const hero = page.locator('canvas[data-intro="hero"]');
	await expect(hero).toHaveAttribute('data-hero', 'gl');
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await expect(hero).toHaveAttribute('data-hero', 'still');
});

test('hero switches to the still image when the window becomes narrow', async ({ page }) => {
	await page.setViewportSize({ width: 1440, height: 900 }); // large window: WebGL hero
	await page.goto('/?qa=1');
	const hero = page.locator('canvas[data-intro="hero"]');
	await expect(hero).toHaveAttribute('data-hero', 'gl');
	await page.setViewportSize({ width: 412, height: 823 });
	await expect(hero).toHaveAttribute('data-hero', 'still');
});

test('still hero gets ready when the mountain image fails', async ({ page }) => {
	await page.setViewportSize({ width: 412, height: 823 }); // phone size: still hero
	await page.route('**/hero/mountain.webp', (r) => r.abort());
	await page.goto('/?qa=1');
	await page.waitForFunction(() => window.__landing?.ready === true, null, { timeout: 5000 });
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
	await page.goto('/?qa=1');
	await page.waitForFunction(() => window.__landing?.ready === true);
	const count = () => page.evaluate(() => (window as unknown as { __raf: number }).__raf);
	await page.evaluate(() => {
		Object.defineProperty(document, 'hidden', { configurable: true, get: () => true });
		document.dispatchEvent(new Event('visibilitychange'));
	});
	const before = await count();
	await page.waitForTimeout(500);
	expect((await count()) - before).toBeLessThanOrEqual(1);
});

const PAGES = [
	'/ratgeber',
	'/putzplan-vorlage',
	'/wg-miete-rechner',
	'/wer-schuldet-wem-rechner',
	'/nebenkosten-tagesgenau-rechner',
	'/open-source-splitwise-alternativen',
	'/putzplan-selbst-hosten',
	'/ki-assistent',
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
	'/en/anmeldung-shared-flat',
	'/en/privacy',
];

for (const path of PAGES) {
	test(`page ${path} renders`, async ({ page }) => {
		const problems = watch(page);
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

// One static 404 page holds both languages and hides the other one with CSS.
for (const [path, heading] of [
	['/gibts-nicht', 'Seite nicht gefunden'],
	['/en/does-not-exist', 'Page not found'],
] as const) {
	test(`unknown path ${path} answers 404 in its language`, async ({ page }) => {
		const res = await page.goto(path);
		expect(res?.status()).toBe(404);
		await expect(page.locator('h1:visible')).toHaveText(heading);
	});
}

test('machine-readable files', async ({ request }) => {
	for (const path of [
		'/feed.xml',
		'/en/feed.xml',
		'/llms-full.txt',
		'/sitemap.xml',
		'/robots.txt',
	]) {
		const res = await request.get(path);
		expect(res.status(), path).toBe(200);
		expect((await res.text()).length, path).toBeGreaterThan(100);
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

// A horizontally scrolling table must be reachable by keyboard and have a name.
for (const path of ['/wg-miete-rechner', '/putzplan-erstellen']) {
	test(`scrollable tables on ${path} are focusable regions`, async ({ page }) => {
		await page.setViewportSize({ width: 390, height: 844 });
		await page.goto(path);
		await expect(page.locator('.overflow-x-auto table').first()).toBeVisible();
		const scrollers = await page.locator('.overflow-x-auto').evaluateAll((els) =>
			els
				.filter((el) => el.scrollWidth > el.clientWidth)
				.map((el) => ({
					tabindex: el.getAttribute('tabindex'),
					role: el.getAttribute('role'),
					label: el.getAttribute('aria-label') ?? '',
				})),
		);
		expect(scrollers.length).toBeGreaterThan(0);
		for (const s of scrollers) {
			expect(s.tabindex).toBe('0');
			expect(s.role).toBe('region');
			expect(s.label).not.toBe('');
		}
	});
}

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
		'Ben: letzter Tag',
	],
	[
		'/en/split-bill-by-days-calculator',
		'en-GB',
		'Share per person by days',
		'€255.37',
		'Bill amount in euros',
		'Ben: last day',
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

type RGB = [number, number, number];

// The dimmed FAQ question blends its number into the paper; WCAG 1.4.3 asks 4.5:1 for that blend.
test.describe('light theme', () => {
	test.use({ colorScheme: 'light' });

	for (const path of ['/', '/en']) {
		test(`closed FAQ number on ${path} keeps 4.5:1 after the dim`, async ({ page }) => {
			await page.goto(path);
			await page.waitForFunction(() => document.documentElement.dataset.theme === 'light');
			const question = page.locator('#faq-frage-2');
			await expect(question).toHaveAttribute('aria-expanded', 'false');
			// Wait for the opacity transition to settle on the closed value.
			await expect.poll(() => question.evaluate((el) => getComputedStyle(el).opacity)).toBe('0.72');
			const { fg, opacity, bg } = await page.evaluate(() => {
				const num = document.querySelector('#faq-frage-2 .faq-num') as HTMLElement;
				const rgb = (v: string) => (v.match(/[\d.]+/g) ?? []).slice(0, 3).map(Number) as RGB;
				const probe = document.createElement('i');
				probe.style.color = 'var(--paper)';
				document.body.append(probe);
				const bg = rgb(getComputedStyle(probe).color);
				probe.remove();
				return {
					fg: rgb(getComputedStyle(num).color),
					opacity: Number(getComputedStyle(num.closest('.faq-question') as Element).opacity),
					bg,
				};
			});
			const lum = (c: RGB) => {
				const [r, g, b] = c.map((v) => {
					const s = v / 255;
					return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
				});
				return 0.2126 * (r ?? 0) + 0.7152 * (g ?? 0) + 0.0722 * (b ?? 0);
			};
			// Rendered pixels are 8-bit, so the blend rounds like the compositor does.
			const blend = fg.map((v, i) => Math.round(opacity * v + (1 - opacity) * (bg[i] ?? 0))) as RGB;
			const [a, b] = [lum(blend), lum(bg)];
			expect((Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)).toBeGreaterThanOrEqual(4.5);
		});
	}
});
