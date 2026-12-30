import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { compliance: "Cumplimiento", tax: "Impuestos" },
  enums: {
    vatTreatment: {
      domestic: "Venta nacional con IVA",
      reverseChargeDomestic: "Inversión del sujeto pasivo nacional",
      euServices: "Servicios a empresas de la UE (inversión del sujeto pasivo)",
      euGoods: "Entrega intracomunitaria de bienes (exenta)",
      euTriangular: "Operación triangular intracomunitaria (intermediario)",
      export: "Exportación fuera de la UE (exenta)",
      servicesOutsideEu:
        "Servicios a clientes fuera de la UE (sin IVA del vendedor)",
      euOss: "Venta a un consumidor de la UE con el IVA de su país (OSS)",
      exempt: "Operación exenta de IVA",
    },
    severity: {
      error: "Bloquea la emisión",
      warning: "Revisar",
      info: "Nota",
    },
  },
  issues: {
    issuerAddressMissing:
      "Añade la calle, la ciudad y el código postal de la empresa. En cada factura debe figurar la dirección completa.",
    issuerRegistrationMissing:
      "Añade el número de registro de la empresa (IČO). Debe figurar en cada factura.",
    issuerRegistrationInvalid:
      "El número de registro (IČO) no es válido. Tiene 8 dígitos, incluido un dígito de control.",
    issuerTaxIdMissing:
      "Añade el número de identificación fiscal (DIČ). Debe figurar en cada factura.",
    issuerTaxIdInvalid:
      "El número fiscal (DIČ) no es válido. Tiene 10 dígitos.",
    issuerVatIdMissing:
      "Añade el NIF-IVA (IČ DPH). Las empresas sujetas a IVA deben indicarlo en sus facturas.",
    issuerVatIdInvalid:
      "El NIF-IVA (IČ DPH) no es válido. Consta de SK seguido de 10 dígitos.",
    customerVatIdMissing:
      "Añade el NIF-IVA del cliente a la dirección de facturación. La inversión del sujeto pasivo y las operaciones intracomunitarias lo exigen.",
    customerVatIdInvalid: "El NIF-IVA del cliente no es válido.",
    customerNotForeignEu:
      "Las operaciones intracomunitarias exigen un NIF-IVA del cliente de otro país de la UE.",
    customerNotDomestic:
      "Para aplicar la inversión del sujeto pasivo en una operación nacional, necesitas un NIF-IVA del cliente de tu país.",
    treatmentNotAllowed:
      "Este tratamiento de IVA no encaja con el régimen de la empresa. Elige otro tratamiento o actualiza el régimen.",
    treatmentRequiresZeroRate:
      "La inversión del sujeto pasivo y las operaciones exentas no llevan IVA. Pon todas las líneas al 0 %.",
    rateNotValidOnDate:
      "El tipo de IVA del {{rate}} % no se aplica el {{date}}. Usa un tipo vigente en la fecha de la operación.",
    zeroRateWithoutReason:
      "Una línea tiene IVA del 0 % en una venta nacional. Elige la exención o la inversión del sujeto pasivo que corresponda.",
    issueDeadlinePassed:
      "Emitida {{days}} días después de la entrega. El plazo legal es de {{limit}} días.",
    regimeNotElected:
      "No hay ningún régimen de IVA registrado. Hasta que elijas uno, el ERP trata a la empresa como sujeto pasivo de IVA.",
    chartTemplateMismatch:
      "El plan de cuentas no procede de la plantilla de este país.",
    taxRatesMissing:
      "Faltan los tipos impositivos de este país. Añádelos para poder aplicarlos a los documentos.",
    taxRatesOutdated:
      "Algunos tipos activos ya no están vigentes. Desactívalos o indica cuándo dejan de aplicarse.",
    fiscalProviderMissing:
      "Las ventas en efectivo y con tarjeta requieren una caja registradora eKasa certificada. Las ventas TPV siguen bloqueadas hasta conectar una.",
    eInvoicingUpcoming:
      "La factura electrónica estructurada será obligatoria el {{date}}. La exportación Peppol UBL está lista.",
    vatThresholdNear:
      "La facturación de este año natural es de {{turnover}}. Por encima de {{threshold}} el alta en el IVA es obligatoria.",
    vatThresholdExceeded:
      "La facturación de este año natural es de {{turnover}} y supera el umbral de IVA de {{threshold}}. Da de alta a la empresa en el IVA.",
  },
  review: {
    title: "Control de cumplimiento por país",
    titleShort: "Control de cumplimiento",
    description:
      "Comprueba los datos configurados de la empresa, el régimen de IVA, los tipos y los ajustes pendientes para este país.",
    company: {
      label: "Empresa",
      description: "La empresa a revisar",
    },
    disclaimer:
      "La herramienta sirve para preparar tus declaraciones. Consulta a tu asesor fiscal para revisarlas y recibir asesoramiento.",
    country: "Normas del país",
    regime: "Régimen de IVA",
    findings: "Hallazgos",
    findingCode: "Hallazgo",
    findingSeverity: "Gravedad",
    allClear:
      "No se detectaron ajustes pendientes en las comprobaciones configuradas para este país.",
    countries: {
      SK: "Eslovaquia",
      DE: "Alemania",
      AT: "Austria",
      XX: "Genérico (sin normas nacionales)",
    },
    facts: {
      title: "Lo que prepara el ERP",
      vatReturn: "Borrador y exportación de declaración de IVA",
      statements: "Borrador de estados financieros en formato nacional",
      fiscal: "Tiques fiscales",
      eInvoicing: "Factura electrónica obligatoria desde",
      yes: "Disponible",
      no: "No disponible para este país",
      notRequired: "No obligatorio",
      required: "Obligatorio, mediante una caja registradora eKasa certificada",
    },
    actions: {
      company: "Editar datos de la empresa",
      regime: "Elegir régimen de IVA",
      rates: "Revisar tipos impositivos",
      chart: "Configurar plan de cuentas",
      vatReturn: "Abrir declaración de IVA",
      fiscal: "Abrir la configuración fiscal del TPV",
    },
    pickCompany: "Elige la empresa que quieres revisar.",
    back: "Volver",
    loading: "Comprobando configuración…",
    errors: {
      validation: {
        title: "Solicitud no válida",
        description: "Elige una empresa de la que seas miembro.",
      },
      unauthorized: {
        title: "Inicio de sesión necesario",
        description: "Inicia sesión para revisar la configuración fiscal.",
      },
      forbidden: {
        title: "Sin acceso",
        description: "No eres miembro de esta empresa.",
      },
      notFound: {
        title: "Empresa no encontrada",
        description: "La empresa no existe o está inactiva.",
      },
      conflict: {
        title: "Conflicto",
        description:
          "Los datos de la empresa cambiaron durante la revisión. Inténtalo de nuevo.",
      },
      server: {
        title: "Revisión fallida",
        description:
          "No se pudo completar la revisión fiscal. Inténtalo de nuevo.",
      },
      network: {
        title: "Error de red",
        description: "Comprueba tu conexión e inténtalo de nuevo.",
      },
      unknown: {
        title: "Error inesperado",
        description: "Algo salió mal. Inténtalo de nuevo.",
      },
      unsavedChanges: {
        title: "Cambios sin guardar",
        description: "Guarda o descarta primero tus cambios.",
      },
    },
    success: {
      title: "Cumplimiento revisado",
      description: "Los hallazgos reflejan los datos actuales de la empresa.",
    },
  },
};
