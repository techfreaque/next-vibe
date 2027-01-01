import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  mailNext: {
    review: "Revisa el riesgo del pago",
    reason: "Abre el historial de pago y comprueba el patrón señalado.",
    none: "No hace falta intervenir.",
  },
  category: "Avisos de operaciones",
  template: {
    subscription: {
      name: "Nueva suscripción (ops)",
      description:
        "Correo de ops para planes nuevos, recurrentes, migrados y cambiados con origen e ingresos.",
    },
    pack: {
      name: "Compra de paquete de créditos (ops)",
      description:
        "Correo de ops por cada venta de paquete con origen e ingresos totales.",
    },
  },
  title: {
    subscriptionNew: "Nueva suscripción",
    subscriptionReturning: "Suscriptor que vuelve",
    subscriptionRenewal: "Suscripción renovada",
    subscriptionRefused: "Renovación rechazada",
    subscriptionRecovered: "Renovación pagada al final",
    subscriptionLost: "Renovación perdida",
    subscriptionSwitch: "Plan migrado a otro proveedor",
    subscriptionChange: "Cambio de plan",
    pack: "Paquete de créditos vendido",
  },
  subject: {
    purchaseCluster:
      "Posible grupo de pagos fraudulentos: {{payments}} pagos, {{names}} nombres",
    subscriptionNew:
      "Nueva sub: {{offer}} {{amount}} via {{provider}} | {{source}} -> {{landing}} | {{country}}",
    subscriptionReturning:
      "Sub de vuelta: {{offer}} {{amount}} via {{provider}} | {{source}} -> {{landing}} | {{country}}",
    subscriptionRenewal:
      "Renovación: {{offer}} {{amount}}, {{period}} | {{account}}",
    subscriptionRefused:
      "Renovación rechazada: {{offer}} {{amount}}, {{period}} | {{account}}",
    subscriptionRecovered:
      "Renovación pagada al final: {{offer}} {{amount}}, {{period}} | {{account}}",
    subscriptionLost:
      "Renovación perdida: {{offer}} {{amount}}, {{period}} | {{account}}",
    subscriptionSwitch:
      "Migración: {{offer}} {{previous}} -> {{provider}} {{amount}} | {{country}}",
    subscriptionChange:
      "Cambio de plan: {{previous}} -> {{offer}} via {{provider}} | {{country}}",
    pack: "Paquete: {{offer}} {{amount}} via {{provider}} | {{source}} -> {{landing}} | {{country}}",
  },
  refusal: {
    subscriptionRefused:
      "No hay que hacer nada. Se puede pagar hasta el {{date}}.",
    subscriptionRecovered: "Pagada al final. Se podía pagar hasta el {{date}}.",
    subscriptionLost: "Perdida. Se podía pagar hasta el {{date}}.",
    text: "Primer rechazo el {{date}}. Motivo del banco: {{reason}}",
  },
  reason: {
    funds: "sin saldo suficiente o límite de la tarjeta superado",
    bankDeclined: "el banco la rechazó sin dar motivo",
    notAllowed: "la tarjeta no permite este pago",
    security: "bloqueada por riesgo de seguridad",
    cardDetails: "datos de la tarjeta erróneos o caducados",
    verificationFailed: "falló la confirmación del banco",
    verificationExpired: "caducó la confirmación del banco",
    reviewVoided: "la paró una revisión de riesgo, nuestra o del proveedor",
    other: "otro motivo",
    none: "no se indicó ninguno",
  },
  preview: "{{source}} -> {{landing}}",
  cardholderAttempts: {
    heading: "Titulares por intento de pago",
    failed: "Rechazado",
    open: "Abierto",
    paid: "Pagado",
    refunded: "Reembolsado",
  },
  section: {
    who: "Quién",
    source: "De dónde viene",
    value: "Valor",
    risk: "Riesgo",
  },
  row: {
    user: "Usuario",
    offer: "Compró",
    payment: "Pago",
    previous: "Antes",
    firstSource: "Primer contacto",
    landing: "Página de entrada",
    referrer: "Referente",
    lastCampaign: "Último contacto de campaña",
    lastPage: "Última página antes de pagar",
    signupPath: "Registro",
    localeCountry: "Idioma / país",
    device: "Dispositivo",
    timeline: "Cronología",
    purchases: "Compras anteriores",
    revenue: "Ingresos totales",
    usedLastMonth: "Créditos usados el último mes",
    nextRenewal: "Próxima renovación",
    usedSinceRefusal: "Créditos usados desde el rechazo",
    balance: "Saldo de créditos",
    balanceAfterPurchase: "Saldo de créditos tras la compra",
    firstModel: "Primer modelo",
    topModel: "Modelo más usado",
    abuse: "Señales",
    admin: "Admin",
  },
  value: {
    month: "mes {{number}}",
    year: "año {{number}}",
    endsOn: "termina el {{date}}",
    partialPayment: "pago parcial",
    signupAt: "registro {{date}}",
    paymentVia: "{{amount}} vía {{provider}}",
    none: "ninguna",
    unknown: "desconocido",
    noLanding: {
      api: "registro por API o script, sin visita desde navegador",
      noVisit: "ninguna visita de navegador registrada",
      noLead: "ningún lead vinculado",
    },
    direct: "Directo",
    firstVisit: "primera visita {{date}}",
    signup: "registro +{{duration}}",
    payment: "pago +{{duration}}",
    purchases: "{{count}} antes de esta",
    topModel: "{{model}} ({{credits}} créditos)",
    openUser: "Abrir usuario",
    openBilling: "Facturación",
  },
  sourceKind: {
    search: "buscador",
    ai: "asistente de IA",
    referral: "código de referido",
    campaign: "campaña",
    website: "sitio web",
    direct: "directo",
  },
  abuse: {
    disposable: "dominio de correo desechable",
    sharedNetwork: "comparte red con {{count}} cuentas más",
    hosting: "red de hosting / VPN (ASN {{asn}})",
  },
  footer: "Correo interno de ops. Sin direcciones IP, correo enmascarado.",
};
