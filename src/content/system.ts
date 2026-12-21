import type { Locale } from '@/lib/locale';

/** What the site says about itself in every language: a missing page, a failed page, and the offer to switch language. */
export interface SystemCopy {
	notFound: { title: string; text: string; home: string };
	error: { title: string; text: string; retry: string };
	/** The offer, in the visitor's language: a sentence, the link to the page in that language, and its close button. */
	hint: { text: string; go: string; close: string };
}

export const SYSTEM: Record<Locale, SystemCopy> = {
	de: {
		notFound: {
			title: 'Seite nicht gefunden',
			text: 'Unter dieser Adresse gibt es keine Seite. Prüft den Link oder geht zur Startseite.',
			home: 'Zur Startseite',
		},
		error: {
			title: 'Die Seite lässt sich gerade nicht anzeigen',
			text: 'Versucht es noch einmal.',
			retry: 'Erneut versuchen',
		},
		hint: {
			text: 'Diese Seite gibt es auch auf Deutsch.',
			go: 'Auf Deutsch lesen',
			close: 'Schließen',
		},
	},
	en: {
		notFound: {
			title: 'Page not found',
			text: 'There is no page at this address. Check the link or go to the home page.',
			home: 'Go to the home page',
		},
		error: {
			title: 'This page could not be shown',
			text: 'Please try again.',
			retry: 'Try again',
		},
		hint: {
			text: 'This page is also available in English.',
			go: 'Read in English',
			close: 'Close',
		},
	},
	es: {
		notFound: {
			title: 'Página no encontrada',
			text: 'No hay ninguna página en esta dirección. Comprobad el enlace o volved a la página de inicio.',
			home: 'Ir al inicio',
		},
		error: {
			title: 'No se puede mostrar la página',
			text: 'Intentadlo de nuevo.',
			retry: 'Reintentar',
		},
		hint: { text: 'Esta página también está en español.', go: 'Leer en español', close: 'Cerrar' },
	},
	fr: {
		notFound: {
			title: 'Page introuvable',
			text: 'Il n’y a pas de page à cette adresse. Vérifiez le lien ou allez à la page d’accueil.',
			home: 'Aller à l’accueil',
		},
		error: {
			title: 'Impossible d’afficher cette page',
			text: 'Merci de réessayer.',
			retry: 'Réessayer',
		},
		hint: { text: 'Cette page existe aussi en français.', go: 'Lire en français', close: 'Fermer' },
	},
	it: {
		notFound: {
			title: 'Pagina non trovata',
			text: 'A questo indirizzo non c’è nessuna pagina. Controllate il link o andate alla pagina iniziale.',
			home: 'Vai alla pagina iniziale',
		},
		error: {
			title: 'Impossibile mostrare la pagina',
			text: 'Riprovate.',
			retry: 'Riprova',
		},
		hint: {
			text: 'Questa pagina è disponibile anche in italiano.',
			go: 'Leggi in italiano',
			close: 'Chiudi',
		},
	},
	nl: {
		notFound: {
			title: 'Pagina niet gevonden',
			text: 'Op dit adres staat geen pagina. Controleer de link of ga naar de startpagina.',
			home: 'Naar de startpagina',
		},
		error: {
			title: 'De pagina kan niet worden getoond',
			text: 'Probeer het opnieuw.',
			retry: 'Opnieuw proberen',
		},
		hint: {
			text: 'Deze pagina is er ook in het Nederlands.',
			go: 'Lees in het Nederlands',
			close: 'Sluiten',
		},
	},
	pl: {
		notFound: {
			title: 'Nie znaleziono strony',
			text: 'Pod tym adresem nie ma strony. Sprawdźcie link albo przejdźcie na stronę główną.',
			home: 'Na stronę główną',
		},
		error: {
			title: 'Nie udało się wyświetlić strony',
			text: 'Spróbujcie ponownie.',
			retry: 'Spróbujcie ponownie',
		},
		hint: {
			text: 'Ta strona jest też dostępna po polsku.',
			go: 'Czytaj po polsku',
			close: 'Zamknij',
		},
	},
	pt: {
		notFound: {
			title: 'Página não encontrada',
			text: 'Não há nenhuma página neste endereço. Verifiquem o link ou vão para a página inicial.',
			home: 'Ir para o início',
		},
		error: {
			title: 'Não foi possível mostrar a página',
			text: 'Tentem novamente.',
			retry: 'Tentar novamente',
		},
		hint: {
			text: 'Esta página também está disponível em português.',
			go: 'Ler em português',
			close: 'Fechar',
		},
	},
	tr: {
		notFound: {
			title: 'Sayfa bulunamadı',
			text: 'Bu adreste bir sayfa yok. Bağlantıyı kontrol edin veya ana sayfaya gidin.',
			home: 'Ana sayfaya git',
		},
		error: {
			title: 'Sayfa şu anda gösterilemiyor',
			text: 'Lütfen tekrar deneyin.',
			retry: 'Tekrar dene',
		},
		hint: { text: 'Bu sayfanın Türkçesi de var.', go: 'Türkçe oku', close: 'Kapat' },
	},
};
