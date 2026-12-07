import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    inventory: "inventario",
    warehouse: "almacen",
    bins: "ubicaciones",
  },
  list: {
    title: "Ubicaciones de almacén",
    titleShort: "Ubicaciones",
    description:
      "Consulte ubicaciones físicas, zonas, pasillos y estanterías por almacén.",
    success: "Ubicaciones de almacén cargadas",
    empty: "Todavía no se han creado ubicaciones para este ámbito.",
    createAction: "Nueva ubicación",
    back: "Atrás",
    allStatuses: "Todos los estados",
    activeOnly: "Solo activas",
    inactiveOnly: "Solo inactivas",
    pickCompany: "Seleccione una empresa para ver las ubicaciones de almacén.",
    totalLabel: "Total de ubicaciones",
    activeLabel: "Ubicaciones activas",
    zonesLabel: "Zonas distintas",
    statusActive: "Activa",
    statusInactive: "Inactiva",
  },
  create: {
    title: "Crear ubicación de almacén",
    titleShort: "Nueva ubicación",
    description:
      "Defina un código de ubicación con coordenadas opcionales de zona, pasillo y estante.",
    success: "Ubicación creada",
    createdNotice:
      "La ubicación {{code}} ya está lista en el almacén {{warehouseName}}.",
    submitAction: "Crear ubicación",
    sectionTitle: "Coordenadas de ubicación",
    backToList: "Todas las ubicaciones",
    createAnother: "Crear otra",
  },
  fields: {
    id: "ID de ubicación",
    companyId: "Empresa",
    warehouseId: "Almacén",
    warehouseName: "Almacén",
    warehouseCode: "Código de almacén",
    code: "Código de ubicación",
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
      description: "Inicie sesión para acceder a las ubicaciones de almacén.",
    },
    validation: {
      title: "Datos de ubicación no válidos",
      description: "Revise el almacén seleccionado y el código de ubicación.",
    },
    forbidden: {
      title: "Acceso denegado",
      description:
        "No tiene permiso para gestionar las ubicaciones de esta empresa.",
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
      description: "Tiene cambios sin guardar en este formulario.",
    },
  },
};
