import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import type { ReactNode } from 'react';
import { HOME_ONLY, isLocale, type Locale } from '@/lib/locale';
import { SiteLayout, siteMetadata, siteViewport } from '@/lib/site';
import '../../../globals.css';

// The languages that have the home page only. Their address is /<locale>; next.config.ts maps it to this folder,
// because a dynamic segment at the root is already taken by the German topics.

type Props = { params: Promise<{ locale: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => HOME_ONLY.map((locale) => ({ locale }));
export const viewport = siteViewport;

const localeOf = async ({ params }: Props): Promise<Locale> => {
	const { locale } = await params;
	return isLocale(locale) ? locale : notFound();
};

export async function generateMetadata(props: Props): Promise<Metadata> {
	return siteMetadata(await localeOf(props));
}

export default async function RootLayout(props: Props & { children: ReactNode }) {
	return <SiteLayout locale={await localeOf(props)}>{props.children}</SiteLayout>;
}
