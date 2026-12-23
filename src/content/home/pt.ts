import type { HomeCopy } from './types.ts';

export const pt: HomeCopy = {
	meta: {
		title: 'App grátis para colegas de casa: despesas e tarefas | ManaWG',
		description:
			'A app grátis, sem anúncios e de código aberto para colegas de casa: dividir despesas, escala de limpezas e lista de compras. Corre no browser.',
		imageAlt:
			'A app gratuita para a casa: título e botão entre gravuras verdes de uma casa, figuras e um navio',
	},
	skip: 'Ir para o conteúdo',
	header: { cta: 'Criar uma casa' },
	hero: {
		title: ['A app gratuita ', 'para a casa'],
		sub: 'Despesas, compras e limpezas geridas em conjunto. Sem anúncios, diretamente no browser.',
		create: 'Criar uma casa',
		next: 'Ir para a secção seguinte',
	},
	film: {
		banquet: {
			title: 'Como funciona o ManaWG',
			text: 'Uma pessoa cria a casa e envia um link de convite. Depois, todos veem e editam as mesmas despesas, compras e tarefas.',
		},
		house: {
			title: 'Dividir a renda e as despesas',
			text: 'Em partes iguais, proporcionalmente ou com valores fixos. Por exemplo, o quarto maior pode pagar mais renda.',
		},
		ship: {
			title: 'Importar despesas de outras apps',
			text: 'Exportem os dados do Splitwise, do Splid ou do Settle Up em CSV e carreguem o ficheiro no ManaWG.',
		},
	},
	show: [
		{
			name: 'Despesas',
			text: 'Anotem quem pagou o quê. O ManaWG calcula quem deve quanto a quem. As despesas fixas, como a renda, são lançadas todos os meses.',
		},
		{
			name: 'Lista de compras',
			text: 'Todos podem acrescentar produtos e riscá-los. Quando algo está a acabar, o ManaWG põe-no automaticamente na lista.',
		},
		{
			name: 'Escala de limpezas',
			text: 'Cada tarefa passa automaticamente para a pessoa com menos trabalho. Quem está ausente fica de fora.',
		},
		{
			name: 'Quadro de avisos',
			text: 'Para perguntas, pedidos e avisos a toda a casa. Para conversar há o chat.',
		},
		{
			name: 'Calendário',
			text: 'Mostra eventos e tarefas. A app lembra-vos dos eventos na véspera, e podem subscrevê-los no telemóvel por iCal.',
		},
		{
			name: 'Resumo mensal',
			text: 'No início do mês recebem um resumo de todas as despesas do mês anterior, também por e-mail. Os pagamentos são anotados na app.',
		},
	],
	install: {
		title: 'Instalar o ManaWG',
		lead: 'O ManaWG funciona no browser. Também podem adicionar a app ao ecrã principal, sem loja de apps.',
		ways: [
			{
				name: 'iPhone',
				steps: 'Safari: menu da página, “Partilhar”, “Adicionar ao ecrã principal”, “Adicionar”.',
			},
			{
				name: 'Android',
				steps: 'Chrome: “Mais”, “Instalar e criar atalho”, “Instalar”.',
			},
			{
				name: 'Computador',
				steps:
					'Chrome e Edge: “Instalar” na barra de endereço. Safari: “Ficheiro”, “Adicionar à Dock”.',
			},
		],
		open: 'Abrir o ManaWG',
	},
	faq: [
		[
			'Como iniciamos sessão?',
			'Com a conta Google ou com um código por e-mail. Quem foi convidado entra pelo link.',
		],
		[
			'Quanto custa o ManaWG?',
			'Nada, sem mensalidade e sem anúncios. O código é público e também podem usar um servidor próprio. A app só está em inglês, alemão e espanhol.',
		],
		[
			'Como pagamos o que devemos?',
			'Em dinheiro ou por transferência. O ManaWG sugere quem paga quanto a quem, em euros, e depois anotam o pagamento.',
		],
	],
	faqTitle: 'Perguntas frequentes',
	finale: { title: ['Comecem', 'agora'], create: 'Criar uma casa', invite: 'Aceitar convite' },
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
