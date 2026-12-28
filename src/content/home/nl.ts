import type { HomeCopy } from './types.ts';

// Dutch copy of the home page.
export const nl: HomeCopy = {
	meta: {
		title: 'Gratis app voor huisgenoten: kosten delen & rooster | ManaWG',
		description:
			'De gratis app voor huisgenoten, zonder reclame: kosten delen, schoonmaakrooster en boodschappenlijst. Open source, in de browser en zonder app store.',
		imageAlt:
			'De gratis app voor jullie huis: titel en knop tussen groene gravures van een huis, figuren en een schip',
	},
	skip: 'Naar de inhoud',
	header: { cta: 'Huis aanmaken' },
	hero: {
		title: ['Gratis app ', 'voor jullie huis'],
		sub: 'Beheer samen uitgaven, boodschappen en schoonmaak. Zonder reclame, direct in de browser.',
		create: 'Huis aanmaken',
		next: 'Naar het volgende onderdeel',
	},
	android: {
		system: 'Voor Android',
		install: 'App installeren',
		facts: 'Gratis, {size}\u00a0MB, Android\u00a07 of nieuwer',
		download: 'App downloaden',
		steps: [
			'De browser waarschuwt voor het bestand. Tik op “Toch downloaden”.',
			'Tik op “Openen”. Is de melding al weg, veeg dan vanaf de bovenrand omlaag en tik op “manawg.apk”.',
			'De eerste keer: tik op “Instellingen” en zet “Toestaan van deze bron” aan.',
			'Tik op “Installeren”. Stelt Google een scan voor, laat die dan lopen en tik daarna nog een keer op “Installeren”.',
		],
		ui: {
			anyway: 'Toch downloaden',
			open: 'Openen',
			allow: 'Toestaan van deze bron',
			install: 'Installeren',
		},
		why: 'Android vraagt dit bij elke app die niet uit Google Play komt.',
		scan: 'Scan de code met de camera van jullie Android-telefoon.',
		more: 'Meer over de Android-app',
		close: 'Sluiten',
	},
	iphone: {
		system: 'Voor iPhone',
		facts: 'Gratis, zonder App Store',
		open: 'ManaWG openen',
		steps: [
			'Open ManaWG in Safari. Tik in de adresbalk op het menu en dan op “Deel”.',
			'Tik op “Toon meer”.',
			'Tik op “Zet op beginscherm”.',
			'Tik op “Voeg toe”. Daarna opent ManaWG zoals elke andere app.',
		],
		ui: { share: 'Deel', more: 'Toon meer', home: 'Zet op beginscherm', add: 'Voeg toe' },
		older: 'In oudere versies van iOS staat “Deel” in de balk onderaan: het vierkant met de pijl.',
		scan: 'Scan de code met de camera van jullie iPhone.',
	},
	film: {
		banquet: {
			title: 'Zo werkt ManaWG',
			text: 'Wie wat heeft betaald, wat er gekocht moet worden en wie de badkamer schoonmaakt, staat voor iedereen op één plek.',
		},
		house: {
			title: 'Open broncode',
			text: 'Geen abonnement, geen reclame, open broncode.',
		},
		ship: {
			title: 'Overstappen van Splitwise',
			text: 'Upload jullie uitgaven uit Splitwise, Splid of Settle Up als CSV-bestand.',
		},
	},
	show: [
		{
			name: 'Uitgaven',
			text: 'Jullie voeren in wie heeft betaald, ook de huur, verdelen gelijk, naar aandeel of met vaste bedragen, en ManaWG berekent wie wie hoeveel schuldig is.',
		},
		{
			name: 'Inkopen',
			text: 'Iedereen voegt toe en vinkt af, en wat bijna op is, komt vanzelf op de lijst.',
		},
		{
			name: 'Poetsen',
			text: 'De volgende taak is voor wie tot nu toe het minst heeft gedaan.',
		},
		{
			name: 'Prikbord',
			text: 'Vragen, verzoeken en mededelingen aan het hele huis, plus een chat.',
		},
		{
			name: 'Agenda',
			text: 'Afspraken en schoonmaaktaken, als jullie willen ook in de agenda van de telefoon.',
		},
		{
			name: 'Overzicht',
			text: 'Aan het begin van de maand alle uitgaven van de vorige maand, ook per e-mail.',
		},
	],
	install: {
		title: 'Zonder app store',
		lead: 'ManaWG werkt in de browser en kan op het beginscherm.',
		ways: [
			{
				name: 'iPhone',
				steps: 'Via Safari op het beginscherm, zonder App Store.',
			},
			{
				name: 'Android',
				steps:
					'App om van deze site te downloaden, zonder Google Play. Voor Android\u00a07 of nieuwer.',
			},
			{
				name: 'Computer',
				steps:
					'Chrome en Edge: “Installeren” in de adresbalk. Safari: “Archief”, “Voeg toe aan Dock”.',
			},
		],
	},
	faq: [
		[
			'Hoe loggen we in?',
			'Met Google of met een code per e-mail. Wie is uitgenodigd, logt in via de link.',
		],
		[
			'Hoe betalen we elkaar terug?',
			'Contant of per overschrijving. ManaWG stelt voor wie hoeveel aan wie betaalt, daarna voeren jullie de betaling in.',
		],
	],
	faqTitle: 'Veelgestelde vragen',
	finale: {
		title: ['Gratis voor', 'jullie huis'],
		create: 'Huis aanmaken',
		invite: 'Deelnemen aan een huis',
	},
	footer: {
		copyright: '© 2026 ManaWG',
		languages: 'Taal',
		product: 'Product',
		questions: 'Vragen',
		guides: 'Handleidingen',
		account: 'Account',
		login: 'Inloggen',
		legal: 'Juridisch',
		legalNotice: 'Colofon',
		privacy: 'Privacyverklaring',
		terms: 'Algemene voorwaarden',
	},
	schema: {
		description:
			'Met ManaWG delen huisgenoten kosten, houden ze een boodschappenlijst en een schoonmaakrooster bij en plannen ze in de agenda. De app is gratis en draait in de browser.',
		featureList: [
			'Kosten delen',
			'Boodschappenlijst',
			'Schoonmaakrooster',
			'Prikbord',
			'Agenda',
			'Chat',
		],
		browserRequirements: 'Actuele browser, te installeren als PWA',
	},
};
