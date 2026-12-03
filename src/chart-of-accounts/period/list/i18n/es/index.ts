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
        description: "Inválido ID",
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
        description: "No podía llegar al servidor",
      },
      notFound: {
        title: "No encontrado",
        description: "No hay períodos encontrados",
      },
      unsavedChanges: {
        title: "Cambios sin guardar",
        description: "Tienes cambios sin guardar",
      },
    },
    success: {
      title: "Períodos cargados",
      description: "Períodos de contabilidad recuperados",
    },
    widget: {
      back: "Volver",
      loadFailed: "No se pudieron cargar los periodos contables",
      retry: "Reintentar",
      loading: "Cargando períodos…",
      empty: "Todavía no hay períodos contables",
      emptyHint:
        "Abre un período antes de contabilizar asientos o cerrar un mes.",
      emptyFiltered: "Ningún período coincide con este filtro",
      emptyFilteredHint:
        "Restablece el filtro de estado o empresa para ver todos los períodos.",
      clearFilters: "Mostrar todos los períodos",
      allStatuses: "Todos",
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
