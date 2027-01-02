import type { translations as enTranslations } from "../en";

/** Each app: the question it answers, the answer in one line, three things. */
export const translations: typeof enTranslations = {
  title: "{{count}} apps.\nY sitio para las suyas.",
  text: "Están todas desde el primer día, sin coste adicional. Desactive las que no necesite.",
  metaTitle: "Todas las apps de {{name}}",
  metaDescription:
    "{{count}} apps para facturas, contabilidad, compras, almacén, proyectos y personal. Todas incluidas, sea cual sea el tamaño del equipo.",
  pageTitle: "{{app}}: {{question}}",
  /** On the note or button that opens the app to use it. */
  open: "Pruébelo usted mismo",
  all: "Todas las apps",
  worksWith: "Funciona con",
  duties: "Conviene saber",
  enquiry: "Nos interesa la app {{app}}.",
  /** Takes the place of the texts below where a country has its own rules. */
  country: {
    accounting: {
      DE_HGB: {
        title: "Entrégueselo todo a su asesoría",
        text: "Una descarga en formato DATEV, con apuntes y justificantes. Antes le dice qué falta todavía.",
      },
    },
    tax: {
      DE_USTVA: {
        answer: "El IVA sacado de su propia contabilidad, junto a sus plazos.",
        title: "Preparar la declaración de IVA",
        text: "IVA cobrado, IVA pagado y la diferencia. Y el archivo que sube al portal tributario alemán.",
      },
      AT_UVA: {
        answer: "El IVA sacado de su propia contabilidad, junto a sus plazos.",
        title: "Preparar la declaración UVA",
        text: "IVA cobrado, IVA pagado y la diferencia, cada uno con su casilla para FinanzOnline.",
      },
      SK_DPH: {
        answer: "El IVA sacado de su propia contabilidad, junto a sus plazos.",
        title: "Preparar la declaración de IVA",
        text: "IVA cobrado, IVA pagado y la diferencia, línea por línea como en el formulario. Y la declaración de control como archivo.",
      },
    },
  },
  /** The note on the page of an app that lies on no desk. */
  notes: {
    cancel: {
      text: "Hay que dar de baja el teléfono.",
      done: "Baja anotada. Falta mandar la carta.",
    },
    cash: {
      text: "Panadería Trigomelo pagó en efectivo.",
      done: "Cobro apuntado.",
    },
    delivery: {
      text: "Ha llegado el cable. Pero ¿está todo?",
      done: "Lo recibido ya está en el almacén.",
    },
    expense: {
      text: "Javier pagó el gasóleo de su bolsillo.",
      done: "Gasóleo aprobado.",
    },
    handover: {
      text: "La asesoría está esperando las cuentas.",
      done: "El archivo para la asesoría está listo.",
    },
    logHours: {
      text: "Javier estuvo 3 horas en casa de la señora Barrios.",
      done: "3 horas apuntadas.",
    },
    newNumber: {
      text: "Cables Brisanorte tiene número nuevo: {{phone}}.",
      done: "Número nuevo guardado.",
    },
    nextCall: {
      text: "Llamaron de La Huerta. Antes de que se olvide …",
      done: "Llamada apuntada.",
    },
    payBill: {
      text: "Cables Brisanorte ya está pagado. Solo lo sabe el banco.",
      done: "Marcada como pagada.",
    },
    price: {
      text: "El enchufe blanco sube de precio.",
      done: "Precio nuevo puesto.",
    },
    vatReturn: {
      text: "Hacienda espera la declaración del IVA.",
      done: "El archivo para ELSTER está listo.",
    },
  },
  items: {
    businessDocuments: {
      question: "¿Quién le debe dinero todavía?",
      answer: "Haga facturas, vea quién no ha pagado y recuérdelo con tacto.",
      things: {
        first: {
          title: "Vea lo que falta por cobrar",
          text: "Cada factura con su importe, su vencimiento y lo que queda pendiente. Las atrasadas saltan a la vista.",
        },
        second: {
          title: "Mande un recordatorio amable",
          text: "La IA lo escribe. Usted lo lee y dice que sí.",
        },
        third: {
          title: "Sepa qué está cobrado",
          text: "Cuando llega el dinero, lo asigna a la factura. ¿Pago parcial? El resto sigue pendiente.",
        },
      },
    },
    bills: {
      question: "¿Qué tiene que pagar esta semana?",
      answer:
        "Las facturas de sus proveedores, desde que llegan hasta que se pagan.",
      things: {
        first: {
          title: "Que no se le pase ninguna",
          text: "Cada proveedor, cada importe, cada fecha. Lo próximo que vence está a la vista.",
        },
        second: {
          title: "Parta del pedido",
          text: "Pase un pedido de compra a factura sin volver a teclearlo. Si no cuadran, lo verá.",
        },
        third: {
          title: "Asigne sus pagos",
          text: "Cada pago es de una factura. Aquí ve de cuál.",
        },
      },
    },
    bank: {
      question: "¿De qué era ese movimiento?",
      answer:
        "Los movimientos del banco a un lado y las facturas al otro. Aquí se encuentran.",
      things: {
        first: {
          title: "Importe el extracto",
          text: "Suba el archivo de su banco y repáselo línea por línea. Lo que no tiene justificante salta a la vista.",
        },
        second: {
          title: "Asigne el dinero que entra",
          text: "¿Un cliente pagó solo una parte? Su factura muestra lo que falta.",
        },
        third: {
          title: "Explique el dinero que sale",
          text: "La factura del mayorista y su pago. Aquí ve las dos cosas.",
        },
      },
    },
    accounting: {
      question: "¿Qué queda al final?",
      answer: "Ingresos, gastos y beneficio, a partir de sus asientos.",
      things: {
        first: {
          title: "Vea pérdidas y ganancias",
          text: "Del periodo que elija. Los centros de coste enseñan adónde va el dinero.",
        },
        second: {
          title: "Concilie el banco",
          text: "Repase los movimientos y asígnelos. Con eso, la contabilidad queda hecha.",
        },
        third: {
          title: "Entrégueselo todo a su asesoría",
          text: "El libro mayor sale en un archivo CSV. Cada justificante va con su factura, así nadie tiene que pedírselo.",
        },
      },
    },
    tax: {
      question: "¿Qué quiere ahora Hacienda?",
      answer: "El IVA sacado de su propia contabilidad, sumado por tipos.",
      things: {
        first: {
          title: "Sume el IVA",
          text: "IVA cobrado, IVA pagado y la diferencia. Las cifras las copia en su declaración.",
        },
        second: {
          title: "IVA de sus facturas",
          text: "Lo que cobra a sus clientes ya está contado.",
        },
        third: {
          title: "IVA de las facturas de proveedores",
          text: "Lo que le cobran a usted, también.",
        },
      },
    },
    expenses: {
      question: "¿Quién pagó el gasóleo?",
      answer: "Gastos, viajes y kilometraje en un mismo sitio.",
      things: {
        first: {
          title: "Recupere su dinero",
          text: "Gasóleo, brocas, aparcamiento: entregue el justificante, que lo aprueben y cobre.",
        },
        second: {
          title: "Localice los pagos con tarjeta",
          text: "La gasolinera sale en el extracto, pero ¿dónde está el tique? Aquí ve lo que falta.",
        },
        third: {
          title: "Vea cuánto cuesta cada cosa",
          text: "Furgonetas, material, sueldos: la contabilidad los separa.",
        },
      },
    },
    sales: {
      question: "¿Quién no ha contestado a su presupuesto?",
      answer: "Presupuesto, pedido, entrega, factura: uno lleva al otro.",
      things: {
        first: {
          title: "Haga seguimiento de presupuestos",
          text: "Vea quién ha dicho que sí y cuál está a punto de caducar. Su cliente puede aceptarlo desde el correo.",
        },
        second: {
          title: "Facture lo entregado",
          text: "El pedido pasa a factura. Los anticipos se descuentan en la final.",
        },
        third: {
          title: "Mire el almacén antes de prometer",
          text: "Vea lo que está libre y lo que ya está reservado para otros pedidos.",
        },
      },
    },
    crm: {
      question: "¿A quién tiene que llamar hoy?",
      answer: "Cada consulta con su fase, su valor y la próxima fecha.",
      things: {
        first: {
          title: "Que no se pierda ninguna consulta",
          text: "De la primera llamada al pedido. Y ve cuánto trabajo viene en camino.",
        },
        second: {
          title: "Conozca ya al cliente",
          text: "La dirección y las condiciones de pago quedan con el contacto; no las teclea otra vez al presupuestar.",
        },
        third: {
          title: "Apunte el siguiente paso",
          text: "¿Quién contacta y para cuándo? Eso pasa a ser una tarea con nombre y fecha.",
        },
      },
    },
    contacts: {
      question: "¿Cómo se llamaba aquel proveedor?",
      answer: "Clientes y proveedores. Se apuntan una vez y sirven para todo.",
      things: {
        first: {
          title: "Apúntelo una vez",
          text: "Dirección, número fiscal y datos bancarios en un sitio. Clientes y proveedores tienen cada uno su lista.",
        },
        second: {
          title: "Elíjalo para el pedido",
          text: "Presupuestos y pedidos usan el mismo contacto, así no lo teclea dos veces.",
        },
        third: {
          title: "Aparece en la factura",
          text: "El nombre y la dirección salen ya rellenos.",
        },
      },
    },
    messenger: {
      question: "¿Qué hay de nuevo hoy?",
      answer: "Las novedades de todas sus apps, en una sola lista.",
      things: {
        first: {
          title: "Entérese a tiempo",
          text: "Cuando un contrato va a renovarse, lo lee aquí antes de que pase el plazo.",
        },
        second: {
          title: "Vaya directo al contrato",
          text: "Un toque le lleva a aquello de lo que trata.",
        },
        third: {
          title: "Apruebe pagos",
          text: "Si una remesa de pagos espera su visto bueno, le llega un aviso.",
        },
      },
    },
    purchasing: {
      question: "¿Alguien ha pedido el material?",
      answer: "Pida precios, haga el pedido, reciba y revise la factura.",
      things: {
        first: {
          title: "No pierda de vista los pedidos",
          text: "Cada pedido con su proveedor, importe y fecha de entrega.",
        },
        second: {
          title: "Pida antes de quedarse sin nada",
          text: "Cuando el stock baja del mínimo, aparece aquí con la cantidad, el proveedor y el precio.",
        },
        third: {
          title: "Páselo a factura",
          text: "El pedido se convierte en la factura del proveedor. Nadie lo teclea otra vez.",
        },
      },
    },
    contracts: {
      question: "¿Hasta cuándo se puede dar de baja?",
      answer: "Cada contrato con su duración, su plazo y su coste mensual.",
      things: {
        first: {
          title: "Vea los plazos",
          text: "El último día para darlo de baja está junto al contrato. Y lo que le cuesta al mes.",
        },
        second: {
          title: "Reciba un aviso",
          text: "Le llega un mensaje antes de que pase el plazo.",
        },
        third: {
          title: "Facture el mantenimiento",
          text: "Si cada mes es igual, se escribe una vez. Desde entonces sale como factura periódica.",
        },
      },
    },
    inventory: {
      question: "¿Tenemos cable suficiente?",
      answer: "Lo que hay, lo reservado y lo que viene de camino.",
      things: {
        first: {
          title: "Sepa lo que tiene",
          text: "En el almacén y en la furgoneta. Lo reservado para un trabajo ya no cuenta como libre.",
        },
        second: {
          title: "Reponga a tiempo",
          text: "Cuando algo escasea, aparece aquí con la cantidad, el proveedor y el precio. Solo tiene que pedir.",
        },
        third: {
          title: "Sepa qué está en camino",
          text: "El pedido muestra la fecha de entrega. Cuando llega la mercancía, la da de entrada.",
        },
      },
    },
    products: {
      question: "¿Cuánto era esto?",
      answer: "Artículos, servicios y precios, iguales para todos.",
      things: {
        first: {
          title: "Ponga sus precios una vez",
          text: "El precio de la hora está junto al enchufe. Los clientes habituales pueden tener su propia tarifa.",
        },
        second: {
          title: "Úselos en un pedido",
          text: "Elija el artículo y ponga la cantidad. El precio sale solo.",
        },
        third: {
          title: "Vea también el stock",
          text: "En los artículos físicos ve además cuántos quedan en el almacén.",
        },
      },
    },
    projects: {
      question: "¿Quién hace qué, y para cuándo?",
      answer: "Tareas con nombre, fecha y horas trabajadas.",
      things: {
        first: {
          title: "Reparta el trabajo",
          text: "Cada tarea tiene un nombre y una fecha. Las horas previstas y las hechas van una al lado de otra.",
        },
        second: {
          title: "Apunte las horas",
          text: "Las mete su equipo, desde el móvil si quiere. En la oficina nadie pasa notas a limpio.",
        },
        third: {
          title: "Facture las horas",
          text: "Las horas sin facturar pasan a un borrador. Usted lo revisa y sale.",
        },
      },
    },
    documents: {
      question: "¿Dónde está el albarán?",
      answer: "Donde tiene que estar: con su pedido o con su factura.",
      things: {
        first: {
          title: "Encuentre un archivo",
          text: "Escriba el nombre y ahí está, junto al registro al que pertenece.",
        },
        second: {
          title: "Guarde el justificante con la factura",
          text: "El albarán va adjunto a su factura.",
        },
        third: {
          title: "Archive lo firmado",
          text: "La confirmación de pedido firmada va con el pedido, no clavada en la pared.",
        },
      },
    },
    hr: {
      question: "¿Quién viene el lunes?",
      answer:
        "Vacaciones, días de formación, solicitudes nuevas: ve quién falta.",
      things: {
        first: {
          title: "Apruebe los días libres",
          text: "Alguien pide, usted aprueba. Ve quién falta antes de organizar el día.",
        },
        second: {
          title: "Conozca a su gente",
          text: "Puesto, departamento y fecha de alta en una lista. Usted decide quién puede entrar.",
        },
        third: {
          title: "Vea también lo que cobran",
          text: "Importe la nómina de la asesoría. Bruto, neto y lo pendiente de pago, mes a mes.",
        },
      },
    },
    payroll: {
      question: "¿Cuánto cuesta su equipo al mes?",
      answer: "La nómina de la asesoría y lo que aún tiene que pagar.",
      things: {
        first: {
          title: "Importe la nómina",
          text: "Suba el archivo de la asesoría en vez de teclearlo. Calcular las nóminas sigue siendo cosa suya.",
        },
        second: {
          title: "Vea los sueldos junto a los demás costes",
          text: "En pérdidas y ganancias aparecen justo debajo del material.",
        },
        third: {
          title: "Sepa quién está en el equipo",
          text: "Quién entra y quién se va: está en la lista de personal.",
        },
      },
    },
    aiChat: {
      question: "¿Dónde estaba eso?",
      answer:
        "Pregunte. La IA mira en sus apps, contesta y hace lo que usted apruebe.",
      things: {
        first: {
          title: "Pregunte sin más",
          text: "Escriba como habla. La IA lo busca y le enseña dónde encontró la respuesta.",
        },
        second: {
          title: "La última palabra es suya",
          text: "Usted decide en qué la IA tiene que preguntar antes. Aquí está esperando su sí. Pruébelo.",
        },
        third: {
          title: "Cada mañana, lo que toca",
          text: "Lo que se repite se ejecuta con horario, aunque nadie se acuerde.",
        },
      },
    },
  },
};
