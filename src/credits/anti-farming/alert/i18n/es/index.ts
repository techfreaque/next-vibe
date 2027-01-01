import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  cases: {
    wave: {
      subject: "{{count}} registros automáticos el {{day}}",
      summary:
        "Un script creó {{count}} cuentas el {{day}}. Ese día hubo {{all}} registros, lo normal es {{normal}}.",
      ifNothing:
        "No pasa nada más. Las cuentas comparten un solo saldo gratis y comprar sigue funcionando.",
    },
    limits: {
      subject:
        "Límites de créditos gratis alcanzados {{count}} veces en una hora",
      summary:
        "En una hora, {{count}} intentos desde {{networks}} redes toparon con nuestros límites de créditos gratis. Los límites aguantaron.",
      ifNothing:
        "No se cae nada. Todos pueden seguir registrándose y comprando.",
    },
  },
  cause: {
    unopened:
      "Se pidieron códigos de registro sin que nuestra aplicación se abriera nunca en un navegador. Eso solo lo hace un script.",
    pattern:
      "Las cuentas se crearon de la misma forma en poco tiempo: {{label}}",
    limits: "Lo más frecuente: {{limit}} ({{network}}).",
  },
  limit: {
    accounts: "demasiadas cuentas en una red",
    signups: "demasiados registros en una red",
    hosting: "demasiadas cuentas en un mismo proveedor de alojamiento",
    visitors: "demasiadas visitas desde una dirección",
    related: "las visitas relacionadas comparten un solo saldo",
  },
  steps: {
    shared: {
      title: "Las cuentas comparten un solo saldo gratis",
      effect:
        "No pueden multiplicar los créditos gratis. Los créditos comprados siguen en cada cuenta y nadie está bloqueado.",
    },
    look: {
      title: "Comprueba que no haya personas reales",
      effect:
        "Muestra la oleada y cuántas de sus cuentas se usan de verdad. No cambia nada.",
      link: "Abrir las oleadas",
    },
    undo: {
      title: "Libera la oleada si son personas reales",
      effect:
        "Cada cuenta recupera su propio saldo gratis y la regla deja esta oleada en paz para siempre.",
      link: "Abrir la liberación",
    },
    report: {
      title: "Mira las redes",
      effect:
        "Comprueba si hay una escuela o una empresa entre ellas. No cambia nada.",
      link: "Abrir el informe",
    },
  },
  figures: {
    accounts: "Cuentas",
    credits: "Créditos gratis usados",
    cost: "Coste para nosotros",
    signups: "Registros ese día",
    signals: "Intentos",
    networks: "Redes",
    wave: "Oleada",
  },
  tables: {
    networks: "Redes",
    limit: "Límite",
    count: "Intentos",
  },
  over: {
    subject: "Resuelto: {{subject}}",
    wave: "No se sumaron más cuentas. Al final, {{count}} cuentas usaron {{credits}} créditos gratis, que nos costaron {{cost}}.",
    limits: "Los intentos han parado. No queda nada por hacer.",
  },
};
