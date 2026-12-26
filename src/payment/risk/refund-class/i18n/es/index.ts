import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Marcar reembolso como protector",
  description:
    "Los reembolsos hechos desde el panel del proveedor de pago cuentan como protección contra el fraude, no como reembolsos a clientes.",
  payments: "ID de pago",
  reason: "Motivo interno",
  save: "Marcar como protector",
  saved: "Reembolsos marcados como protectores.",
  marked: "Recién marcados",
  alreadyMarked: "Ya marcados",
  errors: {
    forbidden: "Se requiere acceso de administrador.",
    missing: "No hay reembolsos completados para estos pagos.",
    validation:
      "Introduce de 1 a 50 ID de pago separados por espacios o comas, y un motivo.",
    failed: "No se pudieron marcar los reembolsos.",
  },
};
