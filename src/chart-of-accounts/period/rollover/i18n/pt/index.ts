import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Abrir os próximos períodos",
    titleShort: "Períodos seguintes",
    description:
      "Abre o período contabilístico seguinte antes de o atual terminar, para que na passagem de ano nenhum lançamento seja recusado.",
    tag: "Período",
    submit: "Abrir agora",
    fields: {
      dryRun: {
        label: "Ensaio",
        description: "Mostrar apenas o que seria aberto",
      },
    },
    response: {
      company: "Empresa",
      period: "Período",
      startDate: "De",
      endDate: "Até",
      failedCount: "Empresas com erro",
      dryRun: "Ensaio",
      none: "Cada empresa já tem o período seguinte ou ainda não está na altura.",
    },
    errors: {
      unauthorized: {
        title: "Sem sessão",
        description: "Inicie sessão como administrador para executar",
      },
      forbidden: {
        title: "Não permitido",
        description: "Só os administradores podem executar",
      },
      server: {
        title: "Erro do servidor",
        description: "Não foi possível abrir os períodos seguintes",
      },
      unknown: { title: "Erro desconhecido", description: "Algo correu mal" },
    },
    success: {
      title: "Períodos verificados",
      description: "Os próximos períodos estão abertos",
    },
  },
  task: {
    name: "Abrir os próximos períodos contabilísticos",
    description:
      "Todos os dias: abre o período seguinte antes de o atual terminar",
  },
};
