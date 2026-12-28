import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    pos: "POS",
    dashboard: "dashboard",
  },
  get: {
    title: "Cajas y ventas del día",
    titleShort: "Resumen",
    description:
      "Abre o cierra una caja y consulta los turnos, las ventas y los reembolsos por moneda.",
    companyId: {
      label: "Empresa",
      description: "La empresa para mostrar datos de panel de control",
    },
    period: "Periodo",
    noCompany:
      "Todavía no pertenece a ninguna empresa. Cree una o pida una invitación.",
    noTills: {
      title: "Aún no hay cajas",
      message: "Añada una caja para vender en el mostrador.",
    },
    actions: {
      salesHistory: "Ventas y tickets",
      newTill: "Nueva caja",
      createTill: "Añadir caja",
    },
    links: {
      sales: "Ventas y tickets",
      tills: "Gestionar cajas",
    },
    errors: {
      validation: {
        title: "Error de validación",
        description: "Parámetros de solicitud no válidos",
      },
      network: {
        title: "Error de red",
        description: "Error de conexión de red",
      },
      unauthorized: {
        title: "Se requiere autenticación",
        description: "Inicia sesión para continuar",
      },
      forbidden: {
        title: "Acceso denegado",
        description: "Debe ser miembro de esta empresa",
      },
      notFound: {
        title: "No encontrado",
        description: "Compañía no encontrada",
      },
      server: {
        title: "Error del servidor",
        description: "Ocurrió un error interno del servidor",
      },
      unknown: {
        title: "Error desconocido",
        description: "Ocurrió un error desconocido",
      },
      unsavedChanges: {
        title: "Cambios sin guardar",
        description: "Hay cambios sin salvar",
      },
      conflict: {
        title: "Conflicto",
        description: "Se produjo un conflicto",
      },
    },
    success: {
      title: "Operación completada",
      description: "Datos de panel cargados",
    },
  },
};
