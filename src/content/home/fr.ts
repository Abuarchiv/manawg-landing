import type { HomeCopy } from './types.ts';

// French (France) copy of the home page. Address: vous. WG = colocation / coloc.
export const fr: HomeCopy = {
	meta: {
		title: 'Appli coloc gratuite : dépenses, ménage, courses | ManaWG',
		description:
			'L’appli de colocation gratuite et sans pub : dépenses partagées, planning ménage et courses, dans le navigateur. Appli en anglais, allemand ou espagnol.',
		imageAlt:
			'L’appli de coloc qui compte : le titre dans la clairière d’un jardin gravé en vert, avec des dieux, une maison et un navire',
	},
	skip: 'Aller au contenu',
	header: { cta: 'Créer une coloc' },
	hero: {
		title: ['L’appli coloc ', 'qui compte'],
		sub: 'Dépenses, courses et planning ménage pour votre coloc. Gratuit et sans pub.',
		create: 'Créer une coloc',
		next: 'Vers la première image',
	},
	film: {
		lines: [
			'Vos anciennes listes vous suivent',
			'Chacun porte sa part',
			'Quatre dieux montrent l’appli',
			'Une maison pour tous',
			'Même les dieux partagent la cuisine',
			'ManaWG arrive sur votre téléphone',
		],
		notes: [
			'ManaWG importe les dépenses de Splitwise, Splid et Settle Up au format CSV.',
			'Vous répartissez les dépenses à parts égales, au prorata ou au montant. La prochaine tâche va à la personne qui en a le moins sur les bras.',
		],
		statement:
			'ManaWG est l’appli de votre coloc. Elle retient qui paie, qui fait les courses et qui fait le ménage. Il y a aussi un calendrier, un tableau d’affichage et un chat. Le code source est ouvert.',
		olympus:
			'Zeus paie l’huile d’olive, Héra achète le fromage, Dionysos oublie de descendre les bouteilles vides. Noter tout ça, c’est à vous. En fin de mois, on sait qui doit quoi à qui.',
	},
	show: {
		facts: [
			{
				name: 'Les dépenses',
				text: 'La personne qui a payé note la dépense. ManaWG calcule qui doit combien à qui et enregistre chaque mois les frais fixes comme le loyer.',
			},
			{
				name: 'La liste de courses',
				text: 'Toute la coloc y écrit. ManaWG propose ce que vous achetez souvent, et les stocks qui baissent s’y ajoutent tout seuls.',
			},
			{
				name: 'Le planning ménage',
				text: 'ManaWG tient compte de l’effort et fait tourner chaque tâche tout seul. Les absents passent leur tour.',
			},
			{
				name: 'Le tableau d’affichage',
				text: 'Les demandes, les questions et les annonces y restent jusqu’à ce qu’elles soient réglées. Pour tout le reste, il y a le chat.',
			},
			{
				name: 'Le calendrier',
				text: 'Vous y voyez les événements et les tâches ménagères, vous êtes prévenus la veille et tout s’ajoute à votre téléphone via iCal.',
			},
			{
				name: 'Le bilan du mois',
				text: 'Il arrive à la fin de chaque mois, aussi par e-mail. Vous payez en espèces ou par virement, et l’appli enregistre le règlement.',
			},
		],
		end: {
			name: 'Tout en une appli',
			text: 'ManaWG tourne dans le navigateur de tous les téléphones, gratuitement et sans pub. L’appli elle-même n’existe qu’en anglais, en allemand et en espagnol.',
		},
	},
	install: {
		lead: 'ManaWG n’a pas besoin d’un store. Vous ouvrez app.manawg.com et mettez l’appli sur votre écran d’accueil.',
		ways: [
			{
				name: 'iPhone',
				steps:
					'Ouvrez app.manawg.com dans Safari. Touchez « Partager », faites défiler la liste, puis touchez « Sur l’écran d’accueil ».',
			},
			{
				name: 'Android',
				steps:
					'Ouvrez app.manawg.com dans Chrome. Touchez « Plus », puis « Installer et créer un raccourci » et confirmez avec « Installer ».',
			},
			{
				name: 'Ordinateur',
				steps:
					'Dans Chrome et Edge, cliquez sur « Installer » dans la barre d’adresse. Dans Safari, choisissez « Fichier », puis « Ajouter au Dock ».',
			},
		],
		open: 'Ouvrir ManaWG',
		scan: 'Ou scannez avec votre téléphone',
		codeAlt: 'Code QR : app.manawg.com',
	},
	faq: [
		[
			'Comment les autres rejoignent-ils la coloc ?',
			'Avec un lien d’invitation. L’un de vous crée la coloc et envoie le lien. Les autres se connectent avec Google ou avec un code reçu par e-mail, et les voilà dedans.',
		],
		[
			'Faut-il passer par un store ?',
			'Non. ManaWG tourne dans le navigateur, sur app.manawg.com. Depuis l’écran d’accueil, il s’ouvre comme n’importe quelle appli. Pour l’instant, ManaWG n’est ni sur l’App Store ni sur Google Play. L’appli elle-même n’existe qu’en anglais, en allemand et en espagnol.',
		],
		[
			'Combien coûte ManaWG ?',
			'Rien. ManaWG est gratuit, sans abonnement et sans pub. Le code source est ouvert, et ceux qui veulent peuvent l’héberger eux-mêmes.',
		],
		[
			'Qui fait le ménage ensuite ?',
			'La personne qui a le moins à faire. ManaWG tient compte de l’effort. Les absents passent leur tour. Il n’y a pas d’ordre fixe.',
		],
		[
			'Comment faire les comptes ?',
			'Avec le moins de paiements possible. Vous notez les dépenses communes en euros et les répartissez entre les personnes concernées. ManaWG montre qui doit combien à qui et propose comment régler. Le paiement se fait en dehors de l’appli.',
		],
	],
	questions: {
		title: 'Demandez au sphinx',
		short: [
			'Avec un lien d’invitation.',
			'Non.',
			'Rien.',
			'La personne qui a le moins à faire.',
			'Avec le moins de paiements possible.',
		],
	},
	finale: {
		title: ['Posez vos', 'valises'],
		create: 'Créer une coloc',
		invite: 'Rejoindre une coloc',
	},
	footer: {
		copyright: '© 2026 ManaWG',
		languages: 'Langue',
		product: 'Produit',
		questions: 'Questions',
		guides: 'Guides',
		account: 'Compte',
		invite: 'Rejoindre une coloc',
		login: 'Se connecter',
		legal: 'Informations légales',
		legalNotice: 'Mentions légales',
		privacy: 'Politique de confidentialité',
		terms: 'Conditions d’utilisation',
	},
	schema: {
		description:
			'Avec ManaWG, vous partagez les dépenses, tenez la liste de courses et le planning ménage, et organisez tout dans un calendrier. L’appli est gratuite et tourne dans le navigateur.',
		featureList: [
			'Partage des dépenses',
			'Liste de courses',
			'Planning ménage',
			'Tableau d’affichage',
			'Calendrier',
			'Chat',
		],
		browserRequirements: 'Navigateur récent, installable comme PWA',
	},
};
