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
	film: {
		banquet: {
			title: 'Jak działa ManaWG',
			text: 'Jedna osoba tworzy mieszkanie i wysyła link z zaproszeniem. Potem wszyscy widzą i edytują te same wydatki, zakupy i obowiązki.',
		},
		house: {
			title: 'Podział czynszu i kosztów',
			text: 'Po równo, według udziałów albo ustalonych kwot. Na przykład za większy pokój można płacić wyższy czynsz.',
		},
		ship: {
			title: 'Import wydatków z innych aplikacji',
			text: 'Wyeksportujcie dane ze Splitwise, Splid albo Settle Up jako plik CSV i wgrajcie go do ManaWG.',
		},
	},
	show: [
		{
			name: 'Wydatki',
			text: 'Wpisujecie, kto za co zapłacił. ManaWG oblicza, kto komu ile jest winien. Stałe koszty, na przykład czynsz, dodaje co miesiąc.',
		},
		{
			name: 'Lista zakupów',
			text: 'Każdy może dodawać produkty i je odhaczać. Gdy zapas się kończy, ManaWG automatycznie dopisuje go do listy.',
		},
		{
			name: 'Grafik sprzątania',
			text: 'Każde zadanie automatycznie trafia do osoby, która ma najmniej pracy. Nieobecni są pomijani.',
		},
		{
			name: 'Tablica ogłoszeń',
			text: 'Na pytania, prośby i ogłoszenia dla całego mieszkania. Do rozmów służy czat.',
		},
		{
			name: 'Kalendarz',
			text: 'Pokazuje terminy i sprzątanie. Aplikacja przypomina o terminach dzień wcześniej, a na telefonie możecie je subskrybować przez iCal.',
		},
		{
			name: 'Rozliczenie',
			text: 'Na początku miesiąca dostajecie zestawienie wszystkich wydatków z poprzedniego miesiąca, także e-mailem. Płatności wpisujecie w aplikacji.',
		},
	],
	install: {
		title: 'Instalacja ManaWG',
		lead: 'ManaWG działa w przeglądarce. Możecie też dodać aplikację do ekranu głównego, bez sklepu z aplikacjami.',
		ways: [
			{
				name: 'iPhone',
				steps:
					'Otwórzcie app.manawg.com w Safari. W menu strony stuknijcie „Udostępnij”, przewińcie listę do „Dodaj do ekranu początkowego” i stuknijcie „Dodaj”.',
			},
			{
				name: 'Android',
				steps:
					'Otwórzcie app.manawg.com w Chrome. Stuknijcie „Więcej”, wybierzcie „Zainstaluj i utwórz skrót”, a potem „Zainstaluj”.',
			},
			{
				name: 'Komputer',
				steps:
					'W Chrome i Edge kliknijcie przycisk instalacji na pasku adresu („Zainstaluj”). W Safari wybierzcie „Plik”, potem „Dodaj do Docka”.',
			},
		],
		open: 'Otwórzcie ManaWG',
		scan: 'Albo zeskanujcie telefonem',
		codeAlt: 'Kod QR: app.manawg.com',
	},
	faq: [
		[
			'Jak się logujemy?',
			'Kontem Google albo kodem wysłanym e-mailem. Kto ma zaproszenie, otwiera link i tam się loguje.',
		],
		[
			'Ile kosztuje ManaWG?',
			'Aplikacja jest darmowa, bez abonamentu i bez reklam. Kod źródłowy jest publiczny i możecie ją uruchomić także na własnym serwerze. Interfejs jest na razie tylko po angielsku, niemiecku i hiszpańsku.',
		],
		[
			'Jak oddajemy sobie pieniądze?',
			'Gotówką albo przelewem, poza aplikacją. ManaWG podpowiada, kto komu ile płaci w euro, tak żeby płatności było jak najmniej. Potem wpisujecie płatność w aplikacji.',
		],
	],
	faqTitle: 'Częste pytania',
	finale: {
		title: ['Załóżcie', 'konto'],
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
		invite: 'Mamy zaproszenie',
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
