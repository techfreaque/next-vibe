import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Enviar boletines aprobados",
  description:
    "Envía los boletines que has aprobado: repartidos por igual y de día en la zona horaria de cada lector. La tarea se ejecuta cada minuto.",
  dryRun: "Mostrar solo el plan",
  dryRunHint: "Muestra cuántos correos salen en cada hora. No envía nada.",
  maxPerHour: "Máximo de correos por hora",
  firstHour: "Correos en la primera hora",
  checkAfter: "Revisar rebotes y quejas a partir de tantos correos",
  maxBouncePercent: "Parar si los rebotes superan (%)",
  maxComplaintPercent: "Parar si las quejas superan (%)",
  sent: "Enviados ahora",
  waiting: "En espera",
  paused: "Parados",
  plan: "Plan",
  hour: "Hora (UTC)",
  active: "Con plan activo",
  churned: "Tuvieron un plan",
  never: "Nunca tuvieron plan",
  total: "Total",
  done: "Listo.",
  failed: "No se pudo enviar el boletín. Inténtalo de nuevo.",
  pausedTitle: "Boletín parado",
  pausedMail:
    "«{{subject}}» se paró tras {{sent}} correos: {{bounced}} rebotados, {{complained}} quejas. El resto espera. Para seguir, sube el límite en la tarea «newsletter-send».",
};
