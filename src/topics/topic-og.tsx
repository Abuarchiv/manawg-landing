import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';
import type { FullLocale } from '@/lib/locale';
import { topics, ui } from './registry';

const ogSize = { width: 1200, height: 630 };

// OG image per topic page: the green block of the page's head, mark, H1. Font from src/topics.
export async function topicOgImage(locale: FullLocale, slug: string) {
	const t = topics(locale)[slug];
	const txt = ui(locale);

	const [font, mark] = await Promise.all([
		readFile(join(process.cwd(), 'src/topics/newsreader.woff')),
		readFile(join(process.cwd(), 'public/manawg-mark-white.png')),
	]);
	const markSrc = `data:image/png;base64,${mark.toString('base64')}`;
	return new ImageResponse(
		<div
			style={{
				width: '100%',
				height: '100%',
				display: 'flex',
				flexDirection: 'column',
				justifyContent: 'space-between',
				padding: 72,
				background: '#0a6938',
				color: '#fcfcfc',
				fontFamily: 'Newsreader',
			}}
		>
			<div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
				<img src={markSrc} alt="" width={58} height={48} />
				<span style={{ fontSize: 40, letterSpacing: '-0.01em' }}>ManaWG</span>
			</div>
			<div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
				<div style={{ fontSize: 70, letterSpacing: '-0.018em', lineHeight: 1.05 }}>
					{t?.h1 ?? txt.ogFallback}
				</div>
				<div style={{ fontSize: 28 }}>{txt.ogSubtitle}</div>
			</div>
		</div>,
		{ ...ogSize, fonts: [{ name: 'Newsreader', data: font, weight: 400, style: 'normal' }] },
	);
}
