// Every string the home page reads, one file per language. Layout, motion and links (links.ts) never depend on
// the language; only the copy changes.

/** The rows of a title, set one under the other. */
export type Lines = readonly string[];

export interface HomeCopy {
	/** What search engines and shared links show. title: at most 62 characters, description: at most 165. imageAlt
	 *  describes the preview picture: the title of the opening in a garden engraved in green. */
	meta: { title: string; description: string; imageAlt: string };
	/** Skip link, first tab stop. */
	skip: string;
	header: { cta: string };
	/** Opening: title lines, the one sentence about the product and the main button (app sign-up). */
	hero: {
		title: Lines;
		sub: string;
		create: string;
		/** Name of the arrow that leads on to the first plate. */
		next: string;
	};
	/** The engraved plates of the home page. */
	film: {
		/** The titles of the six pictures after the opening. */
		lines: readonly [string, string, string, string, string, string];
		/** A sentence of fact under the line of the first two pictures. */
		notes: readonly [string, string];
		/** What the app is, in one paragraph under the house. */
		statement: string;
		/** The paragraph beside the banquet. */
		olympus: string;
	};
	/**
	 * The way down the column (show/): a name and a sentence for each of its six stations, and the words at
	 * its foot.
	 */
	show: {
		facts: readonly { name: string; text: string }[];
		end: { name: string; text: string };
	};
	/**
	 * On the phone: what it takes, the way onto a home screen on each kind of device in the words of its
	 * own menus, the button that opens the app, and the caption and alternative text of the code.
	 */
	install: {
		lead: string;
		ways: readonly { name: string; steps: string }[];
		open: string;
		scan: string;
		codeAlt: string;
	};
	/** Question and answer pairs; also the source of the FAQPage schema. */
	faq: readonly (readonly [question: string, answer: string])[];
	/** Title of the questions and the answer to each in a few words, set beside the question. */
	questions: { title: string; short: readonly string[] };
	/** The end, by night: the title, the button and the link for whoever was invited. */
	finale: { title: Lines; create: string; invite: string };
	footer: {
		copyright: string;
		/** Name of the language menu, for screen readers. */
		languages: string;
		product: string;
		questions: string;
		guides: string;
		account: string;
		invite: string;
		login: string;
		legal: string;
		legalNotice: string;
		privacy: string;
		terms: string;
	};
	/** JSON-LD of the SoftwareApplication. */
	schema: {
		description: string;
		featureList: readonly string[];
		browserRequirements: string;
	};
}
