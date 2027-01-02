import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import {
	campaignParams,
	ctaId,
	pageReferrer,
	referringDomain,
	safePath,
	sanitizeSentryBreadcrumb,
	sanitizeSentryEvent,
} from './telemetry.ts';

test('page paths are sent as they are, odd paths collapse to one value', () => {
	assert.equal(safePath('/'), '/');
	assert.equal(safePath('/en/guides/wg-putzplan'), '/en/guides/wg-putzplan');
	assert.equal(safePath('/Max.Mustermann@example.com'), '/[other]');
	assert.equal(safePath('/a/b/c/d/e'), '/[other]');
});

test('the button id is a fixed markup id, anything else counts as other', () => {
	assert.equal(ctaId('hero_create'), 'hero_create');
	assert.equal(ctaId(undefined), 'other');
	assert.equal(ctaId('<script>'), 'other');
});

test('campaign tags pass only as short tokens, anything else is dropped', () => {
	assert.deepEqual(campaignParams('?utm_source=awesome-list&utm_medium=listing&ref=hn_2026'), {
		utm_source: 'awesome-list',
		utm_medium: 'listing',
		ref: 'hn_2026',
	});
	assert.deepEqual(campaignParams('?utm_source=max@example.com&ref=a%20b&utm_medium='), {});
	assert.deepEqual(campaignParams(`?ref=${'a'.repeat(41)}&q=wg+app`), {});
	assert.deepEqual(campaignParams(''), {});
});

test('only the domain of an external referrer is sent', () => {
	assert.equal(
		referringDomain('https://www.google.com/search?q=wg+app', 'manawg.com'),
		'www.google.com',
	);
	assert.equal(referringDomain('https://manawg.com/en', 'manawg.com'), undefined);
	assert.equal(referringDomain('', 'manawg.com'), undefined);
});

test('only the first page view carries the entry referrer, clicks keep it', () => {
	const google = 'https://www.google.com/';
	assert.equal(pageReferrer('$pageview', true, google), google);
	assert.equal(pageReferrer('$pageview', false, google), '');
	assert.equal(pageReferrer('app_link_clicked', false, google), google);
});

test('Sentry keeps stack traces but removes personal error and request data', () => {
	const event = {
		user: { email: 'person@example.test' },
		message: 'person@example.test',
		logentry: { message: 'invite secret-value' },
		extra: { email: 'person@example.test' },
		contexts: { browser: { userAgent: 'private-agent' }, trace: { trace_id: 'trace-id' } },
		tags: { account: 'private-account' },
		transaction: '/person@example.test?invite=secret-value',
		culprit: '/person@example.test',
		request: {
			method: 'GET',
			url: 'https://manawg.com/person@example.test?invite=secret-value#private',
			headers: { cookie: 'session-secret' },
			data: { email: 'person@example.test' },
		},
		exception: {
			values: [
				{
					type: 'PrivateAccountError',
					value: 'person@example.test invite secret-value',
					stacktrace: { frames: [{ filename: '/_next/static/chunk.js', lineno: 42 }] },
				},
			],
		},
		breadcrumbs: [{ category: 'http', data: { url: 'https://manawg.com/?token=secret-value' } }],
	};

	const sanitized = sanitizeSentryEvent(event) as typeof event;
	assert.deepEqual(sanitized.user, { geo: {} });
	assert.equal(sanitized.message, undefined);
	assert.equal(sanitized.logentry, undefined);
	assert.equal(sanitized.extra, undefined);
	assert.equal(sanitized.contexts, undefined);
	assert.equal(sanitized.tags, undefined);
	assert.equal(sanitized.transaction, undefined);
	assert.equal(sanitized.culprit, undefined);
	assert.deepEqual(sanitized.request, { method: 'GET', url: 'https://manawg.com' });
	assert.equal(sanitized.exception.values[0]?.type, 'Error');
	assert.equal(sanitized.exception.values[0]?.value, '[redacted]');
	assert.deepEqual(sanitized.exception.values[0]?.stacktrace, {
		frames: [{ filename: '/_next/static/chunk.js', lineno: 42 }],
	});
	assert.equal(sanitized.breadcrumbs, undefined);
	assert.doesNotMatch(
		JSON.stringify(sanitized),
		/person@example\.test|secret-value|session-secret|private-account|private-agent/,
	);
});

