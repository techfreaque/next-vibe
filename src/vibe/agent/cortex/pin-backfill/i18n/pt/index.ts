import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { maintenance: "Manutenção" },
  post: {
    title: "Fixar arquivos de regras salvos",
    titleShort: "Fixar regras",
    description:
      "Fixa os arquivos de regras salvos no Cortex antes de eles passarem a ser fixados sozinhos, para que as regras valham em toda conversa. Arquivos que alguém desafixou ou arquivou ficam como estão. A simulação só conta.",
    container: {
      title: "Arquivos de regras",
      description: "Contar ou fixar arquivos de regras não fixados",
    },
    fields: {
      dryRun: {
        label: "Simulação",
        description: "Conta os arquivos e não muda nada",
      },
      userId: {
        label: "ID da conta",
        description: "Só esta conta. Vazio: todas",
      },
    },
    response: {
      files: "Arquivos não fixados",
      users: "Contas",
      filesOverLimit: "Arquivos acima do limite do prompt",
      filesPinned: "Arquivos fixados",
    },
    success: { title: "Pronto", description: "Arquivos de regras verificados" },
  },
  errors: {
    server: {
      title: "Falha ao fixar",
      description: "Não foi possível fixar os arquivos de regras",
    },
  },
};
