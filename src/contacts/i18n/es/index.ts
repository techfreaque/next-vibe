import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Contactos",
  tags: {
    contacts: "contactos",
    partner: "tercero",
    customer: "cliente",
    vendor: "proveedor",
  },
  enums: {
    partnerSalutation: {
      ms: "Sra.",
      mr: "Sr.",
      none: "Sin tratamiento",
    },
    partnerKind: {
      company: "Empresa",
      person: "Persona",
    },
    partnerAddressType: {
      contact: "Contacto",
      invoice: "Dirección de facturación",
      delivery: "Dirección de entrega",
      other: "Otra dirección",
    },
    partnerRoleFilter: {
      all: "Todos los contactos",
      customer: "Clientes",
      vendor: "Proveedores",
      user: "Otros contactos",
    },
    partnerSubscription: {
      active: "Suscrito",
      canceled: "Cancelada",
      none: "Sin suscripción",
    },
    partnerStatusFilter: {
      active: "Activos",
      archived: "Archivados",
      all: "Todos",
    },
  },
  fields: {
    invoiceName: {
      label: "Destinatario",
      description:
        "Aparece en la factura debajo del nombre del contacto, por ejemplo un departamento o una persona.",
      placeholder: "García S. L., administración",
    },
    lastName: {
      label: "Apellidos",
      description: "Apellidos de la persona.",
      placeholder: "García",
    },
    firstName: {
      label: "Nombre",
      description: "Nombre de la persona.",
      placeholder: "Ana",
    },
    salutation: {
      label: "Tratamiento",
      description: "Así se dirigen las cartas y correos a esta persona.",
    },
    invoiceAddress: {
      description: "Calle de la dirección de facturación",
    },
    invoiceEmail: {
      description:
        "Las facturas van a esta dirección. Vacío usa el correo del contacto.",
      label: "Correo para facturas",
    },
    ids: { label: "Contactos" },
    customFilters: { label: "Filtros de campos personalizados" },
    companyId: {
      label: "Empresa",
      description: "La empresa en cuya agenda está este contacto.",
    },
    openSection: {
      label: "Se abre en",
      description: "La parte del formulario que se abre primero.",
    },
    partnerId: {
      label: "Contacto",
      description: "El contacto que se va a abrir.",
    },
    parentId: {
      label: "Pertenece a",
      description:
        "Para una persona de una empresa o una dirección adicional de un contacto.",
      placeholder: "Sin empresa, independiente",
    },
    kind: {
      label: "Tipo",
      description: "Una empresa o una persona.",
    },
    addressType: {
      label: "Tipo de dirección",
      description:
        "Indica si se trata de una persona de contacto, una dirección de facturación, una de entrega u otra.",
    },
    name: {
      required: "Escribe el nombre del contacto.",
      label: "Nombre",
      description:
        "Razón social de la empresa o nombre completo de la persona.",
      placeholder: "Comercial Norte S.L.",
    },
    code: {
      label: "Referencia",
      description:
        "El código con el que identificas a este cliente o proveedor. Debe ser único en tu empresa.",
      placeholder: "C-1001",
    },
    jobTitle: {
      label: "Cargo",
      description: "Puesto de la persona, por ejemplo jefe de compras.",
      placeholder: "Jefe de compras",
    },
    email: {
      label: "Correo electrónico",
      description: "Dirección a la que se envían facturas y presupuestos.",
      placeholder: "facturacion@example.com",
    },
    phone: {
      label: "Teléfono",
      description: "Número de teléfono principal.",
      placeholder: "+34 912 345 678",
    },
    website: {
      label: "Sitio web",
      description: "Web de la empresa.",
      placeholder: "https://example.com",
    },
    vatNumber: {
      label: "NIF-IVA",
      description:
        "Escribe el número de IVA de la UE tal como aparece en los documentos del contacto.",
      placeholder: "ESB12345678",
    },
    taxId: {
      label: "NIF",
      description:
        "Número de identificación fiscal nacional, si no coincide con el NIF-IVA.",
      placeholder: "B12345678",
    },
    registrationNumber: {
      label: "Inscripción en el Registro Mercantil",
      description: "Datos registrales o número de registro mercantil.",
      placeholder: "Hoja M-123456",
    },
    eInvoiceReference: {
      label: "Referencia en facturas electrónicas",
      description:
        "Lo que este cliente quiere ver en sus facturas electrónicas. La administración alemana da un Leitweg-ID, las empresas suelen dar un número de pedido.",
      placeholder: "04011000-12345-03",
    },
    addressLine1: {
      label: "Dirección",
      description: "Calle y número.",
      placeholder: "Calle Mayor 12",
    },
    addressLine2: {
      label: "Dirección (línea 2)",
      description: "Edificio, piso o a la atención de.",
      placeholder: "3.ª planta",
    },
    city: {
      label: "Ciudad",
      description: "Ciudad o municipio.",
      placeholder: "Madrid",
    },
    region: {
      label: "Provincia",
      description: "Provincia, comunidad autónoma o región.",
      placeholder: "Madrid",
    },
    postalCode: {
      label: "Código postal",
      description: "Código postal.",
      placeholder: "28013",
    },
    country: {
      label: "País",
      description: "Elige el país donde se encuentra la dirección.",
      placeholder: "Elige un país",
    },
    language: {
      label: "Idioma de los documentos",
      description: "Idioma de los presupuestos y facturas para este contacto.",
      placeholder: "Elige un idioma",
    },
    isCustomer: {
      label: "Cliente",
      description: "Le vendes a este contacto.",
    },
    isVendor: {
      label: "Proveedor",
      description: "Le compras a este contacto.",
    },
    defaultCurrency: {
      label: "Moneda",
      description: "Moneda por defecto de los documentos con este contacto.",
      placeholder: "EUR",
    },
    customerPaymentTermsDays: {
      label: "Plazo de pago del cliente (días)",
      description:
        "Días que tiene el cliente para pagar. Si no indicas cuándo vence la factura, se aplica este plazo.",
      placeholder: "14",
    },
    vendorPaymentTermsDays: {
      label: "Plazo de pago al proveedor (días)",
      description: "Días que tienes para pagar las facturas de este proveedor.",
      placeholder: "30",
    },
    pricelistId: {
      label: "Tarifa",
      description:
        "Tarifa para las nuevas líneas de presupuestos, pedidos y facturas de este cliente. Si la dejas en blanco, se usa la tarifa de tu empresa.",
      placeholder: "Tarifa por defecto",
    },
    customerPaymentTermsId: {
      label: "Condiciones de pago del cliente",
      description:
        "Vencimientos y descuento por pronto pago en las facturas a este cliente. Sustituyen al plazo en días.",
      placeholder: "Plazo en días",
    },
    vendorPaymentTermsId: {
      label: "Condiciones de pago del proveedor",
      description:
        "Fijan el vencimiento de las nuevas facturas de este proveedor. Sustituyen al plazo en días.",
      placeholder: "Plazo en días",
    },
    iban: {
      label: "IBAN",
      description:
        "Cuenta para cobros, pagos y devoluciones. Se comprueba al guardar.",
      placeholder: "ES91 2100 0418 4502 0005 1332",
    },
    bic: {
      label: "BIC",
      description: "Código de identificación bancaria (SWIFT).",
      placeholder: "CAIXESBBXXX",
    },
    tags: {
      label: "Etiquetas",
      description:
        "Etiquetas libres para agrupar contactos, por ejemplo mayorista.",
      placeholder: "mayorista",
    },
    notes: {
      label: "Notas internas",
      description: "Solo las ve tu equipo.",
      placeholder: "Entregas solo por la mañana.",
    },
    isActive: {
      label: "Activo",
      description:
        "Los contactos archivados conservan su historial, pero ya no aparecen en los selectores.",
    },
    restore: {
      label: "Restaurar",
      description: "Vuelve a activar un contacto archivado.",
    },
    search: {
      label: "Buscar",
      description: "Nombre, referencia, correo o NIF-IVA.",
      placeholder: "Buscar",
    },
    subscription: {
      label: "Suscripción",
      description: "Suscripción actual de la cuenta de usuario.",
    },
    role: {
      label: "Clientes o proveedores",
      description: "Muestra clientes, proveedores o ambos.",
    },
    status: {
      label: "Estado",
      description: "Contactos activos, archivados o todos.",
    },
    topLevelOnly: {
      label: "Solo empresas y personas",
      description: "Oculta las direcciones y personas asignadas a una empresa.",
    },
    page: {
      label: "Página",
      description: "Número de página.",
    },
    pageSize: {
      label: "Por página",
      description: "Contactos por página.",
    },
  },
  response: {
    custom: "Campos personalizados",
    customFields: "Definiciones de campos personalizados",
    results: "Resultado por contacto",
    updated: "Cambiados",
    failed: "No actualizados",
    subscription: "Suscripción",
    source: "Registro",
    partnerId: "Ficha de contacto",
    userId: "Cuenta de usuario",
    id: "ID de contacto",
    displayName: "Contacto",
    parentName: "Empresa",
    partner: "Contacto",
    children: "Personas y direcciones",
    total: "Contactos",
    dealCount: "Oportunidades",
    quoteCount: "Presupuestos",
    invoiceCount: "Facturas",
    billCount: "Facturas de proveedor",
    vendorId: "Ficha de proveedor",
    createdAt: "Creado",
    updatedAt: "Modificado",
    canEdit: "Editable",
    selectedCompanyId: "Empresa",
    currentPage: "Página",
    pageSizeApplied: "Por página",
    pageCount: "Páginas",
    roleCounts: "Contactos por rol",
  },
  errors: {
    bulkNotContact:
      "Esta cuenta de usuario no tiene ficha de contacto. Edítala en «Usuarios».",
    bulkNoChange: "Elige el campo que quieras cambiar.",
    validation: {
      title: "Revisa los datos del contacto",
      description: "Faltan campos o alguno tiene un formato incorrecto.",
    },
    network: {
      title: "Conexión perdida",
      description: "La solicitud no llegó al servidor. Inténtalo de nuevo.",
    },
    unauthorized: {
      title: "Inicia sesión",
      description: "Inicia sesión para gestionar tus contactos.",
    },
    forbidden: {
      title: "Sin acceso a esta empresa",
      description:
        "No eres miembro de esta empresa o solo tienes acceso de lectura.",
    },
    notFound: {
      title: "Contacto no encontrado",
      description: "No existe o pertenece a otra empresa.",
    },
    server: {
      title: "No se pudieron guardar los contactos",
      description: "Error del servidor. Inténtalo de nuevo en unos momentos.",
    },
    unknown: {
      title: "Se ha producido un error",
      description: "La solicitud ha fallado por un motivo desconocido.",
    },
    unsavedChanges: {
      title: "Cambios sin guardar",
      description: "Guarda o descarta primero los cambios.",
    },
    conflict: {
      title: "Referencia ya en uso",
      description: "Otro contacto de esta empresa ya tiene esta referencia.",
    },
    invalidVat:
      "El NIF-IVA {{value}} no tiene el formato correcto para su país.",
    invalidLeitweg:
      "El Leitweg-ID {{value}} tiene una errata: los dígitos de control no cuadran. Cópialo otra vez del pedido del cliente.",
    invalidIban:
      "El IBAN {{value}} no es válido. Comprueba que lo has escrito bien.",
    invalidEmail: "{{value}} no es una dirección de correo válida.",
    invalidParent:
      "Elige un contacto de la misma empresa que no pertenezca a otro contacto.",
    personParent:
      "Un particular puede tener más direcciones, pero no personas de contacto. Elige dirección de facturación, de entrega u otra dirección.",
    duplicateCode:
      "La referencia {{code}} ya está asignada a otro contacto de esta empresa.",
    partnerCompany:
      "Este contacto pertenece a una empresa distinta de la del documento.",
    partnerNotCustomer: "Este contacto no está dado de alta como cliente.",
    invalidTermsReference:
      "La tarifa o las condiciones de pago no existen en esta empresa.",
  },
  create: {
    title: "Nuevo contacto",
    titleShort: "Nuevo contacto",
    description:
      "Añade un cliente, un proveedor, una persona de contacto o una dirección a la agenda de tu empresa.",
    success: {
      title: "Contacto guardado",
      description:
        "Ya puedes seleccionarlo en presupuestos, facturas y pedidos.",
    },
  },
  list: {
    customers: "Clientes",
    findCustomer: "Busca un cliente por nombre, correo o teléfono.",
    title: "Contactos",
    titleShort: "Contactos",
    description:
      "Todos los clientes y proveedores de tu empresa en una sola agenda. Busca por nombre, referencia, correo o NIF-IVA.",
    success: {
      title: "Contactos cargados",
      description: "La agenda está al día.",
    },
  },
  get: {
    title: "Contacto",
    titleShort: "Contacto",
    description: "Un contacto con sus personas, direcciones y documentos.",
    success: {
      title: "Contacto cargado",
      description: "Estos son los datos guardados.",
    },
  },
  update: {
    title: "Editar contacto",
    titleShort: "Editar",
    description:
      "Nombre, direcciones, datos fiscales, datos bancarios y condiciones de pago.",
    success: {
      title: "Contacto actualizado",
      description:
        "Los documentos nuevos usan los datos actualizados. Los ya emitidos no cambian.",
    },
  },
  bulkUpdate: {
    title: "Editar los contactos seleccionados",
    titleShort: "Editar contactos",
    description:
      "Cambia el mismo campo en varios contactos a la vez: cliente o proveedor, moneda, plazo de pago, lista de precios, país o idioma.",
    success: {
      title: "Contactos actualizados",
      description:
        "Consulta en la lista el resultado de cada contacto seleccionado.",
    },
  },
  archive: {
    title: "Archivar contacto",
    titleShort: "Archivar",
    description:
      "Al archivar el contacto, ya no podrás seleccionarlo para documentos nuevos. Se mantiene en sus presupuestos y facturas.",
    success: {
      title: "Contacto archivado",
      description:
        "Ya no aparece en los selectores. Puedes restaurarlo cuando quieras.",
    },
    restored: {
      title: "Contacto restaurado",
      description: "Vuelve a aparecer en los selectores.",
    },
  },
  widget: {
    noPayable: "Sin facturas por pagar",
    historyCreated: "Contacto creado",
    historyChanged: "Último cambio del contacto",
    payable: "Le debes",
    newForContact: "Nueva persona o dirección",
    addDeliveryAddress: "Añadir dirección de entrega",
    changeInvoiceAddress: "Cambiar dirección de facturación",
    invoiceAddressHint:
      "Aparece en las facturas en lugar de la dirección principal. Déjala vacía para usar la principal.",
    invoiceAddress: "Otra dirección de facturación",
    pickSupplier: "Elige o añade un proveedor",
    pickChange: "Cambiar",
    pickNone: "Sin cliente",
    pickNewCustomer: "Añadir cliente",
    pickNewSupplier: "Añadir proveedor",
    pickNewNamed: "Añadir «{{name}}» como contacto",
    pickSearch: "Nombre, correo o NIF-IVA",
    pickCustomer: "Elige o añade un cliente",
    openBalance: "Lo que te debe el cliente",
    noOpenBalance: "No hay facturas pendientes de pago",
    toBill: "Pendiente de poner en una factura",
    noToBill: "Nada pendiente de facturar",
    unpaidInvoices: "Te debe",
    notYetInvoiced: "Pendiente de facturar",
    openOrder: "Abrir pedido",
    noOrders: "Aún no hay pedidos",
    noInvoices: "Aún no hay facturas",
    orders: "Pedidos",
    relationship: "Resumen",
    supplierRelationship:
      "Encontrarás las facturas de este proveedor en Documentos.",
    noRelationship: "Aún no has vendido nada a este contacto",
    reviewInvoice: "Revisar factura vencida",
    documentMail: "Correos enviados",
    noDocumentMail: "Aún no has enviado nada",
    writeMail: "Escribir correo",
    mailSent: "Enviado",
    mailFailed: "Error de entrega",
    tickets: "Solicitudes de soporte",
    back: "Volver",
    cancel: "Cancelar",
    save: "Guardar contacto",
    nextFirstSale:
      "El contacto ya está creado. Puedes preparar su presupuesto.",
    nextFirstQuote: "Este contacto todavía no tiene presupuestos ni facturas.",
    nextDeal: "La oportunidad «{{title}}» está en curso.",
    openDeal: "Abrir oportunidad",
    newInvoice: "Nueva factura",
    newQuote: "Nuevo presupuesto",
    newOrder: "Nuevo pedido",
    newBill: "Nueva factura de proveedor",
    import: "Importar",
    newContact: "Nuevo contacto",
    addPerson: "Añadir persona o dirección",
    addAddress: "Añadir dirección de facturación",
    edit: "Editar",
    archive: "Archivar",
    restore: "Restaurar",
    openContact: "Abrir contacto",
    allContacts: "Todos los contactos",
    loading: "Cargando contactos",
    loadingOne: "Cargando contacto",
    loadFailed: "No se pudo cargar el contacto",
    retry: "Reintentar",
    empty: "Aún no hay contactos",
    emptyHint:
      "Añade tu primer cliente o proveedor. Podrás elegirlo al preparar presupuestos y facturas.",
    noMatch: "Ningún contacto coincide con estos filtros",
    clearFilters: "Quitar filtros",
    select: "Abrir",
    sectionIdentity: "Datos generales",
    sectionContact: "Datos de contacto",
    mainAddress: "Dirección principal",
    mainAddressHint:
      "Las facturas para este cliente usan esta dirección salvo que indiques otra de facturación.",
    sectionAddress: "Dirección",
    sectionTax: "Datos fiscales y registrales",
    sectionTerms: "Condiciones de pago y datos bancarios",
    sectionMore: "Más datos",
    sectionNotes: "Notas",
    customerBadge: "Cliente",
    vendorBadge: "Proveedor",
    userBadge: "Usuario",
    archivedBadge: "Archivado",
    activeBadge: "Activo",
    colName: "Nombre",
    colReach: "Correo y teléfono",
    colPlace: "Ciudad",
    colRole: "Rol",
    address: "Dirección",
    terms: "Condiciones de pago",
    netDays: "Pago a {{days}} días",
    dueOnReceipt: "Pago al recibir la factura",
    noChildren: "Todavía no hay personas ni direcciones adicionales.",
    childrenTitle: "Personas y direcciones",
    documentsTitle: "Documentos",
    quotes: "Presupuestos",
    invoices: "Facturas",
    bills: "Facturas de proveedor",
    supplierSettings: "Ajustes de compra",
    archiveTitle: "¿Archivar {{name}}?",
    archiveMessage:
      "El contacto seguirá en sus presupuestos y facturas, pero ya no podrás elegirlo para documentos nuevos.",
    archiveFailed: "No se pudo archivar el contacto",
    alreadyArchived: "Este contacto ya está archivado",
    restoreHint: "Restáuralo para volver a usarlo en documentos nuevos.",
    count: "{{shown}} de {{total}}",
    pageOf: "Página {{page}} de {{pages}}",
    previous: "Anterior",
    next: "Siguiente",
    vatLabel: "NIF-IVA",
    allOrders: "Todos los pedidos",
    allInvoices: "Todas las facturas",
    allBills: "Todas las facturas de proveedor",
    noBills: "Este proveedor aún no tiene facturas",
  },
};
