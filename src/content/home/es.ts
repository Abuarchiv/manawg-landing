import type { HomeCopy } from './types.ts';

// Spanish (Spain) copy of the home page.
export const es: HomeCopy = {
	meta: {
		title: 'App gratis para pisos: gastos, limpieza y compra | ManaWG',
		description:
			'La app gratis y sin publicidad para pisos compartidos, en español: dividid gastos, montad el plan de limpieza y haced la compra juntos. En el navegador.',
		imageAlt:
			'La app gratuita para el piso: título y botón entre grabados verdes de una casa, figuras y un barco',
	},
	skip: 'Saltar al contenido',
	header: { cta: 'Crear piso' },
	hero: {
		title: ['La app gratuita ', 'para el piso'],
		sub: 'Gestionad juntos los gastos, la compra y la limpieza. Sin publicidad, directamente en el navegador.',
		create: 'Crear piso',
		next: 'Ir a la siguiente sección',
	},
	film: {
		banquet: {
			title: 'Cómo funciona ManaWG',
			text: 'Una persona crea el piso y envía un enlace de invitación. Después, todos ven y editan los mismos gastos, la misma lista de la compra y las mismas tareas.',
		},
		house: {
			title: 'Repartir el alquiler y los gastos',
			text: 'A partes iguales, por partes o con importes fijos. Por ejemplo, la habitación más grande puede pagar más alquiler.',
		},
		ship: {
			title: 'Importar gastos de otras apps',
			text: 'Exportad vuestros datos de Splitwise, Splid o Settle Up como archivo CSV y subidlos a ManaWG.',
		},
	},
	show: [
		{
			name: 'Gastos',
			text: 'Apuntad quién ha pagado qué. ManaWG calcula quién debe cuánto a quién. Los gastos fijos, como el alquiler, se añaden cada mes.',
		},
		{
			name: 'Lista de la compra',
			text: 'Todos pueden añadir productos y marcarlos como comprados. Cuando algo se está acabando, ManaWG lo pone en la lista.',
		},
		{
			name: 'Plan de limpieza',
			text: 'Cada tarea pasa automáticamente a la persona con menos trabajo. A quien está ausente se le salta.',
		},
		{
			name: 'Tablón',
			text: 'Para preguntas, peticiones y avisos a todo el piso. Para conversar está el chat.',
		},
		{
			name: 'Calendario',
			text: 'Muestra los eventos y las tareas de limpieza. La app os avisa de los eventos el día antes, y podéis suscribiros a ellos desde el móvil por iCal.',
		},
		{
			name: 'Resumen mensual',
			text: 'A principios de mes recibís un resumen de todos los gastos del mes anterior, también por correo. Los pagos los apuntáis en la app.',
		},
	],
	install: {
		title: 'Instalar ManaWG',
		lead: 'ManaWG funciona en el navegador. También podéis añadir la app a la pantalla de inicio, sin tienda de aplicaciones.',
		ways: [
			{
				name: 'iPhone',
				steps: 'Safari: menú de página, “Compartir”, “Añadir a pantalla de inicio”, “Añadir”.',
			},
			{
				name: 'Android',
				steps: 'Chrome: “Más” (⋮), “Instalar y crear acceso directo”, “Instalar”.',
			},
			{
				name: 'Ordenador',
				steps:
					'Chrome y Edge: “Instalar” en la barra de direcciones. Safari en el Mac: “Archivo”, “Añadir al Dock”.',
			},
		],
		open: 'Abrir ManaWG',
	},
	faq: [
		[
			'¿Cómo iniciamos sesión?',
			'Con Google o con un código por correo. Con invitación, entráis desde el enlace.',
		],
		[
			'¿Cuánto cuesta ManaWG?',
			'Nada, sin suscripción ni publicidad. El código es público y podéis usar vuestro propio servidor.',
		],
		[
			'¿Cómo nos devolvemos el dinero?',
			'En efectivo o por transferencia. ManaWG propone quién paga cuánto a quién, en euros, y después apuntáis el pago.',
		],
	],
	faqTitle: 'Preguntas frecuentes',
	finale: { title: ['Empezad', 'ahora'], create: 'Crear piso', invite: 'Unirse a un piso' },
	footer: {
		copyright: '© 2026 ManaWG',
		languages: 'Idioma',
		product: 'Producto',
		questions: 'Preguntas',
		guides: 'Guías',
		account: 'Cuenta',
		login: 'Iniciar sesión',
		legal: 'Legal',
		legalNotice: 'Aviso legal',
		privacy: 'Política de privacidad',
		terms: 'Condiciones de uso',
	},
	schema: {
		description:
			'Con ManaWG repartís gastos, lleváis la lista de la compra y el plan de limpieza y organizáis el calendario. La app es gratis y funciona en el navegador.',
		featureList: [
			'Dividir gastos',
			'Lista de la compra',
			'Plan de limpieza',
			'Tablón',
			'Calendario',
			'Chat',
		],
		browserRequirements: 'Navegador actual, instalable como PWA',
	},
};
