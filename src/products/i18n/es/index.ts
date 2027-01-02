import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  catalogUnits: {
    piece: "unidad",
    box: "caja",
    hour: "hora",
    pack: "paquete",
    license: "licencia",
    month: "mes",
  },
  // Lines of orders and other documents
  documentLine: {
    positionNumber: "Posición",
    section: "Apartado",
    unit: "Unidad",
    noUnit: "Sin unidad",
    shape: "Posiciones, unidades y apartados",
    units: {
      H87: "ud",
      HUR: "h",
      DAY: "día",
      MTR: "m",
      MTK: "m²",
      MTQ: "m³",
      KGM: "kg",
      TNE: "t",
      LTR: "l",
      KMT: "km",
      SET: "juego",
      LS: "alzado",
      C62: "unidad",
    },
    counted: {
      DAY: { one: "día", few: "días", many: "días", other: "días" },
      HUR: { one: "h", few: "h", many: "h", other: "h" },
      SET: { one: "juego", few: "juegos", many: "juegos", other: "juegos" },
      C62: {
        one: "unidad",
        few: "unidades",
        many: "unidades",
        other: "unidades",
      },
    },
    searchProduct: "Nombre o referencia",
    noProduct: "No se encontró ningún producto.",
    supplierPrice: "Precio del proveedor",
    supplierPricesOnSave: "Al guardar se aplican los precios del proveedor",
    item: "Artículo o servicio",
    itemExample: "¿Qué es?",
    quantity: "Cantidad",
    unitPrice: "Precio por unidad sin impuestos",
    discount: "Dto. %",
    taxRate: "IVA",
    otherRate: "Otro tipo",
    total: "Total",
    net: "Neto",
    add: "Añadir línea",
    remove: "Quitar línea",
    empty: "Aún no hay líneas. También se pueden añadir más tarde.",
    invalid: {
      description: "Escribe de qué se trata.",
      quantity: "La cantidad debe ser mayor que 0.",
      unitPrice: "Indica el precio.",
      discount: "Revisa el descuento.",
      taxRate: "Revisa el tipo de IVA.",
    },
    pick: "Elegir un producto",
    linked: "De la lista de productos",
    unlink: "Desvincular",
    listPrice: "Precio de tarifa",
    noListPrice:
      "Este producto aún no tiene precio de tarifa. Introduce el importe.",
    pricesLoading: "Cargando precios…",
    pricesOnSave: "Al guardar se aplican los precios de tarifa",
  },

  // Product category
  category: "Productos",

  // Enums
  enums: {
    productType: {
      service: "Servicio",
      physical: "Mercancía",
      digital: "Digital",
    },
  },

  // Product summary (single source of truth)
  summary:
    "Puedes empezar gratis. Tienes {{freeCredits}} créditos al mes sin cuenta, {{freeCreditsSignedIn}} con una cuenta gratis y {{freeCreditsMax}} si también te suscribes al boletín. Hay cuatro planes mensuales: {{subCredits}} créditos por {{subPrice}}, {{plusCredits}} por {{plusPrice}}, {{proCredits}} por {{proPrice}} y {{ultraCredits}} por {{ultraPrice}}. Con una suscripción puedes recargar cuando quieras con paquetes de {{packCredits}} créditos por {{packPrice}} que nunca vencen.",

  // Free tier product
  free: {
    name: "Plan gratuito",
    description: "Empieza con créditos gratis. No necesitas tarjeta.",
  },

  // Subscription product
  subscription: {
    name: "Starter",
    description:
      "{{subCredits}} créditos al mes para usar con los {{modelCount}} modelos de chat",
    longDescription:
      "Suscripción mensual con {{subCredits}} créditos para los {{modelCount}} modelos de chat",
    price: "Precio de la suscripción mensual",
    cta: "Suscribirme",
    features: {
      credits: "{{subCredits}} créditos al mes",
      allModels: "Los {{modelCount}} modelos de chat",
      allFeatures: "Todas las funciones incluidas",
      cancel: "Cancela cuando quieras",
    },
  },

  // Higher subscription tiers (credits and prices come from config)
  subscriptionPlus: {
    name: "Plus",
  },
  subscriptionPro: {
    name: "Pro",
  },
  subscriptionUltra: {
    name: "Ultra",
  },

  // Credit pack product
  creditPack: {
    name: "Paquete de créditos",
    description:
      "Solo disponible con una suscripción activa. Los créditos de los paquetes no caducan.",
    longDescription:
      "¿Te quedan pocos créditos antes de renovar? Añade un paquete. Los créditos se suman a los de tu plan mensual y nunca vencen.",
    features: {
      credits: "{{packCredits}} créditos por paquete",
      allModels: "Incluye los {{modelCount}} modelos de chat",
      allFeatures: "Todas las funciones incluidas",
      multiple: "Compra varios paquetes",
      permanent: "Los créditos nunca vencen",
    },
  },

  // Large credit pack: retired, no longer sold. Shown only on past purchases.
  creditPackLarge: {
    name: "Paquete grande de créditos (retirado)",
    description:
      "Ya no está a la venta. Los créditos que compraste siguen vigentes.",
  },
};
