import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  metric: {
    balance: "Saldo",
    threshold: "Umbral",
    elapsed: "Horas transcurridas",
    runway: "Horas restantes estimadas",
    spend: "Gasto",
    cost: "Coste del proveedor",
    charged: "Cobrado a clientes",
    billed: "Créditos facturados",
    count: "Pagos sin completar",
    rate: "Tasa",
    average: "Promedio diario reciente",
    disputes: "Disputas",
    refunds: "Reembolsos",
    cancellations: "Suscripciones de pago finalizadas",
    cap: "Límite de gasto",
    margin: "Margen neto",
    ledger: "Coste contabilizado",
    unexplained: "Diferencia sin explicar",
    unavailable: "No se pudo consultar el saldo del proveedor.",
    emptyHosts:
      "{{provider}} se ha quedado sin saldo en sus propios servidores: {{hosts}}. Precio actual de entrada y salida por 1 M de tokens: {{prices}}. Nuestro saldo está bien: escribe a {{provider}}.",
    exhausted: "El proveedor rechaza las solicitudes porque se agotó su cuota.",
    topUp:
      "Comprueba el saldo y el límite de la clave de API. Recarga el saldo o aumenta el límite si hace falta.",
  },
  action: "Qué hacer",
  buyers: "Compradores",
  paid: "Compras pagadas",
  declined: "Rechazos del banco",
  sincePaid: "Horas desde el último pago",
  margins:
    "Revisa los precios y cargos de proveedores que más pesan en el coste.",
  spend: "Compara el gasto reciente del proveedor con el registro de uso.",
  refunds: "Busca un motivo común en las devoluciones.",
  disputes: "Abre los pagos en disputa y comprueba los plazos de respuesta.",
  cancellations:
    "Revisa por qué terminaron los periodos pagados, incluidos los fallos de renovación y los plazos prepagados que vencieron.",
  billing: "Compara la factura del proveedor con el registro de uso.",
  checkout: "Revisa el pago con tarjeta y los webhooks de pagos.",
  checkoutDeclined:
    "Revisa qué tienen en común las compras sin terminar. Algunos intentos llegaron al banco.",
};
