import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Riesgo del pago",
  whopScore: "Puntuación de riesgo de Whop: {{score}}",
  threeDsUnverified: "3D Secure sin verificar",
  countryMismatch: "País de facturación distinto",
  crossContinent:
    "La dirección de facturación y el comprador están en continentes distintos",
  avsFailed: "El procesador no pudo verificar el código postal de facturación",
  avsStreetFailed:
    "La calle no coincide con la dirección de facturación (a menudo solo es la grafía)",
  addressMismatch: "Dirección de facturación de EE. UU. incoherente",
  rapidLadder: "Compras seguidas al poco de registrarse",
  lowUsage: "Poco uso antes de subir de plan ({{credits}} créditos)",
  assessmentScore: "Riesgo del pago {{score}}/100",
  attemptActivity: {
    attemptWindow: "Bloqueos y rechazos en los {{minutes}} min previos",
    identityWindow: "Tarjetas y cuentas en {{days}} días",
    processorBlockedAttempts: "Bloqueos del procesador",
    hardFraudDeclines: "Rechazos definitivos por sospecha de fraude",
    softDeclines: "Rechazos temporales",
    cardProblemDeclines: "Rechazos por problemas con la tarjeta",
    otherDeclines: "Otros rechazos",
    recentCardCount: "Tarjetas distintas",
    recentWhopAccountCount: "Perfiles de Whop vinculados",
    differentCardholderNames:
      "Nombres de titulares distintos en tarjetas diferentes",
    yes: "Sí",
    no: "No",
  },
  level: {
    low: "Riesgo bajo",
    highUnclear: "Riesgo alto, caso dudoso",
    clear: "Riesgo claro",
  },
  action: {
    none: "Sin medidas",
    identityReview: "Verificación de identidad requerida",
    refundReview: "Reembolso en revisión",
    refunded: "Reembolso preventivo efectuado",
    refundFailed: "Falló el reembolso preventivo",
  },
  signal: {
    scriptSignup: "El registro muestra indicios de automatización",
    scriptCardAbuse:
      "Registro automatizado desde una red de alojamiento con varias tarjetas y riesgo elevado en Whop",
    cardholderNameMismatch:
      "Hay que revisar el nombre del titular de la tarjeta",
    sameAmountAfterInsufficientFunds:
      "Se pagó el mismo importe tras un rechazo por fondos insuficientes: reduce el riesgo",
    lowerAfterInsufficientFunds:
      "Importe menor tras un rechazo por fondos insuficientes: aumenta el riesgo",
    rapidCards: "Se usaron varias tarjetas distintas en poco tiempo",
    purchaseCluster:
      "Varios titulares de tarjeta en intentos seguidos de pagar suscripciones de importe elevado",
    processor: "Riesgo según el procesador",
    threeDs: "3D Secure sin verificar",
    paymentCountry: "País del pago distinto",
    disposableEmail: "Correo desechable",
    newEmailDomain: "Dominio de correo nuevo en el servicio",
    emailCountry: "El correo y la tarjeta indican países distintos",
    address: "Problema al verificar la dirección de facturación",
    addressStreet: "La calle de facturación no coincide",
    billingName: "Nombre de facturación inusual",
    ladder: "Compras seguidas al poco de registrarse",
    lowUsage: "Pocos créditos usados antes de la compra",
    fastPayment: "Pago poco después del registro",
    earlyUpsell:
      "Mejora o paquete el primer día, verificación de tarjeta fallida",
    repeatedPayments: "Varios pagos en poco tiempo",
    sameCardRecovered: "Pago con la misma tarjeta tras un rechazo temporal",
    paymentIdentities: "Varias tarjetas o cuentas del proveedor",
    cardNameChurn: "La misma tarjeta con distintos nombres",
    cardTesting: "Prueba de tarjetas: intentos fallidos con varios nombres",
    sharedCardRing:
      "Una tarjeta con varios nombres introducidos o países de facturación en cuentas vinculadas",
    changingBuyer:
      "Una cuenta introdujo en minutos varias direcciones con distintos nombres o países",
    stolenCardRun:
      "Varias tarjetas en pocos minutos tras un rechazo por fraude, sin 3D Secure y desde otro país",
    whopProfileNames: "Distintos nombres en las cuentas de Whop del comprador",
    processorBlocks: "Pagos bloqueados por el procesador",
    relatedAccounts: "Cuentas vinculadas",
    priorRefunds: "Reembolsos anteriores",
    priorDisputes: "Disputas anteriores",
    confirmedFraud: "Contracargos anteriores por fraude",
    packUnusedSubscription:
      "Paquete de créditos sobre un plan nuevo casi sin usar",
    stolenCard:
      "Tarjeta, dirección de facturación e IP de tres países, sin 3D Secure",
    foreignCardNewAccount:
      "Tarjeta de otro país que la dirección de facturación, cuenta nueva y sin 3D Secure",
    missingEvidence: "Faltan datos de riesgo del pago",
  },
};
