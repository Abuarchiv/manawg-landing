'use client';

import { createContext, useContext } from 'react';
import type { homeLinks } from '@/content/home/links';
import type { HomeCopy } from '@/content/home/types';
import type { Locale } from '@/lib/locale';

/** The home page in one language: its copy, its links and which language it is. */
export type Home = HomeCopy & { locale: Locale; links: ReturnType<typeof homeLinks> };

/** Sits at the root of <Landing>; every component reads its strings with useDict(). */
export const DictContext = createContext<Home | null>(null);

export function useDict(): Home {
	const home = useContext(DictContext);
	if (!home) throw new Error('useDict: missing <DictContext>');
	return home;
}
