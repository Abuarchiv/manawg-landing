import type { ReactNode } from 'react';
import { SiteLayout, siteMetadata, siteViewport } from '@/lib/site';
import '../globals.css';

export const metadata = siteMetadata('de');
export const viewport = siteViewport;

export default function RootLayout({ children }: { children: ReactNode }) {
	return <SiteLayout locale="de">{children}</SiteLayout>;
}
