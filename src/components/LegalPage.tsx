import type { ReactNode } from 'react';
import type { FullLocale } from '@/lib/locale';
import { LEGAL_PAGES, type LegalPageId } from '@/lib/page-metadata';
import { gutter, TopicFooter, TopicHead, title as titleCls } from '@/topics/frame';

/** Frame of the legal pages: head and foot of the text pages around one column of text. */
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
	/** Lines before the text (status, note on the binding version). */
	intro?: ReactNode;
	children: ReactNode;
}) {
	return (
		<main
			id="main"
			tabIndex={-1}
			className="topic-page min-h-screen flex flex-col bg-(--paper) text-(--text) focus:outline-hidden"
		>
			<TopicHead locale={locale} art="scales">
				<div className={`${gutter} relative pt-4 md:pt-10`}>
					<h1 className={`${titleCls} hyphens-auto`}>{title}</h1>
				</div>
			</TopicHead>
			<div className={`${gutter} flex-1 pt-14 md:pt-24`}>
				<div className="max-w-[68ch] md:ml-[calc((100%+2rem)*5/12)]">
					{intro}
					<div className="space-y-6 text-[16px] leading-[1.65] wrap-break-word [&_h2]:font-display [&_h2]:font-normal [&_h2]:mt-14 [&_h2]:text-[25px] [&_h2]:leading-[1.15] [&_h2]:tracking-[-0.012em] [&_h3]:font-display [&_h3]:font-normal [&_h3]:mt-8 [&_h3]:text-[20px] [&_h3]:leading-[1.2]">
						{children}
					</div>
				</div>
			</div>
			<TopicFooter locale={locale} path={LEGAL_PAGES[page][locale].path} />
		</main>
	);
}
