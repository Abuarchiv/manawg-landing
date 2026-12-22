import type { HomeCopy } from './types.ts';

// Polish copy of the home page.
export const pl: HomeCopy = {
	meta: {
		title: 'Aplikacja dla współlokatorów: rachunki i sprzątanie | ManaWG',
		description:
			'Darmowa aplikacja dla współlokatorów, bez reklam i z otwartym kodem: dzielenie rachunków, grafik sprzątania i wspólne zakupy. W przeglądarce.',
		imageAlt:
			'Aplikacja, która liczy: tytuł na polanie ogrodu rytowanego na zielono, wśród bogów, domu i statku',
	},
	skip: 'Przejdź do treści',
	header: { cta: 'Załóżcie mieszkanie' },
	hero: {
		title: ['Aplikacja, ', 'która liczy'],
		sub: 'Wydatki, zakupy i grafik sprzątania dla waszego mieszkania. Za darmo i bez reklam.',
		create: 'Załóżcie mieszkanie',
		next: 'Do pierwszego obrazu',
	},
	film: {
		lines: [
			'Wasze stare listy jadą z wami',
			'Każdy dźwiga swoją część',
			'Czterej bogowie pokazują aplikację',
			'Dom dla wszystkich',
			'Nawet bogowie dzielą kuchnię',
			'Tak ManaWG trafia na telefon',
		],
		notes: [
			'ManaWG wczytuje wydatki ze Splitwise, Splid i Settle Up jako pliki CSV.',
			'Wydatki dzielicie po równo, według udziałów albo ustalonych kwot. Obowiązki dostaje ten, kto ma teraz najmniej na głowie.',
		],
		statement:
			'ManaWG to aplikacja dla waszego mieszkania. Pilnuje, kto płaci, kto robi zakupy i kto sprząta. Do tego kalendarz, tablica ogłoszeń i czat. Kod źródłowy jest otwarty.',
		olympus:
			'Zeus płaci za oliwę, Hera kupuje ser, Dionizos zapomina wynieść butelki. Wpisywać musicie sami. Na koniec miesiąca wiadomo, kto komu ile wisi.',
	},
	show: {
		facts: [
			{
				name: 'Wydatki',
				text: 'Kto zapłacił, ten wpisuje wydatek. ManaWG liczy, kto komu ile wisi, i co miesiąc sam księguje stałe koszty, na przykład czynsz.',
			},
			{
				name: 'Lista zakupów',
				text: 'Dopisuje do niej całe mieszkanie. ManaWG podpowiada to, co kupujecie najczęściej, a kończące się zapasy same na nią trafiają.',
			},
			{
				name: 'Grafik sprzątania',
				text: 'ManaWG zlicza nakład pracy i sam przekazuje każde zadanie dalej. Kto jest nieobecny, zostaje pominięty.',
			},
			{
				name: 'Tablica ogłoszeń',
				text: 'Prośby, pytania i komunikaty wiszą tu, dopóki nie są załatwione. Na wszystko inne jest czat.',
			},
			{
				name: 'Kalendarz',
				text: 'Widzicie terminy i sprzątanie, dzień wcześniej dostajecie przypomnienie, a przez iCal wszystko trafia też do telefonu.',
			},
			{
				name: 'Rozliczenie',
				text: 'Przychodzi po każdym miesiącu, także e-mailem. Płacicie gotówką albo przelewem, a aplikacja odnotowuje wyrównanie.',
			},
		],
		end: {
			name: 'Wszystko w jednym',
			text: 'ManaWG działa w przeglądarce na każdym telefonie. Aplikacja jest darmowa i bez reklam. Interfejs jest na razie tylko po angielsku, niemiecku i hiszpańsku.',
		},
	},
	install: {
		lead: 'ManaWG nie potrzebuje sklepu z aplikacjami. Otwieracie app.manawg.com i dodajecie aplikację do ekranu głównego.',
		ways: [
			{
				name: 'iPhone',
				steps:
					'Otwórzcie app.manawg.com w Safari. Stuknijcie „Udostępnij”, przewińcie listę do „Dodaj do ekranu początkowego” i stuknijcie „Dodaj”.',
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
			'Jak reszta dołącza do mieszkania?',
			'Przez link z zaproszeniem. Jedna osoba zakłada mieszkanie i wysyła link. Reszta loguje się kontem Google albo kodem z e-maila i jest w środku.',
		],
		[
			'Czy musimy coś pobierać ze sklepu?',
			'Nie. ManaWG działa w przeglądarce pod adresem app.manawg.com. Z ekranu głównego otwiera się jak każda inna aplikacja. W App Store i Google Play ManaWG na razie nie ma.',
		],
		[
			'Ile kosztuje ManaWG?',
			'Nic. Aplikacja jest darmowa, bez abonamentu i bez reklam. Kod źródłowy jest otwarty, a kto chce, może ją uruchomić na własnym serwerze. Interfejs jest na razie tylko po angielsku, niemiecku i hiszpańsku.',
		],
		[
			'Kto sprząta jako następny?',
			'Ten, kto ma najmniej do roboty. ManaWG liczy według nakładu pracy. Kto ma wpisaną nieobecność, zostaje pominięty. Stałej kolejności nie ma.',
		],
		[
			'Jak się rozliczamy?',
			'Przy jak najmniejszej liczbie płatności. Wspólne wydatki wpisujecie w euro i dzielicie między uczestników. ManaWG pokazuje, kto komu ile wisi, i podpowiada, jak to wyrównać. Płaci się poza aplikacją.',
		],
	],
	questions: {
		title: 'Zapytajcie sfinksa',
		short: [
			'Przez link z zaproszeniem.',
			'Nie.',
			'Nic.',
			'Ten, kto ma najmniej do roboty.',
			'Przy jak najmniejszej liczbie płatności.',
		],
	},
	finale: {
		title: ['Wchodźcie', 'do środka'],
		create: 'Załóżcie mieszkanie',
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
