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
			text: 'Toont afspraken en schoonmaaktaken en herinnert jullie de dag ervoor. Via iCal staat alles ook in de agenda van de telefoon.',
		},
		{
			name: 'Maandafrekening',
			text: 'Aan het eind van de maand krijgen jullie een overzicht van alle uitgaven, ook per e-mail. Betalingen voeren jullie in de app in.',
		},
	],
	install: {
		title: 'ManaWG installeren',
		lead: 'ManaWG werkt in de browser. Jullie kunnen de app ook op het beginscherm zetten, zonder app store.',
		ways: [
			{
				name: 'iPhone',
				steps:
					'Open app.manawg.com in Safari. Tik op “Deel”, scrol omlaag en kies “Zet op beginscherm”. Tik daarna op “Voeg toe”.',
			},
			{
				name: 'Android',
				steps:
					'Open app.manawg.com in Chrome. Tik op “Meer”, kies “Installeren en snelkoppeling maken” en bevestig met “Installeren”.',
			},
			{
				name: 'Computer',
				steps:
					'In Chrome kiezen jullie “Meer”, dan “Casten, opslaan en delen” en “Pagina installeren als app”. In Edge staat het installatiesymbool in de adresbalk. In Safari kiezen jullie “Archief” en “Voeg toe aan Dock”.',
			},
		],
		open: 'ManaWG openen',
		scan: 'Of scan de code met de telefoon',
		codeAlt: 'QR-code: app.manawg.com',
	},
	faq: [
		[
			'Hoe loggen we in?',
			'Met Google of met een code die jullie per e-mail krijgen. Wie is uitgenodigd, opent de uitnodigingslink en logt daar in.',
		],
		[
			'Wat kost ManaWG?',
			'ManaWG is gratis, zonder abonnement en zonder reclame. De broncode is openbaar en jullie kunnen de app ook op een eigen server draaien. De app is alleen beschikbaar in het Engels, Duits en Spaans.',
		],
		[
			'Hoe betalen we elkaar terug?',
			'Contant of per overschrijving, buiten de app. ManaWG stelt voor wie hoeveel aan wie betaalt, in euro’s, met zo min mogelijk betalingen. Daarna voeren jullie de betaling in de app in.',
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
		invite: 'Deelnemen aan een huis',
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
