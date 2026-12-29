import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    inventory: "inventario",
    warehouse: "almacen",
    bins: "ubicaciones",
  },
  list: {
    title: "Ubicaciones del almacén",
    titleShort: "Ubicaciones",
    description:
      "Estantes y sitios de tus almacenes, para que cualquiera encuentre la mercancía.",
    success: "Ubicaciones cargadas",
    empty: "Todavía no hay ubicaciones",
    back: "Atrás",
    createAction: "Nueva ubicación",
    statusInactive: "Inactiva",
    emptyHint:
      "Pon a cada estante un código corto como A-01. Luego guardas ahí los lotes y los encuentras.",
  },
  create: {
    title: "Nueva ubicación",
    titleShort: "Nueva ubicación",
    description:
      "Pon un código corto a un estante. La zona, el pasillo y el estante ayudan a encontrarlo.",
    success: "Ubicación creada",
    createdNotice:
      "La ubicación {{code}} ya está lista en el almacén {{warehouseName}}.",
    submitAction: "Crear ubicación",
    sectionTitle: "¿Dónde está?",
    backToList: "Todas las ubicaciones",
    createAnother: "Crear otra",
  },
  fields: {
    id: "ID de ubicación",
    companyId: "Empresa",
    warehouseId: "Almacén",
    warehouseName: "Almacén",
    warehouseCode: "Código de almacén",
    code: "Código",
    zone: "Zona",
    aisle: "Pasillo",
    shelf: "Estante",
    isActive: "Activa",
    createdAt: "Creado el",
    updatedAt: "Actualizado el",
    bins: "Ubicaciones",
    total: "Total",
    location: "Posición",
    status: "Estado",
    search: "Buscar",
  },
  placeholders: {
    code: "p. ej. A-01-S2",
    zone: "p. ej. Cámara fría",
    aisle: "p. ej. Pasillo 01",
    shelf: "p. ej. Estante 2B",
  },
  errors: {
    unauthorized: {
      title: "Inicio de sesión requerido",
      description: "Inicia sesión para consultar las ubicaciones del almacén.",
    },
    validation: {
      title: "Datos de ubicación no válidos",
      description:
        "Revisa el almacén seleccionado y el código de la ubicación.",
    },
    forbidden: {
      title: "Acceso denegado",
      description:
        "No tienes permiso para gestionar las ubicaciones de esta empresa.",
    },
    notFound: {
      title: "No encontrado",
      description: "No se encontró el almacén o la ubicación solicitada.",
    },
    conflict: {
      title: "Código de ubicación duplicado",
      description:
        "Ya existe una ubicación con este código en el almacén seleccionado.",
    },
    server: {
      title: "Error del servidor",
      description: "No se pueden procesar las ubicaciones en este momento.",
    },
    unknown: {
      title: "Error inesperado",
      description: "Se produjo un error inesperado al procesar ubicaciones.",
    },
    network: {
      title: "Error de red",
      description: "Se interrumpió la conexión al cargar las ubicaciones.",
    },
    unsavedChanges: {
      title: "Cambios sin guardar",
      description: "Tienes cambios sin guardar en este formulario.",
    },
  },
};
