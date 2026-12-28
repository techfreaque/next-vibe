import { translations as creditsTranslations } from "@/credits/i18n/pt";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  history: {
    get: {
      direction: creditsTranslations.history.get.direction,
      usageKind: creditsTranslations.history.get.usageKind,
      source: creditsTranslations.history.get.source,
      packId: creditsTranslations.history.get.packId,
    },
  },
  enums: {
    historyDirection: creditsTranslations.enums.historyDirection,
    historyUsageKind: creditsTranslations.enums.historyUsageKind,
    historySource: creditsTranslations.enums.historySource,
  },
  category: "Créditos",
  tags: {
    credits: "créditos",
    export: "exportação",
  },
  get: {
    title: "Exportar histórico de créditos (CSV)",
    titleShort: "Exportar CSV",
    description:
      "Baixe seu histórico de créditos em CSV. O arquivo inclui todos os débitos, compras, créditos concedidos e estornos, com data, tipo, modelo ou recurso, valor e saldo após cada transação. Abra no Excel, no Planilhas Google ou no seu sistema contábil. Se quiser, filtre por período e tipo. Até 10.000 linhas por arquivo.",
    from: {
      label: "De",
      description:
        "Primeiro dia a incluir, no formato YYYY-MM-DD. Deixe em branco para incluir todo o histórico.",
    },
    to: {
      label: "Até",
      description:
        "Último dia a incluir, no formato YYYY-MM-DD. Deixe em branco para usar a data de hoje.",
    },
    timeZone: {
      label: "Fuso horário",
      description:
        "Fuso horário IANA dos dias e das horas no arquivo, por exemplo America/Sao_Paulo. Sem indicação, vale UTC.",
    },
    typeFilter: {
      label: "Tipo",
      description: "Inclui apenas as transações deste tipo.",
    },
    targetUserId: {
      label: "ID da conta (administrador)",
    },
    targetLeadId: {
      label: "ID do lead (administrador)",
    },
    response: {
      fileName: { content: "Nome do arquivo" },
      csv: { content: "CSV" },
      rowCount: { content: "Linhas" },
      truncated: { content: "Limitado à quantidade máxima de linhas" },
    },
    csv: {
      date: "Data ({{zone}})",
      type: "Tipo",
      detail: "Modelo ou recurso",
      amount: "Valor (créditos)",
      balanceAfter: "Saldo após a transação",
      messageId: "ID da mensagem",
    },
    widget: {
      intro:
        "Todas as movimentações de créditos em um arquivo para o Excel, o Planilhas Google ou seu sistema contábil.",
      button: "Exportar CSV",
      exporting: "Exportando…",
      download: "Baixar CSV",
      rows: "{{count}} linhas",
      truncated:
        "Limite de {{max}} linhas atingido. Escolha um período menor para exportar o restante.",
      empty: "Nenhuma movimentação de créditos neste período.",
      failed: "Falha na exportação. Tente de novo.",
      saved: "O arquivo {{fileName}} foi salvo na sua pasta Downloads.",
    },
    errors: {
      validation: {
        title: "Intervalo inválido",
        description:
          "Use datas no formato YYYY-MM-DD. A data inicial deve vir antes da final.",
      },
      network: {
        title: "Erro de rede",
        description: "Não foi possível acessar o servidor.",
      },
      unauthorized: {
        title: "Entre na sua conta",
        description: "Entre para exportar seu histórico de créditos.",
      },
      forbidden: {
        title: "Sem permissão",
        description: "Você não pode exportar este extrato.",
      },
      notFound: {
        title: "Não encontrado",
        description: "Nenhum extrato encontrado para esta conta.",
      },
      server: {
        title: "Falha na exportação",
        description: "Não foi possível exportar o histórico de créditos.",
      },
      unknown: {
        title: "Erro inesperado",
        description: "Algo deu errado durante a exportação.",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Salve ou descarte suas alterações primeiro.",
      },
      conflict: {
        title: "Conflito",
        description: "Houve um conflito com outra solicitação de exportação.",
      },
      rangeInverted:
        "A data inicial ({{from}}) é posterior à data final ({{to}}).",
    },
    success: {
      title: "Exportação pronta",
      description: "O CSV do seu histórico de créditos está pronto.",
    },
  },
};
