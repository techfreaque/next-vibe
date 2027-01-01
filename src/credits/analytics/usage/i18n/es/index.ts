import { translations as analyticsTranslations } from "next-vibe/unified-ui/analytics/i18n/es";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  ...analyticsTranslations,
  margin: {
    title: "Valor y margen",
    description:
      "Cuánto valen los créditos usados, cuánto cuestan y quién los pagó.",
  },
  get: {
    title: "Uso y costes",
    titleShort: "Uso y costes",
    description: "Quién usa la IA, con qué modelo y cuánto cuesta, día a día.",
    tags: {
      usage: "consumo de créditos",
      margin: "margen",
    },
    fields: {
      actor: {
        label: "Consumidor",
        description: "Cuentas, invitados (sin cuenta) o ambos",
      },
      creditKind: {
        label: "Créditos",
        description: "Cupo mensual gratis, créditos de paquetes o ambos",
      },
      model: {
        label: "Modelo",
        description: "Solo el gasto en este ID de modelo",
      },
      feature: {
        label: "Función",
        description:
          "Solo el gasto en esta función (chat, Generate Image, ...)",
      },
      provider: {
        label: "Proveedor",
        description:
          "Solo el consumo que nos factura este proveedor, por su clave, como openrouter",
      },
      person: {
        label: "Persona",
        description: "Solo lo que ha usado esta persona",
      },
      peopleBy: {
        label: "Ordenar personas por",
        description: "La columna que ordena la lista de personas.",
      },
      peopleDescending: {
        label: "De mayor a menor",
        description: "Desactivado: primero el valor más bajo.",
      },
      includeInternal: {
        label: "Incluir cuentas admin",
        description: "Contar también lo que usan los administradores",
      },
    },
    response: {
      personLimits: "Límites de la persona",
      window: "Periodo",
      appliedFilters: "Filtros aplicados",
      kpis: "Cifras clave",
      spendByActor: "Gasto por consumidor",
      spendByKind: "Gasto por tipo de crédito",
      costVsSpend: "Valor gastado vs coste del proveedor",
      byModel: "Por modelo",
      byFeature: "Por función",
      byProvider: "Proveedores",
      featureLabels: "Nombres de funciones",
      topSpenders: "Mayores consumidores",
    },
    errors: {
      validation: {
        title: "Filtros no válidos",
        description: "Revisa el periodo y los filtros e inténtalo de nuevo.",
      },
      unauthorized: {
        title: "Inicio de sesión requerido",
        description:
          "Inicia sesión como admin para ver el consumo de créditos.",
      },
      forbidden: {
        title: "Solo admins",
        description: "Solo los admins pueden ver el consumo de créditos.",
      },
      notFound: {
        title: "Sin resultados",
        description: "No hay datos de consumo para esta solicitud.",
      },
      server: {
        title: "Error en el informe",
        description:
          "No se pudo generar el informe de consumo. Inténtalo de nuevo.",
      },
      unknown: {
        title: "Error inesperado",
        description: "Ocurrió un error al cargar el informe.",
      },
      network: {
        title: "Error de conexión",
        description: "No se pudo conectar con el servidor.",
      },
      unsavedChanges: {
        title: "Cambios sin guardar",
        description: "Aplica o descarta primero los cambios de filtros.",
      },
      conflict: {
        title: "Conflicto de datos",
        description:
          "Los datos cambiaron durante la carga. Recarga el informe.",
      },
    },
    success: {
      title: "Informe listo",
      description: "Consumo de créditos cargado",
    },
  },
  widget: {
    counted: "Se cuentan: {{groups}}",
    group: {
      admins: "Administradores",
      noAdmins: "sin administradores",
    },
    extra: {
      creditsPurchased: "Créditos comprados",
      creditsUnused: "Créditos pagados sin usar",
      nothingRecorded: "Nada registrado",
      paidShareHint2:
        "Paquetes comprados y suscripciones, del consumo con financiación conocida; {{missing}} sin origen",
      costedPct: "Coste conocido %",
      paidShare: "Parte pagada",
      paidShareHint:
        "Consumo de paquetes comprados y suscripciones; valor total {{value}}",
      freeCostHint3:
        "Coste del proveedor de {{credits}} créditos gratuitos; coste registrado en el {{coverage}} del consumo",
      fundGrants: "Asignados",
      boughtPct: "Comprados %",
      subPct: "Susc. %",
      grantsPct: "Asignados %",
      unknownPct: "Origen desconocido %",
      fundingChart: "Consumo por financiación",
      fundingNote:
        "Qué fondo pagó cada cargo: cupo gratuito, bono de cuenta / boletín, paquetes comprados, suscripción, créditos de referidos o asignaciones de admin. Se guarda al cobrar; origen desconocido solo en cargos antiguos.",
      fundAllowance: "Cuota gratuita",
      fundPurchased: "Comprados",
      fundSubscription: "Suscripción",
      fundBonus: "Bonos asignados",
      fundEarned: "Ganancias por referidos",
      fundUnknown: "Origen desconocido",
      fundFreeBonus: "Bono de cuenta / boletín",
      fundFreeUnknown: "Gratis, nivel no registrado",
      fundAdminGrant: "Asignación de admin",
      change: "vs ant.",
      paidPct: "Pagado %",
      freeCostHint2:
        "Coste del proveedor del uso gratuito; coste registrado en el {{coverage}} del consumo",
      notLoaded: "Informe no cargado. Actualiza para reintentar.",
      freeCost: "Coste del uso gratuito",
      freeCostHint:
        "Coste del proveedor del uso de la cuota gratuita, si consta",
      markup: "Beneficio bruto (coste conocido)",
      markupPct: "Margen de los créditos",
      markupPctHint:
        "Lo que queda tras el coste del proveedor, a valor de lista ({{creditValue}}/crédito), no caja",
      kindNote2:
        "Los créditos de paquete combinan compras, suscripciones y asignaciones de admin; el consumo no registra cuáles.",
      costedSpend: "Consumo con coste registrado",
      costChart: "Consumo con coste registrado vs coste del proveedor",
      marginHint2: "Sobre {{value}} de consumo con coste registrado",
      marginHint:
        "{{value}} del valor consumido tiene datos de coste; margen = ese valor menos el coste del proveedor",
      guestPct: "Invitados %",
      freePct: "Gratis %",
      noCost: "sin datos de coste",
      notEnoughCost: "faltan datos de coste",
      newSpend: "nuevo",
      before: "era {{value}}",
    },
    kpi: {
      planValueUsd: "Usado con suscripciones",
      answers: "Respuestas",
      creditsSpent: "Créditos gastados",
      spendUsd: "Valor gastado",
      guestShare: "Cuota invitados",
      freeShare: "Cuota gratis",
      upstreamCostUsd: "Coste de la IA",
      marginUsd: "Margen bruto",
      marginPct: "Margen",
      activeSpenders: "Personas que usaron créditos",
    },
    hint: {
      peopleAll: "Cuentas, administradores e invitados que usaron la IA",
      planValueUsd:
        "Precio de lista de lo que pasó por tus propias suscripciones. No forma parte del coste de la IA: una suscripción no cobra por petición.",
      costMadeOf:
        "{{reported}} según los proveedores, {{calculated}} calculados con sus listas de precios",
      costWithoutPlan:
        "{{value}} a precio de lista pasaron por suscripciones y no están incluidos",
      answers: "Respuestas recibidas en el chat",
      spendUsd: "Valor de lista a {{creditValue}} por crédito, no cobrado",
      guestShare: "Gastado por visitantes sin cuenta",
      freeShare: "Pagado con el cupo mensual gratis",
      upstreamCostUsd: "Conocido para el {{coverage}} del uso",
      marginUsd: "Valor menos coste del proveedor, solo filas con coste",
      marginPct: "Del valor gastado con datos de coste",
    },
    chart: {
      creditsByDay: "Créditos por día",
      costByDay: "Coste por día",
      actor: "Créditos usados: cuentas, invitados y cuentas eliminadas",
      kind: "Gasto: cupo gratis vs créditos de paquetes",
      kindNote:
        "Los créditos de paquetes incluyen compras, suscripciones y abonos admin.",
      cost: "Valor gastado vs coste del proveedor",
      costNote:
        "El coste del proveedor solo existe donde el cargo lo registró.",
    },
    series: {
      users: "Cuentas",
      guests: "Invitados",
      free: "Cupo gratis",
      pack: "Créditos de paquetes",
      spendUsd: "Valor gastado",
      upstreamCostUsd: "Coste de la IA",
    },
    breakdown: {
      deletedHint:
        "El coste incluye cuentas eliminadas, el número de personas no",
      deletedPeopleHint:
        "Abre una fila para ver quién es. Las cuentas eliminadas comparten una fila: queda su uso, la persona ya no está.",
      model: "Modelo",
      feature: "Función",
      provider: "Proveedor",
      spender: "Persona",
      byModel: "Créditos por modelo",
      byFeature: "Créditos por función",
      byProvider: "Créditos por proveedor",
      topSpenders: "Quién usó más créditos",
      topSpendersHint: "Abre una fila para ver la cuenta o el invitado.",
      drillHint: "Abre una fila para acotar el informe.",
    },
    column: {
      planValueUsd: "Con suscripción",
      answers: "Respuestas",
      topModel: "Usa sobre todo",
      last: "Último uso",
      credits: "Créditos",
      usd: "Valor",
      costUsd: "Coste",
      marginPct: "Margen",
      spenders: "Personas",
      guestShare: "Invitados",
      freeShare: "Gratis",
      transactions: "Cargos",
    },
    label: {
      noModel: "Herramientas sin modelo",
      noFeature: "No registrado",
      noProvider: "No registrado",
      chat: "Chat",
      guest: "Invitado {{id}}",
    },
    filter: {
      actor: "Consumidor",
      creditKind: "Créditos",
      model: "Modelo",
      feature: "Función",
      provider: "Proveedor",
      notCounted: "no incluidos",
    },
    empty: "Sin gasto de créditos en este periodo.",
    findPerson: "Buscar a una persona",
    moreFilters: "Más filtros",
    fewerFilters: "Menos filtros",
    includeInternal: "Incluir admins",
  },
  enums: {
    actor: {
      all: "Todos",
      users: "Cuentas",
      guests: "Invitados",
      deleted: "Cuentas eliminadas",
    },
    creditKind: {
      all: "Todos los créditos",
      free: "Gratis",
      pack: "Todos los paquetes",
      purchased: "Comprados",
      subscription: "Suscripción",
      grants: "Asignados",
    },
  },
};
