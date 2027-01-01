import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  own: {
    add: "Adicionar pessoa",
    hint: "Pessoas com valores diferentes.",
    title: "Limites próprios",
  },
  tag: "Limites",
  enums: {
    window: { day: "Dia", week: "Semana", month: "Mês" },
    mode: { buy: "Comprar créditos", ask: "Pedir a um administrador" },
    source: { default: "Padrão", own: "Limite próprio", none: "Sem limite" },
    requestStatus: {
      open: "Em aberto",
      approved: "Aprovado",
      declined: "Recusado",
    },
  },
  refused: {
    day: {
      reached:
        "Seu limite diário de {{limit}} créditos acabou. Ele recomeça: {{resetsAt}}.",
      tooLittle:
        "Isso precisa de pelo menos {{needed}} créditos. Do seu limite diário de {{limit}} créditos restam {{left}}. Ele recomeça: {{resetsAt}}.",
    },
    week: {
      reached:
        "Seu limite semanal de {{limit}} créditos acabou. Ele recomeça: {{resetsAt}}.",
      tooLittle:
        "Isso precisa de pelo menos {{needed}} créditos. Do seu limite semanal de {{limit}} créditos restam {{left}}. Ele recomeça: {{resetsAt}}.",
    },
    month: {
      reached:
        "Seu limite mensal de {{limit}} créditos acabou. Ele recomeça: {{resetsAt}}.",
      tooLittle:
        "Isso precisa de pelo menos {{needed}} créditos. Do seu limite mensal de {{limit}} créditos restam {{left}}. Ele recomeça: {{resetsAt}}.",
    },
    ask: "Precisa de mais agora? Peça um limite maior: {{url}}",
    contact: "Um administrador pode aumentar seu limite.",
    message: "{{reason}} {{next}}",
  },
  errors: {
    validation: "Confira os campos marcados e tente de novo.",
    network: "Sem conexão. Tente de novo.",
    unauthorized: "Entre na sua conta para continuar.",
    forbidden: "Só administradores podem fazer isso.",
    notFound: "Essa pessoa ou esse pedido não existe mais.",
    server: "Não deu certo. Nada mudou. Tente de novo.",
    unsaved: "Salve ou descarte suas alterações primeiro.",
    conflict: "Isso mudou nesse meio-tempo. Recarregue a página.",
    amountMissing:
      "Informe um valor para o limite próprio ou escolha outra opção.",
    alreadyOpen:
      "Você já tem um pedido em aberto. Você recebe um e-mail quando ele for decidido.",
    alreadyDecided: "Esse pedido já foi decidido.",
    notHigher: "Informe mais do que seu limite atual de {{limit}} créditos.",
    noLimitSet: "Você não tem limite para esse período.",
    onlyAsk: "Nesta plataforma os créditos são comprados. Não há o que pedir.",
    locked: "Esta plataforma vende créditos. Não há limites para definir.",
  },
  fields: {
    mode: "Quando alguém chega ao limite",
    timeZone: "Fuso horário",
    day: "Créditos por dia",
    week: "Créditos por semana",
    month: "Créditos por mês",
    limits: "Limites",
    locked: "Fixo",
    openRequests: "Pedidos em aberto",
    user: "Pessoa",
    userId: "Pessoa",
    userIdHint: "De quem você quer ver os limites",
    daySource: "Limite por dia",
    weekSource: "Limite por semana",
    monthSource: "Limite por mês",
    decision: "Decisão",
    requestId: "Pedido",
    note: "Resposta para a pessoa (opcional)",
    window: "Qual limite?",
    amount: "Novo limite em créditos",
    reason: "Para que você precisa?",
    request: "Pedido",
    exempt: "Sem limite",
    applied: "Aplicado",
  },
  settings: {
    title: "Limites",
    description:
      "Quantos créditos cada pessoa pode usar por dia, semana e mês, e o que acontece no limite.",
    changeTitle: "Mudar limites",
    changeDescription:
      "Defina os limites com que todos começam. Um valor omitido fica como está, null significa sem limite.",
    buyHint:
      "Todos veem preços e planos e compram créditos. Um limite definido aqui continua valendo.",
    askHint:
      "Preços e planos somem. Todos usam os créditos dos seus limites e pedem mais a você. Você recebe um e-mail.",
    changeMode: "Mudar em Módulos",
    everybody: "Limites para todos",
    everybodyHint:
      "Defina um, dois ou os três. Campo vazio significa sem limite. O primeiro atingido para o próximo pedido; uma resposta em andamento sempre termina. 1 crédito equivale a {{creditValue}}.",
    openEnd: "Sem limite, cada um pode usar por sua conta o quanto quiser.",
    startsDay: "Começa todo dia às 00:00",
    startsWeek: "Começa na segunda às 00:00",
    startsMonth: "Começa no dia 1º às 00:00",
    timeZoneUnset: "Até você salvar, vale UTC: o dia começa às 00:00 UTC.",
    timeZoneHint: "À meia-noite neste fuso começam um novo dia, semana e mês.",
    save: "Salvar limites",
    saveNext: "Salvar e continuar",
    back: "Voltar",
    chooseTimeZone: "Escolha um fuso horário",
    saved: "Salvo. Os limites valem a partir do próximo pedido.",
  },
  user: {
    change: "Mudar limite",
    account: "Abrir conta",
    title: "Limites",
    description: "O que essa pessoa usou e o que pode usar.",
    changeTitle: "Mudar os limites de uma pessoa",
    changeDescription:
      "Dê a uma pessoa um limite próprio por dia, semana ou mês, ou decida o pedido em aberto dela.",
    used: "{{used}} de {{limit}} créditos usados",
    usedNoLimit: "{{used}} créditos usados, sem limite",
    resets: "Recomeça: {{at}}",
    defaultOf: "Padrão: {{limit}}",
    defaultNone: "Padrão: sem limite",
    exempt: "Administradores não têm limite.",
    save: "Salvar limites",
    saved: "Salvo. Os limites valem a partir do próximo pedido.",
  },
  request: {
    asksDay: "{{name}} pede {{amount}} créditos por dia",
    asksWeek: "{{name}} pede {{amount}} créditos por semana",
    asksMonth: "{{name}} pede {{amount}} créditos por mês",
    approve: "Definir este limite",
    decline: "Recusar",
    decided: "Decidido. {{name}} recebe um e-mail.",
  },
  requests: {
    title: "Pedidos de limite",
    description: "Quem pede um limite maior. O mais antigo vem primeiro.",
    empty: "Nenhum pedido em aberto",
    emptyHint: "Pedidos novos aparecem aqui e chegam por e-mail.",
    open: "Decidir",
  },
  mine: {
    title: "Seus limites",
    description: "O que você usou e quando recomeça.",
    unlimited: "Você não tem limite.",
    exempt: "Você é administrador. Nada limita você.",
    notEnough: "Isso pede mais créditos do que resta nos seus limites.",
    formTitle: "Pedir um limite maior",
    postDescription: "Peça um limite maior aos administradores.",
    submit: "Enviar pedido",
    waitingDay:
      "Você pediu {{amount}} créditos por dia. Você recebe um e-mail quando for decidido.",
    waitingWeek:
      "Você pediu {{amount}} créditos por semana. Você recebe um e-mail quando for decidido.",
    waitingMonth:
      "Você pediu {{amount}} créditos por mês. Você recebe um e-mail quando for decidido.",
    lastDeclined: "Seu último pedido foi recusado.",
    lastApproved: "Seu último pedido foi aprovado.",
    contact: "Um administrador pode aumentar seus limites.",
  },
  success: {
    title: "Pronto",
    description: "Os limites estão atualizados.",
    sent: "Pedido enviado",
    sentHint: "Você recebe um e-mail quando for decidido.",
  },
  mail: {
    requestSubject: "{{name}} pede um limite maior",
    reason: "Motivo",
    usage: "Uso e limites",
    window: "Período",
    used: "Usado",
    limit: "Limite",
    requestButton: "Definir o limite ou recusar",
    approvedSubjectDay: "Agora você tem {{amount}} créditos por dia",
    approvedSubjectWeek: "Agora você tem {{amount}} créditos por semana",
    approvedSubjectMonth: "Agora você tem {{amount}} créditos por mês",
    approvedNone: "Você não tem mais limite",
    declinedSubject: "Seu limite continua o mesmo",
    approvedBody: "Seu novo limite já está valendo.",
    declinedBody: "Um administrador recusou seu pedido.",
    noteTitle: "A resposta:",
    answerButton: "Ver seus limites",
  },
};
