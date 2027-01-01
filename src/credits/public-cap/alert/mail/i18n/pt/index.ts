import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  briefWait: "Pedidos grátis tiveram uma breve espera",
  hourClosed: "Cota grátis da hora esgotada",
  resumed: "O acesso grátis foi retomado aos poucos",
  onPace:
    "Nenhuma ação necessária. Às {{time}}, {{percent}} da cota diária tinha sido usada, dentro do previsto.",
  delayed: "Tentativas com atraso",
  previousHour: "Hora anterior: {{count}}",
  visitors: "Visitantes que esperaram",
  waitOffered: "Espera informada",
  waitMax: "Até {{duration}}",
  abandoned: "Nenhuma atividade no chat registrada em {{hours}} horas",
  notMeasured: "Não medidas",
  delayedByHour: "Tentativas com atraso por hora",
  peak: "Pico às {{time}}, com {{count}} tentativas em espera.",
  quotaUsed: "Cota grátis usada",
  reviewPace:
    "Revise a cota de hoje se o acesso grátis precisar durar até a renovação.",
  projection: "Nesse ritmo, a cota acaba por volta das {{time}}.",
  monitor: "Por enquanto, nenhuma ação é necessária.",
  closed:
    "O acesso grátis volta às {{time}}. Os créditos comprados continuam disponíveis.",
  pace: "Créditos por hora",
  action: "O que fazer",
  review:
    "Revise a cota se for preciso liberar o acesso grátis antes da renovação.",
  zone: "Fuso horário",
  reset: "Renovação da cota",
  allowance: "Cota de créditos",
  report: {
    runsOut: {
      subject:
        "Os créditos grátis acabam por volta das {{time}}, cerca de {{count}} pessoas novas ficariam sem resposta",
      subjectShort: "Os créditos grátis acabam por volta das {{time}}",
      summary:
        "Às {{now}}, {{used}} dos {{cap}} créditos grátis de hoje já foram usados. No ritmo das últimas horas, o resto dura até umas {{time}}, {{hours}} horas antes da renovação das {{reset}}.",
      ifNothing:
        "Das {{time}} até as {{reset}} ninguém recebe resposta grátis. Quem comprou não é afetado.",
    },
    usedUp: {
      subject:
        "Créditos grátis esgotados, sem respostas grátis até as {{reset}}",
      summary:
        "Os {{cap}} créditos grátis de hoje acabaram às {{time}}. O chat grátis reabre às {{reset}}.",
      ifNothing:
        "O chat grátis fica fechado até as {{reset}}. Quem comprou não é afetado.",
    },
    solved: {
      subject: "Resolvido: os créditos grátis voltaram a bastar",
      summary:
        "Foram usados {{used}} de {{cap}} créditos grátis. Pessoas novas sem resposta nesse dia: {{count}}.",
    },
    effects: {
      without: "Pessoas novas sem resposta hoje",
      waited: "Pessoas que voltaram e esperaram hoje",
      people: "Pessoas com respostas grátis",
      signups: "Contas novas",
      buyers: "Créditos grátis usados hoje por compradores",
      all: "Todos os créditos grátis de hoje, com compradores",
      allOf: "{{total}} de no máximo {{ceiling}}",
      cost: "Custo dos créditos grátis",
      newPerHour: "Pessoas novas atendidas por hora",
    },
    cause: {
      people:
        "Mais gente que ontem neste horário: {{now}} em vez de {{before}}.",
      use: "Cada pessoa usa mais que ontem: {{now}} créditos em vez de {{before}}.",
      cap: "Pessoas e uso estão como ontem. {{cap}} créditos por dia não bastam para isso.",
      unknown: "Não há uso de ontem para comparar.",
      group: "{{name}}: {{now}} créditos, ontem {{before}}",
    },
    raise: {
      title: "Aumentar os créditos grátis para {{cap}} por dia",
      effect:
        "Vale na hora e fica até alguém mudar. Custa no máximo {{usd}} a mais por dia.",
      enough: "No ritmo atual, dura até a renovação.",
      short:
        "Mesmo assim acabam por volta das {{time}}. Acima de {{limit}} é preciso o sim do dono.",
      link: "Mudar a quantidade",
    },
    waves: {
      title: "Conferir se as contas novas são de pessoas reais",
      effect:
        "Hoje {{now}} contas novas, ontem {{before}}. Mostra as ondas de cadastro dos últimos 2 dias e não muda nada.",
      link: "Ondas de cadastro",
    },
    look: {
      title: "Ver quem usa os créditos grátis",
      effect: "Mostra os números de hoje e não muda nada.",
    },
  },
};
