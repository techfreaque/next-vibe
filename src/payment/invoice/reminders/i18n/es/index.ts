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
    title: "Recordatorios de pago",
    titleShort: "Recordatorios",
    description:
      "Cuándo se recuerda a los clientes una factura sin pagar, quién no recibe nada y qué se ha enviado.",
    loadSuccess: "Recordatorios cargados",
    saveTitle: "Cambiar recordatorios de pago",
    saveTitleShort: "Cambiar recordatorios",
    saveDescription:
      "Fija los días para todos, crea una regla para un cliente o pausa una factura.",
    saveSuccess: "Guardado",
    companySection: "Para todos los clientes",
    scheduleSection: "Cuándo sale un recordatorio",
    customTextSection: "Tu propio texto en el correo (opcional)",
    overridesSection: "Clientes con su propia regla",
    holdsSection: "Facturas en pausa",
    upcomingSection: "Tocan hoy",
    deliveriesSection: "Enviados hasta ahora",
    editAction: "Cambiar",
    addOverrideAction: "Añadir cliente",
    addHoldAction: "Pausar una factura",
    placeDisputeHold: "Pausar",
    releaseHold: "Volver a recordar",
    removeOverride: "Quitar",
    runRemindersAction: "Leer y enviar",
    saveAction: "Guardar",
    back: "Volver",
    retry: "Reintentar",
    pickCompany: "Elige una empresa para ver sus recordatorios de pago",
    enabledLabel: "Activados",
    disabledLabel: "Desactivados",
    excludedLabel: "Sin recordatorios",
    releasedLabel: "Pausa terminada",
    notConfigured: "Ninguno",
    daysBeforeDue: "{{days}} días antes del vencimiento",
    daysAfterDue: "{{days}} días después del vencimiento",
    noOverrides: "Todos los clientes siguen la regla de arriba.",
    noHolds: "No hay facturas en pausa.",
    noUpcoming: "Hoy no toca ningún recordatorio.",
    noDeliveries: "Aún no se ha enviado nada.",
    disabledBanner:
      "Ningún recordatorio sale solo. Puedes enviarlo desde cada factura.",
    stageOrderInvalid: "Cada recordatorio debe ir después del anterior.",
    customerEmailRequired: "Elige un cliente con correo electrónico.",
    invoiceIdRequired: "Elige una factura.",
    invoiceNotInCompany: "Esta factura es de otra empresa.",
    ownDays: "{{first}}, {{second}} y {{third}} días después del vencimiento",
    pausedLabel: "En pausa",
    noUpcomingOff:
      "Activa los recordatorios y aquí verás las facturas a las que les toca.",
  },
  run: {
    title: "Enviar recordatorios de pago",
    titleShort: "Enviar recordatorios",
    description: "Lee antes cada mensaje. No sale nada hasta que lo envíes.",
    success: "Recordatorios enviados",
    previewRun: "Ver mensajes",
    applyRun: "Enviar todos ({{count}})",
    openPolicy: "Ajustes de recordatorios",
    empty: "Ese día no toca ningún recordatorio",
    reviewAgain:
      "Algunos recordatorios cambiaron entretanto y no se enviaron. Vuelve a ver los mensajes y léelos.",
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
        "Este cliente o esta factura no recibe recordatorios. Puedes cambiarlo en los ajustes de recordatorios.",
      paid: "Esta factura ya está pagada.",
      cancelled: "Esta factura está anulada.",
    },
    emptyHint:
      "O ninguna factura lleva bastante retraso, o los recordatorios automáticos están desactivados. Los días están en los ajustes.",
  },
  stages: {
    pre_due: "Aviso antes del vencimiento",
    stage_1: "1.º recordatorio",
    stage_2: "2.º recordatorio",
    stage_3: "3.º recordatorio",
  },
  deliveryStatus: {
    pending: "Pendiente",
    sent: "Enviado",
    failed: "Fallido",
    stopped: "No enviado",
    preview: "Aún sin enviar",
    skipped: "Omitido",
  },
  stopReasons: {
    paid: "Ya pagada",
    disputed: "El cliente la discute",
    excluded: "No recibe recordatorios",
    cancelled: "Anulada",
    no_recipient: "Sin correo electrónico",
  },
  arrangement: {
    action: "Anotar promesa de pago",
    note: "¿Cuándo dijo el cliente que pagaría?",
    example: "Por ejemplo, el próximo viernes",
    save: "Guardar promesa de pago",
    saved: "Promesa de pago guardada",
    remaining:
      "La factura sigue pendiente. Los recordatorios quedan en pausa hasta que los reactives.",
    pause:
      "Los recordatorios de esta factura quedan en pausa hasta que los reactives.",
    invoice: "Ver factura",
    overdue: "Facturas vencidas",
  },
  holdReasons: {
    disputed: "El cliente discute la factura",
    excluded: "Esta factura no debe recibir recordatorios",
    arrangement: "Acordamos un pago posterior",
  },
  actions: {
    save_policy: "Recordatorios para todos los clientes",
    upsert_customer_override: "Regla para un cliente",
    delete_customer_override: "Quitar la regla de un cliente",
    set_hold: "Pausar los recordatorios de una factura",
    release_hold: "Volver a recordar una factura",
  },
  fields: {
    companyId: "Empresa",
    action: "¿Qué quieres hacer?",
    enabled: "Enviar recordatorios automáticamente",
    excluded: "No enviar ningún recordatorio",
    preDueDays: "Aviso, días antes del vencimiento (vacío: ninguno)",
    stage1Days: "1.er recordatorio, días después del vencimiento",
    stage2Days: "2.º recordatorio, días después del vencimiento",
    stage3Days: "3.er recordatorio, días después del vencimiento",
    customStage1Text: "Texto extra en el 1.er recordatorio",
    customStage2Text: "Texto extra en el 2.º recordatorio",
    customStage3Text: "Texto extra en el 3.er recordatorio",
    customerEmail: "Cliente",
    invoiceId: "Factura",
    invoiceNumber: "Número de factura",
    holdReason: "Motivo",
    holdNote: "Nota para ti",
    asOfDate: "Tocan el día",
    dryRun: "Solo mostrar, no enviar nada",
    stage: "Recordatorio",
    status: "Estado",
    stopReason: "Por qué no se envió",
    openAmount: "Falta por pagar",
    dueDate: "Fecha de vencimiento",
    daysOverdue: "Días vencidos",
    attemptCount: "Intentos",
    sentAt: "Enviado el",
    scheduledForDate: "Fecha",
    recipientEmail: "Para",
    processedCount: "Facturas revisadas",
    sentCount: "Enviados",
    previewCount: "Listos para enviar",
    stoppedCount: "No enviados",
    failedCount: "Fallidos",
    skippedCount: "Omitidos",
    items: "Resultados",
    saved: "Guardado",
    canManage: "Puede gestionar",
    policy: "Para todos los clientes",
    customerOverrides: "Clientes con su propia regla",
    holds: "Facturas en pausa",
    recentDeliveries: "Enviados hasta ahora",
    upcomingPreview: "Tocan hoy",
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
  actionHints: {
    save_policy: "Vale para todos los clientes sin regla propia.",
    upsert_customer_override:
      "No envíes recordatorios a este cliente o hazlo otros días.",
    delete_customer_override: "Después vuelve a valer la regla para todos.",
    set_hold:
      "No sale ningún recordatorio de esta factura hasta que termines la pausa.",
    release_hold: "Desde ahora esta factura vuelve a recibir recordatorios.",
  },
};
