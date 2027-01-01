import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  credits: "{{count}} créditos",
  unknown: "desconocido",
  more: "{{count}} más",
  open: "Abrir {{provider}}",
  nothingEarned: "sin ingresos",
  allModels: "Todos los modelos",
  allProviders: "Todos los proveedores",
  steps: {
    topUp: {
      title: "Recarga {{amount}} en {{provider}}",
      effect:
        "Con lo que queda, dura unos {{covers}} con el uso actual. Solo Max puede pagar. Lo ingresado se queda allí.",
    },
    assign: {
      title: "Asigna {{unassigned}} a la clave API en {{provider}}",
      effect:
        "Los créditos están comprados, pero las llamadas solo usan lo que hay en la clave. No cuesta nada.",
    },
    reread: {
      title: "Vuelve a leer los saldos",
      effect:
        "Hazlo después del pago. El caso se cierra solo en menos de una hora cuando el dinero dura {{enough}}.",
      link: "Leer saldos",
    },
    usage: {
      title: "Mira quién usa {{provider}}",
      effect:
        "Muestra personas, modelos y coste de los últimos 7 días. No cambia nada.",
      link: "Abrir el informe de uso",
    },
    compare: {
      title: "Compara las llamadas de {{provider}} con las nuestras",
      effect:
        "Busca horas y modelos que no conozcamos. Si los hay, crea allí una clave nueva, ponla en {{setting}} en los dos servidores y borra la antigua. Eso detiene al instante una clave robada.",
    },
    key: {
      title: "Comprueba el acceso a {{provider}}",
      effect:
        "Entra y mira si la clave sigue funcionando. Está en {{setting}}.",
    },
    write: {
      title: "Escribe a {{provider}}",
      effect:
        "Diles que se les ha acabado el saldo en {{hosts}}. Solo ellos pueden recargarlo.",
    },
    absorbed: {
      title: "Mira qué pagamos sin cobrárselo a nadie",
      effect:
        "Lista las respuestas fallidas y detenidas por proveedor y día. No cambia nada.",
      link: "Abrir costes asumidos",
    },
    margins: {
      title: "Recalcula el margen de cada modelo",
      effect:
        "Muestra coste e ingresos por proveedor y modelo del último día completo. No cambia nada.",
      link: "Abrir el control de margen",
    },
    prices: {
      title: "Compara nuestros precios con los de los proveedores",
      effect:
        "Muestra qué precios de lista están anticuados. Con --write pone los nuevos en el código y se aplican en la próxima versión.",
    },
    reconcile: {
      title: "Vuelve a comparar los últimos 3 días",
      effect:
        "Muestra lo facturado y lo registrado por modelo. Los registros tardíos desaparecen de la lista. No guarda nada.",
      link: "Abrir la comparación",
    },
    refunds: {
      title: "Mira los reembolsos de los últimos 7 días",
      effect: "Muestra quién recibió dinero y por qué pago. No cambia nada.",
      link: "Abrir los reembolsos",
    },
    disputes: {
      title: "Responde a las disputas",
      effect:
        "Muestra cada disputa abierta con el día en que el banco necesita nuestra respuesta.",
      link: "Abrir las disputas",
    },
    cancellations: {
      title: "Mira los planes que terminaron",
      effect:
        "Muestra quién se fue, con qué plan y cómo pagaba. No cambia nada.",
      link: "Abrir los planes terminados",
    },
    supplier: {
      title: "Encuentra los pagos de estos recibos",
      effect:
        "Muestra los recibos que esperan al banco. Importa el último extracto o asigna el pago a mano.",
      link: "Abrir los recibos",
    },
    checkout: {
      title: "Vuelve a contar las compras",
      effect:
        "Muestra cuántos compradores lo intentaron y cuántos pagaron. No envía nada.",
      link: "Contar de nuevo",
    },
    attempts: {
      title: "Mira los últimos intentos con tarjeta",
      effect:
        "Muestra cada intento con la respuesta del banco. No cambia nada.",
      link: "Abrir los intentos",
    },
    topUpOpen: {
      title: "Recarga en {{provider}}",
      effect: "Solo Max puede pagar. Lo ingresado se queda allí.",
    },
    freeLimit: {
      title: "Mira el límite de hoy para los créditos gratis",
      effect: "Muestra cuánto se ha gastado y quién lo usa. No cambia nada.",
      link: "Abrir el límite",
    },
  },
  cause: {
    unassigned:
      "{{unassigned}} en créditos comprados no están en la clave API, así que las llamadas no pueden usarlos.",
    autoTopUpFailed:
      "Por debajo de {{trigger}} debía recargarse solo, pero falló.",
    autoTopUpDue:
      "El saldo está por debajo de {{trigger}} y la recarga automática aún no ha llegado.",
    moreUse:
      "Más uso de lo normal: {{spend}} en las últimas 24 horas en vez de {{normal}}.",
    normalUse: "Uso normal. La última recarga está casi gastada.",
    unreadable: "El proveedor respondió: {{reason}}",
    hosts:
      "{{provider}} pasa nuestras llamadas a otros hosts y su propio saldo en {{hosts}} se ha acabado. El nuestro está bien.",
    unexplained:
      "Llamadas que no registramos, o alguien más usa nuestra clave.",
    absorbed:
      "{{absorbed}} se fueron en respuestas que no se cobraron a nadie. Los precios no son la causa.",
    onePerson: "Una sola cuenta supone el {{share}}.",
    manyPeople: "Varias personas usan más a la vez. Cuentas: {{accounts}}.",
    nothingBooked: "No registramos nada de estos modelos ese día.",
    bookedLess: "El proveedor facturó más de lo que registramos.",
    bookedMore: "Registramos más de lo que facturó el proveedor.",
    declined: "Los bancos rechazaron {{declines}} intentos.",
    notReached:
      "Ningún intento llegó a un banco. Puede que falle la página de pago o que no lleguen los avisos del proveedor de pagos.",
    usedUp: "Uso normal. La última recarga se ha gastado.",
    free: "El {{freeShare}} se usó con créditos gratis, y esos los pagamos nosotros.",
  },
  ifNothing: {
    bookedMore:
      "Nadie pierde dinero. El margen que mostramos es esta cantidad más bajo que el real.",
    stop: "Modelos que dejan de responder porque ningún otro proveedor los tiene ({{stopCount}}): {{stopNames}}.",
    noStop: "Ningún modelo se detiene, otros proveedores los tienen todos.",
    move: "Modelos que pasan a otro proveedor, lo que puede costar más: {{moveCount}}.",
    unreadable:
      "No veríamos que allí se acaba el dinero, y las llamadas fallarían sin aviso.",
    hosts:
      "Los modelos siguen respondiendo, pero cada respuesta nos cuesta más.",
    covered:
      "Nada se rompe, los ingresos lo cubren. El saldo de {{left}} solo se acaba antes.",
    loss: "Perdemos dinero con cada una de estas respuestas.",
    unexplained:
      "Si es una clave robada, seguirá hasta que se acabe el dinero.",
    search:
      "La búsqueda web sigue con otro buscador. Solo quien eligió {{provider}} recibe un error.",
    searchStops:
      "La búsqueda web se detiene, porque no hay otro buscador configurado.",
  },
  proof: {
    calls: "Llamadas: {{calls}}, cuentas: {{accounts}}",
    split:
      "Explicado por nuestros registros: {{explained}}. Aún por registrar: {{timing}}. Sin explicar: {{unexplained}}",
    estimate:
      "El coste se calcula con nuestros registros, porque el proveedor no lo publica",
    read: "Saldo leído el {{time}}: {{left}}",
    prices: "Precios por 1 M de tokens, entrada/salida: {{prices}}",
    lastPaid: "Último pago: {{time}}",
  },
  over: {
    money: {
      subject: "{{provider}}: {{left}} duran {{lasts}}",
      summary: "Es suficiente con el uso actual. No queda nada por hacer.",
    },
    subject: "{{provider}}: todo vuelve a la normalidad",
    named: "Terminado: {{subject}}",
    summary: "Las comprobaciones ya no lo encuentran. No queda nada por hacer.",
  },
  figures: {
    left: "Queda",
    lasts: "Dura",
    daySpend: "Gastado en 24 horas",
    stop: "Modelos que se detendrían",
    paid: "Pagado por nuestros usuarios",
    loss: "Pérdida",
    unexplained: "Sin explicar",
    limit: "Límite de aviso",
    topAccount: "Cuenta con más uso",
    window: "Periodo",
    missing: "Falta para el objetivo",
    margin: "Margen de {{name}}",
    billed: "Facturado por el proveedor",
    booked: "Registrado por nosotros",
    refunded: "Devuelto a clientes",
    sales: "Ventas de ese día",
    protective: "Reembolsos contra el fraude",
    disputes: "Disputas",
    atRisk: "Dinero en riesgo",
    ended: "Planes terminados",
    receipts: "Recibos sin pago",
    buyers: "Compradores que lo intentaron",
    paying: "Compradores que pagaron",
    cost: "Pagado a proveedores",
    earned: "Ingresado",
  },
  tables: {
    below: "Por debajo del objetivo",
    gaps: "Facturado por encima de nuestro precio de lista",
    perModel: "Por modelo",
    margin: "Margen",
    cost: "Coste",
    earned: "Ingresado",
    why: "Por qué",
    host: "Host",
    listed: "A precio de lista",
    billed: "Facturado",
    answers: "Respuestas",
    difference: "Diferencia",
  },
  cases: {
    low: {
      subject: "{{provider}} se queda sin saldo en {{lasts}}: quedan {{left}}",
      summary:
        "A {{provider}} le quedan {{left}} y gasta {{rate}}. Dura {{lasts}}.",
    },
    spent: {
      subject: "{{provider}} está sin saldo",
      summary:
        "El saldo en {{provider}} es de {{left}}. Las llamadas fallan hasta que recarguemos.",
    },
    empty: {
      subject: "{{provider}} rechaza nuestras llamadas: se acabó el dinero",
      summary:
        "{{provider}} rechaza llamadas desde {{since}} porque allí se acabó nuestro dinero. Queda: {{left}}.",
    },
    unreadable: {
      subject: "{{provider}}: saldo sin lectura desde hace {{stale}}",
      summary: "No podemos leer el saldo de {{provider}} desde hace {{stale}}.",
    },
    hosts: {
      subject:
        "{{provider}} no tiene saldo en un host: las respuestas cuestan más",
      summary:
        "{{provider}} ya no tiene saldo en {{hosts}} y usa hosts más caros para nuestras llamadas.",
    },
    covered: {
      subject: "{{provider}}: {{ratio}} veces el gasto habitual, cubierto",
      summary:
        "{{provider}} costó {{spend}} en {{hours}}, lo normal es {{normal}}. Nuestros usuarios pagaron {{billed}}, así que no perdemos nada.",
    },
    coveredNew: {
      subject: "{{provider}}: {{spend}} en {{hours}}, cubierto",
      summary:
        "{{provider}} costó {{spend}} en {{hours}}. La semana anterior no lo usó nadie. Nuestros usuarios pagaron {{billed}}, así que no perdemos nada.",
    },
    loss: {
      subject: "{{provider}}: {{loss}} perdidos en {{hours}}",
      summary:
        "{{provider}} costó {{spend}} en {{hours}}, pero nuestros usuarios solo pagaron {{billed}}.",
    },
    unexplained: {
      subject: "{{provider}}: {{unexplained}} gastados sin explicación",
      summary:
        "{{provider}} descontó {{spend}} de nuestro saldo en {{hours}}. Nuestros registros no explican {{unexplained}}.",
    },
    margin: {
      subject: "{{name}} gana un {{margin}} en vez del {{target}}",
      summary:
        "El {{day}} faltan {{missing}} para el objetivo del {{target}}. Proveedores o modelos por debajo: {{count}}.",
      cause: "Los precios no cubren el coste.",
      ifNothing: "La misma pérdida vuelve cada día que se usan estos modelos.",
    },
    listPrice: {
      subject:
        "{{name}} cuesta más que nuestro precio de lista, {{missing}} al día",
      summary:
        "Hosts que el {{day}} facturaron más que el precio que mostramos: {{count}}. Los usuarios pagan el precio mostrado, así que pagamos {{missing}}.",
      cause:
        "El proveedor cambió su precio y nuestra lista aún tiene el antiguo.",
      ifNothing: "Pagamos la diferencia en cada respuesta.",
    },
    dayMargin: {
      subject: "{{day}}: margen del {{margin}}",
      summary:
        "El {{day}} los proveedores costaron más de nuestros ingresos de lo previsto. Quedó: {{amount}}.",
      cause:
        "Uso gratuito, respuestas que no se cobraron a nadie o precios demasiado bajos.",
      ifNothing: "Mañana puede pasar lo mismo.",
    },
    billingGap: {
      subject: "{{provider}} y nuestros registros difieren en {{amount}}",
      summary:
        "La factura de {{provider}} del {{day}} y nuestros registros no coinciden. Modelos: {{count}}. La mayor diferencia: {{name}}.",
      cause: "Algunas llamadas se facturaron, pero no se registraron.",
      ifNothing:
        "El margen que mostramos está mal en esa cantidad y esas llamadas quedan sin cobrar.",
    },
    refunds: {
      subject: "Se reembolsó el {{rate}} de los pagos del {{day}}",
      summary:
        "Se devolvieron {{refunded}} de {{paid}} pagos del {{day}}, {{amount}} en total. Los reembolsos contra el fraude no cuentan.",
      cause: "Aún no se sabe. Los motivos están en los reembolsos.",
      ifNothing:
        "Nada se rompe. Si hay una causa común, más personas pedirán su dinero.",
    },
    disputes: {
      subject: "{{count}} disputas de tarjeta el {{day}}: {{amount}}",
      summary:
        "El {{day}}, {{count}} titulares disputaron un pago, {{amount}} en total.",
      cause: "Tarjetas robadas o clientes que no reconocieron el cargo.",
      ifNothing:
        "Sin respuesta, el banco suele dar la razón al titular. Demasiadas disputas pueden dejarnos sin pago con tarjeta.",
    },
    cancellations: {
      subject:
        "{{count}} planes de pago terminaron el {{day}}, lo normal es {{normal}}",
      summary:
        "El {{day}}, {{count}} clientes se quedaron sin su plan de pago. Lo normal es {{normal}} al día.",
      cause:
        "Planes cancelados que llegaron a su último día y renovaciones fallidas.",
      ifNothing: "Los clientes se han ido y no sabemos por qué.",
    },
    supplier: {
      subject: "{{supplier}}: {{count}} recibos sin pago",
      summary:
        "{{count}} recibos de {{supplier}} no tienen pago en el banco, el más antiguo del {{since}}.",
      cause:
        "El extracto aún no está importado o el pago salió de otra cuenta.",
      ifNothing:
        "Las cuentas siguen abiertas para estos recibos y faltan los costes en la conciliación bancaria.",
    },
    checkout: {
      subject: "Nadie ha pagado con {{provider}} desde hace {{lasts}}",
      summary:
        "{{buyers}} compradores intentaron pagar con {{provider}} y nadie terminó. Lo normal es que pague el {{normal}}.",
      cause: "La compra no llega al final.",
      ifNothing: "Perdemos cada venta mientras el pago no funcione.",
    },
    lowUnknown: {
      subject: "{{provider}} se está quedando sin saldo: quedan {{left}}",
      summary:
        "A {{provider}} le quedan {{left}}. El límite de aviso es {{threshold}}.",
    },
  },
  marginCauses: {
    shownPrice: "Coste por encima del precio mostrado",
    paidPrice: "El precio de pago no cubre el margen objetivo",
    ledgerMargin: "Uso contabilizado por debajo del margen objetivo",
    absorbed: "Solicitudes fallidas o no cobradas",
    unsettled: "Cargos del proveedor sin asiento contable",
    unexplained: "Cargos de la cartera sin explicación",
  },
  perHour: "{{amount}} por hora",
  perDay: "{{amount}} al día",
};
