import type { HomeCopy } from './types.ts';

// French (France) copy of the home page. Address: vous. WG = colocation / coloc.
export const fr: HomeCopy = {
	meta: {
		title: 'Appli coloc gratuite : dépenses, ménage, courses | ManaWG',
		description:
			'L’appli de colocation gratuite et sans pub, en français : dépenses partagées, planning ménage et courses communes. Dans le navigateur.',
		imageAlt:
			'L’appli gratuite pour la coloc : titre et bouton entre des gravures vertes d’une maison, de personnages et d’un navire',
	},
	skip: 'Aller au contenu',
	header: { cta: 'Créer une coloc' },
	hero: {
		title: ['Appli gratuite ', 'pour la coloc'],
		sub: 'Gérez ensemble les dépenses, les courses et le ménage. Sans pub, directement dans le navigateur.',
		create: 'Créer une coloc',
		next: 'Aller à la section suivante',
	},
	android: {
		system: 'Pour Android',
		install: 'Installer l’appli',
		facts: 'Gratuit, {size}\u00a0Mo, Android\u00a07 ou version ultérieure',
		download: 'Télécharger l’appli',
		steps: [
			'Le navigateur vous met en garde contre le fichier. Touchez «\u00a0Télécharger quand même\u00a0».',
			'Touchez «\u00a0Ouvrir\u00a0». Si le message a disparu, balayez l’écran depuis le bord supérieur vers le bas et touchez «\u00a0manawg.apk\u00a0».',
			'La première fois\u00a0: touchez «\u00a0Paramètres\u00a0» et activez «\u00a0Autoriser depuis cette source\u00a0».',
			'Touchez «\u00a0Installer\u00a0». Si Google propose une analyse, laissez-la se terminer, puis touchez de nouveau «\u00a0Installer\u00a0».',
		],
		ui: {
			anyway: 'Télécharger quand même',
			open: 'Ouvrir',
			allow: 'Autoriser depuis cette source',
			install: 'Installer',
		},
		why: 'Android pose ces questions pour chaque appli qui ne vient pas de Google Play.',
		scan: 'Scannez le code avec l’appareil photo de votre téléphone Android.',
		more: 'En savoir plus sur l’appli Android',
		close: 'Fermer',
	},
	iphone: {
		system: 'Pour iPhone',
		facts: 'Gratuit, sans App Store',
		open: 'Ouvrir ManaWG',
		steps: [
			'Ouvrez ManaWG dans Safari. Touchez le menu dans la barre d’adresse, puis «\u00a0Partager\u00a0».',
			'Touchez «\u00a0En voir plus\u00a0».',
			'Touchez «\u00a0Sur l’écran d’accueil\u00a0».',
			'Touchez «\u00a0Ajouter\u00a0». ManaWG s’ouvre ensuite comme n’importe quelle autre appli.',
		],
		ui: { share: 'Partager', more: 'En voir plus', home: 'Sur l’écran d’accueil', add: 'Ajouter' },
		older:
			'Sur les versions plus anciennes d’iOS, «\u00a0Partager\u00a0» se trouve dans la barre du bas\u00a0: le carré avec la flèche.',
		scan: 'Scannez le code avec l’appareil photo de votre iPhone.',
	},
	film: {
		banquet: {
			title: 'Comment fonctionne ManaWG',
			text: 'Qui a payé quoi, ce qu’il faut acheter et qui nettoie la salle de bain, tout est au même endroit pour tout le monde.',
		},
		house: {
			title: 'Code ouvert',
			text: 'Sans abonnement, sans pub, avec un code ouvert.',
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
			name: 'Annonces',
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
		lead: 'ManaWG fonctionne dans le navigateur et s’ajoute à l’écran d’accueil.',
		ways: [
			{
				name: 'iPhone',
				steps: 'Depuis Safari sur l’écran d’accueil, sans App Store.',
			},
			{
				name: 'Android',
				steps:
					'Appli à télécharger sur ce site, sans passer par Google Play. Pour Android\u00a07 ou version ultérieure.',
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
