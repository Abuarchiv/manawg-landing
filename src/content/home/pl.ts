import type { HomeCopy } from './types.ts';

// Polish copy of the home page.
export const pl: HomeCopy = {
	meta: {
		title: 'Aplikacja dla współlokatorów: rachunki i sprzątanie | ManaWG',
		description:
			'Darmowa aplikacja dla współlokatorów, bez reklam i z otwartym kodem: dzielenie rachunków, grafik sprzątania i wspólne zakupy. W przeglądarce.',
		imageAlt:
			'Aplikacja dla współlokatorów: tytuł i przycisk między zielonymi rycinami domu, postaci i statku',
	},
	skip: 'Przejdź do treści',
	header: { cta: 'Utwórzcie mieszkanie' },
	hero: {
		title: ['Aplikacja dla ', 'współlokatorów'],
		sub: 'Wspólnie zarządzajcie wydatkami, zakupami i sprzątaniem. Za darmo i bez reklam, w przeglądarce.',
		create: 'Utwórzcie mieszkanie',
		next: 'Do następnej sekcji',
	},
	android: {
		system: 'Na Androida',
		install: 'Zainstaluj aplikację',
		facts: 'Za darmo, {size}\u00a0MB, Android\u00a07 lub nowszy',
		download: 'Pobierz aplikację',
		steps: [
			'Przeglądarka ostrzega przed plikiem. Dotknijcie „Pobierz mimo to”.',
			'Dotknijcie „Otwórz”. Jeśli komunikat już zniknął, przesuńcie palcem w dół od górnej krawędzi i dotknijcie „manawg.apk”.',
			'Za pierwszym razem: dotknijcie „Ustawienia” i włączcie „Zezwalaj z tego źródła”.',
			'Dotknijcie „Zainstaluj”. Jeśli Google zaproponuje skanowanie, poczekajcie, aż się skończy, i jeszcze raz dotknijcie „Zainstaluj”.',
		],
		ui: {
			anyway: 'Pobierz mimo to',
			open: 'Otwórz',
			allow: 'Zezwalaj z tego źródła',
			install: 'Zainstaluj',
		},
		why: 'Android pyta o to przy każdej aplikacji spoza Google Play.',
		scan: 'Zeskanujcie kod aparatem telefonu z Androidem.',
		more: 'Więcej o aplikacji na Androida',
		close: 'Zamknij',
	},
	iphone: {
		system: 'Na iPhone’a',
		facts: 'Za darmo, bez App Store',
		open: 'Otwórz ManaWG',
		steps: [
			'Otwórzcie ManaWG w Safari. Dotknijcie menu na pasku adresu, a potem „Udostępnij”.',
			'Dotknijcie „Pokaż więcej”.',
			'Dotknijcie „Do ekranu głównego”.',
			'Dotknijcie „Dodaj”. Od tej chwili ManaWG otwiera się jak każda inna aplikacja.',
		],
		ui: { share: 'Udostępnij', more: 'Pokaż więcej', home: 'Do ekranu głównego', add: 'Dodaj' },
		older:
			'W starszych wersjach systemu iOS „Udostępnij” znajduje się na dolnym pasku: to kwadrat ze strzałką.',
		scan: 'Zeskanujcie kod aparatem iPhone’a.',
	},
	film: {
		banquet: {
			title: 'Jak działa ManaWG',
			text: 'Kto za co zapłacił, co trzeba kupić i kto sprząta łazienkę, wszystko w jednym miejscu dla wszystkich.',
		},
		house: {
			title: 'Otwarty kod',
			text: 'Bez abonamentu, bez reklam, z otwartym kodem.',
		},
		ship: {
			title: 'Przesiadka ze Splitwise',
			text: 'Wgrajcie wydatki ze Splitwise, Splid albo Settle Up jako plik CSV.',
		},
	},
	show: [
		{
			name: 'Wydatki',
			text: 'Wpisujecie, kto zapłacił, także za czynsz, dzielicie po równo, według udziałów albo ustalonych kwot, a ManaWG oblicza, kto komu ile jest winien.',
		},
		{
			name: 'Lista zakupów',
			text: 'Wszyscy dopisują i odhaczają, a kończące się zapasy same trafiają na listę.',
		},
		{
			name: 'Grafik sprzątania',
			text: 'Następne zadanie dostaje osoba, która dotąd zrobiła najmniej.',
		},
		{
			name: 'Tablica ogłoszeń',
			text: 'Pytania, prośby i ogłoszenia dla całego mieszkania, a do tego czat.',
		},
		{
			name: 'Kalendarz',
			text: 'Terminy i sprzątanie, na życzenie także w kalendarzu telefonu.',
		},
		{
			name: 'Bilans',
			text: 'Na początku miesiąca wszystkie wydatki z poprzedniego miesiąca, także e-mailem.',
		},
	],
	install: {
		title: 'Bez sklepu z aplikacjami',
		lead: 'ManaWG działa w przeglądarce i można go dodać do ekranu głównego.',
		ways: [
			{
				name: 'iPhone',
				steps: 'Przez Safari na ekran główny, bez App Store.',
			},
			{
				name: 'Android',
				steps:
					'Aplikacja do pobrania z tej strony, bez Google Play. Na Androida\u00a07 lub nowszego.',
			},
			{
				name: 'Komputer',
				steps: 'Chrome i Edge: „Zainstaluj” na pasku adresu. Safari: „Plik”, „Dodaj do Docka”.',
			},
		],
	},
	faq: [
		['Jak się logujemy?', 'Kontem Google albo kodem z e-maila. Zaproszeni logują się przez link.'],
		[
			'Jak oddajemy sobie pieniądze?',
			'Gotówką albo przelewem. ManaWG podpowiada, kto komu ile płaci, potem wpisujecie płatność.',
		],
	],
	faqTitle: 'Częste pytania',
	finale: {
		title: ['Za darmo', 'dla was'],
		create: 'Utwórzcie mieszkanie',
		invite: 'Mamy zaproszenie',
	},
	footer: {
		copyright: '© 2026 ManaWG',
		languages: 'Język',
		product: 'Produkt',
		questions: 'Pytania',
		guides: 'Poradniki',
		account: 'Konto',
		login: 'Zaloguj się',
		legal: 'Informacje prawne',
		legalNotice: 'Nota prawna',
		privacy: 'Polityka prywatności',
		terms: 'Regulamin',
	},
	schema: {
		description:
			'Z ManaWG dzielicie wydatki, prowadzicie listę zakupów i grafik sprzątania oraz planujecie w kalendarzu. Aplikacja jest darmowa i działa w przeglądarce.',
		featureList: [
			'Dzielenie wydatków',
			'Lista zakupów',
			'Grafik sprzątania',
			'Tablica ogłoszeń',
			'Kalendarz',
			'Czat',
		],
		browserRequirements: 'Aktualna przeglądarka, możliwa instalacja jako PWA',
	},
};
