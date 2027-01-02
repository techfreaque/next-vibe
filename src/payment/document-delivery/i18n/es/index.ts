import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    payment: "pagos",
    pdf: "pdf",
    email: "email",
  },
  pdf: {
    invoiceTitle: "PDF de factura",
    invoiceDescription:
      "Descarga la factura PDF/A-3 con datos legales, código QR de pago y XML ZUGFeRD incrustado.",
    estimateTitle: "PDF de presupuesto",
    estimateDescription: "Descarga el presupuesto en PDF.",
    success: "PDF generado",
    downloadAction: "Descargar PDF",
    zugferdBadge: "ZUGFeRD / Factur-X EN 16931 incrustado",
    qrBadgeEpc: "Código QR SEPA EPC / GiroCode incluido",
    qrBadgePayBySquare: "Código QR PAY by square incluido",
    filename: "Archivo",
    documentNumber: "Número de documento",
    paymentUrl: "Enlace de pago online",
    qrSection: "Código QR de pago",
    back: "Volver",
  },
  deliver: {
    notSent: "Correo sin enviar",
    retryAction: "Enviar de nuevo",
    checkOriginal:
      "No podemos confirmar que el servidor aceptara este correo. Comprueba el envío original antes de mandar otra copia.",
    retryUnavailable: "Ahora mismo no puedes volver a enviar este correo.",
    logTitle: "Registro de envíos por correo",
    logDescription:
      "Consulta los correos enviados y reenvía el PDF adjunto desde el correo del sistema.",
    logSuccess: "Registro cargado",
    sendTitle: "Enviar factura por correo",
    sendCreditTitle: "Enviar la nota de crédito por correo",
    sendCreditDescription:
      "El cliente recibe la nota de crédito como PDF adjunto.",
    sendCreditSuccess: "Nota de crédito enviada",
    sendDescription: "El cliente recibe la factura en PDF adjunto.",
    sendEInvoice:
      "El cliente recibe una factura electrónica (ZUGFeRD): un PDF que su programa también puede leer.",
    sendSuccess: "Correo enviado con PDF adjunto",
    recipientEmail: "Correo del destinatario",
    recipientName: "Nombre del destinatario",
    customMessage: "Mensaje personal (opcional)",
    isResend: "Reenviar",
    sendAction: "Enviar correo con PDF",
    resendAction: "Reenviar PDF",
    emptyLog: "Aún no se han enviado correos",
    emptyLogHint: "Envía el PDF arriba para registrar la entrega aquí.",
    sentAt: "Enviado el",
    sender: "Remitente",
    status: "Estado",
    attachment: "Adjunto",
    statusSent: "Enviado",
    statusFailed: "Fallido",
    resendBadge: "Reenviado",
    subjectInvoice: "Factura {{number}} de {{company}}",
    subjectCreditNote: "Nota de crédito {{number}} de {{company}}",
    subjectEstimate: "Presupuesto {{number}} de {{company}}",
    bodyIntro: "Adjuntamos {{document}} en formato PDF.",
    bodyPayOnline: "Pagar online:",
    bodyViewLink: "Ver documento:",
    theaBlocked: "Los correos del ERP deben usar la cuenta hi@, nunca thea@.",
    mailerUnavailable:
      "El correo de la plataforma no está configurado. Revisa la cuenta SMTP predeterminada.",
    providerIssued:
      "Stripe ya emitió la factura de este pago ({{number}}). Este registro es solo contable y no se envía.",
    recipientNotCustomer:
      "{{email}} no es un contacto de este cliente. Los documentos solo se envían a los correos guardados en la ficha del cliente.",
    dailyLimitReached:
      "Has llegado al límite diario: tu empresa ya envió hoy {{limit}} correos con documentos. Podrás volver a enviar después de la medianoche UTC.",
  },
  fields: {
    invoiceId: "Factura",
    estimateId: "Presupuesto",
    documentType: "Tipo de documento",
    pdfBase64: "Datos PDF",
    contentType: "Tipo de contenido",
    hasZugferd: "ZUGFeRD incrustado",
    eInvoice: "Se envía como factura electrónica",
    qrKind: "Formato QR",
    qrSvg: "Vista previa QR",
    deliveries: "Envíos",
    deliveryId: "Envío",
    messageId: "ID de mensaje",
  },
  errors: {
    validation: {
      title: "Revisa los datos",
      description: "Indica un documento y un correo electrónico válidos.",
    },
    network: {
      title: "Error de red",
      description: "Comprueba tu conexión e inténtalo de nuevo.",
    },
    unauthorized: {
      title: "Inicio de sesión requerido",
      description: "Inicia sesión para descargar PDF y enviar correos.",
    },
    forbidden: {
      title: "Acceso denegado",
      description: "Tu rol en la empresa no permite esta acción.",
    },
    notFound: {
      title: "Documento no encontrado",
      description: "La factura, nota de crédito o presupuesto no existe.",
    },
    server: {
      title: "Error al enviar",
      description: "No se pudo generar el PDF ni enviar el correo.",
    },
    unknown: {
      title: "Error inesperado",
      description: "Inténtalo de nuevo.",
    },
    unsavedChanges: {
      title: "Cambios sin guardar",
      description: "Tus cambios siguen en el formulario.",
    },
    conflict: {
      title: "Documento no listo",
      description: "Emite el documento antes de enviarlo por correo.",
    },
  },
};
