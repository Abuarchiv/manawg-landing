import type { HomeCopy } from './types.ts';

// Spanish (Spain) copy of the home page.
export const es: HomeCopy = {
	meta: {
		title: 'App gratis para pisos: gastos, limpieza y compra | ManaWG',
		description:
			'La app gratis y sin publicidad para pisos compartidos, en español: dividid gastos, montad el plan de limpieza y haced la compra juntos. En el navegador.',
		imageAlt:
			'La app gratuita para el piso: logotipo y título entre grabados verdes de una casa, figuras y un barco',
	},
	skip: 'Saltar al contenido',
	header: { cta: 'Crear piso' },
	hero: {
		title: ['App gratuita ', 'para el piso'],
		sub: 'Gestionad juntos los gastos, la compra y la limpieza. Sin publicidad, directamente en el navegador.',
		create: 'Crear piso',
		next: 'Ir a la siguiente sección',
	},
	android: {
		system: 'Para Android',
		install: 'Instalar la app',
		facts: 'Gratis, {size}\u00a0MB, Android\u00a07 o posterior',
		download: 'Descargar la app',
		steps: [
			'El navegador avisa sobre el archivo. Tocad “Descargar de todos modos”.',
			'Tocad “Abrir”. Si el aviso ya no está, deslizad desde el borde superior hacia abajo y tocad “manawg.apk”.',
			'La primera vez: tocad “Ajustes” y activad “Autorizar de esta fuente”.',
			'Tocad “Instalar”. Si Google propone un análisis, dejad que termine y tocad “Instalar” otra vez.',
		],
		ui: {
			anyway: 'Descargar de todos modos',
			open: 'Abrir',
			allow: 'Autorizar de esta fuente',
			install: 'Instalar',
		},
		why: 'Android pregunta con cada app que no viene de Google Play.',
		scan: 'Escanead el código con la cámara de vuestro móvil Android.',
		more: 'Más sobre la app para Android',
		close: 'Cerrar',
	},
	iphone: {
		system: 'Para iPhone',
		facts: 'Gratis, sin App Store',
		open: 'Abrir ManaWG',
		steps: [
			'Abrid ManaWG en Safari. Tocad el menú de la barra de direcciones y después “Compartir”.',
			'Tocad “Ver más”.',
			'Tocad “Añadir a pantalla de inicio”.',
			'Tocad “Añadir”. A partir de ahí, ManaWG se abre como cualquier otra app.',
		],
		ui: { share: 'Compartir', more: 'Ver más', home: 'Añadir a pantalla de inicio', add: 'Añadir' },
		older:
			'En versiones anteriores de iOS, “Compartir” está en la barra inferior: el cuadrado con la flecha.',
		scan: 'Escanead el código con la cámara de vuestro iPhone.',
	},
	film: {
		banquet: {
			title: 'Cómo funciona ManaWG',
			text: 'Quién ha pagado qué, qué hay que comprar y quién limpia el baño, todo en un mismo sitio para todos.',
		},
		house: {
			title: 'Código abierto',
			text: 'Sin suscripción, sin publicidad y con código abierto.',
		},
		ship: {
			title: 'Cambiar de Splitwise',
			text: 'Subid vuestros gastos de Splitwise, Splid o Settle Up como archivo CSV.',
		},
	},
	show: [
		{
			name: 'Gastos',
			text: 'Apuntáis quién ha pagado, también el alquiler, lo repartís a partes iguales, por partes o con importes fijos, y ManaWG calcula quién debe cuánto a quién.',
		},
		{
			name: 'Lista de la compra',
			text: 'Todos apuntan y tachan, y lo que se está acabando pasa solo a la lista.',
		},
		{
			name: 'Plan de limpieza',
			text: 'La siguiente tarea es para quien menos ha hecho hasta ahora.',
		},
		{
			name: 'Tablón',
			text: 'Preguntas, peticiones y avisos para todo el piso, y además un chat.',
		},
		{
			name: 'Calendario',
			text: 'Eventos y tareas de limpieza, si queréis también en el calendario del móvil.',
		},
		{
			name: 'Resumen',
			text: 'A principios de mes, todos los gastos del mes anterior, también por correo.',
		},
	],
	install: {
		title: 'Sin tienda de apps',
		lead: 'ManaWG funciona en el navegador y se puede añadir a la pantalla de inicio.',
		ways: [
			{
				name: 'iPhone',
				steps: 'Desde Safari a la pantalla de inicio, sin App Store.',
			},
			{
				name: 'Android',
				steps:
					'App para descargar desde esta web, sin Google Play. Para Android\u00a07 o posterior.',
			},
			{
				name: 'Ordenador',
				steps:
					'Chrome y Edge: “Instalar” en la barra de direcciones. Safari en el Mac: “Archivo”, “Añadir al Dock”.',
			},
		],
	},
	faq: [
		[
			'¿Cómo iniciamos sesión?',
			'Con Google o con un código por correo. Con invitación, entráis desde el enlace.',
		],
		[
			'¿Cómo nos devolvemos el dinero?',
			'En efectivo o por transferencia. ManaWG propone quién paga cuánto a quién, y después apuntáis el pago.',
		],
	],
	faqTitle: 'Preguntas frecuentes',
	finale: {
		title: ['Gratis para', 'vuestro piso'],
		create: 'Crear piso',
		invite: 'Unirse a un piso',
	},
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
