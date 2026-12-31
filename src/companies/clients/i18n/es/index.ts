import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    clients: "Clientes",
  },
  get: {
    title: "Resumen de clientes",
    titleShort: "Clientes",
    description:
      "Todas las empresas cuya contabilidad llevas: partidas abiertas, declaraciones pendientes y estado del cierre. Abre una fila para ver sus tareas.",
    success: "Clientes cargados",
    show: "Actualizar",
    empty: "No hay empresas",
    emptyHint:
      "Ves las empresas de las que eres miembro. Pide al cliente que te invite como contable.",
  },
  fields: {
    search: "Buscar",
    searchPlaceholder: "Nombre de la empresa",
    onlyOpen: "Solo con partidas abiertas",
    onlyOpenHint: "Oculta las empresas sin tareas.",
    clients: "Trabajo pendiente por cliente",
    totals: "Totales",
  },
  totals: {
    companies: "Empresas clientes",
    withOpenItems: "{{count}} con partidas abiertas",
    taxFilingsDue: "Declaraciones pendientes",
    documentsToBook: "Documentos y movimientos por contabilizar",
    periodsToClose: "Meses por cerrar",
  },
  columns: {
    company: "Empresa",
    role: "Tu rol",
    openItems: "Partidas abiertas",
    overdueInvoices: "Facturas vencidas",
    billsToPay: "Facturas de proveedor por pagar",
    toBook: "Por contabilizar",
    tax: "Declaraciones",
    close: "Cierre",
  },
  tax: {
    none: "Nada pendiente",
    due: "{{count}} pendientes, la próxima el {{date}}",
    count: "{{count}} pendientes",
  },
  close: {
    open: "{{count}} meses anteriores sin cerrar",
    closedThrough: "Cerrado hasta {{period}}",
    none: "Ningún mes cerrado aún",
  },
  roles: {
    owner: "Propietario",
    admin: "Administrador",
    accountant: "Contable",
    member: "Miembro",
    viewer: "Solo lectura",
  },
  errors: {
    validation: {
      title: "Revisa los datos",
      description: "Algunos campos no son válidos.",
    },
    network: {
      title: "Problema de conexión",
      description: "La solicitud no llegó al servidor. Inténtalo de nuevo.",
    },
    unauthorized: {
      title: "Inicia sesión",
      description: "Inicia sesión para ver tus clientes.",
    },
    forbidden: {
      title: "Sin permiso",
      description: "No puedes abrir este resumen.",
    },
    notFound: {
      title: "No encontrado",
      description: "No se encontró nada.",
    },
    server: {
      title: "Error del resumen",
      description:
        "No se pudo cargar el resumen de clientes. Inténtalo de nuevo.",
    },
    unknown: {
      title: "Algo salió mal",
      description: "Se produjo un error inesperado. Inténtalo de nuevo.",
    },
    unsavedChanges: {
      title: "Cambios sin guardar",
      description: "Guarda o descarta tus cambios primero.",
    },
    conflict: {
      title: "Cambiado mientras tanto",
      description: "Los datos cambiaron. Recarga e inténtalo de nuevo.",
    },
  },
};
