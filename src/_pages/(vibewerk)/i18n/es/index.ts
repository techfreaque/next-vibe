import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title:
      "{{name}}: un programa para toda la empresa. Lo que falte, lo crea la IA.",
    description:
      "{{count}} apps para facturas, compras, almacén, proyectos y personal. ¿Necesita otra? Descríbala en una frase y la IA la crea. Un precio para todo el equipo.",
    category: "Software para empresas y administraciones públicas",
  },
  nav: {
    label: "Menú principal",
    apps: "Apps",
    industries: "Sectores",
    prices: "Precios",
    contact: "Pedir presupuesto",
    /** The same on a phone, where the whole menu shares one line: 9 letters at most. */
    contactShort: "Consultar",
    home: "Inicio",
    toContent: "Ir al contenido",
    account: "Su cuenta",
  },
  hero: {
    title: "Salga del trabajo\ncon la mesa despejada.",
    text: "Vibewerk es un solo programa para toda la empresa: facturas, horas, almacén, personal. Venga, coja una nota.",
    action: "Pedir presupuesto",
    price: "Un precio para todo el equipo, no por persona",
  },
  /** An evening at the sample company. Each note opens the real app. */
  desk: {
    left: "Quedan {{count}} notas.",
    lastOne: "Queda una.",
    clear: "Eso era todo.",
    evening: "Hora de irse a casa.",
    again: "Volver a poner las notas",
    back: "Dejar la nota otra vez",
    /** The button that ends a finished job, and the note with it. */
    away: "Quitar la nota",
    yours: "¿Y en su mesa qué hay?",
    write: "Escríbalo aquí.",
    send: "Pedir presupuesto para esto",
    /** What lies on the desk of each company, the easiest first. */
    companies: {
      /** The evening on the start page. It is the trade company too. */
      start: {
        sample:
          "Una tarde en Electricidad Robledal, 12 personas. Datos de ejemplo.",
        notes: {
          reminder: {
            text: "La consulta Valcárcel sigue sin pagar.",
            done: "Recordatorio enviado.",
          },
          payment: {
            text: "La Farola Azul ha pagado. Pero ¿qué factura?",
            done: "Cobro asignado.",
          },
          cable: {
            text: "Casi no queda cable.",
            done: "Pedido preparado. Solo falta enviarlo.",
          },
          leave: {
            text: "Lucía quiere días libres.",
            done: "Lucía ya tiene respuesta.",
          },
        },
      },
      trade: {
        sample:
          "Una tarde en Electricidad Robledal, 12 personas. Datos de ejemplo.",
        notes: {
          signOff: {
            text: "El hotel ha dado el visto bueno al pasillo.",
            done: "Recepción de la obra anotada.",
          },
          extra: {
            text: "Nieves Barrios quiere otro punto de carga.",
            done: "Presupuesto adicional enviado.",
          },
          hours: {
            text: "Hay 15 horas que no están en ninguna factura.",
            done: "El borrador de la factura está listo.",
          },
          quoteToInvoice: {
            text: "Los cargadores de Valdemira funcionan. Sin facturar.",
            done: "Factura enviada.",
          },
        },
      },
      townHall: {
        sample:
          "Una tarde en el Ayuntamiento de Villaserena, 12 personas. Datos de ejemplo.",
        notes: {
          quoteToInvoice: {
            text: "La banda ya hizo su fiesta. Nadie la ha facturado.",
            done: "Factura enviada.",
          },
          payment: {
            text: "La Farola Azul ha pagado. Pero ¿de qué es?",
            done: "Cobro asignado.",
          },
          cable: {
            text: "Casi no queda sal para las calles.",
            done: "Pedido preparado. Solo falta enviarlo.",
          },
          key: {
            text: "La banda aún tiene la llave del salón.",
            done: "La llave ya está en su gancho.",
          },
        },
      },
      office: {
        sample:
          "Una tarde en Estudio Cernícalo, 12 personas. Datos de ejemplo.",
        notes: {
          reminder: {
            text: "La consulta Valcárcel sigue sin pagar.",
            done: "Recordatorio enviado.",
          },
          quoteToInvoice: {
            text: "El levantamiento está hecho. Falta facturarlo.",
            done: "Factura enviada.",
          },
          cable: {
            text: "Casi no queda papel.",
            done: "Pedido preparado. Solo falta enviarlo.",
          },
          cancel: {
            text: "O se da de baja el teléfono ya, o es otro año.",
            done: "Baja anotada. Falta mandar la carta.",
          },
        },
      },
      security: {
        sample:
          "Una tarde en Lobato Ciberseguridad, 12 personas. Datos de ejemplo.",
        notes: {
          quoteToInvoice: {
            text: "La auditoría de Valdemira está lista. Sin facturar.",
            done: "Factura enviada.",
          },
          payment: {
            text: "La Farola Azul ha pagado. Pero ¿qué factura?",
            done: "Cobro asignado.",
          },
          cable: {
            text: "Casi no queda cable de red.",
            done: "Pedido preparado. Solo falta enviarlo.",
          },
          finding: {
            text: "Las cuentas de administrador viejas siguen activas.",
            done: "Recordatorio enviado a Álvaro Cid.",
          },
        },
      },
    },
  },
  wall: {
    title: "{{count}} apps listas para usar.\nLa siguiente es la suya.",
    text: "Todas entran en el precio. Desactive las que no necesite.",
    yours: { name: "Su app", question: "¿Qué le falta?" },
  },
  day: {
    letter: "Este es el recordatorio:",
    approve: "Está bien, enviar",
    decline: "No, no lo envíe",
  },
  jobs: {
    names: {
      money: "Dinero",
      customers: "Clientes",
      stock: "Almacén y compras",
      people: "Personal",
      projects: "Proyectos y oficina",
    },
    all: "Ver las {{count}} apps",
  },
  sample: {
    note: "Datos de ejemplo",
    scheduleQuestion: "¿Qué hace usted cada día sin que nadie se lo pida?",
    scheduleAnswer:
      "Cada mañana a las 7 repaso sus tareas pendientes. La revisión de hoy ha ido bien.",
    schedule: "Tareas pendientes por la mañana",
    contractQuestion:
      "¿Hasta cuándo se puede dar de baja el contrato de teléfono?",
    contractAnswer: "Hasta el {{date}}. Después se renueva.",
    invoiceQuestion: "¿Qué facturas siguen sin cobrar?",
    invoiceAnswer:
      "Hay una vencida: {{invoice}}, {{customer}}, {{amount}}. Las demás aún están en plazo.",
  },
  yours: {
    get: "La IA lo construye",
  },
  talk: {
    message:
      "{{customer}} todavía no ha pagado. Envíele un recordatorio amable.",
    confirmed: "Recordatorio enviado a {{customer}}, con la factura adjunta.",
    again: "Probar otra vez",
    reminder:
      "Buenos días:\n\nNuestra factura {{invoice}} por {{amount}} venció el {{due}}. Seguramente se les ha pasado. ¿Podrían abonarla antes del {{until}}?\n\nUn cordial saludo\n{{company}}",
    denied: "De acuerdo, no he enviado nada.",
    finding: {
      message: "Recuerde a {{name}} lo de las cuentas de administrador.",
      letter:
        "Hola, {{name}}:\n\nDel informe de auditoría queda una cosa pendiente: {{task}}. El plazo es el {{due}}. ¿Podrá tenerlo para entonces?",
      confirmed: "Recordatorio enviado a {{name}}.",
    },
  },
  tools: {
    tag: "Ejemplo",
    save: "Guardar",
    note: "Pruébelo. Lo que escriba desaparece al recargar la página.",
    added: "Guardado. Ya está en la lista.",
    pickDay: "Elija un día",
    saved: "Guardado.",
    failed: "No ha funcionado.",
    keys: {
      list: "Llaves prestadas",
      until: "devolver el {{date}}",
      paid: "{{amount}} de fianza",
      entries: {
        first: { key: "Ayuntamiento, puerta lateral" },
        second: { key: "Sala de jóvenes", holder: "Banda de música" },
      },
      title: "Apuntar una llave",
      key: "Llave",
      holder: "Quién la tiene",
      back: "Devolución",
      deposit: "Fianza",
      sample: { key: "Polideportivo", holder: "Club deportivo" },
    },
    siteReport: {
      list: "Partes de esta semana",
      worked: "{{hours}} horas",
      missing: "falta todavía: {{what}}",
      entries: {
        first: {
          site: "Hostal La Farola Azul",
          material: "6 enchufes",
          open: "dos marcos",
        },
        second: {
          site: "Automóviles Valdemira",
          material: "8 luminarias LED",
          open: "la recepción",
        },
      },
      title: "Parte diario",
      site: "Obra",
      hours: "Horas",
      material: "Material instalado",
      open: "Falta todavía",
      sample: {
        site: "Familia Barrios",
        material: "12 m de cable",
        open: "la tapa",
      },
    },
    calls: {
      list: "Llamadas pendientes",
      returns: "Llama {{name}}",
      until: "antes del {{date}}",
      entries: {
        first: { about: "Duda sobre una factura" },
        second: { about: "Quiere cambiar una cita" },
      },
      title: "Apuntar una llamada",
      caller: "Quién ha llamado",
      about: "Por qué",
      who: "Quién devuelve la llamada",
      due: "Llamar antes del",
      sample: { about: "Quiere un presupuesto" },
    },
    snags: {
      list: "Remates antes de la entrega",
      until: "antes del {{date}}",
      entries: {
        first: { room: "Cocina", what: "Tapa del interruptor" },
        second: { room: "Sótano", what: "Rótulos en el cuadro eléctrico" },
      },
      title: "Apuntar un remate",
      room: "Estancia",
      what: "Qué falta",
      who: "Quién lo arregla",
      due: "Listo para",
      sample: { room: "Pasillo de arriba", what: "Detector de humo" },
    },
    weakness: {
      list: "Vulnerabilidades abiertas",
      until: "corregir antes del {{date}}",
      entries: {
        first: {
          system: "Servicio de directorio",
          what: "Cuentas de administrador antiguas",
        },
        second: {
          system: "Servidor web",
          what: "Certificado a punto de caducar",
        },
      },
      title: "Apuntar una vulnerabilidad",
      system: "Sistema",
      severity: "Gravedad",
      what: "Descripción",
      due: "Corregir antes del",
      levels: { high: "Alta", medium: "Media", low: "Baja" },
      sample: { system: "Servidor de correo", what: "Puerto abierto" },
    },
  },
  /** For the one who runs the servers. */
  technology: {
    metaTitle: "La tecnología de {{name}}",
    title: "Para su equipo informático.",
    text: "Qué funciona dónde, qué sale de su empresa y cómo puede irse.",
    source: "Ver el código fuente en GitHub",
    drawing: {
      server: "Su servidor",
      stays: {
        database: "La base de datos: cada apunte, cada cliente",
        files: "Todos los archivos y justificantes",
        access: "Accesos, permisos y aprobaciones",
      },
      asks: "Solo si usa la IA",
      provider: "Proveedor de IA",
      gets: "Para responder, recibe:",
      leaves: {
        question: "Su pregunta",
        read: "Lo que la IA consulta en sus apps",
      },
    },
    items: {
      server: {
        title: "Servidor",
        text: "Cada empresa tiene su propio servidor con su propia base de datos. El programa funciona ahí en Docker con PostgreSQL. Lo alojamos nosotros en Alemania o usa usted el suyo.",
      },
      models: {
        title: "Qué le llega a la IA",
        text: "Los modelos funcionan en sus proveedores. Un proveedor ve la pregunta y lo que la IA consulta para responderla. Usted elige qué modelos se permiten.",
      },
      rights: {
        title: "Permisos",
        text: "Usted decide quién puede hacer qué. La IA nunca puede hacer más que la persona que le pregunta.",
      },
      ask: {
        title: "Aprobaciones",
        text: "Acción por acción, usted decide si la IA tiene que preguntar antes.",
      },
      budgets: {
        title: "Presupuestos de gasto",
        text: "Fije un límite por día, semana o mes: uno para todos o uno para cada persona.",
      },
      export: {
        title: "Otros programas",
        text: "Todo lo que se puede hacer en el programa, otro software puede hacerlo a través de su API. Su tienda online puede crear pedidos, por ejemplo. Esa conexión la montamos en sus horas de puesta en marcha.",
      },
      exit: {
        title: "Si se va",
        text: "Se lleva la base de datos y todos los archivos. El código fuente es abierto (GPL-3.0 para el núcleo, MIT para el resto) y se llama next-vibe. Con esas dos cosas puede seguir usando el sistema sin nosotros.",
      },
      contract: {
        title: "Tratamiento de datos",
        text: "Antes de recibir ningún dato suyo, firmamos con usted un contrato de encargo de tratamiento.",
      },
    },
  },
  duties: {
    title: "{{country}}: qué funciona y qué todavía no.",
    general: "Impuestos, factura electrónica\ny traspaso de datos.",
    states: { full: "Funciona", partly: "En parte" },
    /** Under the title: which country the answers are for. */
    country: {
      own: "Así están las cosas hoy. País: {{country}}.",
      general:
        "Las normas fiscales de su país aún no están incluidas. Esto es lo que ya funciona hoy.",
      other:
        "{{country}}: sus normas fiscales aún no están incluidas. Lo que ve aquí vale para {{shown}}.",
      open: "Elija su país arriba para ver qué funciona allí.",
      list: "Incluido hasta ahora: {{countries}}.",
    },
    items: {
      eInvoice: {
        DE: {
          title: "Factura electrónica",
          text: "Envía e importa ZUGFeRD y XRechnung. Lo único que falta es el envío por Peppol.",
        },
        AT: {
          title: "Factura electrónica",
          text: "Crea e importa archivos ZUGFeRD y Peppol. Por ahora, los archivos los hace llegar usted.",
        },
        SK: {
          title: "eFaktúra",
          text: "En Eslovaquia es obligatoria desde el {{from}}. {{name}} escribe y lee el archivo. Lo tiene que entregar un servicio certificado.",
        },
        XX: {
          title: "Factura electrónica",
          text: "Crea e importa archivos Factur-X y Peppol. Si su país tiene plataforma propia, la factura la comunica usted allí.",
        },
        PL: {
          title: "Factura electrónica",
          text: "Crea e importa archivos Factur-X y Peppol. {{name}} todavía no comunica con KSeF.",
        },
        IT: {
          title: "Factura electrónica",
          text: "Crea e importa archivos Factur-X y Peppol. {{name}} todavía no envía a SdI.",
        },
        GLOBAL: {
          title: "Factura electrónica",
          text: "Crea e importa archivos Factur-X y Peppol. Por ahora, los archivos los hace llegar usted.",
        },
      },
      books: {
        DE_HGB: {
          title: "DATEV",
          text: "Su asesoría recibe apuntes y justificantes en formato DATEV, para SKR03 o SKR04. Sus asientos de cierre vuelven como archivo.",
        },
        AT_UGB: {
          title: "Contabilidad",
          text: "Cuentas, balance y cuenta de resultados siguen el UGB austriaco. Su asesoría recibe el libro mayor en CSV, no en formato BMD.",
        },
        SK_MUJ: {
          title: "Contabilidad",
          text: "Incluye el plan contable eslovaco y el cierre del año para pequeñas empresas. El primero, repáselo con su asesoría.",
        },
        IFRS: {
          title: "Contabilidad",
          text: "Empieza con un plan de cuentas general y lo adapta a su gusto. El plan oficial de su país aún no está incluido.",
        },
        GLOBAL: {
          title: "Contabilidad",
          text: "Empieza con un plan de cuentas general y lo adapta a su gusto. Hay planes nacionales para: {{countries}}.",
        },
      },
      vat: {
        DE_USTVA: {
          title: "ELSTER",
          text: "{{name}} calcula su declaración alemana de IVA y le da el archivo para Mein ELSTER. La presentación la hace usted allí.",
        },
        AT_UVA: {
          title: "Declaración de IVA (UVA)",
          text: "{{name}} calcula cada casilla del formulario U30. Las cifras las escribe usted en FinanzOnline.",
        },
        SK_DPH: {
          title: "Declaración de IVA (DPH)",
          text: "{{name}} calcula su declaración de IVA línea por línea. La declaración de control sale como archivo. Ambas las presenta usted.",
        },
        GENERIC: {
          title: "Declaración de IVA",
          text: "Usted introduce sus tipos de IVA y {{name}} suma el impuesto. Las cifras las copia usted en su declaración.",
        },
      },
      audit: {
        GDPDU: {
          title: "GoBD",
          text: "Una factura emitida ya no la puede cambiar nadie. Para una inspección, exporta un año entero. No tenemos certificado de auditoría.",
        },
        NONE: {
          title: "Inspección fiscal",
          text: "Una factura emitida ya no la puede cambiar nadie. Para una inspección, entrega el libro mayor en CSV, no en el formato propio de Hacienda.",
        },
      },
      people: {
        RATES: {
          title: "Nóminas y desplazamientos",
          text: "Su asesoría calcula las nóminas y usted las importa. {{name}} conoce la dieta y el precio por kilómetro de su país.",
        },
        NO_RATES: {
          title: "Nóminas y desplazamientos",
          text: "Su asesoría calcula las nóminas y usted las importa. En los viajes, apunta lo que ha gastado de verdad.",
        },
      },
      move: {
        DE: {
          title: "Traspaso de datos",
          text: "Clientes, proveedores y productos pasan desde lexoffice, sevdesk o Excel. Ve cada fila antes de guardar nada.",
        },
        AT: {
          title: "Traspaso de datos",
          text: "Clientes, proveedores y productos pasan desde sevdesk o Excel. Ve cada fila antes de guardar nada.",
        },
        SK: {
          title: "Traspaso de datos",
          text: "Clientes y productos pasan desde Excel, y las facturas de proveedores desde POHODA. Ve cada fila antes de guardar nada.",
        },
        XX: {
          title: "Traspaso de datos",
          text: "Clientes, proveedores y productos pasan desde una lista en Excel o CSV. Ve cada fila antes de guardar nada.",
        },
      },
    },
    /** Goes on behind the text about wages and travel. */
    holidays: {
      KNOWN: "Los festivos ya están incluidos.",
      NONE: "Los festivos los introduce usted.",
    },
  },
  wish: {
    /** What people ask for. Each part in brackets becomes a field, in this order. */
    examples: {
      siteReport: {
        sentence:
          "Cada tarde quiero que mi equipo apunte [dónde ha estado], [cuánto tiempo] y [qué ha instalado].",
        question: "¿Deberían apuntar también lo que queda por hacer?",
      },
      snags: {
        sentence:
          "Antes de entregar quiero todos los remates en una lista: [en qué estancia], [qué falta] y [quién lo arregla].",
        question: "¿Debe tener cada uno una fecha?",
      },
      keys: {
        sentence:
          "Quiero saber [qué llave] está fuera, [quién la tiene] y [cuándo la devuelve].",
        question: "¿Apunto también la fianza?",
      },
      calls: {
        sentence:
          "De cada llamada quiero saber [quién era], [de qué se trataba] y [quién devuelve la llamada].",
        question: "¿Añado una fecha límite para llamar?",
      },
      weakness: {
        sentence:
          "De cada vulnerabilidad quiero saber [qué sistema], [qué gravedad tiene] y [qué falla exactamente].",
        question: "¿Le pongo un plazo a cada una?",
      },
    },
    title: "Una frase.\nUna app más.",
    text: "Escriba lo que le falta. La IA lo construye. Usted lo prueba.",
    asks: "La IA tiene una pregunta",
    yes: "Sí",
    no: "No",
    added: "Añadido.",
    left: "Vale, se queda fuera.",
    sample: "Ejemplo ya preparado",
    own: "Escriba el suyo",
    how: "La puesta en marcha incluye {{hours}} horas para esto. Después son {{price}} por hora, y solo si usted las pide.",
  },
  job: {
    title: "Se escribe una vez.",
    text: "Automóviles Valdemira acepta el presupuesto. El presupuesto pasa a pedido y el pedido a factura. Cuando llega el dinero, usted sube el archivo del banco y el programa ya sabe de qué era.",
    label: "Un trabajo, del presupuesto al cobro",
    steps: {
      quote: "Presupuesto",
      order: "Pedido",
      invoice: "Factura",
      bank: "Cobro",
    },
    /** Where the sale stands, above each of the four screens. */
    state: {
      accepted: "Aceptado",
      toInvoice: "Entregado, sin facturar",
      invoiced: "Entregado y facturado",
      noInvoice: "Nadie la ha hecho todavía",
      sent: "{{number}} está enviada",
      noMoney: "Primero va la factura",
      arrived: "El dinero ha llegado. ¿Lo asignamos?",
      matched: "Cobrada y asignada",
    },
    open: "Envíe la factura usted mismo",
    openBank: "Asigne el cobro usted mismo",
    see: "Abrir la factura",
    sent: "Factura enviada.",
    next: "Verlo en la página",
  },
  cost: {
    amount: "al mes.\nPara todo el equipo.",
    text: "Más {{setup}}, una sola vez, por la puesta en marcha. La IA se paga según el uso: un equipo de {{people}} personas puede gastar de {{low}} a {{high}} al mes, nunca más que su límite. Precios sin IVA. Se cancela cuando quiera y termina con el mes.",
    ai: "Más la IA según el uso, nunca más que su límite. Un equipo de {{people}} personas puede gastar de {{low}} a {{high}} al mes.",
    term: "Cancele cuando quiera, a fin de mes",
    exit: {
      server: {
        title: "Su propio servidor",
        text: "Su empresa tiene su propio servidor y su propia base de datos. Los datos son suyos.",
      },
      word: {
        title: "La última palabra es suya",
        text: "Usted decide qué tiene que preguntarle antes la IA. Y nunca enseña a nadie lo que no le corresponde ver.",
      },
      source: {
        title: "El código fuente es abierto",
        text: "Si algún día cerramos, su programa sigue funcionando. Cualquier empresa informática puede encargarse.",
      },
    },
    includes: {
      install: {
        title: "Su propio sistema",
        text: "Montado y listo, en nuestro servidor o en el suyo.",
      },
      access: {
        title: "Accesos para su equipo",
        text: "Cada persona entra con lo suyo y solo ve lo que le toca.",
      },
      hours: {
        title: "{{hours}} horas de nuestro trabajo",
        text: "Para pasar sus datos, por ejemplo, o crear su primera app. Después son {{price}} por hora sin IVA, y solo si usted las pide.",
      },
    },
    all: "Ver todos los precios",
  },
  prices: {
    metaTitle: "Precios de {{name}}",
    text: "Tres personas o treinta, una app o las {{count}}: el mismo precio.",
    start: "{{price}} para empezar.\nEsto es lo que incluye:",
    terms:
      "Sin IVA, en nuestro servidor. Se cancela cuando quiera y termina con el mes.",
    perMonthNet: "al mes, sin IVA",
    cloud: {
      name: "En nuestro servidor",
      text: "Un servidor solo para su empresa. Lo montamos con usted en persona. Alojamiento, actualizaciones y mantenimiento incluidos.",
    },
    server: {
      name: "En su servidor",
      text: "Todo funciona en sus instalaciones. Nosotros lo instalamos y lo mantenemos. Al proveedor del modelo solo llega lo que la IA necesita para responder.",
      cta: "Pedir presupuesto",
      enquiry: "Queremos tener {{name}} en nuestro propio servidor.",
    },
    self: {
      text: "¿Tiene gente de informática? El software de {{name}} es abierto: también pueden instalarlo y llevarlo por su cuenta, gratis.",
      cta: "Más sobre la tecnología",
    },
    setup: "Puesta en marcha, una vez",
    safety: {
      title: "¿Y si …",
      items: {
        backup: {
          title: "se cae el servidor?",
          text: "Si es el nuestro, lo volvemos a poner en marcha sin coste adicional. Sus datos vuelven desde la copia de seguridad. En el presupuesto consta cada cuánto la hacemos y dónde la guardamos. Antes de empezar, restauramos una para demostrar que funciona.",
        },
        help: {
          title: "algo no funciona?",
          text: "Escríbanos un correo y lo resolvemos. No tenemos atención telefónica.",
        },
        leave: {
          title: "quiero irme?",
          text: "Mándenos un correo y termina con el mes. ¿Quiere sus datos? Los recibe todos: la base de datos y todos los archivos. Guardamos una copia 90 días y después la borramos.",
        },
        gone: {
          title: "{{name}} cierra?",
          text: "El código fuente es abierto y los datos son suyos. Cualquier empresa informática puede mantener su programa.",
        },
      },
    },
    detailsTitle: "¿Algo más sobre el precio?",
    details: {
      usage: {
        title: "¿Cuánto cuesta la IA?",
        text: "Pongamos que {{people}} personas le hacen {{questions}} preguntas al día cada una, {{days}} días laborables al mes. Con {{small}} salen unos {{low}} al mes. Con {{large}}, unos {{high}}. Ambos sin IVA, y nunca más que el límite que usted fije.",
      },
      pay: {
        title: "¿Cómo se paga?",
        text: "Facturamos cada mes. Paga por transferencia o con tarjeta. El primer mes empieza el día en que su sistema está listo.",
      },
      who: {
        title: "¿Quién puede contratarlo?",
        text: "Empresas y administraciones públicas. No vendemos a particulares.",
      },
    },
  },
  contact: {
    /** What the page was about decides what it asks at the end. */
    about: {
      desk: {
        title: "¿Qué le queda en la mesa?",
        text: "Con una frase basta. Le contestamos como muy tarde el siguiente día laborable.",
      },
      prices: {
        title: "¿Qué necesita?",
        text: "Con una frase basta. Le contestamos como muy tarde el siguiente día laborable.",
      },
      technology: {
        title: "¿Le queda alguna duda?",
        text: "Pregúntenos, o pase esto antes a su equipo informático. Contestamos como muy tarde el siguiente día laborable.",
      },
    },
    direct: "¿Prefiere el correo?",
    reads:
      "Su consulta la leen el propietario y Thea, nuestra asistente de IA.",
    plain: "Me interesa {{name}}. Por favor, contacten conmigo.",
    fields: {
      message: "Su frase (opcional)",
      name: "Su nombre",
      email: "Su correo electrónico",
    },
    problems: {
      message: "El texto es demasiado largo. Acórtelo, por favor.",
      name: "Díganos su nombre, por favor.",
      email: "Escriba un correo válido para que podamos contestarle.",
    },
    send: "Enviar consulta",
    failed:
      "Su consulta no ha llegado. Inténtelo de nuevo o escriba a la dirección del aviso legal.",
    sent: {
      title: "Gracias. Ya la tenemos.",
      text: "Le escribimos como muy tarde el siguiente día laborable.",
    },
  },
  footer: {
    imprint: "Aviso legal",
    privacy: "Privacidad",
    technology: "Tecnología",
  },
  missing: {
    metaTitle: "Página no encontrada",
    title: "Esta página\nno existe.",
    text: "Puede que haya cambiado de sitio. Todas las apps y los precios están aquí:",
  },
  imprint: {
    title: "Aviso legal",
    description: "Quién está detrás de {{name}} y cómo contactarnos.",
    provider: "Prestador",
    contact: "Contacto",
    responsible: "Responsable del contenido",
  },
  privacy: {
    title: "Privacidad",
    description: "Qué datos trata esta web y por qué.",
    controller: {
      title: "Responsable del tratamiento",
    },
    visit: {
      title: "Cuando visita la página",
      text: "En su primera visita, nuestro servidor crea un registro: un identificador de navegador aleatorio, su dirección IP y el país al que pertenece, su navegador, dispositivo e idioma, y la página de la que viene. Lo usamos para proteger la web frente a ataques y el formulario frente a abusos, y para ver cómo nos encuentran los visitantes. Ese es nuestro interés legítimo (art. 6, apartado 1, letra f del RGPD). No usamos analítica de terceros.",
    },
    cookies: {
      title: "Cookies",
      text: "Dos cookies guardan el identificador del navegador y duran hasta diez años. Una protege los formularios contra peticiones falsificadas y caduca al cabo de un día. Otras recuerdan su idioma y país. Aquí no hay cookies publicitarias.",
    },
    form: {
      title: "Cuando nos escribe",
      text: "Guardamos su nombre, correo electrónico y mensaje, la hora y la página desde la que envió el formulario. Lo necesitamos para contestarle y preparar un presupuesto (art. 6, apartado 1, letra b del RGPD).",
    },
    readers: {
      title: "Quién lee su consulta",
      text: "Su consulta se guarda en nuestra base de datos y llega por correo a dos buzones de nuestro servidor de correo. Uno es del operador; el otro, de nuestra asistente de IA Thea. Cuando Thea la lee, el contenido va al proveedor de su modelo de lenguaje en EE. UU., Anthropic u OpenAI.",
    },
    hosting: {
      title: "Dónde están los datos",
      text: "Alquilamos nuestros servidores a Hostinger en centros de datos en Alemania. Nuestro servidor de correo está en hosttech, en Suiza, país cubierto por una decisión de adecuación de la UE. Los correos a direcciones de Microsoft y Deutsche Telekom salen a través de Amazon SES en Suecia.",
    },
    storage: {
      title: "Cuánto tiempo los guardamos",
      text: "Borramos los registros de errores a los 180 días. Borramos su registro de visitante si nunca nos ha escrito y no ha vuelto en doce meses. Su consulta no se borra automáticamente, sino en cuanto usted nos lo pida.",
    },
    rights: {
      title: "Sus derechos",
      text: "Puede solicitar el acceso, la rectificación, la supresión, la limitación y la portabilidad de sus datos, y oponerse a su tratamiento. Puede presentar una reclamación ante la autoridad de protección de datos de Baviera (BayLDA) en Ansbach.",
    },
  },
};
