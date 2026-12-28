import type { HomeCopy } from './types.ts';

export const pt: HomeCopy = {
	meta: {
		title: 'App grátis para colegas de casa: despesas e tarefas | ManaWG',
		description:
			'A app grátis, sem anúncios e de código aberto para colegas de casa: dividir despesas, escala de limpezas e lista de compras. Corre no browser.',
		imageAlt:
			'A app gratuita para a casa: logótipo e título entre gravuras verdes de uma casa, figuras e um navio',
	},
	skip: 'Ir para o conteúdo',
	header: { cta: 'Criar uma casa' },
	hero: {
		title: ['App gratuita ', 'para a casa'],
		sub: 'Despesas, compras e limpezas geridas em conjunto. Sem anúncios, diretamente no browser.',
		create: 'Criar uma casa',
		next: 'Ir para a secção seguinte',
	},
	android: {
		system: 'Para Android',
		install: 'Instalar a app',
		facts: 'Grátis, {size}\u00a0MB, Android\u00a07 ou mais recente',
		download: 'Transferir a app',
		steps: [
			'O browser avisa sobre o ficheiro. Toquem em “Transferir mesmo assim”.',
			'Toquem em “Abrir”. Se a mensagem já desapareceu, deslizem para baixo a partir do topo do ecrã e toquem em “manawg.apk”.',
			'Na primeira vez: toquem em “Definições” e ativem “Permitir desta fonte”.',
			'Toquem em “Instalar”. Se a Google sugerir uma análise, deixem-na terminar e toquem de novo em “Instalar”.',
		],
		ui: {
			anyway: 'Transferir mesmo assim',
			open: 'Abrir',
			allow: 'Permitir desta fonte',
			install: 'Instalar',
		},
		why: 'O Android pergunta isto em todas as apps que não vêm do Google Play.',
		scan: 'Leiam o código com a câmara do vosso telemóvel Android.',
		more: 'Mais sobre a app para Android',
		close: 'Fechar',
	},
	iphone: {
		system: 'Para iPhone',
		facts: 'Grátis, sem App Store',
		open: 'Abrir o ManaWG',
		steps: [
			'Abram o ManaWG no Safari. Toquem no menu da barra de endereço e depois em “Partilhar”.',
			'Toquem em “Ver mais”.',
			'Toquem em “Adicionar ao ecrã principal”.',
			'Toquem em “Adicionar”. A partir daí, o ManaWG abre como qualquer outra app.',
		],
		ui: {
			share: 'Partilhar',
			more: 'Ver mais',
			home: 'Adicionar ao ecrã principal',
			add: 'Adicionar',
		},
		older:
			'Nas versões mais antigas do iOS, “Partilhar” está na barra inferior: o quadrado com a seta.',
		scan: 'Leiam o código com a câmara do vosso iPhone.',
	},
	film: {
		banquet: {
			title: 'Como funciona o ManaWG',
			text: 'Quem pagou o quê, o que é preciso comprar e quem limpa a casa de banho, está tudo num só sítio para todos.',
		},
		house: {
			title: 'Código aberto',
			text: 'Sem mensalidade, sem anúncios e com código aberto.',
		},
		ship: {
			title: 'Mudar do Splitwise',
			text: 'Carreguem as despesas do Splitwise, do Splid ou do Settle Up num ficheiro CSV.',
		},
	},
	show: [
		{
			name: 'Despesas',
			text: 'Anotam quem pagou, incluindo a renda, dividem em partes iguais, proporcionalmente ou com valores fixos, e o ManaWG calcula quem deve quanto a quem.',
		},
		{
			name: 'Lista de compras',
			text: 'Todos acrescentam e riscam, e o que está a acabar vai sozinho para a lista.',
		},
		{
			name: 'Escala de limpezas',
			text: 'A próxima tarefa calha a quem fez menos até agora.',
		},
		{
			name: 'Quadro de avisos',
			text: 'Perguntas, pedidos e avisos para toda a casa, e ainda um chat.',
		},
		{
			name: 'Calendário',
			text: 'Eventos e tarefas, se quiserem também no calendário do telemóvel.',
		},
		{
			name: 'Resumo',
			text: 'No início do mês, todas as despesas do mês anterior, também por e-mail.',
		},
	],
	install: {
		title: 'Sem loja de apps',
		lead: 'O ManaWG funciona no browser e pode ser adicionado ao ecrã principal.',
		ways: [
			{
				name: 'iPhone',
				steps: 'Pelo Safari no ecrã principal, sem App Store.',
			},
			{
				name: 'Android',
				steps:
					'App para descarregar neste site, sem Google Play. Para Android\u00a07 ou mais recente.',
			},
			{
				name: 'Computador',
				steps:
					'Chrome e Edge: “Instalar” na barra de endereço. Safari: “Ficheiro”, “Adicionar à Dock”.',
			},
		],
	},
	faq: [
		[
			'Como iniciamos sessão?',
			'Com a conta Google ou com um código por e-mail. Quem foi convidado entra pelo link.',
		],
		[
			'Como pagamos o que devemos?',
			'Em dinheiro ou por transferência. O ManaWG sugere quem paga quanto a quem, e depois anotam o pagamento.',
		],
	],
	faqTitle: 'Perguntas frequentes',
	finale: {
		title: ['Grátis para', 'a vossa casa'],
		create: 'Criar uma casa',
		invite: 'Aceitar convite',
	},
	footer: {
		copyright: '© 2026 ManaWG',
		languages: 'Idioma',
		product: 'Produto',
		questions: 'Perguntas',
		guides: 'Guias',
		account: 'Conta',
		login: 'Entrar',
		legal: 'Informações legais',
		legalNotice: 'Aviso legal',
		privacy: 'Política de privacidade',
		terms: 'Termos e condições',
	},
	schema: {
		description:
			'Com o ManaWG, vocês dividem despesas, mantêm a lista de compras e a escala de limpezas e planeiam no calendário. A app é grátis e corre no browser.',
		featureList: [
			'Dividir despesas',
			'Lista de compras',
			'Escala de limpezas',
			'Quadro de avisos',
			'Calendário',
			'Chat',
		],
		browserRequirements: 'Browser atual, instalável como PWA',
	},
};
