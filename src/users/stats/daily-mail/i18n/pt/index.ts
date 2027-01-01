import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "E-mail diário de cadastros",
  titleShort: "E-mail de cadastros",
  description:
    "Mostra as contas novas de um dia por origem e país e pode enviá-las à equipe. Roda sozinho toda noite.",
  day: {
    label: "Dia (UTC)",
    description: "Vazio significa ontem.",
  },
  send: {
    label: "Enviar o e-mail",
    description: "Sem isso você só vê os números.",
  },
  submit: "Mostrar o dia",
  sent: "E-mail enviado",
  notSent: "Nenhum e-mail enviado",
  subject: "{{accounts}} em {{day}}, {{before}} no dia anterior",
  subjectAutomated:
    "{{accounts}} em {{day}}, {{automated}} criadas por programas, {{before}} no dia anterior",
  accounts: {
    one: "{{count}} conta nova",
    many: "{{count}} contas novas",
  },
  compare: "{{before}} no dia anterior, {{average}} por dia na semana anterior",
  figures: {
    accounts: "Contas novas",
    automated: "Criadas por programas",
    verified: "E-mail confirmado",
  },
  sources: "Por origem, sem os programas",
  countries: "Por país, sem os programas",
  columns: {
    name: "Nome",
    before: "Dia anterior",
    average: "Por dia na semana anterior",
  },
  others: "Mais {{count}}",
  open: "Abrir o relatório de cadastros",
  success: {
    title: "Dia carregado",
    description: "Os números desse dia estão prontos.",
  },
  errors: {
    failed: {
      title: "Não funcionou",
      description: "Veja a causa nos logs do servidor.",
    },
  },
};
