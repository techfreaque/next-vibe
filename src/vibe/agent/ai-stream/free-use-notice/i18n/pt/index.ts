import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: {
    now: "Há tráfego demais agora",
    today: "Há tráfego demais hoje",
    share: "Sua parte grátis de hoje acabou",
    shareSmall: "Sua parte grátis de hoje não basta mais",
    running: "Sua última mensagem ainda está sendo respondida",
    open: "O chat grátis abriu de novo",
    openShare: "Você tem uma nova parte grátis",
  },
  reason: {
    now: "Há mais gente usando de graça agora do que conseguimos atender.",
    day: "Hoje veio mais gente do que conseguimos atender de graça.",
    sameForAll: "Vale para todos.",
    sameForReturning: "Todos que já conversaram aqui esperam.",
    sameForOthers: "Não é com você: outros também esperam.",
    modelsChat: "O chat grátis com modelos maiores está pausado para todos.",
    modelsAny: "O uso grátis de modelos maiores está pausado para todos.",
    shareWhy: "O uso grátis tem uma parte por dia, para dar para muita gente.",
    deviceWhy: "O chat grátis tem uma parte diária por dispositivo e rede.",
    runningWhy:
      "A resposta está usando o resto dos seus créditos grátis. Quando terminar, você pode enviar esta mensagem.",
    wasPaused: "Ele estava pausado por excesso de tráfego.",
  },
  credits: {
    none: "Além disso, você não tem mais créditos grátis neste mês.",
    renewed: "Seus créditos grátis são renovados no mesmo momento.",
    keep: "Seus {{balance}} créditos grátis continuam com você nos próximos dias.",
    keepUnknown:
      "O resto dos seus créditos grátis continua com você nos próximos dias.",
  },
  when: {
    again: "Abre de novo {{when}}.",
    latest: "Você pode continuar {{when}}, no máximo.",
    soon: "em menos de um minuto",
    todayAt: "hoje às {{time}}",
    tomorrowAt: "amanhã às {{time}}",
    dateAt: "em {{date}} às {{time}}",
  },
  action: {
    sendNow: "Enviar minha mensagem",
    autoSend: "Enviar minha mensagem depois",
    keepOpen: "Deixe esta página aberta",
    sending: "Enviando sua mensagem.",
    skip: "Sem esperar: {{plan}}, {{price}}/mês",
    signUp: "Criar conta grátis",
    account: "{{credits}} créditos por mês, e o chat fica",
    tryModel: "Continuar com {{model}}",
    notify: "Me avise por e-mail",
    booked: "Pronto. Vamos te escrever {{when}}.",
  },
  message: "{{title}}. {{text}}",
  bar: "Muito tráfego: em pausa",
};
