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
			text: 'Qui a payé quoi, ce qu’il faut acheter et qui nettoie la salle de bain, tout est au même endroit pour tout le monde. Une personne crée la coloc et envoie un lien aux autres.',
		},
		house: {
			title: 'Gratuit et ouvert',
			text: 'ManaWG est gratuit, sans abonnement ni pub. Le code est public et vous pouvez aussi héberger l’appli sur votre propre serveur.',
		},
		ship: {
			title: 'Quitter Splitwise',
			text: 'Importez vos dépenses de Splitwise, Splid ou Settle Up sous forme de fichier CSV.',
		},
	},
	show: [
		{
			name: 'Dépenses',
			text: 'Vous notez qui a payé, loyer compris, répartissez à parts égales, au prorata ou par montants fixes, et ManaWG calcule qui doit combien à qui.',
		},
		{
			name: 'Liste de courses',
			text: 'Tout le monde ajoute et coche, et les produits presque épuisés arrivent tout seuls sur la liste.',
		},
		{
			name: 'Planning ménage',
			text: 'La tâche suivante revient à la personne qui en a fait le moins jusqu’ici.',
		},
		{
			name: 'Tableau d’affichage',
			text: 'Questions, demandes et annonces à toute la coloc, avec un chat en plus.',
		},
		{
			name: 'Calendrier',
			text: 'Événements et tâches ménagères, si vous voulez dans l’agenda du téléphone.',
		},
		{
			name: 'Bilan',
			text: 'En début de mois, toutes les dépenses du mois précédent, aussi par e-mail.',
		},
	],
	install: {
		title: 'Sans store',
		lead: 'ManaWG fonctionne dans le navigateur et s’ajoute à l’écran d’accueil. L’appli n’existe qu’en anglais, en allemand et en espagnol.',
		ways: [
			{
				name: 'iPhone',
				steps: 'Safari : menu de la page, « Partager », « Sur l’écran d’accueil ».',
			},
			{
				name: 'Android',
				steps: 'Chrome : « Plus », « Installer et créer un raccourci », « Installer ».',
			},
			{
				name: 'Ordinateur',
				steps:
					'Chrome et Edge : « Installer » dans la barre d’adresse. Safari : « Fichier », « Ajouter au Dock ».',
			},
		],
	},
	faq: [
		[
			'Comment se connecter ?',
			'Avec Google ou avec un code reçu par e-mail. Sur invitation, connectez-vous depuis le lien.',
		],
		[
			'Comment se rembourser ?',
			'En espèces ou par virement. ManaWG propose qui paie combien à qui, puis vous notez le paiement.',
		],
	],
	faqTitle: 'Questions fréquentes',
	finale: {
		title: ['Gratuit pour', 'la coloc'],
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
