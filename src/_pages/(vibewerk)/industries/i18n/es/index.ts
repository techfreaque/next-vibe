import type { translations as enTranslations } from "../en";

/** Four fields: why they come, and one day there. */
export const translations: typeof enTranslations = {
  apps: "Apps que van con esto",
  open: "Pruébelo usted mismo",
  know: "Conviene saber",
  duties: "Su asesoría y sus datos",
  enquiry:
    "Queremos ver qué puede hacer {{name}} por nosotros. Somos: {{field}}.",
  /** Takes the place of a fact below where a country has its own rules. */
  country: {
    DE: {
      trade: {
        first: {
          title: "¿Subcontrata para otras constructoras?",
          text: "Si el IVA lo debe su cliente (§ 13b), márquelo en la factura. El programa añade el texto que exige la ley. Los anticipos se descuentan en la factura final.",
        },
        second: {
          title: "La factura electrónica pasa a ser obligatoria",
          text: "Desde el 1 de enero de 2027, las empresas alemanas que facturaron más de 800.000 € el año anterior tienen que enviar factura electrónica a sus clientes que sean empresas. Las demás, a partir de 2028. {{name}} crea ZUGFeRD y XRechnung.",
        },
        missing: {
          title: "Lo que todavía no hace",
          text: "Importa catálogos DATANORM 4 y 5, pero no archivos GAEB. Tampoco hace mediciones de obra todavía. Si necesita alguna de las dos cosas, dígalo en su consulta.",
        },
      },
      townHall: {
        first: {
          title: "Facturas electrónicas de sus proveedores",
          text: "Importe archivos XRechnung o tómelos directamente de un correo. El importe ya sale relleno.",
        },
      },
      office: {
        missing: {
          title: "Lo que todavía no hace",
          text: "No calcula los honorarios legales de abogados o arquitectos alemanes (RVG, HOAI) ni se conecta con el buzón de abogados beA.",
        },
      },
    },
    AT: {
      trade: {
        second: {
          title: "Facturas que un programa sabe leer",
          text: "Cada factura en PDF lleva sus datos dentro, así que el programa de su cliente la lee y nadie tiene que teclearla. En Austria, la factura electrónica solo es obligatoria si trabaja para la administración federal.",
        },
      },
    },
    SK: {
      trade: {
        second: {
          title: "La factura electrónica pasa a ser obligatoria",
          text: "Los sujetos de IVA en Eslovaquia tienen que enviarse facturas electrónicas a partir del {{from}}. {{name}} crea el archivo. Para entregarlo hace falta un servicio certificado.",
        },
      },
    },
  },
  items: {
    trade: {
      name: "Oficios",
      /** Leads from the example on the start page to this page. */
      more: "Más para los oficios",
      pageTitle: "{{name}} para instaladores y reformas",
      hook: "La nota estaba en la furgoneta.",
      text: "Presupuesto, pedido, horas, material, factura: un trabajo en un solo sitio, de la oficina a la obra.",
      things: {
        first: {
          title: "Primero el presupuesto",
          text: "Automóviles Valdemira lo recibe por correo y lo acepta ahí mismo. El presupuesto pasa a pedido y nadie lo vuelve a teclear.",
        },
        second: {
          title: "Después las horas",
          text: "Youssef y Hugo las apuntan en el móvil, en Automóviles Valdemira. Las horas sin facturar se quedan en la lista hasta que entran en una factura.",
        },
        third: {
          title: "Y al final la factura",
          text: "El pedido o las horas se convierten en la factura de Automóviles Valdemira. Cuando llega el dinero, lo asigna aquí.",
        },
      },
      know: {
        first: {
          title: "¿Subcontrata para otras constructoras?",
          text: "Si el IVA lo debe su cliente (inversión del sujeto pasivo), márquelo en la factura. El programa añade el texto que exige la ley. Los anticipos se descuentan en la factura final.",
        },
        second: {
          title: "Facturas que un programa sabe leer",
          text: "Cada factura en PDF lleva sus datos dentro, así que el programa de su cliente la lee y nadie tiene que teclearla. Que tenga que emitir facturas electrónicas depende de su país.",
        },
        missing: {
          title: "Lo que todavía no hace",
          text: "No importa archivos de licitación. Tampoco hace mediciones de obra todavía. Si necesita alguna de las dos cosas, dígalo en su consulta.",
        },
      },
    },
    townHall: {
      name: "Ayuntamiento",
      /** Leads from the example on the start page to this page. */
      more: "Más para ayuntamientos",
      pageTitle: "{{name}} para ayuntamientos",
      hook: "A ver, ¿quién tiene la llave?",
      text: "Acuerdos, contratos, llaves: en cada ayuntamiento hay exactamente una persona que lo sabe. Y está de vacaciones.",
      things: {
        first: {
          title: "El pleno aprueba una farola nueva",
          text: "El parque está muy oscuro. El acuerdo se convierte en una tarea con nombre y fecha. En el siguiente pleno podrá decir si la farola está puesta.",
        },
        second: {
          title: "Susana Coll quiere vacaciones",
          text: "Las pide, usted las aprueba y listo. La farola vence antes de que se vaya, y la misma lista enseña quién más falta.",
        },
        third: {
          title: "La farola está puesta y llega la factura",
          text: "Lumbre y Línea cobra cuando usted aprueba el pago. Hasta entonces espera aquí, con el importe y el vencimiento.",
        },
      },
      know: {
        first: {
          title: "Facturas electrónicas de sus proveedores",
          text: "Importe el archivo o tómelo directamente de un correo. El importe ya sale relleno.",
        },
        second: {
          title: "Dónde están sus datos",
          text: "En un sistema propio con nosotros en Alemania o en su servidor, en su edificio. Firmamos el contrato de encargo de tratamiento antes de recibir ningún dato.",
        },
        missing: {
          title: "Lo que todavía no hace",
          text: "No se conecta con los programas municipales de presupuestos y tesorería, y no hay módulo de contratación pública.",
        },
      },
    },
    office: {
      name: "Oficina",
      /** Leads from the example on the start page to this page. */
      more: "Más para oficinas",
      pageTitle: "{{name}} para oficinas y despachos",
      hook: "Está en el contrato. ¿En cuál?",
      text: "Para estudios, agencias, despachos y todos los que tienen más carpetas que estanterías.",
      things: {
        first: {
          title: "Está en el contrato. Aquí mismo.",
          text: "Teléfono, fotocopiadora, base de datos: una lista con la otra parte, el coste y el plazo. Sin carpetas y sin preguntar a nadie.",
        },
        second: {
          title: "¿Cuándo podemos salir?",
          text: "Pregunta cuándo se puede dar de baja el teléfono. La IA mira la lista y le enseña dónde encontró la respuesta.",
        },
        third: {
          title: "El plazo le avisa a usted",
          text: "Le llega un aviso antes de que se renueve el contrato de teléfono. Aunque nadie se acuerde.",
        },
      },
      know: {
        first: {
          title: "Qué llega a ver la IA",
          text: "El proveedor del modelo ve su pregunta y lo que la IA consulta para responderla. Usted decide qué modelos se permiten. Todo lo demás funciona sin IA.",
        },
        second: {
          title: "Facturar por horas",
          text: "Ponga el precio por hora de cada proyecto, o de horas sueltas si quiere. Las horas sin facturar pasan a un borrador de factura.",
        },
        missing: {
          title: "Lo que todavía no hace",
          text: "No calcula los aranceles legales de abogados o arquitectos ni se conecta con los buzones judiciales.",
        },
      },
    },
    security: {
      name: "Ciberseguridad",
      /** Leads from the example on the start page to this page. */
      more: "Más para ciberseguridad",
      pageTitle: "{{name}} para ciberseguridad",
      hook: "El informe de auditoría está en un cajón.",
      text: "Aquí cada hallazgo se convierte en una tarea con nombre y plazo. Nada se queda esperando a la próxima auditoría.",
      things: {
        first: {
          title: "Cada hallazgo tiene un responsable",
          text: "El informe dice: cuentas de administrador antiguas. Álvaro Cid tiene que bloquearlas. La fecha está al lado y todos ven cómo va.",
        },
        second: {
          title: "A las siete, la IA revisa",
          text: "Cada mañana repasa lo que está abierto. Si las cuentas siguen activas, salen en la lista.",
        },
        third: {
          title: "Y avisa a Álvaro Cid",
          text: "El correo está escrito y espera su sí. Usted decide qué tiene que preguntarle antes la IA. Pruébelo.",
        },
      },
      know: {
        first: {
          title: "En su propio edificio, si quiere",
          text: "Funciona en su servidor o en uno que llevamos solo para usted. El código fuente es abierto: su equipo puede leerlo antes de usarlo.",
        },
        second: {
          title: "Alguien deja el equipo",
          text: "Quite su acceso y con él termina su acceso a todos los datos.",
        },
        missing: {
          title: "Lo que todavía no hace",
          text: "No importa por sí solo los resultados de escáneres. Díganos cuál usa y creamos la importación.",
        },
      },
    },
  },
  own: {
    trade: {
      title: "Un día en la obra.",
      text: "El viernes ya se sabe quién va adónde. Y por la tarde queda apuntado cuánto se tardó.",
      office: "En la oficina",
      plan: {
        when: "El viernes",
        title: "La semana está lista.",
        text: "¿Alguien está en dos sitios a la vez o de vacaciones? Sale en rojo, antes de que nadie espere en balde.",
      },
      start: {
        title: "{{name}} sabe adónde ir.",
        text: "Lleva su semana en el móvil. Hoy: {{customer}}, hasta las {{until}}.",
      },
      end: {
        title: "Fin de la jornada.",
        text: "Entrada, salida, pausa. El programa echa la cuenta: {{hours}} horas.",
      },
      pause: {
        title: "¿Y la pausa?",
        text: "Con más de {{hours}} horas de trabajo, la ley pide {{minutes}} minutos de pausa. Si falta, el programa lo dice.",
      },
      open: {
        title: "No se pierde ni una hora.",
        text: "Lo que aún no está en una factura sigue en la lista.",
      },
    },
    office: {
      title: "Todo contrato tiene\nun último día.",
      text: "Si se le pasa, sigue pagando. El programa lo calcula y le avisa antes.",
      by: "Cancelar hasta el {{date}}",
    },
    security: {
      title: "¿Quién hizo qué,\ny cuándo?",
      text: "En la próxima auditoría alguien lo preguntará. Cada paso queda en el hallazgo con nombre, día y hora. También los de la IA.",
      progress:
        "Tres de las cinco cuentas están bloqueadas. Contabilidad necesita las otras dos hasta el final de la semana.",
      check:
        "Quedan dos cuentas abiertas. El recordatorio está escrito y espera un sí.",
    },
    townHall: {
      title: "Del pleno\na la farola.",
      text: "El parque infantil está a oscuras. El pleno vota. ¿Y luego?",
      order: {
        title: "La farola está pedida",
        text: "Precio, cantidad y fecha de entrega están en el pedido. Quien quiera saber cuándo llega, lo mira.",
      },
      after: "Y en el próximo pleno solo tendrá que decir: ya da luz.",
    },
  },
};
