import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    compliance: "cumplimiento",
    contacts: "contactos",
    verification: "verificación",
  },
  enums: {
    checkKind: {
      vies: "NIF-IVA de la UE (VIES)",
      vatRegistration: "Situación en el IVA",
      bankAccount: "Cuenta bancaria publicada",
      legalEntity: "Registro mercantil",
      financialStatements: "Cuentas anuales depositadas",
      taxDebtor: "Lista de deudores tributarios",
      insolvency: "Registro concursal",
    },
    status: {
      verified: "Verificado",
      notRegistered: "No registrado",
      warning: "Aviso",
      unavailable: "Comprobación no disponible",
      notConfigured: "No disponible para este país",
      missingIdentifier: "Falta el identificador",
    },
    provider: {
      euVies: "VIES (UE)",
      czAdis: "Registro de IVA checo (ADIS)",
      czAres: "Registro mercantil checo (ARES)",
      czIsir: "Registro concursal checo (ISIR)",
      skRpo: "Registro de personas jurídicas eslovaco (RPO)",
      skRuz: "Registro de cuentas anuales eslovaco (RÚZ)",
      skFsDebtors: "Lista de deudores tributarios eslovaca (Hacienda)",
      none: "Sin fuente",
    },
    notConfiguredReason: {
      country:
        "Aún no hay un registro público gratuito conectado para este país.",
      keyRequired:
        "El registro exige una clave de acceso registrada que no está configurada.",
      noFreeSource:
        "Este país no tiene un registro público gratuito para esta comprobación.",
    },
  },
  fields: {
    companyId: "Empresa",
    partnerId: "Contacto",
    checkKinds: "Comprobaciones",
    checkKind: "Comprobación",
    status: "Resultado",
    provider: "Registro",
    subject: "Identificador consultado",
    checkedAt: "Consultado el",
    sourceDate: "Fecha de los datos del registro",
    partnerName: "Contacto",
    country: "País",
    results: "Resultados",
    checked: "Comprobaciones hechas",
    stored: "Resultados guardados",
    vendorsOnly: "Solo proveedores",
    olderThanDays: "Antigüedad mínima para volver a comprobar (días)",
    limit: "Contactos por comprobación",
    partnersChecked: "Contactos comprobados",
    partnersRemaining: "Contactos pendientes",
    onlyLatest: "Solo el último resultado",
    stale: "Pendiente de nueva comprobación",
    total: "Total",
    items: "Resultados de verificación",
    warnings: "Avisos",
    finding: "Incidencia",
  },
  placeholders: {
    olderThanDays: "30",
    limit: "20",
  },
  details: {
    registryName: "Nombre en el registro",
    registryAddress: "Dirección en el registro",
    registeredSince: "Inscrita desde",
    terminatedOn: "Extinguida el",
    legalForm: "Forma jurídica",
    nameMatches: "El nombre coincide con el contacto",
    unreliablePayer: "Contribuyente de riesgo a efectos del IVA",
    publishedIbans: "Cuentas bancarias publicadas",
    partnerIban: "Cuenta bancaria del contacto",
    debtAmount: "Deuda tributaria publicada",
    lastStatementPeriodEnd: "Últimas cuentas del ejercicio cerrado el",
    lastStatementFiledOn: "Depositadas el",
    statementCount: "Cuentas depositadas",
    proceedings: "Procedimientos concursales",
    activeProceedings: "Procedimientos abiertos",
    consultationNumber: "Número de consulta VIES",
    errorCode: "Respuesta del registro",
    unreadableResponse:
      "No pudimos interpretar la respuesta del registro. Vuelve a comprobar el contacto.",
    attribution: "Fuente y licencia",
    notConfiguredReason: "Por qué no se hizo la comprobación",
    yes: "Sí",
    no: "No",
    none: "Ninguna",
  },
  warnings: {
    unpublishedIban:
      "La cuenta bancaria de este contacto no está en la lista publicada. Si pagas en ella, podrías responder del IVA del proveedor.",
    unreliablePayer:
      "La autoridad fiscal clasifica a este proveedor como contribuyente de riesgo a efectos del IVA.",
    terminated: "Según el registro, esta empresa está extinguida.",
    debtorListed:
      "Este contacto figura en la lista publicada de deudores tributarios.",
    activeInsolvency: "El registro concursal muestra un procedimiento abierto.",
    noRecentStatement:
      "No ha depositado cuentas anuales en los dos últimos años.",
    nameMismatch:
      "El nombre del registro no coincide con el del contacto. Comprueba que sea la empresa correcta.",
  },
  check: {
    title: "Comprobar un contacto en registros públicos",
    titleShort: "Comprobar contacto",
    description:
      "Comprueba un cliente o proveedor en los registros públicos gratuitos de su país: NIF-IVA de la UE, situación en el IVA, cuentas publicadas, registro mercantil, cuentas depositadas, deudores tributarios y concursos. Cada resultado se guarda con su fecha.",
    success: "Contacto comprobado",
    action: "Iniciar comprobación",
    empty: "Todavía no se ha hecho ninguna comprobación.",
  },
  list: {
    title: "Verificación de contactos en registros",
    titleShort: "Resultados de verificación",
    description:
      "Últimos resultados de los registros públicos para tus clientes y proveedores, con los avisos primero.",
    success: "Resultados cargados",
    empty: "Aún no has comprobado ningún contacto",
    emptyHint:
      "Comprueba un cliente o proveedor en los registros públicos de su país.",
    recheckAction: "Volver a comprobar proveedores",
    verifyAction: "Comprobar un contacto",
  },
  record: {
    title: "Contacto en los registros",
    description: "La última respuesta de cada registro público.",
    openContact: "Abrir contacto",
    checkAgain: "Volver a comprobar",
  },
  recheck: {
    title: "Volver a comprobar proveedores en registros públicos",
    titleShort: "Volver a comprobar proveedores",
    description:
      "Vuelve a comprobar los contactos que aún no tengan resultado o cuya última comprobación sea demasiado antigua. Puedes hacerlo antes de cada remesa de pagos.",
    success: "Nueva comprobación terminada",
    action: "Comprobar ahora",
  },
  errors: {
    validation: {
      title: "Datos no válidos",
      description: "Revisa los campos e inténtalo de nuevo.",
    },
    unauthorized: {
      title: "Sesión no iniciada",
      description: "Inicia sesión para comprobar contactos.",
    },
    forbidden: {
      title: "Acceso denegado",
      description: "No tienes permiso sobre los contactos de esta empresa.",
    },
    notFound: {
      title: "No encontrado",
      description: "No se encontró el contacto.",
    },
    conflict: {
      title: "Conflicto",
      description:
        "Los datos cambiaron mientras tanto. Recarga e inténtalo de nuevo.",
    },
    network: {
      title: "Error de red",
      description: "No se puede conectar con el servidor. Inténtalo de nuevo.",
    },
    server: {
      title: "Error del servidor",
      description: "La comprobación falló de forma inesperada.",
    },
    unknown: {
      title: "Error inesperado",
      description: "Se produjo un error inesperado.",
    },
    unsavedChanges: {
      title: "Cambios sin guardar",
      description: "Guarda o descarta los cambios antes de salir.",
    },
    partnerNotFound: "No se encontró el contacto en esta empresa.",
  },
};
