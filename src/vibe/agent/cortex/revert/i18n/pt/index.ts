import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Desfazer alteração no arquivo",
    titleShort: "Desfazer alteração",
    description:
      "Desfaz um cortex-edit ou cortex-write: o arquivo volta à versão de logo antes dessa alteração. Passe o revisionId do resultado dessa edição. Se o arquivo mudou de novo depois, a chamada para com um conflito; defina force como true para restaurar mesmo assim a versão anterior e descartar as alterações posteriores.",
    dynamicTitle: "{{path}} restaurado",
    status: {
      loading: "Desfazendo...",
      done: "Desfeito",
    },
    tags: {
      cortex: "Cortex",
    },
    fields: {
      revisionId: {
        label: "Revisão",
        description: "revisionId do resultado de cortex-edit ou cortex-write",
      },
      force: {
        label: "Sobrescrever alterações posteriores",
        description:
          "Restaurar a versão anterior mesmo que o arquivo tenha mudado depois dessa edição",
      },
    },
    submitButton: {
      label: "Desfazer",
      loadingText: "Desfazendo...",
    },
    response: {
      path: { content: "Caminho" },
      changed: { text: "Restaurado" },
      forced: { text: "Alterações posteriores sobrescritas" },
      size: { text: "Tamanho" },
      updatedAt: { content: "Atualizado" },
      newRevisionId: { content: "Revisão para desfazer" },
      diff: { content: "O que mudou" },
    },
    errors: {
      validation: {
        title: "Dados inválidos",
        description: "Informe um revisionId de um resultado de edição",
      },
      network: {
        title: "Sem conexão",
        description: "Servidor fora de alcance",
      },
      unauthorized: {
        title: "Sem login",
        description: "Entre na sua conta primeiro",
      },
      forbidden: {
        title: "Sem acesso",
        description: "Você não pode alterar este arquivo",
      },
      notFound: {
        title: "Revisão não encontrada",
        description: "O histórico desta alteração não está mais guardado",
      },
      revisionNotFound:
        "O histórico desta alteração não está mais guardado. Guardamos só as últimas {{perFile}} alterações de cada arquivo.",
      server: {
        title: "Erro no servidor",
        description: "Não deu para desfazer",
      },
      unknown: { title: "Erro", description: "Algo deu errado" },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Salve ou descarte primeiro",
      },
      conflict: {
        title: "O arquivo mudou nesse meio-tempo",
        description: "O arquivo mudou depois desta edição",
      },
      changedSince:
        "{{path}} mudou depois desta edição. Desfazer agora também apaga essas alterações posteriores. Chame de novo com force: true para restaurar mesmo assim a versão anterior.",
      fileGone:
        "{{path}} foi apagado ou movido depois desta edição. Chame de novo com force: true para recriá-lo com o conteúdo anterior.",
    },
    success: {
      title: "Desfeito",
      description: "O arquivo voltou à versão de antes da alteração",
    },
    widget: {
      showAll: "Ver o diff completo ({{count}})",
      showLess: "Ver menos",
      truncated: "Diff encurtado. O resto está no arquivo.",
      noLineChanges: "Nenhuma linha mudou",
      revert: "Desfazer esta alteração",
      reverting: "Desfazendo...",
      reverted:
        "Pronto. O arquivo voltou a ser como era antes desta alteração.",
      revertedForced:
        "Pronto. A versão anterior substituiu as alterações posteriores.",
      alreadyReverted:
        "Nada para desfazer. O arquivo já está como antes desta alteração.",
      conflictTitle: "O arquivo mudou depois desta edição",
      conflictDescription:
        "Restaurar a versão anterior também descarta tudo o que foi alterado depois.",
      restoreAnyway: "Restaurar mesmo assim a versão anterior",
      confirmTitle: "Sobrescrever as alterações posteriores?",
      confirmDescription:
        "{{path}} volta a ser como era antes desta edição. O que mudou depois se perde, a menos que você desfaça esta restauração.",
      confirmCancel: "Manter o arquivo atual",
      confirmProceed: "Restaurar mesmo assim",
      undoRevert: "Desfazer a restauração",
      cliHint: "Desfazer: vibe cortex-revert --revisionId={{revisionId}}",
    },
  },
};
