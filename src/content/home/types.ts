// Every string the home page reads, one file per language. Layout, motion and links (links.ts) never depend on
// the language; only the copy changes.

/** The rows of a title, set one under the other. */
type Lines = readonly string[];

export interface HomeCopy {
	/** What search engines and shared links show. title: at most 62 characters, description: at most 165. imageAlt
	 *  describes the preview picture: the title and the button between the engravings of the opening. */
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
	/** The app for Android (components/android/): the badge, the window it opens and the guide in pictures. */
	android: {
		/** The two lines of the badge. */
		system: string;
		install: string;
		/** Under the name of the app; {size} is the size of the file in megabytes. */
		facts: string;
		download: string;
		/** What the phone asks between download and app, one sentence for each of the four pictures. */
		steps: Lines;
		/** The buttons in the pictures, word for word as Chrome and Android have them. */
		ui: { anyway: string; open: string; allow: string; install: string };
		why: string;
		/** On a computer, beside the code to scan. */
		scan: string;
		/** On the iPhone there is no such app: what there is instead, before the steps of `install.ways`. */
		iphone: string;
		open: string;
		more: string;
		close: string;
	};
	/** The large plates: a title and what stands beside it. */
	film: {
		banquet: { title: string; text: string };
		/** At the house: what it costs and that the source is open. The title is only read aloud. */
		house: { title: string; text: string };
		ship: { title: string; text: string };
	};
	/** The way down the column (show/): a name and a sentence for each of its six stations. */
	show: readonly { name: string; text: string }[];
	/**
	 * On the phone: the title, what it takes, the way onto a home screen on each kind of device in the words of its
	 * own menus. The way named Android carries the link to the app (`android`).
	 */
	install: {
		title: string;
		lead: string;
		ways: readonly { name: string; steps: string }[];
	};
	/** Question and answer pairs; also the source of the FAQPage schema. */
	faq: readonly (readonly [question: string, answer: string])[];
	faqTitle: string;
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
