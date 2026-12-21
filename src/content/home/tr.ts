import type { HomeCopy } from './types.ts';

// Turkish copy of the home page.
export const tr: HomeCopy = {
	meta: {
		title: 'Ücretsiz ev arkadaşı uygulaması: gider ve temizlik | ManaWG',
		description:
			'Ev arkadaşları için ücretsiz, reklamsız uygulama: giderleri bölüşün, temizlik çizelgesi ve alışveriş listesi tutun. Tarayıcıda çalışır, mağaza gerekmez.',
		imageAlt:
			'Evin hesabını tutan uygulama. Başlık, tanrıların, bir evin ve bir geminin yer aldığı yeşil gravür bir bahçenin açıklığında duruyor.',
	},
	skip: 'İçeriğe geç',
	header: { cta: 'Ortak ev kurun' },
	hero: {
		title: ['Evin hesabını ', 'tutan uygulama'],
		sub: 'Ortak eviniz için giderler, alışveriş ve temizlik çizelgesi. Ücretsiz ve reklamsız.',
		create: 'Ortak ev kurun',
		next: 'İlk resme geç',
	},
	film: {
		lines: [
			'Eski listeleriniz de taşınır',
			'Herkes payına düşeni yapar',
			'Dört tanrı uygulamayı gösteriyor',
			'Herkes için bir ev',
			'Tanrılar da mutfağı paylaşır',
			'ManaWG telefona böyle yüklenir',
		],
		notes: [
			'Splitwise, Splid ve Settle Up’taki giderlerinizi CSV dosyasıyla ManaWG’ye aktarırsınız.',
			'Giderleri eşit, paya göre ya da tutara göre bölüştürürsünüz. Sıradaki görevi o anda en az işi olan üstlenir.',
		],
		statement:
			'ManaWG, ortak eviniz için bir uygulama. Kimin ödediğini, kimin alışverişe çıktığını, kimin temizlik yaptığını not eder. Takvim, pano ve sohbet de içinde. Kaynak kodu açıktır.',
		olympus:
			'Zeus zeytinyağını öder, Hera peyniri alır, Dionysos cam şişeleri geri dönüşüme götürmeyi unutur. Kayıtları kendiniz girersiniz. Ay sonunda kimin kime ne kadar borcu olduğu ortadadır.',
	},
	show: {
		facts: [
			{
				name: 'Giderler',
				text: 'Parayı ödeyen gideri kaydeder. Kimin kime ne kadar borcu olduğunu ManaWG hesaplar, kira gibi sabit giderleri de her ay kendisi kaydeder.',
			},
			{
				name: 'Alışveriş listesi',
				text: 'Herkesindir. Sık aldıklarınızı ManaWG önerir, azalan ürünler listeye kendiliğinden eklenir.',
			},
			{
				name: 'Temizlik çizelgesi',
				text: 'İşin yükü de hesaba katılır, her görev kendiliğinden sıradakine geçer. Uzakta olarak işaretlenen atlanır.',
			},
			{
				name: 'Pano',
				text: 'İstekler, sorular ve duyurular halledilene kadar burada durur. Geri kalan her şey için sohbet var.',
			},
			{
				name: 'Takvim',
				text: 'Etkinlikler ve temizlik işleri burada görünür, bir gün önce hatırlatılır ve iCal ile telefonunuzun takvimine gelir.',
			},
			{
				name: 'Aylık hesap özeti',
				text: 'Her ayın sonunda gelir, e-postayla da. Nakit ya da havaleyle ödersiniz, uygulama ödemeyi kaydeder.',
			},
		],
		end: {
			name: 'Hepsi tek uygulamada',
			text: 'ManaWG her telefonda tarayıcıdan çalışır. Ücretsizdir, reklamı yoktur. Uygulamanın dilleri şimdilik İngilizce, Almanca ve İspanyolca.',
		},
	},
	install: {
		lead: 'ManaWG için mağaza gerekmez. app.manawg.com adresini açar, uygulamayı ana ekrana eklersiniz.',
		ways: [
			{
				name: 'iPhone',
				steps:
					'app.manawg.com adresini Safari’de açın. “Paylaş” düğmesine dokunun, listede aşağı kaydırıp “Ana Ekrana Ekle”ye, ardından “Ekle”ye dokunun.',
			},
			{
				name: 'Android',
				steps:
					'app.manawg.com adresini Chrome’da açın. “Diğer” menüsünde “Yükle ve kısayol oluştur”a, ardından “Yükle”ye dokunun.',
			},
			{
				name: 'Bilgisayar',
				steps:
					'Chrome’da ve Edge’de adres çubuğundaki “Yükle” düğmesine tıklayın. Safari’de “Dosya” menüsünden “Dock’a Ekle”yi seçin.',
			},
		],
		open: 'ManaWG’yi açın',
		scan: 'Ya da telefonla tarayın',
		codeAlt: 'QR kod: app.manawg.com',
	},
	faq: [
		[
			'Diğerleri ortak eve nasıl katılır?',
			'Davet bağlantısıyla. Biriniz ortak evi kurar ve bağlantıyı gönderir. Diğerleri Google hesabıyla ya da e-posta koduyla giriş yapar, hepsi bu.',
		],
		[
			'Mağazadan bir şey indirmemiz gerekiyor mu?',
			'Hayır. ManaWG, app.manawg.com adresinde tarayıcıda çalışır. Ana ekrandan her uygulama gibi açılır. ManaWG şu anda App Store’da ve Google Play’de yok.',
		],
		[
			'ManaWG’nin fiyatı ne?',
			'Ücretsiz. Abonelik yok, reklam yok. Kaynak kodu açıktır, isteyen uygulamayı kendi sunucusunda çalıştırır. Uygulamanın dilleri şimdilik İngilizce, Almanca ve İspanyolca.',
		],
		[
			'Sıradaki temizliği kim yapar?',
			'En az işi olan. ManaWG işin yüküne göre hesaplar. Evde olmadığını işaretleyen atlanır. Sabit bir sıra yoktur.',
		],
		[
			'Borçları nasıl kapatırız?',
			'En az sayıda ödemeyle. Ortak giderleri euro cinsinden girer ve katılanlar arasında bölüştürürsünüz. ManaWG kimin kime ne kadar borcu olduğunu gösterir ve nasıl kapatacağınızı önerir. Ödeme uygulamanın dışında yapılır.',
		],
	],
	questions: {
		title: 'Sfenks’e sorun',
		short: [
			'Davet bağlantısıyla.',
			'Hayır.',
			'Ücretsiz.',
			'En az işi olan.',
			'En az sayıda ödemeyle.',
		],
	},
	finale: { title: ['Eve', 'taşının'], create: 'Ortak ev kurun', invite: 'Ortak eve katılın' },
	footer: {
		copyright: '© 2026 ManaWG',
		languages: 'Dil',
		product: 'Ürün',
		questions: 'Sorular',
		guides: 'Rehberler',
		account: 'Hesap',
		invite: 'Ortak eve katılın',
		login: 'Giriş yapın',
		legal: 'Yasal bilgiler',
		legalNotice: 'Yasal bildirim',
		privacy: 'Gizlilik politikası',
		terms: 'Kullanım koşulları',
	},
	schema: {
		description:
			'ManaWG ile ev arkadaşları giderleri bölüşür, alışveriş listesi ve temizlik çizelgesi tutar, takvimde plan yapar. Uygulama ücretsizdir ve tarayıcıda çalışır. Uygulamanın dilleri İngilizce, Almanca ve İspanyolcadır.',
		featureList: [
			'Gider paylaşımı',
			'Alışveriş listesi',
			'Temizlik çizelgesi',
			'Pano',
			'Takvim',
			'Sohbet',
		],
		browserRequirements: 'Güncel tarayıcı, PWA olarak yüklenebilir',
	},
};
