import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    products: "Productos",
    category: "Categoría",
    create: "Crear",
  },
  patch: {
    title: "Editar categoría",
    description:
      "Cambia el nombre, la categoría superior o el orden de esta categoría, o escóndela.",
    isActiveLabel: "En uso",
    isActiveHint:
      "Las categorías ocultas ya no se pueden elegir. Los productos conservan la suya.",
    saved: "Categoría guardada",
    save: "Guardar",
    productCount: "Productos",
    edit: "Editar",
    hiddenState: "Oculta",
    showProducts: "Ver productos",
    loop: "Una categoría no puede estar dentro de sí misma.",
  },
  post: {
    title: "Crear categoría de producto",
    titleShort: "Crear categoría",
    description:
      "Añade una categoría para organizar los productos de tu catálogo.",
    name: {
      label: "Nombre de la categoría",
      placeholder: "Servicios de diseño",
    },
    companyId: {
      label: "Empresa",
      description: "Asocia esta categoría con una empresa",
    },
    parentId: {
      label: "Categoría superior",
      description: "Categoría superior, si esta es una subcategoría",
    },
    sortOrder: {
      label: "Orden",
      description:
        "Orden de visualización: los números inferiores aparecen primero",
      placeholder: "0",
    },
    errors: {
      validation: {
        title: "Error de validación",
        description: "Revisa los campos del formulario y vuelve a intentarlo",
      },
      unauthorized: {
        title: "Inicia sesión",
        description: "Iniciar sesión para crear una categoría",
      },
      forbidden: {
        title: "Acceso denegado",
        description: "No tienes permiso para crear esta categoría",
      },
      conflict: {
        title: "Ya existe.",
        description: "Una categoría con este nombre ya existe",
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
        description: "No se encontró el recurso",
      },
      unsavedChanges: {
        title: "Cambios sin guardar",
        description: "Tienes cambios sin guardar",
      },
    },
    success: {
      title: "Categoría creada",
      description: "Tu categoría de producto ya está lista.",
    },
    response: {
      id: "Categoría ID",
      name: "Nombre de la categoría",
    },
  },
};
