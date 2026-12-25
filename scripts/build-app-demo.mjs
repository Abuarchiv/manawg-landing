// Rebuilds public/app-demo, the ManaWG app that /demo shows: the real client on the sample flat of demo.js in there.
// The checkout is changed on the way, so it has to be a throwaway one with its dependencies installed:
//   git clone https://github.com/Abuarchiv/manawg /tmp/manawg && (cd /tmp/manawg && pnpm install)
//   node scripts/build-app-demo.mjs /tmp/manawg
import { spawn, spawnSync } from 'node:child_process';
import { cpSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

if (!process.argv[2])
	throw new Error('usage: node scripts/build-app-demo.mjs <throwaway checkout>');
const web = join(resolve(process.argv[2]), 'apps/web');
const out = resolve(import.meta.dirname, '../public/app-demo');
const BASE = '/app-demo';
const PORT = 3193;
const HOME = `${BASE}/wg/MTE8PZAT`;
const PAGES = ['home', 'activity', 'calendar', 'chat', 'chores', 'expenses', 'import', 'pinboard'];
PAGES.push('recurring', 'reminders', 'settings', 'shopping', 'statement', 'supplies');
const WG_NAME = { de: 'WG Lindenstraße', en: 'Linden Street Flat', es: 'Piso Calle Tilo' };

// ---- The app under /app-demo, with the roster of the sample flat
const patch = (file, edits) => {
	const path = join(web, file);
	let text = readFileSync(path, 'utf8');
	for (const [from, to] of edits) {
		if (text.includes(to)) continue;
		if (!text.includes(from)) throw new Error(`${file}: "${from}" not found`);
		text = text.replace(from, to);
	}
	writeFileSync(path, text);
};
patch('next.config.ts', [['\tdistDir:', `\tbasePath: '${BASE}',\n\tdistDir:`]]);
patch('src/shared/things/index.ts', [
	['`/things/large/', `\`${BASE}/things/large/`],
	['`/things/${', `\`${BASE}/things/\${`],
]);
patch('src/components/entry/StagePhoto.tsx', [['`/entry/', `\`${BASE}/entry/`]]);
patch('src/fixtures/data.ts', [
	["name: 'Kastanienallee 12'", `name: '${WG_NAME.de}'`],
	["name: 'Jonas'", "name: 'Jona'"],
	[
		"name: 'Mina', color: '#0f766e' },",
		`name: 'Mika', color: '#0f766e' },
				{ id: '3b1f0a52-7c4e-4f0b-9a7e-2d6c1e5b8a10', name: 'Lina', color: '#c2410c' },
				{ id: '9e4d2c71-1a3b-4c5d-8e6f-7a8b9c0d1e2f', name: 'Lea', color: '#0369a1' },`,
	],
]);
// The chat comes from demo.js with its times counted from now.
patch('src/fixtures/pages.ts', [
	['buildE2EChatMessages(wg.id).map(', 'buildE2EChatMessages(wg.id).slice(0, 0).map('],
]);
// A frame has no safe area of its own; demo.js sets one for the phone on /demo.
for (const file of readdirSync(join(web, 'src'), { recursive: true })) {
	if (!/\.(tsx?|css)$/.test(file) || file.includes('.test.')) continue;
	const path = join(web, 'src', file);
	const text = readFileSync(path, 'utf8');
	const next = text.replace(/env\(safe-area-inset-/g, 'var(--sai-');
	if (next !== text) writeFileSync(path, next);
}

const env = {
	PATH: process.env.PATH,
	HOME: process.env.HOME,
	CI: 'true',
	E2E_FIXTURE_MODE: 'true',
	NEXT_PUBLIC_E2E_FIXTURE_MODE: 'true',
	NEXT_PUBLIC_DB_DOWN: 'true',
	NEXT_PUBLIC_LEGAL_URL: 'https://manawg.com',
	VERCEL_ENV: 'preview',
	NEXT_TELEMETRY_DISABLED: '1',
	NEXT_DIST_DIR: '.next-demo',
};
const next = join(web, 'node_modules/.bin/next');
rmSync(join(web, '.next-demo'), { recursive: true, force: true });
if (spawnSync(next, ['build'], { cwd: web, env, stdio: 'inherit' }).status !== 0) process.exit(1);

// ---- Record every page once per language
const server = spawn(next, ['start', '--port', String(PORT)], { cwd: web, env, stdio: 'ignore' });
const load = async (page, lang, headers = {}) => {
	const response = await fetch(
		`http://localhost:${PORT}${page === 'home' ? HOME : `${HOME}/${page}`}`,
		{ headers: { cookie: `manawg_locale=${lang}`, 'accept-language': lang, ...headers } },
	);
	if (!response.ok) throw new Error(`${page}: ${response.status}`);
	return (await response.text()).replaceAll(WG_NAME.de, WG_NAME[lang]);
};
try {
	for (let i = 0; ; i++) {
		if (await load('home', 'de').catch(() => null)) break;
		if (i === 60) throw new Error('the app does not start');
		await new Promise((done) => setTimeout(done, 500));
	}
	for (const old of readdirSync(out))
		if (old !== 'demo.js') rmSync(join(out, old), { recursive: true });
	for (const lang of Object.keys(WG_NAME)) {
		mkdirSync(join(out, lang), { recursive: true });
		const html = (await load('home', lang)).replace(/ nonce="[^"]*"/g, '');
		writeFileSync(
			join(out, lang, 'index.html'),
			html.replace('<head>', `<head><script src="${BASE}/demo.js"></script>`),
		);
		for (const page of PAGES)
			writeFileSync(join(out, lang, `${page}.txt`), await load(page, lang, { rsc: '1' }));
	}
} finally {
	server.kill();
}

cpSync(join(web, '.next-demo/static'), join(out, '_next/static'), { recursive: true });
for (const dir of ['things', 'entry'])
	cpSync(join(web, 'public', dir), join(out, dir), { recursive: true });
