import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Contabilidad y gestión empresarial con {{appName}}",
    category: "Software empresarial",
    description:
      "Facturas, compras, conciliación bancaria, contabilidad, impuestos, CRM, TPV, almacén, proyectos y personal: la suite next-vibe en tu propio servidor.",
  },
  hero: {
    label: "Contabilidad y gestión empresarial",
    title: "Que la jornada acabe al cerrar",
    subtitle:
      "Cierras el negocio y aún te toca emitir facturas, ordenar las de proveedores, cuadrar el banco y reunir las cifras de impuestos.",
    demo: "Explora el negocio de ejemplo",
    start: "Consulta cómo empezar",
  },
  launcher: {
    hint: "Toca una app para ir a ella",
  },
  workflow: {
    title: "De la venta a las cuentas",
    intro:
      "Todas las apps del lanzador de arriba, ordenadas por el trabajo que hacen. Las muestras usan las pantallas reales con datos de un taller de muebles ficticio.",
    sample: "Datos de ejemplo · Solo lectura",
  },
  features: {
    contracts: {
      title: "No pierdas un plazo de preaviso",
      subline:
        "Contratos con clientes y proveedores, con fecha de vencimiento, plazo de preaviso y coste mensual.",
      body: "Abre el contrato desde la lista cuando toque renovarlo o cancelarlo.",
      cta: "Ver los contratos",
    },
    payroll: {
      title: "Consulta las nóminas pendientes de pago",
      subline:
        "Las nóminas importadas muestran el importe neto y el saldo pendiente.",
      body: "Revisa cada nómina y registra los pagos a medida que se efectúan.",
      cta: "Ver las nóminas",
    },
    invoices: {
      title: "Identifica los cobros pendientes",
      subline:
        "Emite facturas y comprueba qué clientes todavía tienen un saldo pendiente.",
      body: "Convierte un presupuesto en factura y registra los pagos a medida que llegan. En el listado tienes el importe pendiente y el vencimiento de cada factura.",
      cta: "Ver facturas pendientes",
    },
    bills: {
      title: "Controla lo que queda por pagar",
      subline:
        "Consulta las facturas, sus vencimientos y el saldo pendiente en la misma lista.",
      body: "Registra la factura del proveedor y apruébala antes de contabilizarla. Antes de hacer una transferencia puedes comprobar cuánto queda por pagar.",
      cta: "Consultar saldos de proveedores",
    },
    bank: {
      title: "Cuadra el banco con las facturas",
      subline:
        "Vincula los movimientos del banco con las facturas de clientes y proveedores.",
      body: "Importa un extracto o sincroniza los movimientos de un banco compatible. Comprueba los documentos de cada coincidencia sugerida antes de confirmarla.",
      cta: "Revisar movimientos de ejemplo",
    },
    reports: {
      title: "Mira cuánto ganó tu negocio",
      subline:
        "Consulta los ingresos, gastos y resultados del periodo que elijas.",
      body: "Los informes se generan a partir de tus asientos contabilizados. Para el cierre mensual puedes consultar el balance o el informe de IVA.",
      cta: "Consultar pérdidas y ganancias",
    },
    crm: {
      title: "Retoma cada conversación a tiempo",
      subline:
        "Comprueba qué ventas están en marcha y cuándo conviene volver a contactar.",
      body: "Anota lo que busca el cliente y actualiza la fase de la negociación. Cuando llegue el momento, prepara el presupuesto desde la propia oportunidad.",
      cta: "Revisar ventas en curso",
    },
    pos: {
      title: "Ten cada venta localizada",
      subline: "Registra artículos, cobra y consulta las ventas terminadas.",
      body: "Abre una sesión de caja y añade los artículos al pedido. Después del cobro puedes encontrar la venta en el historial por el número de recibo.",
      cta: "Ver ventas completadas",
    },
    projects: {
      title: "Mira a dónde van las horas",
      subline:
        "Cada tarea muestra quién trabaja en ella, la fecha límite y las horas registradas frente a lo previsto.",
      body: "Planifica el trabajo en un tablero de tareas y apunta el tiempo sobre la marcha. Al terminar el encargo, factura las horas directamente desde el proyecto.",
      cta: "Ver la lista de tareas",
    },
    employees: {
      title: "Todo tu equipo en una lista",
      subline:
        "Puesto, departamento y tipo de contrato de cada persona que trabaja contigo.",
      body: "Da de alta al personal, agrúpalo por departamento y aprueba las solicitudes de vacaciones. Solo tiene acceso quien de verdad lo necesita.",
      cta: "Ver la lista del equipo",
    },
    salesOrders: {
      title: "Vendido pero sin facturar",
      subline:
        "Cada pedido muestra la fecha de entrega y si ya está facturado.",
      body: "Convierte un presupuesto aceptado en pedido, entrégalo y factura lo que ha salido. Ninguna entrega se queda sin factura.",
      cta: "Ver pedidos abiertos",
    },
    contacts: {
      title: "Cada cliente y proveedor, una sola vez",
      subline: "Una lista con dirección, NIF, plazo de pago y datos bancarios.",
      body: "Clientes y proveedores comparten la misma lista, así que las facturas de venta y de compra usan siempre los mismos datos. Filtra por tipo para ver solo una parte.",
      cta: "Ver la lista de contactos",
    },
    purchasing: {
      title: "Pide a proveedores y sigue la entrega",
      subline:
        "Cada pedido de compra muestra el proveedor, el importe y cuándo llega la mercancía.",
      body: "Envía el pedido, registra la entrada cuando llegue y asocia la factura del proveedor. De un vistazo ves lo que sigue en camino.",
      cta: "Ver pedidos de compra",
    },
    expenses: {
      title: "Entran los tiques, sale el reembolso",
      subline:
        "El equipo entrega tiques, tú los apruebas y la contabilidad y el pago siguen solos.",
      body: "Un empleado agrupa sus tiques en una nota de gastos. Tú la apruebas o la rechazas, la contabilizas y la marcas como reembolsada.",
      cta: "Ver notas de gastos",
    },
    tax: {
      title: "La declaración de IVA, ya sumada",
      subline:
        "IVA repercutido, IVA soportado y lo que debes, a partir de tus asientos.",
      body: "Elige el periodo y las cifras ya están. Los países con perfil propio tienen el modelo oficial; el resto, un resumen claro por tipo.",
      cta: "Revisar las cifras de IVA",
    },
    products: {
      title: "Una sola lista de precios",
      subline:
        "Productos, servicios y precios, los mismos en facturas y en caja.",
      body: "Fija el precio una vez y aparece en presupuestos, facturas y en el mostrador. Servicios como el montaje se facturan por horas.",
      cta: "Ver los productos",
    },
    inventory: {
      title: "Mira lo que queda antes de prometer",
      subline:
        "En stock, reservado, pedido y disponible para cada artículo, con aviso de stock bajo.",
      body: "El stock se mueve al recibir, vender o trasladar mercancía. Los artículos por debajo del punto de pedido saltan a la vista.",
      cta: "Ver existencias",
    },
    documents: {
      title: "Cada papel junto a su registro",
      subline:
        "Pedidos firmados, albaranes y facturas de proveedor, archivados con el registro al que pertenecen.",
      body: "Adjunta un archivo a un pedido, una factura o un contacto y encuéntralo después en una sola lista. Si tu gestor pide algo, filtra por tipo de registro.",
      cta: "Ver la lista de archivos",
    },
    notifications: {
      title: "Avisos antes de que venza el plazo",
      subline:
        "Una nota antes de que termine un contrato con un cliente o empiece el preaviso.",
      body: "Las notificaciones reúnen lo que necesita tu atención, con las no leídas arriba. Decides a tiempo y no cuando ya es tarde.",
      cta: "Ver las notificaciones",
    },
    newsletter: {
      title: "¿Quién recibe tus correos?",
      subline: "Consulta quién se ha suscrito al boletín de tu empresa.",
      body: "Antes de preparar una campaña, revisa cuántas personas la recibirán y en qué idioma.",
      cta: "Ver la lista de destinatarios",
    },
    support: {
      title: "Ayuda cuando te atascas",
      subline:
        "Pregunta a nuestro equipo y sigue el ticket hasta que quede resuelto.",
      body: "Cada pregunta se convierte en un ticket con todo su historial. Ves al momento cuando una respuesta te espera.",
      cta: "Ver la lista de tickets",
    },
    settings: {
      title: "Los datos de tu empresa, en un sitio",
      subline:
        "Nombre, NIF-IVA, país, moneda y contacto que usan tus documentos.",
      body: "Rellena el perfil de empresa una vez y cada factura e informe lo usará. Los miembros del equipo y los campos propios están en la misma app.",
      cta: "Ver el perfil de empresa",
    },
    chat: {
      title: "Pregunta en vez de hacer clic",
      subline:
        "Pregunta con tus palabras y la IA ejecuta la herramienta adecuada por ti.",
      body: "Aquí alguien pregunta qué facturas siguen pendientes y recibe la lista real de facturas. Elige modelos convencionales, abiertos o sin censura, con los límites que quieras.",
      cta: "Ver el chat",
    },
  },
  groups: {
    sell: {
      label: "Ventas",
      title: "Cierra el encargo y cobra",
      intro:
        "Sigue cada oportunidad, ten a todos los clientes en una sola lista de contactos y convierte los pedidos entregados en facturas.",
    },
    buy: {
      label: "Compras",
      title: "Pide, recibe, paga",
      intro:
        "Envía pedidos a tus proveedores, registra sus facturas y reembolsa los tiques que te entrega tu equipo.",
    },
    books: {
      label: "Dinero y contabilidad",
      title: "Cifras listas para Hacienda",
      intro:
        "Concilia los movimientos del banco con facturas, consulta la cuenta de resultados y revisa el IVA con los mismos asientos.",
    },
    shop: {
      label: "Tienda y almacén",
      title: "Caja y existencias que cuadran",
      intro:
        "Cobra en el mostrador, mantén una única lista de productos para tienda y facturas y mira qué queda en el almacén.",
    },
    team: {
      label: "Equipo y proyectos",
      title: "Organiza el trabajo, informa al equipo",
      intro:
        "Tareas y horas por proyecto, fichas del personal con vacaciones, todos los documentos adjuntos y las consultas de clientes pendientes.",
    },
    workspace: {
      label: "Siempre a mano",
      title: "Chat y ajustes incluidos",
      intro:
        "Pregunta a un modelo de IA cuando te atasques y gestiona perfil, acceso y facturación en un solo sitio.",
    },
  },
  coverage: {
    title: "Disponibilidad según el país",
    tax: {
      title: "Perfiles fiscales locales",
      body: "Hay perfiles con reglas de IVA y formatos de informes propios para {{countries}}. Para los demás países se usa un perfil general.",
    },
    einvoice: {
      title: "Facturas electrónicas",
      body: "Descarga archivos XML en formato Peppol o XRechnung. Puedes probar el envío de Peppol de forma local. Para entregar una factura real por su red necesitas un proveedor activo.",
    },
    banks: {
      title: "Conexión con el banco",
      body: "Enable Banking muestra los bancos disponibles según el país y el tipo de cuenta. Busca tu cuenta particular o de empresa en el menú de conexión. Si no está disponible, importa un extracto.",
    },
  },
  start: {
    title: "Prepara el sistema de tu negocio",
    intro:
      "Puedes instalar el programa en tu propio servidor. Si también quieres usar el chat y las herramientas de IA de unbottled.ai, consulta sus planes de créditos aparte.",
    selfHostTitle: "Software en tu servidor",
    selfHostBody:
      "La instalación en tu servidor no tiene coste de licencia. El alojamiento y los servicios externos que conectes pueden tener su propio coste.",
    selfHostCta: "Consultar la guía de instalación",
    plansTitle: "Planes de IA opcionales",
    plansBody:
      "El plan de IA {{plan}} cuesta {{price}} al mes. En la página de precios puedes consultar los créditos y las formas de facturación.",
    plansCta: "Comparar planes de IA",
  },
  help: {
    title: "¿Dudas sobre la instalación?",
    body: "Cuéntanos en qué país trabajas y qué facturas, extractos o informes necesitas gestionar.",
  },
  sample: {
    account: "Cuenta de empresa",
    sales: "Venta de muebles",
    materials: "Materiales y suministros",
    stage: "Presupuesto enviado",
    opportunity: "Muebles de comedor",
    terminal: "Caja de la tienda",
    project: "Showroom Casa Riva",
    taskTable: "Fabricar la mesa de roble",
    taskDelivery: "Entregar y montar",
    carpenter: "Carpintero",
    shopAssistant: "Dependienta",
    workshop: "Taller",
    shop: "Tienda",
    expenseTrip: "Feria de la madera, tren y hotel",
    expenseSupplies: "Cola y papel de lija",
    productTable: "Mesa de comedor de roble",
    productBench: "Banco de roble",
    unitPiece: "unidad",
    unitHour: "hora",
    stockBoards: "Tablas de roble, 27 mm",
    warehouse: "Almacén del taller",
    documentSigned: "Firmado por el cliente",
    documentDelivery: "Albarán adjunto",
    notifyEndingTitle: "El contrato de servicio con Casa Riva termina pronto",
    notifyEndingBody: "Vence el 31 de enero. Renuévalo o déjalo terminar.",
    notifyNoticeTitle: "Empieza el preaviso de Atelier Nora",
    notifyNoticeBody:
      "Cancélalo antes del 15 de enero si no quieres que se renueve.",
    ticketTitle: "¿Cómo añado un segundo almacén?",
    ticketReply:
      "Abre Inventario, luego Ajustes y Almacenes, y añade allí el nuevo.",
    chatQuestion: "¿Qué facturas de clientes siguen pendientes?",
  },
};
