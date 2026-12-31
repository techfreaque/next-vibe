import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  own: {
    add: "Añadir persona",
    hint: "Personas para las que valen otras cantidades.",
    title: "Límites propios",
  },
  tag: "Límites",
  enums: {
    window: { day: "Día", week: "Semana", month: "Mes" },
    mode: { buy: "Comprar créditos", ask: "Pedir a un administrador" },
    source: {
      default: "Predeterminado",
      own: "Límite propio",
      none: "Sin límite",
    },
    requestStatus: {
      open: "Pendiente",
      approved: "Aprobada",
      declined: "Rechazada",
    },
  },
  refused: {
    day: {
      reached:
        "Has gastado tu límite diario de {{limit}} créditos. Vuelve a empezar: {{resetsAt}}.",
      tooLittle:
        "Esto necesita al menos {{needed}} créditos. De tu límite diario de {{limit}} créditos te quedan {{left}}. Vuelve a empezar: {{resetsAt}}.",
    },
    week: {
      reached:
        "Has gastado tu límite semanal de {{limit}} créditos. Vuelve a empezar: {{resetsAt}}.",
      tooLittle:
        "Esto necesita al menos {{needed}} créditos. De tu límite semanal de {{limit}} créditos te quedan {{left}}. Vuelve a empezar: {{resetsAt}}.",
    },
    month: {
      reached:
        "Has gastado tu límite mensual de {{limit}} créditos. Vuelve a empezar: {{resetsAt}}.",
      tooLittle:
        "Esto necesita al menos {{needed}} créditos. De tu límite mensual de {{limit}} créditos te quedan {{left}}. Vuelve a empezar: {{resetsAt}}.",
    },
    ask: "¿Necesitas más ahora? Pide un límite más alto: {{url}}",
    contact: "Un administrador puede subir tu límite.",
    message: "{{reason}} {{next}}",
  },
  errors: {
    validation: "Revisa los campos marcados e inténtalo de nuevo.",
    network: "Sin conexión. Inténtalo de nuevo.",
    unauthorized: "Inicia sesión para continuar.",
    forbidden: "Solo los administradores pueden hacer esto.",
    notFound: "Esta persona o solicitud ya no existe.",
    server: "No ha funcionado. No se ha cambiado nada. Inténtalo de nuevo.",
    unsaved: "Guarda o descarta antes tus cambios.",
    conflict: "Esto ha cambiado mientras tanto. Vuelve a cargar la página.",
    amountMissing:
      "Escribe una cantidad para el límite propio o elige otra opción.",
    alreadyOpen:
      "Ya tienes una solicitud pendiente. Recibirás un correo cuando se decida.",
    alreadyDecided: "Esta solicitud ya está decidida.",
    notHigher: "Escribe más que tu límite actual de {{limit}} créditos.",
    noLimitSet: "No tienes límite para este periodo.",
    onlyAsk: "En esta plataforma se compran créditos. Aquí no hay solicitudes.",
    locked: "Esta plataforma vende créditos. Aquí no se fijan límites.",
  },
  fields: {
    mode: "Cuando alguien llega a su límite",
    timeZone: "Zona horaria",
    day: "Créditos al día",
    week: "Créditos a la semana",
    month: "Créditos al mes",
    limits: "Límites",
    locked: "Fijo",
    openRequests: "Solicitudes pendientes",
    user: "Persona",
    userId: "Persona",
    userIdHint: "De quién quieres ver los límites",
    daySource: "Límite al día",
    weekSource: "Límite a la semana",
    monthSource: "Límite al mes",
    decision: "Decisión",
    requestId: "Solicitud",
    note: "Respuesta a la persona (opcional)",
    window: "¿Qué límite?",
    amount: "Nuevo límite en créditos",
    reason: "¿Para qué lo necesitas?",
    request: "Solicitud",
    exempt: "Sin límite",
    applied: "Aplicado",
  },
  settings: {
    title: "Límites",
    description:
      "Cuántos créditos puede gastar cada persona al día, a la semana y al mes, y qué pasa al llegar al límite.",
    changeTitle: "Cambiar límites",
    changeDescription:
      "Fija los límites con los que empieza todo el mundo. Si omites una cantidad, no cambia; null significa sin límite.",
    buyHint:
      "Todos ven precios y planes y compran créditos. El límite que pongas aquí sigue valiendo.",
    askHint:
      "Los precios y planes desaparecen. Todos gastan los créditos de sus límites y te piden más. Recibes un correo.",
    changeMode: "Cambiar en Módulos",
    everybody: "Límites para todos",
    everybodyHint:
      "Pon uno, dos o los tres. Un campo vacío significa sin límite. El primero que se alcanza detiene la siguiente petición; una respuesta en marcha siempre termina. 1 crédito equivale a {{creditValue}}.",
    openEnd:
      "Sin límite, cualquiera puede gastar a tu costa todo lo que quiera.",
    startsDay: "Empieza cada día a las 00:00",
    startsWeek: "Empieza el lunes a las 00:00",
    startsMonth: "Empieza el día 1 a las 00:00",
    timeZoneUnset:
      "Hasta que guardes, se aplica UTC: el día empieza a las 00:00 UTC.",
    timeZoneHint:
      "A medianoche en esta zona empiezan un nuevo día, semana y mes.",
    save: "Guardar límites",
    saveNext: "Guardar y continuar",
    back: "Atrás",
    chooseTimeZone: "Elige una zona horaria",
    saved: "Guardado. Los límites valen desde la próxima petición.",
  },
  user: {
    change: "Cambiar límite",
    account: "Abrir cuenta",
    title: "Límites",
    description: "Lo que esta persona ha gastado y lo que puede gastar.",
    changeTitle: "Cambiar los límites de una persona",
    changeDescription:
      "Da a una persona su propio límite al día, a la semana o al mes, o decide su solicitud pendiente.",
    used: "{{used}} de {{limit}} créditos gastados",
    usedNoLimit: "{{used}} créditos gastados, sin límite",
    resets: "Vuelve a empezar: {{at}}",
    defaultOf: "Predeterminado: {{limit}}",
    defaultNone: "Predeterminado: sin límite",
    exempt: "Los administradores no tienen límites.",
    save: "Guardar límites",
    saved: "Guardado. Los límites valen desde la próxima petición.",
  },
  request: {
    asksDay: "{{name}} pide {{amount}} créditos al día",
    asksWeek: "{{name}} pide {{amount}} créditos a la semana",
    asksMonth: "{{name}} pide {{amount}} créditos al mes",
    approve: "Poner este límite",
    decline: "Rechazar",
    decided: "Decidido. {{name}} recibe un correo.",
  },
  requests: {
    title: "Solicitudes de límite",
    description: "Quién pide un límite más alto. La más antigua va primero.",
    empty: "No hay solicitudes pendientes",
    emptyHint: "Las nuevas aparecen aquí y te llegan por correo.",
    open: "Decidir",
  },
  mine: {
    title: "Tus límites",
    description: "Lo que has gastado y cuándo vuelve a empezar.",
    unlimited: "No tienes límite.",
    exempt: "Eres administrador. No tienes límites.",
    notEnough: "Esto necesita más créditos de los que quedan en tus límites.",
    formTitle: "Pedir un límite más alto",
    postDescription: "Pide a los administradores un límite más alto.",
    submit: "Enviar solicitud",
    waitingDay:
      "Has pedido {{amount}} créditos al día. Recibirás un correo cuando se decida.",
    waitingWeek:
      "Has pedido {{amount}} créditos a la semana. Recibirás un correo cuando se decida.",
    waitingMonth:
      "Has pedido {{amount}} créditos al mes. Recibirás un correo cuando se decida.",
    lastDeclined: "Tu última solicitud fue rechazada.",
    lastApproved: "Tu última solicitud fue aprobada.",
    contact: "Un administrador puede subir tus límites.",
  },
  success: {
    title: "Listo",
    description: "Los límites están al día.",
    sent: "Solicitud enviada",
    sentHint: "Recibirás un correo cuando se decida.",
  },
  mail: {
    requestSubject: "{{name}} pide un límite más alto",
    reason: "Motivo",
    usage: "Gasto y límites",
    window: "Periodo",
    used: "Gastado",
    limit: "Límite",
    requestButton: "Poner el límite o rechazar",
    approvedSubjectDay: "Ya puedes gastar {{amount}} créditos al día",
    approvedSubjectWeek: "Ya puedes gastar {{amount}} créditos a la semana",
    approvedSubjectMonth: "Ya puedes gastar {{amount}} créditos al mes",
    approvedNone: "Ya no tienes límite",
    declinedSubject: "Tu límite se queda como está",
    greeting: "Hola, {{name}}:",
    approvedBody: "Tu nuevo límite ya está activo.",
    declinedBody: "Un administrador ha rechazado tu solicitud.",
    noteTitle: "Su respuesta:",
    answerButton: "Ver tus límites",
  },
};
