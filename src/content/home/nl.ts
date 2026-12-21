import type { HomeCopy } from './types.ts';

// Dutch copy of the home page.
export const nl: HomeCopy = {
	meta: {
		title: 'Gratis app voor huisgenoten: kosten delen & rooster | ManaWG',
		description:
			'De gratis app voor huisgenoten, zonder reclame: kosten delen, schoonmaakrooster en boodschappenlijst. Open source, in de browser en zonder app store.',
		imageAlt:
			'De huisapp die alles bijhoudt: de titel op de open plek in een groen gegraveerde tuin met goden, een huis en een schip',
	},
	skip: 'Naar de inhoud',
	header: { cta: 'Huis aanmaken' },
	hero: {
		title: ['De huisapp die ', 'alles bijhoudt'],
		sub: 'Uitgaven, boodschappen en schoonmaakrooster voor jullie huis. Gratis en zonder reclame.',
		create: 'Huis aanmaken',
		next: 'Naar het eerste beeld',
	},
	film: {
		lines: [
			'Jullie oude lijsten gaan mee',
			'Iedereen draagt zijn deel',
			'Vier goden laten de app zien',
			'Een huis voor iedereen',
			'Ook goden delen de keuken',
			'Zo komt ManaWG op de telefoon',
		],
		notes: [
			'ManaWG leest uitgaven uit Splitwise, Splid en Settle Up in als CSV.',
			'Uitgaven verdelen jullie in gelijke delen, naar aandeel of op bedrag. Een taak gaat naar wie op dat moment het minst te doen heeft.',
		],
		statement:
			'ManaWG is de app voor jullie huis. Hij houdt bij wie betaalt, wie boodschappen doet en wie schoonmaakt. Verder zijn er een agenda, een prikbord en een chat. De broncode is open.',
		olympus:
			'Zeus betaalt de olijfolie, Hera koopt de kaas, Dionysos vergeet het glas naar de glasbak te brengen. Invoeren doen jullie zelf. Aan het eind van de maand weten jullie wie wie wat schuldig is.',
	},
	show: {
		facts: [
			{
				name: 'De uitgaven',
				text: 'Wie betaald heeft, voert het in. ManaWG rekent uit wie wie hoeveel schuldig is en boekt vaste lasten zoals de huur elke maand zelf.',
			},
			{
				name: 'De boodschappenlijst',
				text: 'De lijst is van iedereen. Wat jullie vaak kopen, stelt ManaWG voor, en bijna opgebruikte spullen komen er vanzelf op.',
			},
			{
				name: 'Het schoonmaakrooster',
				text: 'Het rooster telt de inspanning mee en geeft elke taak vanzelf door. Wie afwezig is, wordt overgeslagen.',
			},
			{
				name: 'Het prikbord',
				text: 'Hier staan verzoeken, vragen en mededelingen tot ze geregeld zijn. Voor al het andere is er de chat.',
			},
			{
				name: 'De agenda',
				text: 'Afspraken en schoonmaaktaken staan erin, jullie krijgen de dag ervoor een herinnering en via iCal komt alles in de agenda van de telefoon.',
			},
			{
				name: 'De afrekening',
				text: 'Die komt na elke maand, ook per e-mail. Jullie betalen contant of per overschrijving en de app noteert de verrekening.',
			},
		],
		end: {
			name: 'Alles in één app',
			text: 'ManaWG draait in de browser op elke telefoon, is gratis en heeft geen reclame. De app zelf is alleen beschikbaar in het Engels, Duits en Spaans.',
		},
	},
	install: {
		lead: 'ManaWG heeft geen app store nodig. Jullie openen app.manawg.com en zetten de app op het beginscherm.',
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
			'Hoe komen de anderen in het huis?',
			'Via een uitnodigingslink. Een van jullie maakt het huis aan en stuurt de link. De anderen melden zich aan met Google of een e-mailcode en zijn binnen.',
		],
		[
			'Moeten we iets uit een app store halen?',
			'Nee. ManaWG draait in de browser op app.manawg.com. Vanaf het beginscherm opent het zoals elke andere app. Op dit moment staat ManaWG niet in de App Store of in Google Play.',
		],
		[
			'Wat kost ManaWG?',
			'Niets. ManaWG is gratis, zonder abonnement en zonder reclame. De broncode is open en wie wil, kan de app zelf hosten. De app is alleen beschikbaar in het Engels, Duits en Spaans.',
		],
		[
			'Wie maakt er als volgende schoon?',
			'Wie het minst te doen heeft. ManaWG kijkt naar de inspanning. Wie als afwezig is aangemerkt, wordt overgeslagen. Een vaste volgorde is er niet.',
		],
		[
			'Hoe rekenen we af?',
			'Met zo min mogelijk betalingen. Jullie noteren gezamenlijke uitgaven in euro en verdelen ze over de betrokkenen. ManaWG laat zien wie wie hoeveel schuldig is en stelt voor hoe jullie het verrekenen. Betalen gebeurt buiten de app.',
		],
	],
	questions: {
		title: 'Vraag het de sfinx',
		short: [
			'Via een uitnodigingslink.',
			'Nee.',
			'Niets.',
			'Wie het minst te doen heeft.',
			'Met zo min mogelijk betalingen.',
		],
	},
	finale: { title: ['Welkom', 'thuis'], create: 'Huis aanmaken', invite: 'Deelnemen aan een huis' },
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
