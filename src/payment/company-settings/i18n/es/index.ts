import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    payment: "pagos",
    settings: "configuracion",
  },
  settings: {
    stripeAccountLabelHint: "Una nota para ti. Tus clientes no la ven.",
    invalidBic: "El BIC {{value}} no es correcto. Tiene 8 u 11 caracteres.",
    invalidIban:
      "El IBAN {{value}} no es correcto. Compárelo con su extracto bancario.",
    noBankHint:
      "Los clientes no ven dónde hacer la transferencia. Añade el titular de la cuenta y el IBAN.",
    noBankTitle: "Tus facturas no muestran ninguna cuenta bancaria",
    title: "Ajustes de pago",
    titleShort: "Ajustes",
    description:
      "Adónde envían el dinero tus clientes y si pueden pagar en línea.",
    saveTitle: "Cambiar ajustes de pago",
    saveSuccess: "Guardado",
    loadSuccess: "Configuración cargada",
    bankSection: "Transferencia",
    bankAccountHolder: "Titular de la cuenta",
    bankIban: "IBAN",
    bankBic: "BIC / SWIFT",
    stripeSection: "Pago en línea",
    stripeEnabled: "Poner un enlace de pago en cada factura",
    stripeAccountLabel: "Nombre de la cuenta de pago",
    stripeClearingAccountId: "Cuenta contable para pagos en línea",
    autoBookStripePayments: "Contabilizar solos los pagos en línea",
    onlinePaymentProvider: "Proveedor de pagos",
    onlinePaymentsPaused:
      "No hay proveedor de pagos conectado, así que las facturas no llevan enlace. Los clientes pagan por transferencia.",
    recurringSection: "Facturas recurrentes",
    recurringInvoicesEnabled:
      "Crear solas las facturas recurrentes en su fecha",
    saveAction: "Guardar",
    editAction: "Cambiar",
    notConfigured: "Sin indicar",
    enabledLabel: "Sí",
    disabledLabel: "No",
    back: "Atrás",
    openRecurring: "Ver todas",
    pickCompany: "Elige una empresa para ver sus ajustes de pago",
    retry: "Reintentar",
    noBankAction: "Añadir cuenta bancaria",
  },
  fields: {
    companyId: "Empresa",
  },
  errors: {
    validation: {
      title: "Revisa los datos",
      description: "Comprueba fechas, importes y campos obligatorios.",
    },
    network: {
      title: "Error de red",
      description: "Comprueba tu conexión e inténtalo de nuevo.",
    },
    unauthorized: {
      title: "Inicio de sesión requerido",
      description: "Inicia sesión para gestionar la facturación recurrente.",
    },
    forbidden: {
      title: "Acceso denegado",
      description: "Tu rol no permite esta acción.",
    },
    notFound: {
      title: "No encontrado",
      description: "La empresa, factura o calendario no existe.",
    },
    server: {
      title: "Operación fallida",
      description: "Inténtalo de nuevo.",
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
      title: "Acción bloqueada",
      description: "Comprueba el estado de la factura o configuración.",
    },
  },
};
