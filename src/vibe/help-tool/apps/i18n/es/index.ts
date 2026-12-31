import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Aplicaciones",
  description: "Añade las aplicaciones que necesitas y quita las demás.",
  search: "Una aplicación o tu trabajo, por ejemplo: panadería",
  noMatch: "Nada coincide con esas palabras. Aquí está todo:",
  setsTitle: "Conjuntos listos",
  setsHelp:
    "Un conjunto marca las aplicaciones que encajan con tu trabajo. Decides sobre cada una antes de que cambie nada.",
  firstDayLabel: "El primer día:",
  onlyYou:
    "Quitar una aplicación la oculta solo para ti. Sus datos se quedan y puedes volver a añadirla cuando quieras.",
  forEveryone: "Para quitársela a todos, abre su ficha y desactívala.",
  open: "Abrir",
  add: "Añadir",
  remove: "Quitar para mí",
  more: "Más sobre {{app}}",
  hidden: "Oculta para ti",
  off: "Desactivada para todos",
  contains: "Qué incluye",
  installation: "Para toda la instalación",
  switchOff: "Desactivar para todos",
  switchOffHelp:
    "Nadie aquí podrá abrirla. Sus datos se quedan y vuelven en cuanto la actives de nuevo.",
  switchOffAlso: "También se desactivan: {{names}}",
  switchOnHelp:
    "Al añadirla la activas para todos aquí. Los datos anteriores vuelven al instante.",
  switchOnAlso: "También se activa para todos: {{names}}",
  belongs:
    "Esta aplicación forma parte de toda instalación. Puedes ocultarla para ti.",
  locked: "En este servidor nadie puede desactivar aplicaciones para todos.",
  marked: "Marcadas ({{count}}): {{names}}",
  markedNone: "Aún no hay nada marcado.",
  yours: "Ya la tienes",
  haveAll: "Ya tienes todas las aplicaciones que has elegido.",
  adds: "Se añaden {{count}} aplicaciones: {{names}}",
  addsOne: "Se añade 1 aplicación: {{name}}",
  addCount: "Añadir {{count}} aplicaciones",
  addOne: "Añadir 1 aplicación",
  clear: "Desmarcar todo",
  cancel: "Cancelar",
  save: "Guardar mis aplicaciones",
  error: "No se pudo guardar. Inténtalo de nuevo.",
  unavailable: "No se pudieron cargar las aplicaciones.",
  retry: "Reintentar",
  step: {
    title: "¿Qué quieres llevar?",
    body: "Elige el conjunto que mejor encaje, o varios, y marca o desmarca cualquier aplicación. Podrás cambiarlo todo en Ajustes, Aplicaciones.",
    next: "Continuar",
    skip: "Saltar por ahora",
  },
  sets: {
    shop: {
      name: "Tienda o café",
      sentence: "Vendes en el mostrador.",
      firstDay: "Añade un producto, abre la caja y véndelo.",
      words:
        "tienda, panadería, café, cafetería, restaurante, bar, quiosco, caja, mostrador, almacén, peluquería",
    },
    freelancer: {
      name: "Autónomo",
      sentence: "Trabajas para clientes y llevas tú el papeleo.",
      firstDay: "Escribe tu primera factura.",
      words:
        "autónomo, freelance, factura, facturas, clientes, diseñador, fotógrafo, redactor, coach, traductor",
    },
    trades: {
      name: "Oficios y reparaciones",
      sentence:
        "Haces un presupuesto, trabajas en casa del cliente y envías la factura.",
      firstDay: "Escribe tu primer presupuesto.",
      words:
        "fontanero, electricista, carpintero, pintor, albañil, taller, mecánico, reparación, oficio, construcción, jardinero",
    },
    agency: {
      name: "Agencia",
      sentence: "Un equipo trabaja en proyectos y factura sus horas.",
      firstDay: "Crea un proyecto y anota las primeras horas.",
      words:
        "agencia, marketing, diseño, estudio, web, consultoría, consultores, proyectos, horas, equipo, arquitectos, ingenieros, publicidad",
    },
    wholesale: {
      name: "Venta mayorista y en línea",
      sentence: "Compras mercancía, la almacenas y envías pedidos.",
      firstDay: "Anota tu primer pedido.",
      words:
        "mayorista, distribuidor, comercio, almacén, envíos, tienda online, importación, exportación, proveedor, pedidos, logística",
    },
    practice: {
      name: "Consulta o despacho",
      sentence:
        "Atiendes a pacientes o clientes, guardas sus papeles y cobras tu trabajo.",
      firstDay: "Da de alta a tu primer paciente o cliente.",
      words:
        "médico, dentista, consulta, terapeuta, fisioterapia, psicólogo, veterinario, abogado, bufete, notario, pacientes, clínica",
    },
    townHall: {
      name: "Ayuntamiento",
      sentence:
        "Los vecinos preguntan, la oficina responde y archiva cada caso.",
      firstDay: "Responde a la primera solicitud.",
      words:
        "ayuntamiento, ciudad, municipio, vecinos, ciudadanos, administración, oficina pública, alcalde, escuela",
    },
    club: {
      name: "Asociación o club",
      sentence:
        "Atiendes a los socios, cobras las cuotas y los mantienes al día.",
      firstDay: "Da de alta al primer socio.",
      words:
        "asociación, club, socios, cuotas, donaciones, deporte, iglesia, fundación, voluntarios, ong",
    },
    creator: {
      name: "Creador",
      sentence: "Publicas, reúnes una audiencia y cobras por ello.",
      firstDay: "Mira quién te lee y escríbeles.",
      words:
        "creador, bloguero, youtube, podcast, influencer, autor, newsletter, boletín, vídeo, streamer, artista, músico, contenido",
    },
    privateAi: {
      name: "IA propia",
      sentence:
        "Un chat de IA para ti y tu equipo que conoce vuestros archivos.",
      firstDay: "Haz preguntas sobre tus propios archivos.",
      words: "chat, chatgpt, asistente, equipo, archivos, privado, ia",
    },
    developer: {
      name: "Desarrollador",
      sentence: "Creas tu propia aplicación y solo necesitas la IA.",
      firstDay: "Encarga una herramienta: será página, comando y API.",
      words:
        "desarrollador, código, programar, app, api, software, crear, framework",
    },
    wholeCompany: {
      name: "Toda la empresa",
      sentence:
        "Ventas, compras, almacén, proyectos, personal y contabilidad en un solo sitio.",
      firstDay: "Escribe una factura y encuéntrala en tu contabilidad.",
      words:
        "empresa, negocio, erp, todo, contabilidad, personal, empleados, almacén",
    },
  },
};