test('Sentry breadcrumbs are discarded before they can carry request data', () => {
	assert.equal(
		sanitizeSentryBreadcrumb({
			category: 'http',
			data: { url: 'https://manawg.com/?token=secret' },
		}),
		null,
	);
});

test('the privacy texts name every event the website sends', () => {
	const source = readFileSync('src/lib/telemetry.ts', 'utf8');
	const events = source.match(/capture\(\s*event: ([^,)]+)/)?.[1]?.match(/'([a-z_$]+)'/g) ?? [];
	assert.deepEqual(events, ["'$pageview'", "'app_link_clicked'", "'demo_link_clicked'"]);
	for (const file of ['src/app/(de)/datenschutz/page.tsx', 'src/app/(en)/en/privacy/page.tsx']) {
		const page = readFileSync(file, 'utf8');
		for (const name of [
			'app_link_clicked',
			'demo_link_clicked',
			'utm_source',
			'utm_medium',
			'manawg_funnel',
			'first_expense_created',
		]) {
			assert.match(page, new RegExp(name), `${file}: ${name}`);
		}
		assert.match(page, /Kampagnenkennungen|campaign\s+identifiers/, `${file}: campaign scope`);
		assert.doesNotMatch(
			page,
			/nicht gespeichert\. Die IP|not stored\. The IP/,
			`${file}: storage claim`,
		);
	}
});

test('automated browsers send nothing', async () => {
	process.env.NEXT_PUBLIC_POSTHOG_KEY = 'phc_test';
	const g = globalThis as Record<string, unknown>;
	g.location = { hostname: 'manawg.com', pathname: '/' };
	g.document = { referrer: '' };
	const sendBeacon = (navigator as { sendBeacon?: unknown }).sendBeacon;
	let sent = 0;
	Object.defineProperty(navigator, 'webdriver', { value: true, configurable: true });
	Object.defineProperty(navigator, 'sendBeacon', { value: () => ++sent, configurable: true });
	try {
		const fresh = './telemetry.ts?webdriver';
		const { capture } = (await import(fresh)) as typeof import('./telemetry.ts');
		capture('$pageview');
		assert.equal(sent, 0);
	} finally {
		Object.defineProperty(navigator, 'webdriver', { value: undefined, configurable: true });
		Object.defineProperty(navigator, 'sendBeacon', { value: sendBeacon, configurable: true });
	}
});

test('a failing analytics call never throws into the page', async () => {
	process.env.NEXT_PUBLIC_POSTHOG_KEY = 'phc_test';
	const g = globalThis as Record<string, unknown>;
	g.location = { hostname: 'manawg.com', pathname: '/' };
	g.document = { referrer: '' };
	// Plain http on a LAN address: no crypto.randomUUID, as in browsers outside a secure context.
	// A fresh module instance, because the key is read once at load.
	const fresh = './telemetry.ts?insecure';
	const { capture } = (await import(fresh)) as typeof import('./telemetry.ts');
	const randomUUID = crypto.randomUUID;
	Object.defineProperty(crypto, 'randomUUID', { value: undefined, configurable: true });
	try {
		assert.doesNotThrow(() => capture('$pageview'));
	} finally {
		Object.defineProperty(crypto, 'randomUUID', { value: randomUUID, configurable: true });
	}
});

// The SDK keeps the first fetch it sees for its transport, so all Sentry cases share one stand-in.
const sentryBodies: string[] = [];
const sentryFetch = (async (_url: unknown, init?: { body?: unknown }) => {
	sentryBodies.push(String(init?.body ?? ''));
	return new Response('{}');
}) as typeof globalThis.fetch;

type SentryException = {
	type?: string;
	value?: string;
	stacktrace?: { frames?: Array<{ function?: string }> };
};

/** The exceptions in the Sentry envelopes sent since `from`. */
function sentExceptions(from: number): SentryException[] {
	return sentryBodies.slice(from).flatMap((body) =>
		body
			.split('\n')
			.flatMap((line) => {
				try {
					return [JSON.parse(line) as { exception?: { values?: SentryException[] } }];
				} catch {
					return [];
				}
			})
			.flatMap((item) => item.exception?.values ?? []),
	);
}

