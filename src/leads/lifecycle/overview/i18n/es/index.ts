import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Ciclo de vida",
  preview: "Previsualizar la incorporación de registros",
  settings: "Ajustes",
  refresh: "Actualizar resumen",
  loading: "Cargando el estado del ciclo de vida…",
  journeys: "Recorridos",
  activeHelp:
    "Las incorporaciones activas incluyen a los contactos que esperan un paso futuro.",
  activeCount: "{{count}} activos",
  noJourneys: "No hay recorridos para mostrar.",
  steps: "Pasos del recorrido",
  enrolled: "Incorporaciones totales",
  sent: "Correos enviados",
  sent24h: "Enviados en las últimas 24 horas",
  paid: "Pagaron en los 7 días tras un correo",
  pausedTitle: "Envío programado en pausa",
  runningTitle: "Envío programado activo",
  pausedBody:
    "La incorporación y el envío programados están en pausa. Aún puedes previsualizar o incorporar manualmente los registros aptos.",
  noSendsTitle: "Los correos de las secuencias están desactivados",
  noSendsBody:
    "El máximo por ejecución es 0, así que no sale ningún correo de las secuencias. Los contactos se siguen incorporando y los avisos de pago fallido se siguen enviando.",
  runningBody:
    "Las ejecuciones programadas incorporan a los contactos aptos y procesan los correos pendientes de envío.",
  interval: "Mínimo de horas entre correos",
  sendLimit: "Máximo de envíos por ejecución",
  window: "Plazo de incorporación automática en días",
  consent: "Consentimiento de marketing para titulares de cuentas",
  consentOn: "Obligatorio",
  consentOff: "Opcional",
  pause: "Pausar el envío programado",
  resume: "Reanudar el envío programado",
  pauseHelp:
    "Las ejecuciones programadas dejarán de incorporar contactos y enviar correos. Las incorporaciones existentes se conservan.",
  resumeHelp:
    "Las ejecuciones programadas podrán volver a incorporar contactos aptos y enviar correos pendientes.",
  saving: "Guardando…",
  saveError: "No se pudo cambiar el envío programado",
};
