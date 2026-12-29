import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tag: "Apelaciones de reembolsos por seguridad",
  customer: {
    title: "Apelaciones de pagos",
    refundedTitle: "Te devolvimos {{amount}}",
    voidedTitle: "Cancelamos un pago de {{amount}}",
    paidOn: "Pago con tarjeta del {{date}}",
    description:
      "Consulta los pagos con tarjeta que reembolsamos o cancelamos por motivos de seguridad y sigue el estado de tus apelaciones.",
    appeal: "Solicitar revisión con un documento de identidad",
    decidedOn: "Decisión del {{date}}",
    reason:
      "Te devolvimos el importe porque no pudimos confirmar que el titular de la tarjeta hiciera el pago.",
    reasonVoided:
      "Cancelamos este pago antes de cobrártelo porque no pudimos confirmar que el titular de la tarjeta lo hiciera.",
    notStarted: "Sin iniciar",
    approved: "Ya puedes volver a pagar con tarjeta.",
    denied:
      "Puedes seguir pagando con criptomonedas y usando el plan gratuito.",
  },
  submit: {
    title: "Apelar la decisión sobre un pago",
    description:
      "Introduce los datos de la tarjeta que se usó para este pago. Sube un documento con el nombre del titular y una selfie en la que sostengas el documento y el código escrito a mano. Puedes tapar todo lo que aparece en el documento salvo tu nombre y tu foto.",
    cardLast4: "Últimos cuatro dígitos de la tarjeta",
    issuerCountry: "País de emisión de la tarjeta",
    countryHelp:
      "Indica el código de país de dos letras, por ejemplo, ES o MX.",
    documentType: "Tipo de documento",
    document: "Foto de tu documento de identidad",
    selfie: "Selfie con tu documento y el código",
    privacy:
      "Una persona revisará la solicitud y comparará las fotos. Las guardamos en nuestra base de datos hasta que se tome una decisión y luego las borramos. Ningún proveedor de IA las recibe.",
    consent:
      "Acepto que una persona compare mi rostro en la selfie con la foto del documento para revisar esta apelación.",
    message: "¿Qué pasó?",
    send: "Enviar apelación",
    done: "Recibimos tu apelación.",
  },
  review: {
    title: "Apelaciones de reembolsos por seguridad",
    description:
      "Revisa las apelaciones de clientes cuyos pagos se reembolsaron por motivos de seguridad.",
    allStatuses: "Todos los estados",
    clearFilters: "Quitar filtros",
    empty: "No hay apelaciones que coincidan con los filtros.",
    customer: "ID de la cuenta",
    identity: "Verificación de identidad para este reembolso",
    openProof: "Ver documentos",
    proofInstructions:
      "Antes de decidir, comprueba el nombre del titular, compara las fotos y verifica el código escrito a mano.",
    cardMatched: "Los dígitos y el país de emisión de la tarjeta coinciden.",
    cardUnverified: "No se pudieron verificar los datos de la tarjeta.",
    noIdentity: "Sin verificación registrada",
    submittedAt: "Recepción de la apelación",
    decidedAt: "Fecha de la decisión",
    reviewer: "ID de quien revisó la apelación",
    deletedReviewer: "Cuenta eliminada",
    decide: "Resolver apelación",
    decideDescription: "Deja constancia de la decisión y de sus motivos.",
    note: "Nota interna",
    noteHint:
      "Resume las pruebas que sustentan la decisión. Esta nota es de uso interno.",
    save: "Guardar decisión",
    saved: "Decisión guardada.",
  },
  fields: {
    transaction: "ID del pago",
    status: "Estado",
    page: "Página",
    more: "Más resultados",
    appealId: "ID de la apelación",
    decision: "Decisión",
  },
  status: {
    pending: "Pendiente de revisión",
    approved: "Aceptada",
    rejected: "Rechazada",
  },
  decision: {
    approve: "Aceptar apelación",
    reject: "Rechazar apelación",
  },
  paging: {
    previous: "Página anterior",
    next: "Página siguiente",
  },
  errors: {
    webOnly: "Abre la solicitud en la aplicación para continuar.",
    cardUnavailable:
      "No pudimos recuperar los datos de la tarjeta de este pago.",
    proofRequired:
      "Para aprobar la solicitud se necesita un documento, una selfie y datos de tarjeta que coincidan.",
    validation: "Revisa los campos e inténtalo de nuevo.",
    network: "Se perdió la conexión. Inténtalo de nuevo.",
    unauthorized: "Inicia sesión para continuar.",
    forbidden: "Necesitas permisos de administrador para revisar apelaciones.",
    notFound: "No encontramos esta apelación.",
    ineligible: "El reembolso de este pago no admite apelaciones.",
    selfReview: "Otro administrador debe revisar tu apelación.",
    conflict: "Ya hay una decisión registrada para esta apelación.",
    server: "No pudimos completar la solicitud. Inténtalo de nuevo.",
    unsaved: "Tienes cambios sin guardar.",
  },
};
