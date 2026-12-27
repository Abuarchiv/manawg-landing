import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';
import sharp from 'sharp';
import { PLATES } from '@/components/landing/film/plates';
import type { FullLocale } from '@/lib/locale';
import { artOf } from './frame';
import { germanSlug, topics, ui } from './registry';

const size = { width: 1200, height: 630 };
const PLATE_WIDTH = 700;

const file = (path: string) => readFile(join(process.cwd(), path));
const dataUrl = (type: string, data: Buffer) =>
	`data:image/${type};base64,${data.toString('base64')}`;

/** Preview picture of a topic page: its head in small, with the title and the same plate. */
export async function topicOgImage(locale: FullLocale, slug: string) {
	const txt = ui(locale);
	const heading = topics(locale)[slug]?.h1 ?? txt.ogFallback;
	const art = artOf(germanSlug(locale, slug));
	const [w, h] = PLATES[art];

	const [serif, sans, mark, engraving] = await Promise.all([
		file('src/topics/newsreader.woff'),
		file('node_modules/@fontsource/mona-sans/files/mona-sans-latin-600-normal.woff'),
		file('src/topics/og-mark.png'),
		// The renderer reads no AVIF
		file(`public/film/${art}-n-s.avif`).then((avif) =>
			sharp(avif).resize(PLATE_WIDTH).png().toBuffer(),
		),
	]);
	const png = await new ImageResponse(
		<div
			style={{
				width: '100%',
				height: '100%',
				display: 'flex',
				flexDirection: 'column',
				justifyContent: 'space-between',
				padding: 64,
				background: '#0a6938',
				color: '#fcfcfc',
			}}
		>
			<img
				src={dataUrl('png', engraving)}
				alt=""
				width={PLATE_WIDTH}
				height={(PLATE_WIDTH * h) / w}
				style={{ position: 'absolute', right: -154, bottom: -24 }}
			/>
			<div
				style={{ display: 'flex', alignItems: 'center', gap: 16, fontFamily: 'Mona', fontSize: 38 }}
			>
				{/* As large as its file, so it stays sharp; it has room for a shadow around the mark */}
				<img
					src={dataUrl('png', mark)}
					alt=""
					width={63}
					height={54}
					style={{ margin: '-1px -2px -4px' }}
				/>
				<span style={{ letterSpacing: '-0.03em' }}>ManaWG</span>
			</div>
			<div
				style={{
					width: 550,
					fontFamily: 'Newsreader',
					fontSize: heading.length > 60 ? 50 : 62,
					letterSpacing: '-0.018em',
					lineHeight: 1.06,
				}}
			>
				{heading}
			</div>
		</div>,
		{
			...size,
			fonts: [
				{ name: 'Newsreader', data: serif, weight: 400 },
				{ name: 'Mona', data: sans, weight: 600 },
			],
		},
	).arrayBuffer();
	// The lines of a plate make a PNG too heavy for the previews of messengers
	const jpeg = await sharp(png).jpeg({ quality: 82, mozjpeg: true }).toBuffer();
	return new Response(new Uint8Array(jpeg), { headers: { 'content-type': 'image/jpeg' } });
}
