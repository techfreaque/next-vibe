import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Uso por fuente",
  description:
    "Ejecuciones del propietario liquidadas en los últimos siete días.",
  runs: "Ejecuciones",
  listValue: "Valor a precio de lista en USD",
  reported: "Costo informado en USD",
  estimated: "Costo estimado en USD",
  remoteCost: "Cargo a la billetera remota en USD",
  missingCash: "Cargos sin costo registrado",
  missingValue: "Cargos sin valor de lista",
  loading: "Cargando el uso por fuente",
  empty: "No hubo ejecuciones del propietario en los últimos siete días",
  unavailable: "No disponible",
  apiKey: "Clave de API",
  subscription: "Suscripción",
  remoteSource: "Billetera remota",
  failed: "No se pudo cargar el uso por fuente",
  forbidden:
    "Solo un administrador de la instancia local puede consultar este informe",
  settings: "Configuración de fuentes",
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
