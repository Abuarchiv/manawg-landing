import type { HomeCopy } from './types.ts';

// French (France) copy of the home page. Address: vous. WG = colocation / coloc.
export const fr: HomeCopy = {
	meta: {
		title: 'Appli coloc gratuite : dépenses, ménage, courses | ManaWG',
		description:
			'L’appli de colocation gratuite et sans pub : dépenses partagées, planning ménage et courses, dans le navigateur. Appli en anglais, allemand ou espagnol.',
		imageAlt:
			'L’appli gratuite pour la coloc : titre et bouton entre des gravures vertes d’une maison, de personnages et d’un navire',
	},
	skip: 'Aller au contenu',
	header: { cta: 'Créer une coloc' },
	hero: {
		title: ['L’appli gratuite ', 'pour la coloc'],
		sub: 'Gérez ensemble les dépenses, les courses et le ménage. Sans pub, directement dans le navigateur.',
		create: 'Créer une coloc',
		next: 'Aller à la section suivante',
	},
	film: {
		banquet: {
			title: 'Comment fonctionne ManaWG',
			text: 'Une personne crée la coloc et envoie un lien d’invitation. Ensuite, tout le monde voit et modifie les mêmes dépenses, les mêmes courses et les mêmes tâches.',
		},
		house: {
			title: 'Répartir le loyer et les frais',
			text: 'À parts égales, au prorata ou par montants fixes. Par exemple, la plus grande chambre peut payer un loyer plus élevé.',
		},
		ship: {
			title: 'Importer les dépenses d’autres applis',
			text: 'Exportez vos données de Splitwise, Splid ou Settle Up au format CSV et importez le fichier dans ManaWG.',
		},
	},
	show: [
		{
			name: 'Dépenses',
			text: 'Notez qui a payé quoi. ManaWG calcule qui doit combien à qui. Les frais fixes comme le loyer sont ajoutés chaque mois.',
		},
		{
			name: 'Liste de courses',
			text: 'Tout le monde peut ajouter des articles et les cocher. Quand un produit est presque épuisé, ManaWG le met sur la liste.',
		},
		{
			name: 'Planning ménage',
			text: 'Chaque tâche va automatiquement à la personne qui a le moins de travail. Les absents ne reçoivent pas de tâche.',
		},
		{
			name: 'Tableau d’affichage',
			text: 'Pour les questions, les demandes et les annonces à toute la coloc. Pour discuter, il y a le chat.',
		},
		{
			name: 'Calendrier',
			text: 'Il affiche les événements et les tâches. L’appli vous rappelle les événements la veille, et vous pouvez vous y abonner sur votre téléphone via iCal.',
		},
		{
			name: 'Bilan du mois',
			text: 'Au début du mois, vous recevez un récapitulatif de toutes les dépenses du mois précédent, aussi par e-mail. Vous notez les paiements dans l’appli.',
		},
	],
	install: {
		title: 'Installer ManaWG',
		lead: 'ManaWG fonctionne dans le navigateur. Vous pouvez aussi ajouter l’appli à votre écran d’accueil, sans passer par un store.',
		ways: [
			{
				name: 'iPhone',
				steps:
					'Ouvrez app.manawg.com dans Safari. Dans le menu de la page, touchez « Partager », faites défiler la liste, puis touchez « Sur l’écran d’accueil ».',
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
			'Comment se connecter ?',
			'Avec Google ou avec un code reçu par e-mail. Si vous êtes invités, ouvrez le lien d’invitation et connectez-vous à partir de là.',
		],
		[
			'Combien coûte ManaWG ?',
			'ManaWG est gratuit, sans abonnement et sans pub. Le code source est public, et vous pouvez aussi héberger l’appli sur votre propre serveur. L’appli n’existe qu’en anglais, en allemand et en espagnol.',
		],
		[
			'Comment se rembourser ?',
			'En espèces ou par virement, en dehors de l’appli. ManaWG propose qui paie combien à qui, en euros, avec le moins de paiements possible. Vous notez ensuite le paiement dans l’appli.',
		],
	],
	faqTitle: 'Questions fréquentes',
	finale: { title: ['Commencez', 'ici'], create: 'Créer une coloc', invite: 'Rejoindre une coloc' },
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
