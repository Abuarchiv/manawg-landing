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
			text: 'Eén persoon maakt het huis aan en stuurt een uitnodigingslink. Daarna ziet en bewerkt iedereen dezelfde uitgaven, boodschappen en taken.',
		},
		house: {
			title: 'Huur en kosten verdelen',
			text: 'In gelijke delen, naar aandeel of met vaste bedragen. Zo kan de grootste kamer bijvoorbeeld meer huur betalen.',
		},
		ship: {
			title: 'Uitgaven uit andere apps importeren',
			text: 'Exporteer jullie gegevens uit Splitwise, Splid of Settle Up als CSV-bestand en upload dat in ManaWG.',
		},
	},
	show: [
		{
			name: 'Uitgaven',
			text: 'Voer in wie wat heeft betaald. ManaWG berekent wie wie hoeveel schuldig is. Vaste lasten zoals de huur komen er elke maand bij.',
		},
		{
			name: 'Boodschappenlijst',
			text: 'Iedereen kan producten toevoegen en afvinken. Raakt een voorraad op, dan zet ManaWG die automatisch op de lijst.',
		},
		{
			name: 'Schoonmaakrooster',
			text: 'Elke taak gaat automatisch naar de persoon met het minste werk. Wie afwezig is, wordt overgeslagen.',
		},
		{
			name: 'Prikbord',
			text: 'Voor vragen, verzoeken en mededelingen aan het hele huis. Voor gesprekken is er de chat.',
		},
		{
			name: 'Agenda',
			text: 'Toont afspraken en schoonmaaktaken. De app herinnert jullie de dag ervoor aan afspraken, en via iCal staan die ook in de agenda van de telefoon.',
		},
		{
			name: 'Maandafrekening',
			text: 'Aan het begin van de maand krijgen jullie een overzicht van alle uitgaven van de vorige maand, ook per e-mail. Betalingen voeren jullie in de app in.',
		},
	],
	install: {
		title: 'ManaWG installeren',
		lead: 'ManaWG werkt in de browser. Jullie kunnen de app ook op het beginscherm zetten, zonder app store.',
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
		open: 'ManaWG openen',
	},
	faq: [
		[
			'Hoe loggen we in?',
			'Met Google of met een code per e-mail. Wie is uitgenodigd, logt in via de link.',
		],
		[
			'Wat kost ManaWG?',
			'Niets, zonder abonnement en zonder reclame. De broncode is openbaar en een eigen server kan ook. De app is er alleen in het Engels, Duits en Spaans.',
		],
		[
			'Hoe betalen we elkaar terug?',
			'Contant of per overschrijving. ManaWG stelt voor wie hoeveel aan wie betaalt, in euro’s, daarna voeren jullie de betaling in.',
		],
	],
	faqTitle: 'Veelgestelde vragen',
	finale: { title: ['Nu', 'beginnen'], create: 'Huis aanmaken', invite: 'Deelnemen aan een huis' },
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
