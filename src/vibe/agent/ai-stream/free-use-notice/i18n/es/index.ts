import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: {
    now: "Hay demasiado tráfico ahora",
    today: "Hoy hay demasiado tráfico",
    share: "Ya has usado tu parte gratis de hoy",
    shareSmall: "Tu parte gratis de hoy ya no alcanza",
    running: "Tu último mensaje aún se está respondiendo",
    open: "El chat gratis vuelve a estar abierto",
    openShare: "Tienes una nueva parte gratis",
  },
  reason: {
    now: "Ahora mismo hay más gente usándolo gratis de la que podemos atender.",
    day: "Hoy ha venido más gente de la que podemos atender gratis.",
    sameForAll: "Es igual para todos.",
    sameForReturning: "Esperan todos los que ya chatearon aquí.",
    sameForOthers: "No es por ti: otros también esperan.",
    modelsChat: "El chat gratis con modelos grandes está en pausa para todos.",
    modelsAny: "El uso gratis de modelos grandes está en pausa para todos.",
    shareWhy:
      "El uso gratis tiene una parte por día, para que alcance para muchos.",
    deviceWhy: "El chat gratis tiene una parte diaria por dispositivo y red.",
    runningWhy:
      "La respuesta está usando el resto de tus créditos gratis. Cuando termine, podrás enviar este mensaje.",
    wasPaused: "Estaba en pausa por exceso de tráfico.",
  },
  credits: {
    none: "Aparte de eso, ya no te quedan créditos gratis este mes.",
    renewed: "Tus créditos gratis se renuevan en ese mismo momento.",
    keep: "Conservas tus {{balance}} créditos gratis para los próximos días.",
    keepUnknown:
      "Conservas el resto de tus créditos gratis para los próximos días.",
  },
  when: {
    again: "Vuelve a abrir {{when}}.",
    latest: "Podrás seguir {{when}} como muy tarde.",
    soon: "en menos de un minuto",
    todayAt: "hoy a las {{time}}",
    tomorrowAt: "mañana a las {{time}}",
    dateAt: "el {{date}} a las {{time}}",
  },
  action: {
    sendNow: "Enviar mi mensaje",
    autoSend: "Enviar mi mensaje entonces",
    keepOpen: "Deja esta página abierta",
    sending: "Enviando tu mensaje.",
    skip: "Sin esperas: {{plan}}, {{price}}/mes",
    signUp: "Regístrate gratis",
    account: "{{credits}} créditos al mes y conservas el chat",
    tryModel: "Seguir con {{model}}",
    notify: "Avísame por correo",
    booked: "Listo. Te escribiremos {{when}}.",
  },
  message: "{{title}}. {{text}}",
  bar: "Mucho tráfico: en pausa",
};
