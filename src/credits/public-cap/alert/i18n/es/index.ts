import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  mail: {
    subject: "Límite diario del plan gratuito al {{percent}}",
    hourly: "Plan gratuito: {{trigger}}",
    full: "Cupo de la hora agotado",
    refused: "El límite de la hora rechazó solicitudes",
    step: "Tramo actual agotado",
    reopen: "Las solicitudes esperaron hasta la siguiente hora",
    usage:
      "Se han usado {{used}} de {{cap}} créditos diarios compartidos ({{percent}}).",
    checked: "Comprobado a las {{time}} UTC.",
    reset: "El cupo diario se restablece a las {{time}} UTC.",
    cost: "Coste estimado del proveedor: {{used}} consumidos, {{cap}} al llegar al límite.",
    coverage:
      "Hay precios del proveedor para {{priced}} de {{total}} créditos. El resto se estima a la tarifa estándar antes del recargo.",
    raise: "Para subir el límite diario, ejecuta {{command}}.",
    top: "Usuarios con mayor consumo de créditos",
    pools: "Grupos",
    users: "Cuentas con sesión iniciada",
    leads: "Visitantes",
    consumers: "{{group}} con consumo registrado: {{count}}",
    effect:
      "Cuando se agota el cupo diario, los visitantes y las cuentas sin créditos pagados pueden usar su saldo gratuito al restablecerse. Los créditos pagados siguen disponibles.",
    early:
      "Una solicitud puede rechazarse antes si su coste estimado supera el cupo restante.",
    slots: "Cupos por hora (UTC), distribuidos en {{steps}} tramos",
    elapsed: "Primer cruce registrado o rechazo tras {{minutes}} min",
    refusals: "Rechazos",
    stepWait: "Esperas hasta el siguiente tramo",
    reopenWait: "Esperas hasta la siguiente hora",
  },
  quotaAlertTitle: "Aviso del límite de créditos gratis",
  action: "Comprobar el consumo",
  description:
    "Thea envía un correo al equipo de operaciones cuando el consumo de créditos gratis alcanza el 80 % o el 100 % del límite diario.",
  alertsSent: "Avisos enviados",
  success: {
    title: "Consumo comprobado",
    description: "La comprobación ha terminado.",
  },
  errors: {
    failed: {
      title: "No se pudo comprobar el consumo",
      description: "Consulta el registro del servidor para ver el motivo.",
    },
  },
};
