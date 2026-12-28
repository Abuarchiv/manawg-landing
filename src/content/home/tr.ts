import type { HomeCopy } from './types.ts';

// Turkish copy of the home page.
export const tr: HomeCopy = {
	meta: {
		title: 'Ücretsiz ev arkadaşı uygulaması: gider ve temizlik | ManaWG',
		description:
			'Ev arkadaşları için ücretsiz, reklamsız uygulama: giderleri bölüşün, temizlik çizelgesi ve alışveriş listesi tutun. Tarayıcıda çalışır, mağaza gerekmez.',
		imageAlt:
			'Ev arkadaşları için uygulama: ev, figürler ve gemi içeren yeşil gravürler arasında başlık ve düğme',
	},
	skip: 'İçeriğe geç',
	header: { cta: 'Ortak ev kurun' },
	hero: {
		title: ['Ev arkadaşları ', 'için uygulama'],
		sub: 'Giderleri, alışverişi ve temizliği birlikte yönetin. Ücretsiz, reklamsız ve doğrudan tarayıcıda.',
		create: 'Ortak ev kurun',
		next: 'Sonraki bölüme geç',
	},
	android: {
		system: 'Android için',
		install: 'Uygulamayı yükleyin',
		facts: 'Ücretsiz, {size}\u00a0MB, Android\u00a07 ve üzeri',
		download: 'Uygulamayı indirin',
		steps: [
			'Tarayıcı dosya için uyarı gösterir. “Yine de indir”e dokunun.',
			'“Aç”a dokunun. Bildirim kaybolduysa ekranın üst kenarından aşağı kaydırın ve “manawg.apk”ya dokunun.',
			'İlk seferde: “Ayarlar”a dokunun ve “Bu kaynaktan izin ver”i açın.',
			'“Yükle”ye dokunun. Google tarama önerirse bitmesini bekleyin, ardından tekrar “Yükle”ye dokunun.',
		],
		ui: { anyway: 'Yine de indir', open: 'Aç', allow: 'Bu kaynaktan izin ver', install: 'Yükle' },
		why: 'Android, Google Play’den gelmeyen her uygulamada bunu sorar.',
		scan: 'Kodu Android telefonunuzun kamerasıyla tarayın.',
		more: 'Android uygulaması hakkında daha fazla bilgi',
		close: 'Kapat',
	},
	iphone: {
		system: 'iPhone için',
		facts: 'Ücretsiz, App Store gerekmez',
		open: 'ManaWG’yi aç',
		steps: [
			'ManaWG’yi Safari’de açın. Adres çubuğundaki menüye, ardından “Paylaş”a dokunun.',
			'“Daha Fazla”ya dokunun.',
			'“Ana Ekrana Ekle”ye dokunun.',
			'“Ekle”ye dokunun. ManaWG artık diğer uygulamalar gibi açılır.',
		],
		ui: { share: 'Paylaş', more: 'Daha Fazla', home: 'Ana Ekrana Ekle', add: 'Ekle' },
		older: 'Eski iOS sürümlerinde “Paylaş” alttaki çubuktadır: oklu kare.',
		scan: 'Kodu iPhone’unuzun kamerasıyla tarayın.',
	},
	film: {
		banquet: {
			title: 'ManaWG nasıl çalışır?',
			text: 'Kimin ne ödediği, ne alınacağı ve banyoyu kimin temizleyeceği herkes için tek bir yerde.',
		},
		house: {
			title: 'Açık kaynak',
			text: 'Abonelik yok, reklam yok, kaynak kodu açık.',
		},
		ship: {
			title: 'Splitwise’tan geçiş',
			text: 'Splitwise, Splid veya Settle Up giderlerinizi CSV dosyası olarak yükleyin.',
		},
	},
	show: [
		{
			name: 'Giderler',
			text: 'Kira dahil kimin ödediğini girin, eşit, paya göre ya da sabit tutarlarla bölüşün, ManaWG kimin kime ne kadar borcu olduğunu hesaplasın.',
		},
		{
			name: 'Alışveriş listesi',
			text: 'Herkes ekler ve işaretler, azalan ürünler listeye kendiliğinden eklenir.',
		},
		{
			name: 'Temizlik çizelgesi',
			text: 'Sıradaki görev, o ana kadar en az iş yapana gider.',
		},
		{
			name: 'Pano',
			text: 'Tüm eve sorular, istekler ve duyurular, bir de sohbet.',
		},
		{
			name: 'Takvim',
			text: 'Etkinlikler ve temizlik görevleri, isterseniz telefonunuzun takviminde de.',
		},
		{
			name: 'Hesap özeti',
			text: 'Ay başında önceki ayın tüm giderleri, e-postayla da.',
		},
	],
	install: {
		title: 'Mağazasız',
		lead: 'ManaWG tarayıcıda çalışır ve ana ekrana eklenebilir.',
		ways: [
			{
				name: 'iPhone',
				steps: 'Safari üzerinden ana ekrana, App Store gerekmez.',
			},
			{
				name: 'Android',
				steps:
					'Uygulamayı bu siteden indirebilirsiniz, Google Play gerekmez. Android\u00a07 ve üzeri için.',
			},
			{
				name: 'Bilgisayar',
				steps: 'Chrome ve Edge: adres çubuğunda “Yükle”. Safari: “Dosya”, “Dock’a Ekle”.',
			},
		],
	},
	faq: [
		[
			'Nasıl giriş yaparız?',
			'Google hesabıyla ya da e-postayla gelen kodla. Davetliler davet bağlantısından girer.',
		],
		[
			'Borçlarımızı nasıl öderiz?',
			'Nakit ya da havaleyle. ManaWG kimin kime ne kadar ödeyeceğini önerir, sonra ödemeyi girersiniz.',
		],
	],
	faqTitle: 'Sık sorulan sorular',
	finale: {
		title: ['Eviniz için', 'ücretsiz'],
		create: 'Ortak ev kurun',
		invite: 'Ortak eve katılın',
	},
	footer: {
		copyright: '© 2026 ManaWG',
		languages: 'Dil',
		product: 'Ürün',
		questions: 'Sorular',
		guides: 'Rehberler',
		account: 'Hesap',
		login: 'Giriş yapın',
		legal: 'Yasal bilgiler',
		legalNotice: 'Yasal bildirim',
		privacy: 'Gizlilik politikası',
		terms: 'Kullanım koşulları',
	},
	schema: {
		description:
			'ManaWG ile ev arkadaşları giderleri bölüşür, alışveriş listesi ve temizlik çizelgesi tutar, takvimde plan yapar. Uygulama ücretsizdir ve tarayıcıda çalışır.',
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
