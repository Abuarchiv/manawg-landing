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
		title: ['De gratis app ', 'voor jullie huis'],
		sub: 'Beheer samen uitgaven, boodschappen en schoonmaak. Zonder reclame, direct in de browser.',
		create: 'Huis aanmaken',
		next: 'Naar het volgende onderdeel',
	},
	film: {
		banquet: {
			title: 'Zo werkt ManaWG',
			text: 'Wie wat heeft betaald, wat er gekocht moet worden en wie de badkamer schoonmaakt, staat voor iedereen op één plek. Eén persoon maakt het huis aan en stuurt de anderen een link.',
		},
		house: {
			title: 'Gratis en open',
			text: 'ManaWG kost niets, zonder abonnement en zonder reclame. De broncode is openbaar en jullie kunnen de app ook op een eigen server draaien.',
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
			name: 'Boodschappen',
			text: 'Iedereen voegt toe en vinkt af, en wat bijna op is, komt vanzelf op de lijst.',
		},
		{
			name: 'Poetsrooster',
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
			name: 'Afrekening',
			text: 'Aan het begin van de maand alle uitgaven van de vorige maand, ook per e-mail.',
		},
	],
	install: {
		title: 'Zonder app store',
		lead: 'ManaWG werkt in de browser en kan op het beginscherm. De app is er alleen in het Engels, Duits en Spaans.',
		ways: [
			{
				name: 'iPhone',
				steps: 'Safari: paginamenu, “Deel”, “Zet op beginscherm”, “Voeg toe”.',
			},
			{
				name: 'Android',
				steps: 'Chrome: “Meer”, “Installeren en snelkoppeling maken”, “Installeren”.',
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
