import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Mi uso por proveedor",
  description:
    "Solo lo que ejecutaste tú. Lo que usaron todos está en Uso y costes.",
  provider: "Proveedor",
  paidWith: "Pagado con",
  runs: "Solicitudes",
  cost: "Costo",
  costNote:
    "Informado por el proveedor o, si falta, estimado. Una suscripción no cuesta nada por solicitud.",
  listValue: "Valor a precio de lista en USD",
  reported: "Costo informado en USD",
  estimated: "Costo estimado en USD",
  remoteCost: "Cargo a la billetera remota en USD",
  missingCash: "Cargos sin costo registrado",
  missingValue: "Cargos sin valor de lista",
  loading: "Cargando el uso por fuente",
  empty: "No hubo uso de IA en este período",
  unavailable: "No disponible",
  noProvider: "Proveedor no registrado",
  apiKey: "Clave de API",
  subscription: "Suscripción",
  remoteSource: "Billetera remota",
  failed: "No se pudo cargar el uso por fuente",
  forbidden:
    "Solo un administrador de la instancia local puede consultar este informe",
  settings: "Reglas para tus suscripciones",
  footerVia: "vía {{source}}",
  footerCost: "coste {{amount}}",
  footerValue: "valor {{amount}}",
  footerNoLocalCharge: "Sin cargos en créditos locales",
  footerObservedWeek: "la cuenta consumió un {{percent}} del cupo semanal",
  footerQuotaUnavailable: "consumo semanal no disponible",
  footerSubscription: "suscripción a {{provider}}",
  footerApiKey: "clave API de {{provider}}",
  footerRemoteWallet: "saldo en {{instance}}",
};
