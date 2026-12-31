import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Elige cuánto vas a usar",
  subtitle:
    "Todos los planes incluyen los {{count}} modelos de chat, además de imágenes, vídeo y música. Solo cambia la cantidad.",
  creditsMonthly: "{{credits}} créditos al mes",
  forWhom: {
    starter: "Para unos pocos chats a la semana",
    plus: "Para chatear cada día",
    pro: "Para chats largos, imágenes y vídeo cada día",
    ultra: "Para trabajar a fondo todo el día",
  },
  usageHint:
    "Has gastado {{count}} créditos en los últimos 30 días. Con {{plan}} te basta.",
  perMonth: "al mes",
  perYear: "al año",
  perMonthPrice: "{{price}} al mes",
  paysNow: "Ahora pagas {{price}}",
  yearly: "Al año: {{price}} en vez de {{regular}}",
  buyMonth: "{{plan}} por {{price}} al mes",
  buyYear: "{{plan}} por {{price}} al año",
  opening: "Abriendo la página de pago",
  next: "A continuación, la página de pago de Whop. Visa, Mastercard y más.",
  nextGuest:
    "Primero creas una cuenta gratis y luego pasas a la página de pago de Whop. Guardamos tu elección.",
  renewsMonth:
    "Se renueva cada mes hasta que canceles. Si eres menor de 18 años, solo con permiso de tus padres o tutores legales.",
  renewsYear:
    "Se renueva cada año hasta que canceles. Si eres menor de 18 años, solo con permiso de tus padres o tutores legales.",
  crypto: "Pagar con cripto",
  upi: "Pagar con UPI o cripto",
  login: "Iniciar sesión",
  startFree: "Empezar gratis con {{credits}} créditos",
  upgradeMonth: "Pasar a {{plan}} por {{price}} al mes",
  upgradeYear: "Pasar a {{plan}} por {{price}} al año",
  switchOn: "Cambiar a {{plan}} el {{date}}",
  switchYear: "Pagar {{plan}} por año: {{price}}",
  switchMonth: "Pagar {{plan}} por mes: {{price}}",
  afterPaidOnce: "Podrás elegir otro plan cuando termine.",
  yourPlan: "Tu plan",
  yourPlanUntil: "Tu plan hasta el {{date}}",
  startsOn: "Desde el {{date}}",
  packNote: "Créditos extra además de tu plan. No caducan nunca.",
  packBuy: "Comprar {{credits}} créditos por {{price}}",
  packBuyShort: "Comprar por {{price}}",
  tryAgain: "Reintentar",
  cryptoFrom: "Con cripto, a partir de {{credits}} créditos.",
  method: "¿Cómo quieres pagar?",
  cryptoPacks: "Pagar con cripto: {{credits}} créditos por {{price}}",
  cryptoPlan: "Pagar con cripto: {{plan}} por {{price}}",
  cryptoPlanMin:
    "Con cripto se puede pagar desde {{price}}. Elige un plan mayor o paga un año.",
  changeNeedsCard:
    "Para cambiar de plan hace falta una tarjeta. Los paquetes de créditos también se pagan con cripto.",
  member: {
    endsOn: "{{plan}} termina el {{date}}",
    keep: "Seguir con {{plan}}",
    cantKeep:
      "Esta cancelación no se puede deshacer. Cuando {{plan}} termine, podrás volver a contratarlo en Planes.",
    cantKeepHere:
      "No se puede deshacer. Cuando {{plan}} termine, podrás volver a contratarlo aquí.",
    keepNote: "Si lo mantienes, hoy no pagas nada y se renovará el {{date}}.",
    keepNotePrice:
      "Si lo mantienes, hoy no pagas nada y el {{date}} pagarás {{price}}.",
    kept: "Sigues con {{plan}}. Se renueva el {{date}}.",
    keepFailed:
      "No ha funcionado. {{plan}} sigue terminando en la fecha indicada. Inténtalo de nuevo.",
    endedOn: "{{plan}} terminó el {{date}}",
    endedNote:
      "Los créditos del plan que quedaban terminaron con él. Los créditos de paquetes y los gratuitos siguen siendo tuyos.",
    again: "Volver a {{plan}}",
    failed: "El último pago falló",
    cancelTitle: "¿Cancelar {{plan}}?",
    cancelBody:
      "Conservas {{plan}} y sus créditos hasta el {{date}}. No te cobraremos nada más.",
  },
  faq: {
    title: "Antes de pagar",
    unusedQ: "¿Qué pasa con los créditos que no uso?",
    unusedA:
      "Los del plan terminan con el mes pagado. Los de los paquetes no caducan nunca.",
    runOutQ: "¿Y si se me acaban antes?",
    runOutA:
      "Añade {{packCredits}} créditos por {{packPrice}} las veces que quieras. Para eso necesitas un plan activo.",
    cancelQ: "¿Cómo cancelo?",
    cancelA:
      "En la pestaña Resumen: pulsa «Cancelar plan» y confirma. El plan sigue hasta que acabe el mes o el año pagado.",
    addsQ: "¿Qué añade un plan a la cuenta gratis?",
    addsA:
      "Más créditos, y solo tuyos. Los usuarios gratis comparten un fondo común que se agota. También tienes claves de API para tus apps y paquetes que no caducan. Los modelos son los mismos.",
    chatsQ: "¿Quién ve mis chats?",
    chatsA:
      "El proveedor del modelo que elijas recibe lo necesario para responder, según sus propias condiciones. No le enviamos tu correo ni el ID de tu cuenta. No entrenamos IA con tus chats ni los vendemos.",
    payCryptoA:
      "Con cripto a través de NOWPayments. Tu cuenta no puede pagar con tarjeta.",
    freeQ: "¿Qué sigue siendo gratis?",
    freeA:
      "{{freeCreditsSignedIn}} créditos al mes con una cuenta, {{freeCreditsMax}} con el boletín.",
  },
  links: {
    prices: "Precio de cada modelo",
  },
};
