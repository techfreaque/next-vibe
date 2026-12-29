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
      "Cambie el nombre, colóquela bajo otra categoría, cambie el orden u ocúltela.",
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
      "Añadir una categoría para organizar sus productos de catálogo.",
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
        description: "Revise los campos del formulario e inténtelo de nuevo",
      },
      unauthorized: {
        title: "No se registró",
        description: "Iniciar sesión para crear una categoría",
      },
      forbidden: {
        title: "Acceso denegado",
        description: "Usted no tiene permiso para crear esta categoría",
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
        description: "Revise su conexión e inténtelo de nuevo",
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
      title: "Categoría Creado",
      description: "Su categoría de producto está lista.",
    },
    response: {
      id: "Categoría ID",
      name: "Nombre de la categoría",
    },
  },
};
