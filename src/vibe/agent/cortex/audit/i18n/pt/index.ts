import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Verificar todos os arquivos",
    titleShort: "Verificar arquivos",
    description:
      "Verifica cada arquivo de uma pasta ou de todo o Cortex. O servidor entrega o texto dos arquivos em lotes, guarda um resultado por arquivo e faz a conta. Envie seus resultados para receber o próximo lote, até não sobrar nenhum.",
    tags: { cortex: "Cortex" },
    status: { loading: "Verificando...", done: "Verificado" },
    fields: {
      path: {
        label: "Pasta",
        description:
          "Pasta a verificar. / inclui memórias, documentos, habilidades, favoritos e tarefas. Deixe vazio para continuar a verificação em aberto.",
      },
      findings: {
        label: "Resultados",
        description:
          'Uma entrada por arquivo verificado. status: "finding" com o que você encontrou, ou "clean" quando não houver nada a apontar.',
      },
      findingsFrom: {
        label: "Resultados a partir do número",
        description: "Ler os resultados salvos a partir desta posição.",
      },
      restart: {
        label: "Começar de novo",
        description:
          "Descartar os resultados anteriores e verificar tudo outra vez.",
      },
    },
    state: {
      complete: "Todos os {{total}} arquivos foram verificados.",
      open: "{{done}} de {{total}} arquivos verificados. Faltam: {{open}}.",
    },
    view: {
      complete: "Os {{total}} arquivos foram verificados",
      open: "{{done}} de {{total}} arquivos verificados",
      findings: "A apontar",
      findingsOfStep: "Encontrado nesta etapa",
      noFindings: "Nada a apontar.",
      notChecked: "Não verificados",
      more: "e mais {{count}}",
    },
    rejected: {
      empty:
        'Um resultado precisa de um texto. Se não houver nada a apontar, envie status "clean".',
      partly: "Lido só em parte. Leia o resto primeiro.",
      changed: "O arquivo mudou depois da leitura. Leia de novo.",
      unread: "Ainda não foi lido nesta conversa.",
      missing: "Esse arquivo não existe nesta pasta.",
      unreadable: "Não foi possível ler o arquivo.",
    },
    next: {
      check:
        'Verifique os arquivos abaixo e depois chame {{call}}: uma entrada para cada arquivo, status "finding" com o seu texto, ou status "clean" quando não houver nada a apontar. A resposta traz os próximos arquivos. Um arquivo com page.next continua na próxima chamada; envie o resultado quando tiver o texto inteiro.',
      owed: 'Você já tem o texto destes arquivos. Só falta isto: {{call}}, uma entrada para cada arquivo, status "finding" com o seu texto, ou status "clean" quando não houver nada a apontar. Se algum texto não estiver mais à vista, leia de novo com {{read}}.',
      complete:
        "Todos os arquivos foram verificados. Agora responda ao usuário: o que você encontrou e o que isso significa. O usuário pode abrir a verificação na conversa e ver cada ponto.",
      unreadable:
        "Os arquivos que faltam não podem ser lidos. Diga ao usuário quais são e responda com o que você tem.",
    },
    response: {
      filesDone: { content: "Verificados" },
      filesTotal: { content: "Arquivos" },
      complete: { text: "Tudo verificado" },
      note: { content: "Estado" },
      next: { content: "Próximo passo" },
      content: { content: "Texto" },
      file: { content: "Arquivo" },
      read: { text: "Lido" },
      reason: { content: "Motivo" },
      finding: { content: "Resultado" },
    },
    errors: {
      onlyInChat: "Só é possível verificar arquivos em uma conversa.",
      notCounted:
        "Esta pasta não é contada. Escolha /, /memories, /documents, /skills, /favorites ou /tasks.",
      validation: {
        title: "Pedido inválido",
        description: "Confira a pasta e os resultados",
      },
      network: {
        title: "Sem conexão",
        description: "Os resultados não foram salvos. Confira sua conexão.",
      },
      unauthorized: {
        title: "Entre primeiro",
        description: "Entre para verificar seus arquivos",
      },
      forbidden: {
        title: "Não permitido",
        description: "Você não pode verificar esses arquivos",
      },
      notFound: {
        title: "Não encontrada",
        description: "Essa pasta não existe",
      },
      server: {
        title: "Não salvo",
        description: "O servidor não conseguiu salvar os resultados",
      },
      unknown: { title: "Não salvo", description: "Algo inesperado aconteceu" },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Salve ou descarte suas alterações primeiro",
      },
      conflict: { title: "Conflito", description: "Tente de novo" },
    },
    success: {
      title: "Salvo",
      description: "Os resultados ficam nesta conversa",
    },
  },
};
