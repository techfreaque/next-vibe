import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Facturación",
  tags: {
    payment: "pago",
    invoice: "factura",
    reminders: "recordatorios",
    dunning: "reclamación",
  },
  cron: {
    name: "Ejecutor de recordatorios de pago de facturas",
    description:
      "Evalúa facturas abiertas vencidas de empresas habilitadas y envía recordatorios escalonados.",
  },
  policy: {
    title: "Política de recordatorios de pago",
    titleShort: "Política de recordatorios",
    description:
      "Configura los plazos de recordatorios automáticos, exclusiones de clientes, retenciones por disputa e historial de envíos.",
    loadSuccess: "Política de recordatorios cargada",
    saveTitle: "Actualizar política de recordatorios",
    saveTitleShort: "Actualizar política",
    saveDescription:
      "Guarda la cadencia de recordatorios, excepciones por cliente o retenciones de factura.",
    saveSuccess: "Política de recordatorios actualizada",
    companySection: "Política predeterminada de la empresa",
    scheduleSection: "Calendario de etapas",
    customTextSection: "Mensajes opcionales por etapa",
    overridesSection: "Excepciones y exclusiones de clientes",
    holdsSection: "Retenciones por disputa o pausa",
    upcomingSection: "Vista previa de próximos recordatorios",
    deliveriesSection: "Envíos recientes de recordatorios",
    editAction: "Editar política",
    addOverrideAction: "Añadir excepción de cliente",
    addHoldAction: "Aplicar retención",
    placeDisputeHold: "Retener por disputa",
    releaseHold: "Liberar retención",
    removeOverride: "Eliminar excepción",
    runRemindersAction: "Ejecutar recordatorios",
    saveAction: "Guardar cambios",
    back: "Volver",
    retry: "Reintentar",
    pickCompany:
      "Selecciona una empresa para gestionar las políticas de recordatorios",
    enabledLabel: "Recordatorios automáticos activados",
    disabledLabel: "Recordatorios automáticos desactivados",
    excludedLabel: "Excluido",
    activeLabel: "Activa",
    releasedLabel: "Liberada",
    notConfigured: "No configurado",
    daysBeforeDue: "{{days}} días antes del vencimiento",
    daysAfterDue: "{{days}} días de retraso",
    noOverrides: "No hay excepciones ni exclusiones de clientes configuradas.",
    noHolds: "No hay retenciones de facturas registradas.",
    noUpcoming: "No hay facturas elegibles para recordatorio en este momento.",
    noDeliveries: "Aún no hay envíos de recordatorios registrados.",
    disabledBanner:
      "Los recordatorios automáticos están desactivados para esta empresa. Actívalos en la política cuando estés listo.",
    stageOrderInvalid:
      "Las etapas deben aumentar estrictamente (Etapa 1 < Etapa 2 < Etapa 3).",
    customerEmailRequired:
      "Se requiere un correo válido del cliente para una excepción.",
    invoiceIdRequired:
      "Selecciona una factura perteneciente a esta empresa para actualizar la retención.",
    invoiceNotInCompany:
      "No se encontró la factura en la empresa seleccionada.",
  },
  run: {
    title: "Ejecutar recordatorios de pago",
    titleShort: "Recordar",
    description:
      "Previsualiza o envía recordatorios escalonados para facturas abiertas vencidas.",
    success: "Ejecución de recordatorios completada",
    previewRun: "Revisar mensajes",
    applyRun: "Enviar recordatorios revisados",
    openPolicy: "Política de recordatorios",
    empty: "Ninguna factura requirió acción de recordatorio para esta fecha.",
    companyDisabled:
      "Los recordatorios automáticos están desactivados actualmente para esta empresa.",
    reviewAgain:
      "Algunos recordatorios cambiaron o ya no se pueden enviar. Revisa los mensajes actuales antes de volver a enviarlos.",
    single: {
      title: "Recordatorio de pago",
      hint: "Lee el mensaje y envíalo cuando esté bien. Antes no sale nada.",
      subject: "Asunto",
      send: "Enviar recordatorio",
      sent: "Recordatorio enviado",
      sentHint: "Se envió a {{email}}.",
      failed: "El recordatorio no se envió",
      changed:
        "La factura o el cliente han cambiado desde que leíste el mensaje. Vuelve a leerlo antes de enviarlo.",
      showAgain: "Ver el mensaje de nuevo",
      allSent: "Ya se envió el último recordatorio",
      nothing:
        "Esta factura ya ha tenido los tres recordatorios. Llama al cliente o acuerda otra fecha.",
      notNeeded: "Esta factura no necesita recordatorio",
      noEmail:
        "El cliente no tiene correo electrónico. Añádelo en su ficha y vuelve aquí.",
      disputed: "Esta factura está en disputa. Resuélvelo primero.",
      excluded:
        "Este cliente o esta factura no recibe recordatorios. Puedes cambiarlo en la política de recordatorios.",
      paid: "Esta factura ya está pagada.",
      cancelled: "Esta factura está anulada.",
    },
  },
  stages: {
    pre_due: "Aviso previo al vencimiento",
    stage_1: "1.º recordatorio",
    stage_2: "2.º recordatorio",
    stage_3: "3.º recordatorio",
  },
  deliveryStatus: {
    pending: "Pendiente",
    sent: "Enviado",
    failed: "Fallido",
    stopped: "Detenido",
    preview: "Vista previa",
    skipped: "Omitido",
  },
  stopReasons: {
    paid: "Pagada / liquidada",
    disputed: "En disputa",
    excluded: "Excluida",
    cancelled: "Cancelada / anulada",
    no_recipient: "Sin correo de destinatario",
  },
  holdReasons: {
    disputed: "Factura en disputa",
    excluded: "Excluida de recordatorios",
    arrangement: "Acuerdo de pago",
  },
  actions: {
    save_policy: "Política de empresa",
    upsert_customer_override: "Excepción / exclusión de cliente",
    delete_customer_override: "Eliminar excepción de cliente",
    set_hold: "Aplicar retención de factura",
    release_hold: "Liberar retención de factura",
  },
  fields: {
    companyId: "Empresa",
    action: "Operación",
    enabled: "Activar recordatorios automáticos",
    excluded: "Excluir de recordatorios automáticos",
    preDueDays: "Aviso previo (días antes del vencimiento)",
    stage1Days: "1.º recordatorio (días de retraso)",
    stage2Days: "2.º recordatorio (días de retraso)",
    stage3Days: "3.º recordatorio (días de retraso)",
    customStage1Text: "Nota personalizada 1.º recordatorio",
    customStage2Text: "Nota personalizada 2.º recordatorio",
    customStage3Text: "Nota personalizada 3.º recordatorio",
    customerEmail: "Correo del cliente",
    invoiceId: "Factura",
    invoiceNumber: "Número de factura",
    holdReason: "Motivo de retención",
    holdNote: "Nota de retención",
    asOfDate: "Fecha de referencia (AAAA-MM-DD)",
    dryRun: "Solo vista previa",
    stage: "Etapa",
    status: "Estado",
    stopReason: "Motivo de detención",
    openAmount: "Saldo pendiente",
    dueDate: "Fecha de vencimiento",
    daysOverdue: "Días vencidos",
    attemptCount: "Intentos",
    sentAt: "Enviado el",
    scheduledForDate: "Fecha programada",
    recipientEmail: "Destinatario",
    processedCount: "Evaluadas",
    sentCount: "Enviados",
    previewCount: "Previsualizados",
    stoppedCount: "Detenidos",
    failedCount: "Fallidos",
    skippedCount: "Omitidos",
    items: "Resultados",
    saved: "Guardado",
    canManage: "Puede gestionar",
    policy: "Política predeterminada",
    customerOverrides: "Excepciones de clientes",
    holds: "Retenciones de facturas",
    recentDeliveries: "Envíos recientes",
    upcomingPreview: "Vista previa próxima",
  },
  email: {
    templateName: "Recordatorio de pago de factura",
    templateDescription:
      "Aviso escalonado de pago con saldo pendiente, referencia bancaria y enlace a la factura.",
    templateCategory: "Facturación",
    preview: {
      companyName: {
        label: "Empresa emisora",
        description: "Nombre de la empresa que envía el recordatorio",
      },
      invoiceNumber: {
        label: "Número de factura",
        description: "Referencia de la factura",
      },
      stage: {
        label: "Etapa",
        description: "pre_due, stage_1, stage_2 o stage_3",
      },
      openAmountFormatted: {
        label: "Saldo pendiente",
        description: "Importe pendiente formateado con moneda",
      },
      dueDate: {
        label: "Fecha de vencimiento",
        description: "Fecha de vencimiento original",
      },
    },
    subject: {
      pre_due:
        "Próximo vencimiento de la factura {{invoiceNumber}} ({{companyName}})",
      stage_1:
        "Recordatorio de pago de la factura {{invoiceNumber}} ({{companyName}})",
      stage_2:
        "Segundo recordatorio de pago de la factura {{invoiceNumber}} ({{companyName}})",
      stage_3:
        "Último recordatorio de pago de la factura {{invoiceNumber}} ({{companyName}})",
    },
    headline: {
      pre_due: "Próximo vencimiento de factura",
      stage_1: "Recordatorio de pago",
      stage_2: "Segundo recordatorio de pago",
      stage_3: "Último recordatorio de pago",
    },
    previewText:
      "Factura {{invoiceNumber}}: saldo pendiente {{amount}}, vencimiento {{dueDate}}.",
    greeting: "Hola {{customerName}},",
    greetingFallback: "Hola,",
    intro: {
      pre_due:
        "Te recordamos que la factura {{invoiceNumber}} de {{companyName}} vence el {{dueDate}}. El saldo pendiente es de {{amount}}.",
      stage_1:
        "Según nuestros registros, la factura {{invoiceNumber}} de {{companyName}} venció el {{dueDate}} y tiene un saldo pendiente de {{amount}}.",
      stage_2:
        "Te recordamos nuevamente la factura {{invoiceNumber}} de {{companyName}}, vencida el {{dueDate}}, con un saldo pendiente de {{amount}}.",
      stage_3:
        "La factura {{invoiceNumber}} de {{companyName}}, con vencimiento el {{dueDate}}, sigue mostrando un saldo pendiente de {{amount}}. Realiza el pago o ponte en contacto con nosotros si tienes alguna consulta.",
    },
    detailsHeading: "Detalles de la factura y pago",
    invoiceLabel: "Número de factura: {{invoiceNumber}}",
    dueDateLabel: "Fecha de vencimiento: {{dueDate}}",
    openAmountLabel: "Saldo pendiente: {{amount}}",
    referenceLabel: "Referencia de pago: {{reference}}",
    variableSymbolLabel: "Símbolo variable: {{variableSymbol}}",
    accountHolderLabel: "Titular de la cuenta: {{accountHolder}}",
    ibanLabel: "IBAN: {{iban}}",
    bicLabel: "BIC / SWIFT: {{bic}}",
    viewInvoiceCta: "Ver factura y opciones de pago",
    viewInvoiceLinkLine: "Ver factura en línea: {{paymentUrl}}",
    alreadyPaidNote: "Si ya realizaste el pago, ignora este aviso.",
    signoff: "Un saludo,\n{{companyName}}",
  },
  errors: {
    validation: {
      title: "Revisa los datos",
      description:
        "Verifica fechas, intervalos de etapas y campos obligatorios.",
    },
    network: {
      title: "Error de red",
      description: "Comprueba tu conexión e inténtalo de nuevo.",
    },
    unauthorized: {
      title: "Inicio de sesión requerido",
      description:
        "Inicia sesión para gestionar los recordatorios de facturas.",
    },
    forbidden: {
      title: "Acceso denegado",
      description: "Tu rol en la empresa no permite esta acción.",
    },
    notFound: {
      title: "Registro no encontrado",
      description: "No se encontró la empresa o factura solicitada.",
    },
    server: {
      title: "Operación fallida",
      description: "Ocurrió un error inesperado. Inténtalo de nuevo.",
    },
    unknown: {
      title: "Error inesperado",
      description: "Ocurrió un error inesperado. Inténtalo de nuevo.",
    },
    unsavedChanges: {
      title: "Cambios sin guardar",
      description: "Tus cambios siguen en este formulario.",
    },
    conflict: {
      title: "Acción bloqueada",
      description: "El estado del recordatorio impidió esta actualización.",
    },
  },
};
