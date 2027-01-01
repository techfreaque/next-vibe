import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Alertas",
  description:
    "O que está errado agora, por quê e o que fazer. Os casos resolvidos ficam aqui com o histórico.",
  empty: "Nenhum alerta",
  fields: {
    state: "Situação",
    kind: "Assunto",
    id: "ID do caso",
    limit: "Quantos",
  },
  enums: {
    kind: {
      freePool: "Créditos grátis",
      payment: "Pagamentos e fraude",
      provider: "Provedores de IA",
      finance: "Vendas e margem",
      system: "App e servidores",
      signups: "Cadastros e abuso",
      model: "Modelos de IA",
      apiAccess: "Contas de API bloqueadas",
    },
    state: {
      open: "Aberto",
      solved: "Resolvido",
    },
    event: {
      opened: "Começou",
      worse: "Piorou",
      newCause: "Nova causa",
      solved: "Resolvido",
    },
  },
  mail: {
    note: "Nota",
    normal: "normal: {{value}}",
    cause: "Causa mais provável",
    causeCounted: "Causa",
    steps: "O que fazer",
    done: "Já feito: {{step}}",
    undo: "Para desfazer: {{how}}",
    ifNothing: "Se ninguém fizer nada",
    next: "Próximo e-mail",
    nextOpen: "Só se piorar, surgir outra causa ou o caso for resolvido.",
    nextSolved: "Nenhum. O caso está encerrado.",
  },
  close: {
    title: "Fechar um alerta",
    description:
      "Encerra um alerta aberto quando a decisão está tomada e não resta nada a fazer. A nota fica no histórico e segue no último e-mail.",
    note: "O que você decidiu?",
    notePlaceholder: "Verificado: pessoa real, os pagamentos ficam.",
    submit: "Fechar alerta",
    done: "Alerta fechado",
    gone: "Este alerta não existe ou já está fechado.",
  },
  check: {
    title: "Verificar alertas abertos",
    description:
      "Fecha os alertas resolvidos e envia os e-mails que não puderam sair.",
    closed: "Fechados",
    waiting: "E-mails em espera",
  },
  widget: {
    history: "Histórico",
    details: "Detalhes",
  },
  errors: {
    validation: {
      title: "Confira os dados",
      description: "Um dos filtros tem um valor que não existe.",
    },
    network: {
      title: "Sem conexão",
      description: "Não foi possível carregar os alertas. Tente de novo.",
    },
    access: {
      title: "Sem acesso",
      description: "Só administradores veem os alertas.",
    },
    server: {
      title: "Alertas não carregados",
      description: "Tente de novo em instantes.",
    },
  },
};
