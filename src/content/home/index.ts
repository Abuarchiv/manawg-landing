import type { Locale } from '@/lib/locale';
import { de } from './de';
import { en } from './en';
import { es } from './es';
import { fr } from './fr';
import { it } from './it';
import { nl } from './nl';
import { pl } from './pl';
import { pt } from './pt';
import { tr } from './tr';
import type { HomeCopy } from './types';

/** Copy of the home page per language. Server only: a page hands its own language to the client (landing/dict.tsx). */
export const HOME_COPY: Record<Locale, HomeCopy> = { de, en, es, fr, it, nl, pl, pt, tr };
