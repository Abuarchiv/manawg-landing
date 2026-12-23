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
	film: {
		banquet: {
			title: 'ManaWG nasıl çalışır?',
			text: 'Bir kişi ortak evi kurar ve davet bağlantısını gönderir. Ardından herkes aynı giderleri, alışveriş listesini ve görevleri görür ve düzenler.',
		},
		house: {
			title: 'Kirayı ve giderleri bölüşün',
			text: 'Eşit olarak, paya göre ya da sabit tutarlarla. Örneğin büyük odada kalan daha fazla kira ödeyebilir.',
		},
		ship: {
			title: 'Diğer uygulamalardan gider aktarın',
			text: 'Verilerinizi Splitwise, Splid veya Settle Up’tan CSV dosyası olarak dışa aktarın ve ManaWG’ye yükleyin.',
		},
	},
	show: [
		{
			name: 'Giderler',
			text: 'Kimin ne ödediğini girin. ManaWG kimin kime ne kadar borcu olduğunu hesaplar. Kira gibi sabit giderler her ay otomatik eklenir.',
		},
		{
			name: 'Alışveriş listesi',
			text: 'Herkes ürün ekleyebilir ve alınanları işaretleyebilir. Azalan ürünleri ManaWG listeye otomatik ekler.',
		},
		{
			name: 'Temizlik çizelgesi',
			text: 'Her görev otomatik olarak iş yükü en az olan kişiye geçer. Evde olmayanlar atlanır.',
		},
		{
			name: 'Pano',
			text: 'Tüm eve yönelik sorular, istekler ve duyurular için. Yazışmalar için sohbet var.',
		},
		{
			name: 'Takvim',
			text: 'Etkinlikleri ve temizlik görevlerini gösterir. Uygulama etkinlikleri bir gün önce hatırlatır; iCal ile telefonunuzun takvimine ekleyebilirsiniz.',
		},
		{
			name: 'Aylık hesap özeti',
			text: 'Ay başında önceki ayın tüm giderlerinin özetini alırsınız, e-postayla da. Ödemeleri uygulamaya siz girersiniz.',
		},
	],
	install: {
		title: 'ManaWG’yi yükleyin',
		lead: 'ManaWG tarayıcıda çalışır. Uygulamayı mağazaya gerek kalmadan ana ekrana da ekleyebilirsiniz.',
		ways: [
			{
				name: 'iPhone',
				steps: 'Safari: sayfa menüsü, “Paylaş”, “Ana Ekrana Ekle”, “Ekle”.',
			},
			{
				name: 'Android',
				steps: 'Chrome: “Diğer”, “Yükle ve kısayol oluştur”, “Yükle”.',
			},
			{
				name: 'Bilgisayar',
				steps: 'Chrome ve Edge: adres çubuğunda “Yükle”. Safari: “Dosya”, “Dock’a Ekle”.',
			},
		],
		open: 'ManaWG’yi açın',
	},
	faq: [
		[
			'Nasıl giriş yaparız?',
			'Google hesabıyla ya da e-postayla gelen kodla. Davetliler davet bağlantısından girer.',
		],
		[
			'ManaWG’nin fiyatı ne?',
			'Ücretsiz, abonelik ve reklam yok. Kaynak kodu açık, kendi sunucunuzda da çalışır. Uygulama şimdilik yalnızca İngilizce, Almanca ve İspanyolca.',
		],
		[
			'Borçlarımızı nasıl öderiz?',
			'Nakit ya da havaleyle. ManaWG kimin kime kaç euro ödeyeceğini önerir, sonra ödemeyi girersiniz.',
		],
	],
	faqTitle: 'Sık sorulan sorular',
	finale: { title: ['Hemen', 'başlayın'], create: 'Ortak ev kurun', invite: 'Ortak eve katılın' },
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
