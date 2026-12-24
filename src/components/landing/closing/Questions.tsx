'use client';

import type { CSSProperties } from 'react';
import { Split } from '../core/Split';
import { useDict } from '../dict';
import s from './Questions.module.css';

// The last questions, on the white between the winged sandal and Nyx, side by side where the window has the room.
// The words are plain text, nothing has to be opened.

export function Questions() {
	const { faq, faqTitle } = useDict();
	return (
		<section
			id="fragen"
			data-sec="fragen"
			tabIndex={-1}
			aria-labelledby="faq-title"
			className={s.questions}
		>
			<h2 id="faq-title" className={`display ${s.title}`} data-reveal="96" data-cue="letters">
				<Split text={faqTitle} by="letter" />
			</h2>
			<div className={s.list}>
				{faq.map(([question, answer]) => (
					<div key={question} data-reveal="96">
						<h3 data-cue="letters">
							<Split text={question} by="letter" />
						</h3>
						<p data-cue="rise" style={{ '--d': '0.08s' } as CSSProperties}>
							{answer}
						</p>
					</div>
				))}
			</div>
		</section>
	);
}