/** A page with a Sentry DSN on manawg.com; returns the window handlers the module registers. */
function sentryPage() {
	process.env.NEXT_PUBLIC_SENTRY_DSN = 'https://key@o0.ingest.example.test/1';
	const g = globalThis as Record<string, unknown>;
	g.location = { hostname: 'manawg.com', pathname: '/', href: 'https://manawg.com/' };
	g.document = { referrer: '', addEventListener() {}, removeEventListener() {} };
	g.window = globalThis;
	const handlers: Record<string, (event: unknown) => void> = {};
	g.addEventListener = (name: string, fn: (event: unknown) => void) => {
		handlers[name] = fn;
	};
	g.removeEventListener = () => {};
	const fetch = globalThis.fetch;
	globalThis.fetch = sentryFetch;
	const restore = () => {
		globalThis.fetch = fetch;
		delete process.env.NEXT_PUBLIC_SENTRY_DSN;
		delete g.window;
		delete g.addEventListener;
		delete g.removeEventListener;
	};
	return { handlers, restore };
}

const sentryStarted = () => '__SENTRY__' in globalThis;

// Runs before the error cases below, which start the SDK for the rest of this file.
test('without an error the Sentry SDK never loads, not on idle and not on a timer', async (t) => {
	const { restore } = sentryPage();
	const g = globalThis as Record<string, unknown>;
	g.requestIdleCallback = (fn: () => void) => {
		fn();
		return 1;
	};
	g.cancelIdleCallback = () => {};
	t.mock.timers.enable({ apis: ['setTimeout', 'setInterval'] });
	try {
		const fresh = './telemetry.ts?no-error';
		const { startTelemetry } = (await import(fresh)) as typeof import('./telemetry.ts');
		startTelemetry();
		t.mock.timers.tick(60_000);
		t.mock.timers.reset();
		// Give a scheduled dynamic import time to resolve and run Sentry.init.
		await new Promise((resolve) => setTimeout(resolve, 2000));
		assert.equal(sentryStarted(), false, 'Sentry started without an error');
	} finally {
		t.mock.timers.reset();
		delete g.requestIdleCallback;
		delete g.cancelIdleCallback;
		restore();
	}
});

// Named functions, so the sent stack trace shows it is the original error and not a stand-in.
function setUpStage() {
	return new TypeError('stage set-up failed');
}
function hydrate() {
	return new TypeError('hydration failed');
}

for (const [type, frame, event] of [
	['error', 'setUpStage', { error: setUpStage() }],
	['unhandledrejection', 'hydrate', { reason: hydrate() }],
] as const) {
	test(`the first ${type} loads the Sentry SDK and sends that error`, async () => {
		const { handlers, restore } = sentryPage();
		const from = sentryBodies.length;
		const original = () =>
			sentExceptions(from).find((e) =>
				e.stacktrace?.frames?.some((f) => f.function?.endsWith(frame)),
			);
		try {
			const fresh = `./telemetry.ts?first-${type}`;
			const { startTelemetry } = (await import(fresh)) as typeof import('./telemetry.ts');
			startTelemetry();
			handlers[type]?.(event);
			const deadline = Date.now() + 5000;
			while (!original() && Date.now() < deadline) await new Promise((r) => setTimeout(r, 20));
			const sent = original();
			assert.ok(sent, `the original ${type} (frame ${frame}) reaches Sentry`);
			assert.equal(sent.type, 'TypeError');
			assert.equal(sent.value, '[redacted]');
			// With `auto`, Sentry would store the visitor's IP address with the event.
			const envelopes = sentryBodies.slice(from).filter((body) => body.includes('"exception"'));
			assert.ok(envelopes.length > 0);
			for (const body of envelopes) {
				const inferIp = body.match(/"infer_ip":"\w+"/g) ?? [];
				assert.ok(inferIp.length > 0, 'the envelope says what Sentry may do with the address');
				assert.deepEqual([...new Set(inferIp)], ['"infer_ip":"never"']);
				// Without an empty place, Sentry derives the visitor's city from the sender's address.
				const event = JSON.parse(body.split('\n')[2] ?? '') as { user?: unknown };
				assert.deepEqual(event.user, { geo: {} });
			}
		} finally {
			restore();
		}
	});
}
