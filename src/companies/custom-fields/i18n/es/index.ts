import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    customFields: "campos personalizados",
    settings: "ajustes",
  },
  enums: {
    entity: {
      contactPartner: "Contactos",
      product: "Productos",
      project: "Proyectos",
    },
    fieldType: {
      text: "Texto",
      number: "Número",
      date: "Fecha",
      boolean: "Sí o no",
      choice: "Lista de opciones",
    },
    status: {
      active: "Activo",
      archived: "Archivado",
      all: "Todos",
    },
  },
  fields: {
    settings: "Configuración del campo",
    companyId: "Empresa",
    entity: "Tipo de registro",
    entityHint: "Dónde aparece el campo: en contactos, productos o proyectos.",
    status: "Estado",
    label: "Nombre del campo",
    labelHint:
      "El nombre se muestra tal como lo escribas en la ficha y en la columna de la lista.",
    labelPlaceholder: "p. ej. Zona, Número de contrato, Tipo de máquina",
    fieldType: "Tipo",
    options: "Opciones",
    optionsHint: "Para una lista de opciones: una opción por línea.",
    optionsPlaceholder: "Norte\nSur\nExportación",
    required: "Obligatorio",
    requiredHint:
      "Introduce un valor antes de guardar los campos personalizados.",
    showInList: "Mostrar como columna",
    showInListHint: "Añade una columna a la lista y un filtro a la búsqueda.",
    position: "Orden",
    isActive: "Activo",
    isActiveHint:
      "Los campos archivados conservan sus valores, pero no se muestran.",
    fieldId: "Campo",
    recordId: "Registro",
    values: "Valores",
    key: "Clave",
    createdAt: "Creado",
    updatedAt: "Modificado",
    usage: "Registros con valor",
    canManage: "Puede gestionar campos",
    canEdit: "Puede editar valores",
    fieldsTotal: "Campos",
  },
  list: {
    title: "Campos personalizados",
    titleShort: "Campos personalizados",
    description:
      "Campos que tu empresa añade a contactos, productos y proyectos. Puedes usarlos como columnas y filtros en las listas.",
    empty: "Todavía no hay campos personalizados",
    emptyHint:
      "Añade un campo, por ejemplo Zona o Número de contrato. Aparecerá en cada registro del tipo que elijas: contacto, producto o proyecto.",
    success: "Campos personalizados cargados",
  },
  create: {
    title: "Añadir campo personalizado",
    titleShort: "Añadir campo",
    description:
      "Añade un campo a todos los contactos, productos o proyectos de la empresa. El nombre aparecerá tal como lo escribas.",
    action: "Añadir campo",
    success: "Campo añadido",
  },
  update: {
    title: "Editar campo personalizado",
    titleShort: "Editar campo",
    description:
      "Cambia el nombre o las opciones de un campo, o archívalo. Los valores guardados se conservan.",
    action: "Guardar campo",
    success: "Campo guardado",
  },
  values: {
    title: "Valores de campos personalizados",
    titleShort: "Campos personalizados",
    description:
      "Los campos personalizados de la empresa en un contacto, producto o proyecto.",
    success: "Valores cargados",
    heading: "Campos personalizados",
    noFields: "Este tipo de registro aún no tiene campos personalizados.",
    manage: "Gestionar campos",
    readOnly:
      "Puedes ver los valores. Para cambiarlos necesitas permisos de miembro.",
    choose: "Elegir",
    none: "Ninguno",
  },
  save: {
    title: "Guardar valores de campos personalizados",
    titleShort: "Guardar valores",
    description:
      "Guarda los valores de los campos personalizados de la empresa en un contacto, producto o proyecto.",
    action: "Guardar",
    success: "Valores guardados",
  },
  errors: {
    validation: {
      title: "Revisa el campo",
      description: "Falta un valor o tiene un formato incorrecto.",
    },
    network: {
      title: "Sin conexión",
      description: "No se pudo conectar con el servidor. Inténtalo de nuevo.",
    },
    unauthorized: {
      title: "Inicia sesión primero",
      description:
        "Los campos personalizados pertenecen a una cuenta de empresa.",
    },
    forbidden: {
      title: "Sin permiso",
      description:
        "Gestionar campos requiere ser propietario o administrador; editar valores requiere ser miembro.",
    },
    notFound: {
      title: "No encontrado",
      description: "Este campo o registro no existe en la empresa.",
    },
    server: {
      title: "Error del servidor",
      description: "Ha fallado algo de nuestro lado. Inténtalo de nuevo.",
    },
    unknown: {
      title: "Error inesperado",
      description: "Inténtalo de nuevo o recarga la página.",
    },
    unsavedChanges: {
      title: "Cambios sin guardar",
      description: "Guarda o descarta primero tus cambios.",
    },
    conflict: {
      title: "Ese nombre ya existe",
      description: "Otro campo de este tipo de registro ya tiene ese nombre.",
    },
    optionsRequired: "Una lista de opciones necesita al menos una opción.",
    tooManyFields:
      "Cada tipo de registro admite como máximo {{max}} campos personalizados.",
    invalidValue: "{{field}}: el valor no es válido para este campo.",
    requiredValue: "{{field}} es obligatorio.",
    unknownField: "{{field}} no es un campo de este tipo de registro.",
    typeLocked: "No se puede cambiar el tipo de un campo que ya tiene valores.",
  },
};
