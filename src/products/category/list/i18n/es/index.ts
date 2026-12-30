import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    products: "Productos",
    category: "Categoría",
    list: "Lista",
  },
  get: {
    title: "Categorías",
    titleShort: "Categorías",
    description:
      "Agrupa tus productos, por ejemplo, servicios o artículos promocionales.",
    companyId: {
      label: "ID de empresa",
      description: "Categorías de filtros pertenecientes a esta empresa",
    },
    page: {
      label: "Página",
      description: "Número de página (fotos a 1)",
    },
    pageSize: {
      label: "Por página",
      description: "Resultados por página (max 100)",
    },
    errors: {
      validation: {
        title: "Error de validación",
        description: "Revisa los filtros y vuelve a intentarlo",
      },
      unauthorized: {
        title: "Inicia sesión",
        description: "Inicia sesión para ver las categorías",
      },
      forbidden: {
        title: "Acceso denegado",
        description: "No tienes permiso para ver estas categorías",
      },
      conflict: {
        title: "Conflicto",
        description: "Se produjo un conflicto",
      },
      server: {
        title: "Error del servidor",
        description: "Algo salió mal en nuestro extremo. inténtalo de nuevo",
      },
      unknown: {
        title: "Error desconocido",
        description: "Ocurrió un error inesperado",
      },
      network: {
        title: "Error de red",
        description: "Revisa tu conexión y vuelve a intentarlo",
      },
      notFound: {
        title: "No encontrado",
        description: "No hay categorías encontradas",
      },
      unsavedChanges: {
        title: "Cambios sin guardar",
        description: "Tienes cambios sin guardar",
      },
    },
    success: {
      title: "Categorías Conseguido",
      description: "Las categorías de productos figuran a continuación.",
    },
    response: {
      id: "Categoría ID",
      name: "Categoría Nombre",
      parentId: "Categoría de padres",
      sortOrder: "Orden",
      isActive: "Activa",
      createdAt: "Creado",
      total: "Total",
      productCount: "Productos",
      parentName: "Dentro de",
      canWrite: "Editar categoría",
    },
    widget: {
      search: "Buscar un grupo de productos",
      addCategory: "Añadir categoría",
      active: "Activa",
      inactive: "Inactiva",
      emptyTitle: "Aún no hay categorías",
      empty:
        "Las categorías agrupan productos para filtrar el catálogo más rápido.",
    },
  },
};
