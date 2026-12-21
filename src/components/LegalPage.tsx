import Link from 'next/link';
import type { ReactNode } from 'react';
import { LanguageLinks } from '@/components/LanguageLinks';
import type { FullLocale } from '@/lib/locale';
import { LEGAL_PAGES, type LegalPageId } from '@/lib/page-metadata';
import { TEXT_LINK } from '@/lib/text-link';

const HOME: Record<FullLocale, { href: string; label: string }> = {
	de: { href: '/', label: 'ManaWG, zur Startseite' },
	en: { href: '/en', label: 'ManaWG home page' },
};

const FOCUS_RING = 'focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-(--ink)';

/** Frame of the legal pages: name as link to the home page, language switch, title, optional intro, text and links to the other two pages. */
export function LegalPage({
	locale,
	page,
	title,
	intro,
	children,
}: {
	locale: FullLocale;
	page: LegalPageId;
	title: string;
	/** Lines between the title and the text (status, note on the binding version). */
	intro?: ReactNode;
	children: ReactNode;
}) {
	const home = HOME[locale];
	const siblings = (Object.keys(LEGAL_PAGES) as LegalPageId[]).filter((id) => id !== page);
	return (
		<main id="main" tabIndex={-1} className="min-h-screen flex flex-col focus:outline-hidden">
			<div className="flex-1 max-w-2xl mx-auto w-full box-border px-4 pt-[max(2rem,env(safe-area-inset-top))] pb-4">
				<Link
					href={home.href}
					prefetch={false}
					className={`inline-flex items-center gap-3 mb-10 min-h-[44px] text-[16px] font-semibold tracking-[-0.02em] text-(--ink) no-underline ${FOCUS_RING}`}
					aria-label={home.label}
				>
					<span className="mark h-5" />
					ManaWG
				</Link>
				<LanguageLinks
					path={LEGAL_PAGES[page][locale].path}
					className={`float-right inline-flex min-h-[44px] items-center px-3 text-[12px] tracking-[0.01em] text-(--text) transition-colors hover:bg-[rgb(var(--ink-rgb)/0.04)] ${FOCUS_RING}`}
				/>

				<h1
					className={`font-display font-normal text-[30px] sm:text-[34px] leading-[1.08] tracking-[-0.015em] text-(--text) hyphens-auto [overflow-wrap:anywhere] text-balance ${intro ? 'mb-3' : 'mb-8'}`}
				>
					{title}
				</h1>
				{intro}

				<div className="prose prose-sm max-w-none text-(--text) space-y-6 leading-relaxed [&_h2]:font-display [&_h2]:font-normal [&_h2]:text-[22px] [&_h2]:leading-[1.2] [&_h2]:tracking-[-0.012em] [&_a]:text-(--text) [&_a]:underline [&_a]:underline-offset-2 [&_a:focus-visible]:outline-hidden [&_a:focus-visible]:ring-2 [&_a:focus-visible]:ring-(--ink) [&_a:focus-visible]:rounded-xs">
					{children}
				</div>
			</div>

			<footer className="pb-[max(1.5rem,env(safe-area-inset-bottom))] px-4 text-center">
				<p className="text-xs text-(--text)">
					{siblings.map((id) => (
						<Link
							key={id}
							href={LEGAL_PAGES[id][locale].path}
							className={`${TEXT_LINK} inline-block px-2.5 py-3.5`}
						>
							{LEGAL_PAGES[id][locale].name}
						</Link>
					))}
				</p>
			</footer>
		</main>
	);
}
