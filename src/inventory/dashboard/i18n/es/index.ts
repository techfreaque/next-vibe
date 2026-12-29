import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    inventory: "Inventario",
    dashboard: "panel",
  },
  get: {
    title: "Resumen de inventario",
    titleShort: "Resumen",
    description:
      "Qué hay en stock, qué se está agotando y qué traslados están en camino.",
    companyId: {
      label: "Empresa",
      description: "La empresa para mostrar datos de panel de control",
    },
    period: "Periodo",
    noCompany:
      "Todavía no pertenece a ninguna empresa. Cree una o pida una invitación.",
    noWarehouses: {
      title: "Aún no hay almacenes",
      message:
        "Crea un almacén para registrar entradas y traslados de mercancía.",
    },
    actions: {
      createProduct: "Añadir producto",
      reorder: "Reponer existencias",
      newTransfer: "Nuevo traslado",
      receiveStock: "Recibir existencias",
      createWarehouse: "Crear almacén",
    },
    links: {
      stock: "Niveles de existencias",
      transfers: "Traslados",
      warehouses: "Almacenes",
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
        description: "Hay cambios sin guardar",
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
