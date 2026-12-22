import type { HomeCopy } from './types.ts';

// Spanish (Spain) copy of the home page.
export const es: HomeCopy = {
	meta: {
		title: 'App gratis para pisos: gastos, limpieza y compra | ManaWG',
		description:
			'La app gratis y sin publicidad para pisos compartidos, en español: dividid gastos, montad el plan de limpieza y haced la compra juntos. En el navegador.',
		imageAlt:
			'La app que lleva las cuentas del piso: el título en el claro de un jardín grabado en verde, con dioses, una casa y un barco',
	},
	skip: 'Saltar al contenido',
	header: { cta: 'Crear piso' },
	hero: {
		title: ['La app que lleva ', 'las cuentas'],
		sub: 'Gastos, compra y plan de limpieza para vuestro piso. Gratis y sin publicidad.',
		create: 'Crear piso',
		next: 'Ir a la primera imagen',
	},
	film: {
		lines: [
			'Vuestras listas también se mudan',
			'Cada uno carga con su parte',
			'Cuatro dioses enseñan la app',
			'Una casa para todos',
			'Hasta los dioses comparten cocina',
			'Así llega ManaWG al móvil',
		],
		notes: [
			'ManaWG importa los gastos de Splitwise, Splid y Settle Up desde un CSV.',
			'Los gastos se reparten a partes iguales, por partes o por importe. La próxima tarea le toca a quien menos tenga encima.',
		],
		statement:
			'ManaWG es la app para vuestro piso. Apunta quién paga, quién hace la compra y quién limpia. Además hay calendario, tablón y chat. El código fuente es abierto.',
		olympus:
			'Zeus paga el aceite de oliva, Hera compra el queso, Dioniso se olvida de bajar el vidrio. Apuntarlo ya es cosa vuestra. A fin de mes se ve quién le debe qué a quién.',
	},
	show: {
		facts: [
			{
				name: 'Los gastos',
				text: 'Quien ha pagado lo apunta. ManaWG calcula quién debe cuánto a quién y apunta cada mes los gastos fijos, como el alquiler.',
			},
			{
				name: 'La lista de la compra',
				text: 'Todo el piso escribe en ella. ManaWG propone lo que compráis a menudo, y lo que se acaba se apunta solo.',
			},
			{
				name: 'El plan de limpieza',
				text: 'ManaWG tiene en cuenta el esfuerzo y pasa cada tarea al siguiente sin que nadie lo pida. Al que está ausente se le salta.',
			},
			{
				name: 'El tablón',
				text: 'Aquí quedan las peticiones, preguntas y avisos hasta que se resuelven. Para todo lo demás está el chat.',
			},
			{
				name: 'El calendario',
				text: 'Veis las citas y las tareas de limpieza, recibís un aviso el día antes y podéis añadirlo todo al móvil por iCal.',
			},
			{
				name: 'El resumen mensual',
				text: 'Llega cada mes, también por correo. Pagáis en efectivo o por transferencia y la app anota el pago.',
			},
		],
		end: {
			name: 'Todo en una app',
			text: 'ManaWG funciona en el navegador de cualquier móvil. Es gratis y no tiene publicidad.',
		},
	},
	install: {
		lead: 'ManaWG no necesita tienda de aplicaciones. Abrís app.manawg.com y ponéis la app en la pantalla de inicio.',
		ways: [
			{
				name: 'iPhone',
				steps:
					'Abrid app.manawg.com en Safari. Tocad “Compartir”, bajad por la lista y tocad “Añadir a pantalla de inicio”. Activad “Abrir como app web” y tocad “Añadir”.',
			},
			{
				name: 'Android',
				steps:
					'Abrid app.manawg.com en Chrome. Tocad “Más” (⋮), luego “Instalar y crear acceso directo” y confirmad con “Instalar”.',
			},
			{
				name: 'Ordenador',
				steps:
					'En Chrome y Edge, haced clic en “Instalar” en la barra de direcciones. En Safari, en el Mac, elegid “Archivo” y “Añadir al Dock”.',
			},
		],
		open: 'Abrir ManaWG',
		scan: 'O escanead con el móvil',
		codeAlt: 'Código QR: app.manawg.com',
	},
	faq: [
		[
			'¿Cómo entran los demás en el piso?',
			'Con un enlace de invitación. Una persona crea el piso y manda el enlace. Los demás inician sesión con Google o con un código por correo y ya están dentro.',
		],
		[
			'¿Tenemos que descargar algo de una tienda?',
			'No. ManaWG funciona en el navegador, en app.manawg.com. Desde la pantalla de inicio la abrís como cualquier otra app. Ahora mismo ManaWG no está en App Store ni en Google Play.',
		],
		[
			'¿Cuánto cuesta ManaWG?',
			'Nada. ManaWG es gratis, sin suscripción y sin publicidad. El código fuente es abierto, y quien quiera puede alojar la app por su cuenta.',
		],
		[
			'¿Quién limpia la próxima vez?',
			'Quien menos tenga encima. ManaWG lo calcula según el esfuerzo. A quien figura como ausente se le salta. No hay un orden fijo.',
		],
		[
			'¿Cómo saldamos cuentas?',
			'Con el menor número de pagos posible. Apuntáis los gastos comunes y los repartís entre quienes participan. ManaWG muestra quién debe cuánto a quién, en euros, y propone cómo saldarlo. El pago se hace fuera de la app.',
		],
	],
	questions: {
		title: 'Preguntad a la esfinge',
		short: [
			'Con un enlace de invitación.',
			'No.',
			'Nada.',
			'Quien menos tenga encima.',
			'Con el menor número de pagos posible.',
		],
	},
	finale: { title: ['Mudaos', 'juntos'], create: 'Crear piso', invite: 'Unirse a un piso' },
	footer: {
		copyright: '© 2026 ManaWG',
		languages: 'Idioma',
		product: 'Producto',
		questions: 'Preguntas',
		guides: 'Guías',
		account: 'Cuenta',
		invite: 'Unirse a un piso',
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
