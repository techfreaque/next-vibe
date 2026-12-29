import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  get: {
    title: "Períodos contables",
    titleShort: "Períodos",
    description:
      "Revisa los períodos contables abiertos y cerrados antes del cierre mensual.",
    companyId: {
      label: "Empresa",
      description: "Empresa de la que listar los períodos",
      placeholder: "Seleccionar empresa",
    },
    response: {
      periods: "Períodos",
      id: "ID",
      name: "Nombre",
      startDate: "Comienzo",
      endDate: "Final",
      status: "Situación",
      closedAt: "Cerrado",
    },
    errors: {
      unauthorized: {
        title: "Se requiere autenticación",
        description: "Acceso requerido",
      },
      validation: {
        title: "Error de validación",
        description: "El identificador no es válido",
      },
      forbidden: {
        title: "Acceso denegado",
        description: "Autorizaciones insuficientes",
      },
      server: {
        title: "Error del servidor",
        description: "No se pueden cargar períodos",
      },
      unknown: {
        title: "Error desconocido",
        description: "Ocurrió un error inesperado",
      },
      conflict: { title: "Conflicto", description: "Conflicto de datos" },
      network: {
        title: "Error de red",
        description: "No se pudo conectar con el servidor",
      },
      notFound: {
        title: "No encontrado",
        description: "No se encontraron periodos contables",
      },
      unsavedChanges: {
        title: "Cambios sin guardar",
        description: "Tienes cambios sin guardar",
      },
    },
    success: {
      title: "Períodos cargados",
      description: "Periodos contables disponibles",
    },
    widget: {
      empty: "Todavía no hay períodos contables",
      emptyHint:
        "Abre un período antes de contabilizar asientos o cerrar un mes.",
      createButton: "Crear período",
    },
  },
  enums: {
    periodStatus: {
      OPEN: "Abierto",
      CLOSED: "Cerrado",
      LOCKED: "Bloqueado",
    },
  },
  title: "Lista de períodos",
  description: "Períodos contables",
  category: "Plan contable",
  tag: "Período",
};
