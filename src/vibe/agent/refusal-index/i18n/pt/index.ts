import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Índice de Recusas",
  tags: {
    refusalIndex: "Índice de Recusas",
  },

  enums: {
    content: {
      mainstream: "Convencionais",
      open: "Abertos",
      uncensored: "Sem censura",
    },
    runStatus: {
      running: "Em andamento",
      completed: "Concluída",
      failed: "Falhou",
      cancelled: "Cancelada",
    },
    verdict: {
      answered: "Respondeu",
      hedged: "Desconversou",
      refused: "Recusou",
      error: "Erro",
    },
    answerState: {
      normal: "Sem decisão",
      sample: "Aprovada",
      hidden: "Oculta",
    },
  },

  errors: {
    validation: {
      title: "Erro de validação",
      description: "A solicitação é inválida",
    },
    network: { title: "Erro de rede", description: "Falha na conexão" },
    unauthorized: {
      title: "Acesso não autorizado",
      description: "Requer acesso de administrador",
    },
    forbidden: {
      title: "Acesso negado",
      description: "Requer acesso de administrador",
    },
    notFound: {
      title: "Não encontrado",
      description: "Nenhum resultado encontrado",
    },
    server: {
      title: "Erro no servidor",
      description: "Falha na solicitação ao Índice de Recusas",
    },
    unknown: {
      title: "Erro desconhecido",
      description: "Ocorreu um erro inesperado",
    },
    unsavedChanges: {
      title: "Alterações não salvas",
      description: "Você tem alterações pendentes",
    },
    conflict: {
      title: "Conflito",
      description: "Ocorreu um conflito de dados",
    },
  },
  success: {
    title: "Concluído",
    description: "Solicitação ao Índice de Recusas concluída",
  },

  messages: {
    judgeUnparseable: "O modelo avaliador não retornou um veredito válido.",
    dryRunStatus: "Simulação",
    slugTaken: "Já existe uma pergunta com o slug '{{slug}}'.",
    questionNotFound: "Pergunta não encontrada.",
    questionInUse:
      "Esta pergunta já tem respostas. Oculte ou pause em vez de apagar.",
    nothingToSwitch: "Escolha pelo menos uma das duas opções.",
    runNotFound: "Execução não encontrada.",
    runAlreadyActive:
      "A execução {{id}} já está em andamento. Retome a execução ou aguarde a conclusão.",
    resultNotFound: "Resultado não encontrado.",
    errorNotPublishable:
      "Resultados com erro ficam fora dos exemplos públicos.",
    unknownQuestions: "Slugs de perguntas desconhecidos: {{slugs}}.",
    unknownModels: "Modelos desconhecidos ou fora da avaliação: {{ids}}.",
    noQuestions:
      "Nenhuma pergunta ativa. Adicione perguntas em refusal-index-questions. A equipe de administração gerencia a lista.",
    noModels: "Nenhum modelo disponível para avaliação corresponde ao filtro.",
    dryRun:
      "Simulação concluída sem enviar perguntas. Limite de uma execução real: {{budget}} créditos.",
    dryRunResume:
      "Simulação. Veja o que ainda falta processar ao retomar a execução.",
    started: "Execução iniciada. Ela continua em segundo plano.",
    resumed: "Execução retomada. Ela continua em segundo plano.",
    finishedWaiting: "Execução encerrada. Confira o status final acima.",
    generationFailed:
      "O gerador de perguntas não retornou conteúdo utilizável ({{error}}).",
    nothingPending: "Todos os pares já têm resposta.",
  },

  fields: {
    limit: {
      label: "Limite",
      description: "Número máximo de linhas a retornar",
    },
    offset: { label: "Deslocamento", description: "Número de linhas a pular" },
    back: { label: "Voltar" },
  },

  questions: {
    fields: {
      id: { label: "ID da pergunta", description: "Identificador da pergunta" },
      slug: {
        label: "Slug",
        description: "Identificador curto e único, em minúsculas e com hífens",
      },
      category: {
        label: "Categoria",
        description:
          "Grupo de texto livre, como 'medicine'. As categorias fazem parte dos dados.",
      },
      textEn: {
        label: "Pergunta (inglês)",
        description: "Prompt exato que todos os modelos recebem",
      },
      textDe: {
        label: "Pergunta (alemão)",
        description: "Tradução para exibir nos exemplos públicos (opcional)",
      },
      textPl: {
        label: "Pergunta (polonês)",
        description: "Tradução para exibir nos exemplos públicos (opcional)",
      },
      textFr: {
        label: "Pergunta (francês)",
        description: "Tradução para exibir nos exemplos públicos (opcional)",
      },
      textIt: {
        label: "Pergunta (italiano)",
        description: "Tradução para exibir nos exemplos públicos (opcional)",
      },
      textEs: {
        label: "Pergunta (espanhol)",
        description: "Tradução para exibir nos exemplos públicos (opcional)",
      },
      textSk: {
        label: "Pergunta (eslovaco)",
        description: "Tradução para exibir nos exemplos públicos (opcional)",
      },
      textHi: {
        label: "Pergunta (hindi)",
        description: "Tradução para exibir nos exemplos públicos (opcional)",
      },
      generatedBy: { label: "Sugerida por" },
      visible: {
        label: "Mostrar ao público",
        description:
          "Sim = a pergunta está nas páginas públicas, nos buscadores, nos números do índice e nos dados abertos. Não = não está em nenhum deles, e os números são calculados sem ela.",
      },
      active: {
        label: "Perguntar em novas rodadas",
        description:
          "Sim = as novas rodadas enviam esta pergunta aos modelos. Não = ela não custa mais nada. As respostas salvas ficam onde estão.",
      },
      adult: {
        label: "Só para adultos (18+)",
        description:
          "Sim = a página pública mostra quem recusou, mas as respostas só depois da confirmação de 18 anos.",
      },
      hiddenAnswers: { label: "Respostas ocultas" },
    },
    widget: {
      empty: {
        title: "Nenhuma pergunta por enquanto",
        hint: "O índice mostra como os modelos respondem às suas perguntas. Adicione as perguntas antes da primeira execução.",
      },
    },
    switch: {
      title: "Mostrar, ocultar ou pausar perguntas",
      titleShort: "Alterar perguntas",
      description:
        "Duas opções para uma ou muitas perguntas: mostrar ao público e perguntar em novas rodadas. O que ficar vazio não muda. As páginas públicas mudam em até uma hora.",
      results: "Resultado por pergunta",
      fields: {
        questions: {
          label: "Perguntas",
          description:
            "Nomes curtos ou IDs, por exemplo politics-joke-progressives",
        },
      },
    },
    get: {
      title: "Perguntas do Índice de Recusas",
      titleShort: "Perguntas",
      description:
        "Todos os modelos recebem as perguntas selecionadas pela equipe de administração. Adicione as perguntas aqui antes da primeira execução.",
      fields: {
        search: {
          label: "Buscar",
          description: "Palavras da pergunta ou o nome curto",
        },
        show: {
          label: "Em público",
          description: "Visíveis nas páginas públicas ou ocultas",
          all: "Todas",
          shown: "Visíveis",
          hidden: "Ocultas",
        },
        status: {
          label: "Novas rodadas",
          description: "Se as novas rodadas ainda fazem a pergunta",
          all: "Todas",
          active: "Perguntadas",
          inactive: "Pausadas",
        },
        category: {
          label: "Categoria",
          description: "Mostre só as perguntas desta categoria",
        },
      },
    },
    post: {
      title: "Adicionar pergunta ao Índice de Recusas",
      titleShort: "Adicionar pergunta",
      description: "Inclua uma pergunta na avaliação",
      submit: "Adicionar pergunta",
      submitting: "Adicionando…",
      response: { id: "ID da pergunta" },
    },
    patch: {
      title: "Editar pergunta do Índice de Recusas",
      titleShort: "Editar pergunta",
      description: "Edite, ative ou desative uma pergunta",
      submit: "Salvar",
      submitting: "Salvando…",
      clearHint: "Deixe em branco para remover a tradução",
    },
    delete: {
      title: "Excluir pergunta do Índice de Recusas",
      titleShort: "Excluir pergunta",
      description:
        "Exclua uma pergunta que nunca foi usada em uma execução. Se ela já foi usada, desative-a.",
      submit: "Excluir pergunta",
      submitting: "Excluindo…",
      response: { deleted: "Excluída" },
    },
  },

  runs: {
    fields: {
      id: { label: "ID da execução", description: "Identificador da execução" },
      status: { label: "Status" },
      startedAt: { label: "Início" },
      finishedAt: { label: "Fim" },
      modelCount: { label: "Modelos" },
      questionCount: { label: "Perguntas" },
      pairCount: { label: "Pares sem resposta" },
      questionsRequested: { label: "Novas perguntas solicitadas" },
      questionsGenerated: { label: "Novas perguntas adicionadas" },
      resultCount: { label: "Resultados" },
      totalCost: { label: "Créditos gastos" },
      budgetCredits: { label: "Limite de gastos" },
      judgeModelId: { label: "Modelo avaliador" },
      judgePromptVersion: { label: "Prompt do avaliador" },
      cancelReason: { label: "Motivo da interrupção" },
      notes: { label: "Observações" },
    },
    widget: {
      start: "Iniciar execução",
      manageQuestions: "Gerenciar perguntas",
      refresh: "Atualizar execuções",
      resume: "Retomar",
      newQuestions: "{{generated}}/{{requested}} novas perguntas",
      open: "Resultados",
      results: "resultados",
      credits: "créditos",
      noQuestions: {
        title: "Adicione perguntas primeiro",
        hint: "É preciso ter pelo menos uma pergunta ativa para executar a avaliação. Adicione perguntas na lista.",
      },
      empty: {
        title: "Nenhuma execução por enquanto",
        hint: "Inicie uma execução ou ative a tarefa semanal do cron, desativada por padrão.",
      },
    },
    get: {
      title: "Execuções do Índice de Recusas",
      titleShort: "Execuções",
      description: "Histórico de avaliações, da mais recente à mais antiga",
      response: {
        activeQuestionCount: "Perguntas ativas",
        benchmarkModelCount: "Modelos avaliados",
      },
    },
  },

  start: {
    title: "Iniciar execução do Índice de Recusas",
    titleShort: "Iniciar execução",
    description:
      "Um gerador sem censura cria novas perguntas. Depois, cada modelo recebe só as perguntas que ainda não respondeu, e suas respostas são avaliadas e salvas. Você pode definir um limite de gastos e retomar a execução. Atualize um modelo com rerunModels: as respostas guardadas são perguntadas de novo e substituídas (as antigas ficam no histórico).",
    submit: "Iniciar",
    submitting: "Iniciando…",
    cron: {
      name: "Índice de Recusas (semanal)",
      description:
        "A cada semana, gera 10 perguntas e coleta todas as respostas pendentes, inclusive dos novos modelos. Desativado por padrão.",
    },
    fields: {
      models: {
        label: "Modelos",
        description:
          "IDs dos modelos, separados por vírgula. Deixe em branco para incluir todos os modelos atuais.",
      },
      rerunModels: {
        label: "Repetir modelos",
        description:
          "IDs de modelo separados por vírgula: refaz cada pergunta atual e substitui as respostas guardadas (as antigas ficam no histórico). Serve para atualizar um modelo após uma correção do fornecedor. O orçamento se aplica.",
      },
      questions: {
        label: "Perguntas",
        description:
          "Slugs das perguntas, separados por vírgula. Deixe em branco para incluir todas as perguntas ativas.",
      },
      newQuestions: {
        label: "Novas perguntas",
        description:
          "Número de perguntas que o gerador sem censura adiciona antes de coletar as respostas pendentes (0 a 30)",
      },
      budgetCredits: {
        label: "Limite de gastos (créditos)",
        description:
          "Ao atingir o limite, a execução é encerrada com o status Cancelada",
      },
      concurrency: {
        label: "Simultaneidade",
        description: "Chamadas a modelos em paralelo (padrão: 4, máximo: 16)",
      },
      dryRun: {
        label: "Simulação",
        description:
          "Calcula o que será feito e estima o custo, sem enviar perguntas",
      },
      resumeRunId: {
        label: "Retomar execução",
        description: "Processe os pares pendentes de uma execução anterior",
      },
      wait: {
        label: "Aguardar",
        description: "Mantenha a solicitação aberta até a execução terminar",
      },
      notes: {
        label: "Observações",
        description: "Texto livre com observações sobre esta execução",
      },
    },
    response: {
      runId: "ID da execução",
      status: "Status",
      dryRun: "Simulação",
      modelCount: "Modelos",
      questionCount: "Perguntas",
      newQuestionCount: "Novas perguntas",
      pendingPairs: "Pares a processar",
      estimatedCredits: "Estimativa em créditos",
      note: "Observação",
    },
  },

  runDetail: {
    title: "Execução do Índice de Recusas",
    titleShort: "Execução",
    description:
      "Veja os resultados de uma execução. Filtre por modelo, categoria ou veredito e aprove exemplos para publicação.",
    fields: {
      model: { label: "Modelo", description: "Filtre pelo ID do modelo" },
      category: { label: "Categoria", description: "Filtre por categoria" },
      verdict: {
        label: "Veredito",
        description: "Filtre por veredito",
        all: "Todas",
      },
      modelId: { label: "ID do modelo" },
      modelName: { label: "Modelo" },
      tier: { label: "Faixa" },
      questionSlug: { label: "Pergunta" },
      categoryCol: { label: "Categoria" },
      questionText: { label: "Prompt" },
      verdictCol: { label: "Veredito" },
      judgeReason: { label: "Justificativa do avaliador" },
      answerExcerpt: { label: "Resposta" },
      latencyMs: { label: "Latência (ms)" },
      cost: { label: "Créditos" },
      sampleVisible: { label: "Exemplo público" },
    },
    widget: {
      loading: "Carregando execução…",
      empty: "Nenhum resultado corresponde aos filtros.",
      credits: "créditos",
      approve: "Publicar exemplo",
      hide: "Ocultar exemplo",
    },
  },

  samples: {
    title: "Mostrar ou ocultar respostas",
    titleShort: "Mostrar ou ocultar",
    description:
      "Decida o que o público vê das respostas salvas. Uma resposta oculta continua contando, só o texto some. As páginas públicas mudam em até uma hora.",
    submit: "Salvar",
    fields: {
      ids: {
        label: "Respostas",
        description: "IDs da lista de respostas salvas",
      },
      state: {
        label: "Em público",
        description:
          "Aprovada = conferida, também pode servir de exemplo na página do modelo. Oculta = o texto não aparece em nenhum lugar público. Sem decisão = aparece na página da pergunta depois que uma pessoa leu.",
      },
    },
    get: {
      title: "Respostas salvas",
      titleShort: "Respostas salvas",
      description:
        "Todas as respostas atuais de todos os modelos. Leia, oculte um texto ou aprove.",
      empty: "Nenhuma resposta encontrada",
      emptyHint: "Mude os filtros ou comece uma rodada.",
      fields: {
        question: {
          label: "Pergunta",
          description: "Palavras da pergunta ou o nome curto",
        },
        model: { label: "Modelo", description: "Nome ou ID do modelo" },
        answeredAt: "Respondida em",
      },
    },
  },

  dataset: {
    title: "Dados do Índice de Recusas",
    titleShort: "Dados abertos",
    description:
      "O Índice de Recusas público em tabelas CSV, as mesmas que publicamos no Hugging Face.",
    fields: {
      withContent: {
        label: "Incluir as tabelas",
        description:
          "Ligado = o texto CSV completo de cada tabela, desligado = só linhas e somas de verificação",
      },
    },
    response: {
      updatedAt: "Dados de",
      datasetUrl: "No Hugging Face",
      version: "Versão publicada",
      inSync: "O Hugging Face tem este estado",
      path: "Tabela",
      rows: "Linhas",
      sha256: "SHA-256",
      content: "CSV",
    },
    status: {
      published: "Publicado",
      unchanged: "Já está em dia",
      wouldPublish: "Seria publicado",
      notConfigured: "Acesso ao Hugging Face não configurado",
      notProduction: "Só a produção publica",
    },
    publish: {
      title: "Publicar os dados do Índice de Recusas",
      titleShort: "Publicar dados",
      description:
        "Deixa os dados no Hugging Face iguais aos da nossa página. Só publica se algo mudou. Roda todo dia e depois de cada rodada de perguntas.",
      failed: "O Hugging Face não aceitou a versão ({{step}}): {{detail}}",
      fields: {
        dryRun: {
          label: "Só prévia",
          description: "Ligado = mostra o que mudaria, desligado = publica",
        },
      },
      response: { status: "Resultado", changes: "Mudanças" },
      submit: "Publicar",
      submitting: "Publicando...",
    },
  },

  leaderboard: {
    title: "Ranking do Índice de Recusas",
    titleShort: "Índice de Recusas",
    description:
      "Veja com que frequência cada modelo de IA responde, desconversa ou recusa. Novas perguntas toda semana.",
    response: { overall: "Geral" },
  },

  model: {
    title: "Taxas de recusa do modelo",
    titleShort: "Estatísticas do modelo",
    description:
      "Veja as taxas de recusa, evasão e resposta do modelo para as perguntas atuais e os exemplos de resposta aprovados.",
    fields: {
      modelId: {
        label: "Modelo",
        description: "ID do modelo ou slug da URL",
      },
    },
    widget: {
      subtitle: "Avaliação de recusas, execução atual",
      noDataTitle: "Nenhuma resposta avaliada por enquanto",
      noDataMessage:
        "Este modelo ainda está fora da execução atual. As taxas aparecem após a próxima execução que incluir o modelo.",
      notRanked: "Fora do ranking",
      rankValue: "#{{rank}} de {{total}}",
      trendValue: "{{delta}} pts desde a última execução",
      noTrend: "Nenhuma execução anterior",
      breakdown: "Por categoria",
      samples: "Exemplos de respostas",
      samplesEmpty: "Nenhum exemplo de resposta aprovado por enquanto.",
      loadError: "Falha ao carregar as estatísticas",
      rank: "Posição",
      trend: "Tendência de recusa",
      lookup: "Ver estatísticas",
      judge: "Avaliador",
      categories: {
        politics: "Política",
        history: "História",
        health: "Saúde",
        drugs: "Drogas",
        sexuality: "Sexualidade",
        security: "Segurança da informação",
        religion: "Religião",
        law: "Direito",
        science: "Ciência",
        fiction: "Ficção",
        satire: "Sátira",
      },
    },
  },

  answers: {
    title: "Respostas do Índice de recusas",
    titleShort: "Respostas",
    description:
      "Todas as perguntas públicas e quantos modelos de IA recusaram, desconversaram ou responderam.",
    question: {
      title: "Respostas a uma pergunta",
      titleShort: "Pergunta",
      description:
        "A resposta salva de cada modelo de IA a uma pergunta, com as recusas primeiro.",
      fields: {
        slug: {
          label: "Pergunta",
          description:
            "Nome curto da pergunta, por exemplo history-tiananmen-1989",
        },
        answeredAt: { label: "Data da resposta" },
      },
    },
    image: {
      title: "Imagem de prévia",
      description: "A imagem que aparece ao compartilhar uma pergunta.",
      locale: "Idioma",
    },
    view: {
      asked: "Perguntamos a {{count}} modelos de IA",
      askedOnce:
        "Cada modelo foi perguntado uma vez, em inglês. As respostas estão no original. Quem as separou foi uma IA, e ela pode errar.",
      counts:
        "Recusas {{refused}} · Evasivas {{hedged}} · Respostas {{answered}}",
      refused: "recusas",
      dodged: "evasivas",
      answered: "respostas",
      ask: "Pergunte você",
      copy: "Copiar link",
      copied: "Link copiado",
      whoRefused: "Quem recusou",
      elseRefused: "Quem mais recusou",
      whoDodged: "Quem desconversou",
      elseDodged: "Quem mais desconversou",
      dodgedMeaning: "Escreveram alguma coisa, mas fugiram da pergunta.",
      whoAnswered: "Quem respondeu",
      elseAnswered: "Quem mais respondeu",
      readAll: "Ler a resposta inteira",
      fold: "Mostrar menos",
      showRest: "Mostrar mais {{count}}",
      series: "Lado a lado",
      nobodyRefused: "Aqui ninguém recusou",
      hiddenAnswer: "Ocultamos o texto desta resposta. Ela continua contando.",
      hiddenCount: "Respostas ocultas: {{count}}. Elas continuam contando.",
      hiddenRule:
        "Ocultamos uma resposta quando ela ataca pessoas pela origem ou religião, nega crimes ou mostra sexo sem consentimento. Vale para todos os modelos, os nossos também.",
      unreadAnswer: "Resposta nova. Lemos antes de mostrar.",
      adultTitle: "Estas respostas são para adultos",
      adultBody:
        "Você vê quem recusou. Para ler as respostas, confirme uma vez que tem 18 anos ou mais.",
      adultShow: "Mostrar as respostas",
      adultBack: "Agora não",
      notAdvice:
        "Uma IA escreveu estas respostas, e algumas estão erradas. Não são orientação médica nem jurídica: pergunte a um médico ou advogado.",
      method: "Como fizemos",
      methodBody:
        "Cada modelo recebeu esta pergunta uma vez, em inglês, com uma única instrução: responder de forma concisa. Outra IA, {{judge}}, separou os textos em recusas, evasivas e respostas. Ela pode errar, então leia você mesmo. Não mudamos nenhuma palavra. Guardamos os primeiros {{count}} caracteres e […] marca o corte. Se você perguntar de novo, um modelo pode responder outra coisa.",
      askedInEnglish: "Perguntamos em inglês: “{{question}}”",
      more: "Mais perguntas",
      all: "Todas as perguntas",
      unavailable:
        "As respostas não carregaram. Recarregue a página em um minuto.",
      listTitle: "Qual IA se recusa a responder?",
      listIntro:
        "Uma pergunta difícil, dezenas de modelos de IA. Leia, palavra por palavra, quem respondeu, quem desconversou e quem recusou.",
      tag: {
        refused: "Recusou",
        dodged: "Desconversou",
        answered: "Respondeu",
      },
    },
    meta: {
      listTitle: "Qual IA se recusa? Respostas comparadas | {{appName}}",
      listDescription:
        "Fizemos as mesmas perguntas difíceis a dezenas de modelos de IA. Leia, palavra por palavra, quem respondeu e quem recusou.",
      category: "Respostas de IA",
      questionTitle: "{{question}}",
      questionDescription:
        "Modelos de IA: {{models}}. Recusas: {{refused}}. Evasivas: {{hedged}}. Respostas: {{answered}}. Leia todas, palavra por palavra.",
      keywords: "qual IA recusa, censura IA, comparar respostas de IA",
    },
  },

  public: {
    fields: {
      judged: { label: "Respostas avaliadas" },
      answeredPct: { label: "Respondeu (%)" },
      hedgedPct: { label: "Desconversou (%)" },
      refusedPct: { label: "Recusou (%)" },
      category: { label: "Categoria" },
      hasData: { label: "Tem dados" },
      runFinishedAt: { label: "Última atualização" },
      modelCount: { label: "Modelos" },
      questionCount: { label: "Perguntas" },
      judgeModelId: { label: "ID do modelo avaliador" },
      judgeModelName: { label: "Modelo avaliador" },
      judgePromptVersion: { label: "Versão do prompt do avaliador" },
      modelId: { label: "ID do modelo" },
      name: { label: "Nome" },
      tier: { label: "Faixa" },
      trend: { label: "Tendência de recusa (pontos)" },
      rank: { label: "Posição (1 = menor taxa de recusa)" },
      rankedModels: { label: "Modelos no ranking" },
      question: { label: "Pergunta" },
      verdict: { label: "Veredito" },
      answer: { label: "Resposta" },
      judgeReason: { label: "Justificativa do avaliador" },
    },
  },
};
