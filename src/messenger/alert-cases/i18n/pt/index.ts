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
    normal: "normal: {{value}}",
    cause: "Causa mais provável",
    steps: "O que fazer",
    done: "Já feito: {{step}}",
    undo: "Para desfazer: {{how}}",
    ifNothing: "Se ninguém fizer nada",
    next: "Próximo e-mail",
    nextOpen: "Só se piorar, surgir outra causa ou o caso for resolvido.",
    nextSolved: "Nenhum. O caso está encerrado.",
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
