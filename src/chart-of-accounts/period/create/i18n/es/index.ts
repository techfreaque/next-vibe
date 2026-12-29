import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Abrir periodo contable",
    titleShort: "Nuevo período",
    description: "Abre un periodo para empezar a contabilizar en esas fechas.",
    companyId: {
      label: "Empresa",
      description: "Empresa en la que quieres abrir el periodo",
      placeholder: "Selecciona una empresa",
    },
    name: {
      label: "Nombre del período",
      description: "Por ejemplo, enero de 2026",
      placeholder: "2026 de enero",
    },
    startDate: {
      label: "Fecha de inicio",
      description: "Fecha de inicio del período",
      placeholder: "",
    },
    endDate: {
      label: "Fecha final",
      description: "Fecha final del período",
      placeholder: "",
    },
    response: { id: "Período ID", name: "Nombre" },
    errors: {
      unauthorized: {
        title: "Se requiere autenticación",
        description: "Acceso requerido",
      },
      validation: {
        title: "Error de validación",
        description: "Revisa las fechas de inicio y fin",
      },
      forbidden: {
        title: "Acceso denegado",
        description: "Autorizaciones insuficientes",
      },
      server: {
        title: "Error del servidor",
        description: "No se puede crear el período",
      },
      unknown: {
        title: "Error desconocido",
        description: "Ocurrió un error inesperado",
      },
      conflict: {
        title: "Las fechas coinciden con otro periodo",
        description: "Elige fechas que no coincidan con un periodo existente.",
      },
      network: {
        title: "Error de red",
        description: "No se pudo conectar con el servidor",
      },
      notFound: {
        title: "No encontrado",
        description: "Empresa no encontrada",
      },
      unsavedChanges: {
        title: "Cambios sin guardar",
        description: "Tienes cambios sin guardar",
      },
    },
    success: {
      title: "Periodo abierto",
      description: "El periodo contable ya está abierto.",
    },
    widget: {
      viewButton: "Período de vista",
      back: "Atrás",
    },
  },
  title: "Crear período",
  description: "Abrir un nuevo período de contabilidad",
  category: "Plan contable",
  tag: "Período",
};
