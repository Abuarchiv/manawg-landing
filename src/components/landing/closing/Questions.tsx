'use client';

import type { CSSProperties } from 'react';
import { Split } from '../core/Split';
import { useDict } from '../dict';
import { plate } from '../film/parts';
import { PLATES } from '../film/plates';
import s from './Questions.module.css';

// The questions, put to the sphinx. She sits on her column, free on the paper and larger than the window, beside the
// questions. The words are plain text, nothing has to be opened.

const [WIDTH, HEIGHT] = PLATES.sphinx;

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
			<div className={s.text}>
				<h2 id="faq-title" className={`display ${s.title}`} data-reveal="" data-cue="letters">
					<Split text={faqTitle} by="letter" />
				</h2>
				<div className={s.list}>
					{faq.map(([question, answer]) => (
						<div key={question} className={s.row} data-reveal="80" data-cue="rule">
							<h3 data-cue="rise">{question}</h3>
							<p data-cue="rise" style={{ '--d': '0.15s' } as CSSProperties}>
								{answer}
							</p>
						</div>
					))}
				</div>
			</div>
			<img
				className={s.sphinx}
				src={plate('sphinx')}
				srcSet={`${plate('sphinx', '-s')} ${WIDTH / 2}w, ${plate('sphinx')} ${WIDTH}w`}
				sizes="(max-aspect-ratio: 4/5) 130vw, 50vw"
				width={WIDTH}
				height={HEIGHT}
				alt=""
				loading="lazy"
				decoding="async"
				draggable={false}
			/>
		</section>
	);
}
