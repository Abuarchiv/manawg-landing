'use client';

import { useDict } from '../dict';
import { plate } from '../film/parts';
import { PLATES } from '../film/plates';
import s from './Questions.module.css';

// The questions, put to the sphinx. She sits in a drinking cup seen into from above, as on the cup in the Vatican with
// Oedipus before her, and stays in the window while the questions pass beside her; its rim turns with the page. The
// words are plain text, nothing has to be opened.

const [WIDTH, HEIGHT] = PLATES.sphinx;

export function Questions() {
	const { faq, faqTitle } = useDict();
	return (
		<section
			id="fragen"
			data-sec="fragen"
			data-p=""
			tabIndex={-1}
			aria-labelledby="faq-title"
			className={s.questions}
		>
			<h2 id="faq-title" className={`display ${s.title}`}>
				{faqTitle}
			</h2>
			<div className={s.cup} aria-hidden="true">
				<img
					className={s.rim}
					src="/film/cup.svg"
					width={1000}
					height={1000}
					alt=""
					loading="lazy"
					draggable={false}
				/>
				<img
					className={s.sphinx}
					src={plate('sphinx')}
					srcSet={`${plate('sphinx', '-s')} ${WIDTH / 2}w, ${plate('sphinx')} ${WIDTH}w`}
					sizes="(max-aspect-ratio: 4/5) 56vw, 30vw"
					width={WIDTH}
					height={HEIGHT}
					alt=""
					loading="lazy"
					decoding="async"
					draggable={false}
				/>
			</div>
			<div className={s.list}>
				{faq.map(([question, answer]) => (
					<div key={question}>
						<h3>{question}</h3>
						<p>{answer}</p>
					</div>
				))}
			</div>
		</section>
	);
}
