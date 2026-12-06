import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Chat",
  tags: {
    threads: "Conversas",
    folders: "Pastas",
    files: "Arquivos",
    messages: "Mensagens",
    characters: "Habilidades",
    memories: "Memórias",
    favorites: "Favoritos",
    credits: "Créditos",
    balance: "Saldo",
    permissions: "Permissões",
    hotkey: "Atalho",
    cli: "CLI",
    speech: "Voz",
    sharing: "Compartilhamento",
    settings: "Configurações",
  },
  config: {
    appName: "unbottled.ai",
    folders: {
      private: "Privado",
      shared: "Compartilhado",
      public: "Público",
      incognito: "Anônimo",
      background: "Segundo plano",
      remote: "Remoto",
    },
    foldersShort: {
      private: "Privado",
      shared: "Compartilhado",
      public: "Público",
      incognito: "Anônimo",
      background: "Segundo plano",
      remote: "Remoto",
    },
  },
  enums: {
    role: {
      user: "Usuário",
      assistant: "Assistente",
      system: "Sistema",
      tool: "Ferramenta",
      error: "Erro",
    },
    threadModerationStatus: {
      visible: "Visível",
      underReview: "Em análise",
      removed: "Removido",
    },
    threadReportReason: {
      spam: "Spam",
      illegal: "Conteúdo ilegal",
      abuse: "Abuso ou assédio",
      csamFlag: "Risco à segurança de menores",
      other: "Outro",
    },
    threadModerationAction: {
      dismiss: "Descartar denúncias (restaurar conteúdo)",
      remove: "Remover conteúdo",
      banAuthor: "Remover conteúdo e banir o autor",
    },
    threadStatus: {
      active: "Ativo",
      archived: "Arquivado",
      deleted: "Excluído",
    },
    viewMode: {
      linear: "Linear",
      threaded: "Em árvore",
      flat: "Em lista",
      debug: "Depuração",
    },
  },
  components: {
    sidebar: {
      login: "Entrar",
      logout: "Sair",
      footer: {
        account: "Conta",
        profile: "Perfil",
        balance: "Saldo",
        buy: "Comprar",
        freeCreditsLeft: "Créditos grátis",
      },
    },
    credits: {
      credit: "{{count}} crédito",
      credits: "{{count}} créditos",
    },
    navigation: {
      subscription: "Assinatura e créditos",
      referral: "Programa de indicações",
      help: "Ajuda",
      about: "Sobre",
    },
    confirmations: {
      deleteMessage: "Quer excluir esta mensagem?",
    },
    welcomeTour: {
      authDialog: {
        title: "Acesse pastas privadas e compartilhadas",
        description:
          "Crie uma conta ou entre para acessar pastas privadas e compartilhadas. Suas conversas ficam sincronizadas entre dispositivos.",
        continueTour: "Continuar o tour",
        signUp: "Criar conta ou entrar",
      },
      buttons: {
        back: "Voltar",
        close: "Fechar",
        last: "Concluir",
        next: "Avançar",
        skip: "Pular",
      },
      welcome: {
        title: "Boas-vindas ao {{appName}}!",
        description:
          "Converse com {{modelCount}} modelos de IA e escolha como filtrar o conteúdo. A plataforma prioriza a privacidade e a liberdade de expressão.",
        subtitle: "Veja em poucos passos como começar.",
      },
      aiCompanion: {
        title: "Escolha com qual IA conversar",
        description:
          "Você tem {{modelCount}} modelos de IA à disposição, entre opções populares, de código aberto e sem censura.",
        tip: "Abra a lista de modelos e escolha com qual conversar.",
      },
      rootFolders: {
        title: "Suas pastas de conversas",
        description:
          "Organize suas conversas em pastas com diferentes níveis de privacidade.",
        private: {
          name: "Privado",
          suffix: "(só você pode ver)",
        },
        incognito: {
          name: "Anônimo",
          suffix: "(sem salvar histórico)",
        },
        shared: {
          name: "Compartilhado",
          suffix: "(para colaborar com outras pessoas)",
        },
        public: {
          name: "Público",
          suffix: "(visível para todo mundo)",
        },
      },
      privateFolder: {
        name: "Privado",
        suffix: "Pasta",
        description:
          "Só você vê suas conversas privadas. Use essa pasta para assuntos delicados.",
      },
      incognitoFolder: {
        name: "Anônimo",
        suffix: "Pasta",
        description:
          "Converse sem guardar o histórico no servidor. As mensagens ficam no navegador até você apagá-las.",
        note: "Durante sessões anônimas, não guardamos dados nos nossos servidores. Por motivos técnicos, guardamos temporariamente as mídias geradas.",
      },
      sharedFolder: {
        name: "Compartilhado",
        suffix: "Pasta",
        description:
          "Compartilhe o acesso à pasta com as pessoas com quem você quer colaborar.",
      },
      publicFolder: {
        name: "Público",
        suffix: "Pasta",
        description:
          "Publique suas conversas com IA. Outras pessoas podem ler e criar ramificações a partir delas.",
        note: "Qualquer pessoa e os mecanismos de busca podem ver tudo na pasta de conversas públicas.",
      },
      newChatButton: {
        title: "Comece uma conversa",
        description:
          "Use este botão para começar uma conversa em qualquer pasta.",
      },
      sidebarLogin: {
        title: "Entre para acessar mais recursos",
        description:
          "Crie uma conta grátis para usar pastas privadas e compartilhadas, sincronizar seu histórico entre dispositivos e permitir que a IA se lembre de informações sobre você.",
        tip: "Criar conta é grátis!",
      },
      subscriptionButton: {
        title: "Créditos e assinatura",
        description:
          "Assine por {{price}} por mês e receba {{credits}} créditos mensais. Contas grátis recebem {{freeCredits}} créditos por mês, ou {{freeCreditsMax}} com a newsletter.",
      },
      chatInput: {
        title: "Digite sua mensagem",
        description:
          "Escreva sua mensagem e pressione Enter ou clique em Enviar para conversar com a IA.",
        tip: "Use Shift+Enter para pular linha. Você também pode anexar arquivos e imagens.",
      },
      voiceInput: {
        title: "Entrada por voz",
        description: "Use o microfone para falar com a IA.",
        options: {
          transcribe: "Transcrever fala em texto",
          sendAudio: "Enviar áudio diretamente à IA",
          pauseResume: "Pausar e retomar a gravação",
        },
      },
      callMode: {
        title: "Modo chamada",
        description:
          "Ative o modo chamada para conversar por voz, sem usar as mãos, com respostas da IA em tempo real.",
        tip: "Use quando estiver em movimento ou preferir falar a digitar.",
      },
      complete: {
        title: "Tudo pronto!",
        description: "Você terminou o tour. Já pode conversar com a IA.",
        help: "Precisa de ajuda? Clique no ponto de interrogação da barra lateral a qualquer momento.",
      },
      authUnlocked: {
        unlocked: "Acesso liberado!",
        privateDescription:
          "Sua pasta privada já está disponível. Só você vê as conversas que ficam nela.",
        privateNote:
          "Suas conversas privadas ficam sincronizadas automaticamente entre todos os seus dispositivos.",
        sharedDescription:
          "Sua pasta compartilhada já está disponível. Convide outras pessoas para conversar com a IA em conjunto.",
        sharedNote:
          "Você escolhe quem pode acessar suas pastas e conversas compartilhadas.",
      },
    },
  },
  selector: {
    loading: "Carregando...",
    best: "Melhor opção",
    free: "GRÁTIS",
    creditsSingle: "1 crédito",
    creditsExact: "{{cost}} créditos",
    modelOnly: "Só o modelo",
    editModelSettings: "Editar configurações do modelo",
    editSettings: "Editar configurações",
    switchSkill: "Trocar habilidade",
    editSkill: "Editar habilidade",
    delete: "Excluir",
    autoSelectedModel: "POR FILTROS",
    manualSelectedModel: "SELEÇÃO MANUAL",
    intelligence: "Inteligência",
    contentFilter: "Conteúdo",
    maxPrice: "Preço máximo",
    modelSelection: "Seleção de modelo",
    autoModeDescription:
      "A seleção usa seus filtros para escolher o modelo mais adequado.",
    manualModeDescription: "Escolha um modelo específico manualmente.",
    autoMode: "Por filtros",
    manualMode: "Manual",
    allModelsCount: "Todos os {{count}} modelos",
    filteredModelsCount: "{{count}} modelos correspondem aos filtros",
    showFiltered: "Mostrar filtrados",
    showAllModels: "Mostrar todos os modelos",
    showLess: "Mostrar menos",
    showMore: "Mostrar mais {{remaining}}",
    showLegacyModels_one: "Mostrar {{count}} modelo legado",
    showLegacyModels_other: "Mostrar {{count}} modelos legados",
    noMatchingModels: "Nenhum modelo encontrado",
    noModelsWarning: "Nenhum modelo corresponde aos seus filtros.",
    useOnce: "Usar uma vez",
    saveAsDefault: "Adicionar aos favoritos",
    deleteSetup: "Excluir configuração",
    content: "Buscar conteúdo...",
    characterSetup: "Configuração da habilidade",
    noResults: "Nenhum resultado",
    add: "Adicionar aos favoritos",
    added: "Adicionado",
    addNew: "Adicionar",
    searchSkills: "Buscar habilidades...",
    createCustom: "Criar personalizada",
    customizeSettings: "Personalizar configurações",
    requirements: {
      characterConflict: "Conflito nos requisitos da habilidade",
      tooLow: "abaixo do mínimo",
      tooHigh: "acima do máximo",
      min: "mín.",
      max: "máx.",
    },
  },
  common: {
    newChat: "Nova conversa",
    privateChats: "Conversas privadas",
    search: "Buscar",
    delete: "Excluir",
    cancel: "Cancelar",
    save: "Salvar",
    edit: "Editar",
    settings: "Configurações",
    close: "Fechar",
    toggleSidebar: "Mostrar ou ocultar a barra lateral",
    lightMode: "Modo claro",
    darkMode: "Modo escuro",
    searchPlaceholder: "Buscar...",
    searchThreadsPlaceholder: "Buscar conversas...",
    searchResults: "Resultados da busca",
    noChatsFound: "Nenhuma conversa encontrada",
    noThreadsFound: "Nenhuma conversa encontrada",
    enableTTSAutoplay: "Ativar leitura automática",
    disableTTSAutoplay: "Desativar leitura automática",
    selector: {
      country: "País",
      language: "Idioma",
    },
    copyButton: {
      copied: "Copiado!",
      copyToClipboard: "Copiar para a área de transferência",
      copyAsMarkdown: "Copiar como Markdown",
      copyAsText: "Copiar como texto",
    },
    assistantMessageActions: {
      cancelLoading: "Cancelar carregamento",
      stopAudio: "Parar áudio",
      playAudio: "Reproduzir áudio",
      answerAsAI: "Responder com um modelo de IA",
      deleteMessage: "Excluir mensagem",
    },
    characterSelector: {
      placeholder: "Selecionar habilidade",
      addNewLabel: "Criar habilidade personalizada",
      grouping: {
        bySource: "Por origem",
        byCategory: "Por categoria",
        sourceLabels: {
          builtIn: "Do sistema",
          my: "Minhas habilidades",
          community: "Comunidade",
        },
        sourceIcons: {
          builtIn: "sparkles",
          my: "user",
          community: "people",
        },
      },
      addDialog: {
        title: "Criar habilidade personalizada",
        fields: {
          name: {
            label: "Nome",
            placeholder: "Digite o nome da habilidade",
          },
          icon: {
            label: "Ícone (emoji)",
            placeholder: "😊",
          },
          description: {
            label: "Descrição",
            placeholder: "Descreva a habilidade em poucas palavras",
          },
          systemPrompt: {
            label: "Prompt de sistema",
            placeholder: "Defina como a habilidade deve se comportar...",
          },
          category: {
            label: "Categoria",
          },
        },
        createCategory: "Criar categoria",
        cancel: "Cancelar",
        create: "Criar habilidade",
      },
      addCategoryDialog: {
        title: "Criar categoria",
        fields: {
          name: {
            label: "Nome da categoria",
            placeholder: "Digite o nome da categoria",
          },
          icon: {
            label: "Ícone (emoji)",
            placeholder: "📁",
          },
        },
        cancel: "Cancelar",
        create: "Criar categoria",
      },
    },
  },
  actions: {
    newChatInFolder: "Nova conversa na pasta",
    newFolder: "Nova pasta",
    deleteFolder: "Excluir pasta",
    deleteMessage: "Excluir mensagem",
    deleteThisMessage: "Excluir esta mensagem",
    searchEnabled: "Busca ativada",
    searchDisabled: "Busca desativada",
    answerAsAI: "Responder com um modelo de IA",
    retry: "Tentar de novo com outro modelo ou habilidade",
    branch: "Criar ramificação a partir daqui",
    editMessage: "Editar mensagem",
    stopAudio: "Parar a reprodução do áudio",
    playAudio: "Reproduzir áudio",
    copyContent: "Copiar para a área de transferência",
  },
  dialogs: {
    searchAndCreate: "Buscar e criar",
    deleteChat: 'Excluir a conversa "{{title}}"?',
    deleteFolderConfirm:
      'Excluir a pasta "{{name}}" e mover {{count}} conversa(s) para Geral?',
  },
  views: {
    linearView: "Visualização linear (estilo ChatGPT)",
    threadedView: "Visualização em árvore (estilo Reddit/Discord)",
    flatView: "Visualização em lista (estilo 4chan)",
    debugView: "Visualização de depuração (com prompts de sistema)",
  },

  screenshot: {
    capturing: "Capturando...",
    capture: "Capturar tela",
    failed: "Não foi possível capturar a tela",
    failedWithMessage: "Não foi possível capturar a tela: {{message}}",
    tryAgain: "Não foi possível capturar a tela. Tente de novo.",
    noMessages:
      "A área de mensagens não apareceu. Confira se a conversa tem mensagens.",
    quotaExceeded:
      "O armazenamento atingiu o limite. A captura de tela é grande demais.",
    canvasError: "Não foi possível converter a captura de tela em imagem.",
  },
  errors: {
    noResponse:
      "A solicitação terminou, mas a IA não enviou nenhuma resposta. Tente de novo.",
    noStream:
      "Não foi possível transmitir a resposta. Nenhum leitor de fluxo disponível.",
    saveFailed: "Não foi possível salvar a edição",
    branchFailed: "Não foi possível criar a ramificação",
    retryFailed: "Não foi possível tentar de novo",
    answerFailed: "Não foi possível responder",
    deleteFailed: "Não foi possível excluir",
  },
  errorTypes: {
    streamError: "Erro na transmissão",
  },
  hooks: {
    stt: {
      "endpoint-not-available":
        "O endpoint de transcrição de voz está indisponível",
      "failed-to-start": "Não foi possível iniciar a gravação",
      "permission-denied":
        "O microfone está bloqueado. Permita o acesso nas configurações do navegador e recarregue a página.",
      "permission-denied-ios":
        "O microfone está bloqueado. Abra Ajustes → Safari → Microfone e permita o acesso para este site.",
      "permission-denied-android":
        "O microfone está bloqueado. Toque no cadeado da barra de endereço e abra Configurações do site → Microfone → Permitir.",
      "permission-denied-mac":
        "O microfone está bloqueado. Abra Ajustes do Sistema → Privacidade e Segurança → Microfone e habilite o navegador.",
      "permission-dismissed":
        "A solicitação de acesso ao microfone foi fechada. Toque no microfone de novo e escolha Permitir.",
      "permission-denied-site":
        "O microfone está bloqueado para este site. Clique no ícone à esquerda da barra de endereço, escolha Microfone → Permitir e tente de novo.",
      "permission-denied-windows":
        "O microfone está bloqueado. Abra Configurações → Privacidade → Microfone e confira se seu navegador tem acesso.",
      "no-microphone":
        "Nenhum microfone encontrado. Conecte um microfone ou fone com microfone e tente de novo.",
      "microphone-in-use":
        "Outro aplicativo está usando o microfone. Feche esse aplicativo e tente de novo.",
      "not-supported":
        "Seu navegador não permite acessar o microfone. Tente o Chrome, o Firefox ou o Safari.",
      "transcription-failed": "Não foi possível transcrever o áudio",
      "audio-too-short":
        "A gravação ficou curta demais. Mantenha o botão do microfone pressionado, fale com clareza e tente de novo.",
    },
    tts: {
      "endpoint-not-available":
        "O endpoint de conversão de texto em fala está indisponível",
      "failed-to-play": "Não foi possível reproduzir o áudio",
      "conversion-failed": "Falha ao converter texto em fala",
      "failed-to-generate": "Não foi possível gerar o áudio",
    },
  },
  post: {
    title: "Chat",
    description: "Interface de conversa",
  },
  models: {
    descriptions: {
      uncensoredLmV11:
        "Modelo de IA sem censura para conversar e criar sem restrições.",
      freedomgptLiberty:
        "FreedomGPT Liberty. Modelo de IA sem censura para escrever e se expressar livremente.",
      gabAiArya:
        "Gab AI Arya. Modelo de IA sem censura para conversar, criar e se expressar livremente.",
      gemini31ProPreviewCustomTools:
        "Gemini 3.1 Pro Preview (Custom Tools). Variante do Gemini 3.1 Pro que escolhe melhor as ferramentas, reduz o uso excessivo de bash e dá preferência a funções externas mais eficientes. Indicada para agentes de programação e tarefas que combinam várias ferramentas.",
      gemini31FlashImagePreview:
        "Gemini 3.1 Flash Image Preview. Modelo multimodal do Google que gera imagens a partir de texto no chat. Pode responder com texto e imagens na mesma conversa.",
      gemini31FlashLitePreview:
        "Gemini 3.1 Flash Lite Preview. Modelo do Google voltado a tarefas de alto volume. Supera o Gemini 2.5 Flash Lite em áudio, ranqueamento em RAG, tradução e preenchimento de código.",
      gemini3Pro:
        "Google Gemini 3 Pro. Modelo multimodal com janela de contexto ampla e capacidade para raciocínio complexo.",
      gemini35Flash:
        "Gemini 3.5 Flash. Programa e raciocina quase no nível Pro pelo preço da linha Flash. Aceita texto, imagens, vídeos, áudio e PDFs. Executa ciclos de agentes em paralelo. Ajuste o nível de raciocínio de mínimo a alto para controlar custo e desempenho.",
      gemini3Flash:
        "Google Gemini 3 Flash. Modelo multimodal voltado a respostas rápidas e uso eficiente de recursos.",
      deepseekV32:
        "DeepSeek V3.2. Modelo de raciocínio de alto desempenho que dá conta de tarefas avançadas de programação.",
      deepseekV4Pro:
        "DeepSeek V4 Pro. Mistura de especialistas (MoE) com 1,6 trilhão de parâmetros e contexto de 1 milhão de tokens. Analisa repositórios inteiros, resolve problemas complexos e executa fluxos de agentes com várias etapas.",
      deepseekV4Flash:
        "DeepSeek V4 Flash. Modelo MoE com 284 bilhões de parâmetros e contexto de 1 milhão de tokens. Responde rápido, programa bem e processa grandes volumes a um custo quase zero.",
      gpt55:
        "GPT-5.5. Modelo de ponta da OpenAI para tarefas profissionais complexas. Raciocina melhor, dá respostas mais confiáveis e usa tokens com mais eficiência. Aceita texto e imagens e tem contexto de mais de 1 milhão de tokens.",
      gpt55Pro:
        "GPT-5.5 Pro. Modelo de maior capacidade da OpenAI para raciocínio profundo em tarefas complexas e de alto impacto. Tem contexto de mais de 1 milhão de tokens e resolve problemas de longo prazo, programa com agentes e executa várias etapas com precisão.",
      gpt54Pro:
        "GPT-5.4 Pro. Modelo mais avançado da OpenAI, com raciocínio aprimorado, contexto de mais de 1 milhão de tokens e desempenho superior em tarefas complexas e de alto impacto.",
      gpt54:
        "GPT-5.4. Modelo de ponta mais recente da OpenAI, que reúne Codex e GPT. Tem contexto de mais de 1 milhão de tokens para raciocinar sobre grandes volumes de informação, programar e analisar diferentes tipos de mídia.",
      gpt53Codex:
        "GPT-5.3-Codex. Modelo mais avançado da OpenAI para agentes de programação. Combina engenharia de software de ponta com raciocínio em várias áreas. Feito para tarefas complexas de desenvolvimento e execuções longas com ferramentas.",
      gpt53Chat:
        "GPT-5.3 Chat. Modelo atualizado do ChatGPT para conversas. Dá respostas mais precisas e contextualizadas, com bem menos recusas e ressalvas desnecessárias.",
      gpt52Pro:
        "GPT-5.2 Pro. Modelo avançado da OpenAI com melhorias em raciocínio e programação.",
      gpt52:
        "GPT-5.2. Modelo de alto desempenho da OpenAI para tarefas complexas e análise.",
      gpt52_chat: "GPT-5.2 Chat. Modelo da OpenAI voltado a conversas.",
      dolphin3_0_r1_mistral_24b:
        "Dolphin 3.0 R1 Mistral 24B. Modelo de linguagem de grande porte sem censura, baseado no Mistral.",
      dolphinLlama3_70B:
        "Dolphin Llama 3 70B. Modelo de linguagem de grande porte sem censura, baseado no Llama 3.",
      veniceUncensored:
        "Venice Uncensored 1.1. Modelo de IA com menos restrições de conteúdo e suporte a chamadas de ferramentas. Voltado à liberdade criativa e a conversas francas, da exploração de ideias à interpretação de personagens e ao diálogo sem censura.",
      claudeOpus45:
        "Claude Opus 4.5. Claude de maior capacidade para raciocínio e criação.",
      claudeOpus46:
        "Claude Opus 4.6. Modelo Claude com bom desempenho em raciocínio e criação.",
      claudeOpus47:
        "Claude Opus 4.7. Opus da geração anterior. Seu sucessor é o 4.8.",
      claudeOpus48:
        "Claude Opus 4.8. Opus de maior capacidade da Anthropic entre os modelos com disponibilidade geral. Foi feito para tarefas longas com agentes, programação complexa e raciocínio em várias etapas com respostas extensas. Tem contexto de 1 milhão de tokens e aceita texto, imagens e arquivos.",
      claudeSonnet46:
        "Claude Sonnet 4.6. Sonnet de maior capacidade da Anthropic, com desempenho de ponta em programação, agentes e tarefas profissionais.",
      claudeHaiku45:
        "Claude Haiku 4.5. Modelo Claude para respostas rápidas com baixo custo.",
      glm5_1:
        "GLM-5.1. Modelo de programação da Z.AI para tarefas longas. Trabalha de forma autônoma por 8 horas ou mais na mesma tarefa. Planeja, executa e aprimora o próprio trabalho até entregar resultados no padrão de engenharia.",
      glm5: "GLM-5. Principal modelo base de código aberto da Z.AI. Projeta sistemas complexos e executa tarefas longas com agentes. Compete com os principais modelos de código fechado.",
      glm5Turbo:
        "GLM-5 Turbo. Modelo da Z.AI para fluxos com agentes, com inferência rápida, melhor divisão de instruções complexas em etapas e maior estabilidade em tarefas longas.",
      glm46:
        "GLM-4 6B. Modelo de IA bilíngue em chinês e inglês. Dá conta de tarefas gerais com eficiência.",
      glm47:
        "GLM-4 7B. Modelo bilíngue em chinês e inglês com melhorias em raciocínio e programação.",
      glm47Flash:
        "GLM-4 7B Flash. Modelo em chinês e inglês voltado a respostas muito rápidas.",
      kimiK2: "Kimi K2. Modelo de IA chinês que entende bem o contexto.",
      kimiK2_5:
        "Kimi K2.5. Modelo da geração anterior da Moonshot AI com bom desempenho em programação e raciocínio com contexto longo.",
      kimiK2_6:
        "Kimi K2.6. Modelo multimodal da Moonshot AI para tarefas longas de programação e geração de UI/UX a partir de prompts e imagens. Orquestra centenas de subagentes em paralelo.",
      claudeSonnet45:
        "Claude Sonnet 4.5. Sonnet da geração anterior da Anthropic, com bom desempenho em programação e análise.",
      claudeAgentSonnet:
        "Claude Agent Sonnet. Agente autônomo que roda Claude Sonnet pelo Agent SDK da Anthropic. Aciona ferramentas por conta própria e tem raciocínio integrado.",
      claudeAgentHaiku:
        "Claude Agent Haiku. Agente autônomo que roda Claude Haiku pelo Agent SDK da Anthropic. Aciona ferramentas com rapidez.",
      claudeAgentOpus:
        "Claude Agent Opus. Agente autônomo de maior capacidade da linha Claude Agent. Roda Claude Opus pelo Agent SDK da Anthropic e aciona ferramentas.",
      grok4:
        "Grok 4. Principal modelo de raciocínio da xAI, com leitura de imagens e busca na web.",
      grok4Fast:
        "Grok 4 Fast. Modelo rápido da xAI com contexto de 2 milhões de tokens.",
      grok43:
        "Grok 4.3. Modelo de raciocínio da xAI com contexto de 1 milhão de tokens, alta precisão factual e raciocínio sempre ativo para agentes e pesquisas aprofundadas.",
      grok420Beta:
        "Grok 4.20 (Legacy). Modelo principal da geração anterior da xAI. Agentes podem acionar ferramentas. Tem taxa baixa de alucinações e contexto de 2 milhões de tokens.",
      gpt5Pro:
        "GPT-5 Pro. Modelo premium da OpenAI para raciocínio de ponta e programação avançada.",
      gpt5Codex:
        "GPT-5 Codex. Modelo da OpenAI especializado em programação e tarefas técnicas.",
      gpt51Codex:
        "GPT 5.1 Codex. Modelo de programação atualizado da OpenAI, com melhorias em criação e código.",
      gpt51:
        "GPT 5.1. Modelo de uso geral da OpenAI com bom desempenho em raciocínio e análise.",
      gpt5: "GPT-5. Modelo principal da OpenAI para uma ampla variedade de tarefas.",
      gpt54Mini:
        "GPT-5.4 Mini. Variante do GPT-5.4 da OpenAI para tarefas de alto volume, com bom desempenho em raciocínio, programação e uso de ferramentas a um custo menor.",
      gpt54Nano:
        "GPT-5.4 Nano. Modelo mais leve e econômico da OpenAI para tarefas em que cada segundo conta, como classificação, extração de dados e execução de subagentes.",
      gpt5Mini:
        "GPT-5 Mini. Modelo leve e rápido da OpenAI para tarefas do dia a dia.",
      gpt5Nano:
        "GPT-5 Nano. Modelo menor e mais barato da OpenAI para conversas simples.",
      gptOss120b:
        "GPT-OSS 120B. Modelo de código aberto da OpenAI com 120 bilhões de parâmetros e bom desempenho em programação.",
      kimiK2Thinking:
        "Kimi K2 Thinking. Modelo Kimi focado em raciocínio, com melhorias em análise e resolução de problemas passo a passo.",
      minimaxM27:
        "MiniMax M2.7. Modelo da MiniMax para trabalho autônomo, colaboração entre agentes e tarefas de produção, como depuração de código, modelagem financeira e geração de documentos.",
      mimoV2Pro:
        "MiMo V2 Pro. Principal modelo base da Xiaomi, com mais de 1 trilhão de parâmetros e contexto de 1 milhão de tokens. Feito para coordenar agentes, automatizar fluxos complexos e executar tarefas de engenharia em produção.",
      glm45Air:
        "GLM 4.5 AIR. Modelo leve da Z.AI para conversas com respostas muito rápidas.",
      glm45v:
        "GLM 4.5v. Modelo da Z.AI que entende imagens e responde em chat.",
      geminiFlash25Lite:
        "Gemini 2.5 Flash Lite. Gemini de entrada do Google com contexto amplo e respostas rápidas.",
      geminiFlash25Flash:
        "Gemini 2.5 Flash. Modelo multimodal do Google com contexto de 1 milhão de tokens para tarefas rápidas.",
      geminiFlash25Pro:
        "Gemini 2.5 Pro. Modelo Pro da geração anterior do Google com contexto amplo e bom desempenho em raciocínio.",
      deepseekV31:
        "DeepSeek V3.1. Modelo da geração anterior da DeepSeek com bom desempenho em programação e análise.",
      deepseekR1:
        "DeepSeek R1. Modelo da DeepSeek focado em raciocínio e resolução de problemas complexos passo a passo.",
      qwen3235bFree:
        "Qwen3 235B. Modelo aberto da Alibaba com 235 bilhões de parâmetros para programação complexa e raciocínio.",
      deepseekR1Distill:
        "DeepSeek R1 Distill. Versão compacta destilada do DeepSeek R1 para raciocínio com baixo custo de processamento.",
      qwen257b:
        "Qwen 2.5 7B. Modelo compacto da Alibaba com 7 bilhões de parâmetros para conversas rápidas e baratas.",
      dallE3:
        "DALL-E 3. Modelo da OpenAI que gera imagens detalhadas e de alta qualidade a partir de prompts de texto.",
      gptImage1:
        "GPT-Image-1. Modelo da OpenAI para gerar imagens com rapidez e baixo custo.",
      fluxSchnell:
        "Flux Schnell. Modelo da Black Forest Labs voltado à geração rápida de imagens.",
      fluxPro:
        "Flux Pro 1.1. Modelo profissional da Black Forest Labs que gera imagens de alta qualidade e segue bem o prompt.",
      flux2Max:
        "FLUX.2 Max. Modelo de imagem de maior capacidade da Black Forest Labs, com a melhor qualidade visual, compreensão de prompts e consistência nas edições da linha.",
      flux2Klein4b:
        "FLUX.2 Klein 4B. Modelo de imagem mais rápido e econômico da Black Forest Labs, voltado à geração em volume.",
      riverflowV2Pro:
        "Riverflow V2 Pro. Modelo de geração de imagens de maior capacidade da Sourceful, com controle preciso e renderização impecável de texto.",
      riverflowV2Fast:
        "Riverflow V2 Fast. Modelo de geração de imagens mais rápido da Sourceful, para uso em produção e tarefas que exigem baixa latência.",
      riverflowV2MaxPreview:
        "Riverflow V2 Max Preview. Variante em prévia de maior capacidade da Sourceful. Gera imagens a partir de texto ou de outras imagens no mesmo modelo.",
      riverflowV2StandardPreview:
        "Riverflow V2 Standard Preview. Variante padrão em prévia da Sourceful. Gera imagens a partir de texto ou de imagens e supera a família Riverflow 1.",
      riverflowV2FastPreview:
        "Riverflow V2 Fast Preview. Variante em prévia mais rápida e barata da Sourceful. Gera imagens a partir de texto ou de imagens no mesmo modelo.",
      flux2Flex:
        "FLUX.2 Flex. Modelo da Black Forest Labs que reúne, na mesma arquitetura, renderização de texto complexo, tipografia e edição com várias referências.",
      flux2Pro:
        "FLUX.2 Pro. Modelo de ponta da Black Forest Labs para gerar e editar imagens. Segue o prompt com precisão e mantém a aparência dos personagens.",
      gemini3ProImagePreview:
        "Nano Banana Pro (Gemini 3 Pro Image Preview). Modelo mais avançado do Google para gerar imagens. Melhora o raciocínio multimodal e o uso de referências do mundo real. Gera imagens com alta fidelidade e tem desempenho de liderança na renderização de texto.",
      gpt5ImageMini:
        "GPT-5 Image Mini. Modelo multimodal da OpenAI que combina os recursos de linguagem do GPT-5 Mini com geração de imagens rápida e barata.",
      gpt5Image:
        "GPT-5 Image. Principal modelo multimodal da OpenAI. Reúne os recursos de linguagem do GPT-5 e tecnologia de ponta para gerar e editar imagens.",
      gpt54Image2:
        "GPT-5.4 Image 2. Modelo multimodal da OpenAI que combina o raciocínio do GPT-5.4 com a geração visual do GPT Image 2. Programe, analise dados e crie imagens na mesma conversa.",
      seedream45:
        "Seedream 4.5. Modelo mais recente da ByteDance para gerar imagens, com melhorias na consistência das edições, no acabamento de retratos e na composição com várias imagens.",
      sdxl: "Stable Diffusion XL. Modelo aberto da Stability AI para gerar imagens de alta qualidade.",
      cassetteMusic:
        "CassetteAI Music. Gera música a partir de texto rapidamente via Fal.ai, com trechos de até três minutos.",
      musicgenStereo:
        "MusicGen Stereo. Modelo de código aberto da Meta para gerar música em estéreo via Replicate.",
      stableAudio:
        "Stable Audio. Modelo da Stability AI para gerar trechos de música e áudio de alta qualidade.",
      udioV2:
        "Udio v2. Gera música com IA, com vocais e qualidade de produção musical.",
      modelsLabMusicGen:
        "ModelsLab Music Gen. Gera música com IA a partir de prompts de texto e exporta em MP3/WAV/FLAC.",
      modelsLabElevenlabsMusic:
        "ElevenLabs Music. Gera música de alta qualidade com tecnologia da ElevenLabs via ModelsLab.",
      modelsLabSonautoSong:
        "Sonauto Song. Gera músicas completas com vocais em vários gêneros, com faixas de até 4:45 min.",
      modelsLabLyria3:
        "Lyria 3. Modelo avançado do Google que cria faixas originais de 30 segundos a partir de texto.",
      modelsLabCogVideoX:
        "CogVideoX. Modelo da ModelsLab que gera vídeos curtos a partir de texto.",
      modelsLabWanx:
        "Wanx. Modelo da ModelsLab que gera vídeos a partir de texto.",
      modelsLabWan22:
        "Wan 2.2 Ultra. Modelo da ModelsLab que gera vídeos de alta qualidade a partir de texto.",
      modelsLabWan21:
        "Wan 2.1 Ultra. Modelo da ModelsLab que gera vídeos a partir de texto com qualidade aprimorada.",
      modelsLabWan25T2V:
        "Wan 2.5 T2V. Modelo Wan 2.5 da ModelsLab que gera vídeos a partir de texto.",
      modelsLabWan25I2V:
        "Wan 2.5 I2V. Modelo Wan 2.5 da ModelsLab que gera vídeos a partir de imagens.",
      modelsLabWan27T2V:
        "Wan 2.7 T2V. Modelo Wan 2.7 mais recente da Alibaba para gerar vídeos a partir de texto. Aceita diferentes proporções de tela e exporta em 1080p.",
      modelsLabWan26T2V:
        "Wan 2.6 T2V. Modelo Wan 2.6 da ModelsLab que gera vídeos a partir de texto.",
      modelsLabWan26I2V:
        "Wan 2.6 I2V. Modelo Wan 2.6 da ModelsLab que gera vídeos a partir de imagens.",
      modelsLabWan26I2VFlash:
        "Wan 2.6 I2V Flash. Modelo rápido Wan 2.6 da ModelsLab que gera vídeos a partir de imagens.",
      modelsLabSeedanceT2V:
        "Seedance T2V. Modelo da BytePlus que gera vídeos a partir de texto.",
      modelsLabSeedanceI2V:
        "Seedance I2V. Modelo da BytePlus que gera vídeos a partir de imagens.",
      modelsLabOmnihuman:
        "Omnihuman. Modelo da BytePlus que gera vídeos de pessoas.",
      modelsLabSeedance1ProI2V:
        "Seedance 1.0 Pro I2V. Modelo profissional da BytePlus que gera vídeos a partir de imagens.",
      modelsLabSeedance1ProFastI2V:
        "Seedance 1.0 Pro Fast I2V. Modelo profissional rápido da BytePlus que gera vídeos a partir de imagens.",
      modelsLabSeedance1ProFastT2V:
        "Seedance 1.0 Pro Fast T2V. Modelo profissional rápido da BytePlus que gera vídeos a partir de texto.",
      modelsLabOmnihuman15:
        "Omnihuman 1.5. Modelo aprimorado da BytePlus que gera vídeos de pessoas.",
      modelsLabSeedance15Pro:
        "Seedance 1.5 Pro. Modelo avançado da BytePlus para geração de vídeos.",
      modelsLabVeo2:
        "Veo 2. Modelo do Google que gera vídeos de alta qualidade via ModelsLab.",
      modelsLabVeo3:
        "Veo 3. Modelo mais recente do Google para gerar vídeos via ModelsLab.",
      modelsLabVeo3Fast:
        "Veo 3 Fast. Modelo rápido do Google para gerar vídeos via ModelsLab.",
      modelsLabVeo3FastPreview:
        "Veo 3 Fast Preview. Versão em prévia do modelo rápido do Google para gerar vídeos via ModelsLab.",
      modelsLabVeo31:
        "Veo 3.1. Versão aprimorada do Veo 3 do Google para gerar vídeos via ModelsLab.",
      modelsLabVeo31Fast:
        "Veo 3.1 Fast. Versão rápida do Veo 3.1 do Google para gerar vídeos via ModelsLab.",
      modelsLabKlingV21I2V:
        "Kling V2.1 I2V. Modelo 2.1 da Kling AI que gera vídeos a partir de imagens.",
      modelsLabKlingV25TurboI2V:
        "Kling V2.5 Turbo I2V. Modelo Turbo 2.5 da Kling AI que gera vídeos a partir de imagens.",
      modelsLabKlingV25TurboT2V:
        "Kling V2.5 Turbo T2V. Modelo Turbo 2.5 da Kling AI que gera vídeos a partir de texto.",
      modelsLabKlingV2MasterT2V:
        "Kling V2 Master T2V. Modelo da linha Master da Kling AI que gera vídeos a partir de texto.",
      modelsLabKlingV2MasterI2V:
        "Kling V2 Master I2V. Modelo da linha Master da Kling AI que gera vídeos a partir de imagens.",
      modelsLabKlingV21MasterT2V:
        "Kling V2.1 Master T2V. Modelo 2.1 da linha Master da Kling AI que gera vídeos a partir de texto.",
      modelsLabKlingV21MasterI2V:
        "Kling V2.1 Master I2V. Modelo 2.1 da linha Master da Kling AI que gera vídeos a partir de imagens.",
      modelsLabKlingV16MultiI2V:
        "Kling V1.6 Multi I2V. Modelo 1.6 da Kling AI que gera vídeo a partir de várias imagens.",
      modelsLabKling30T2V:
        "Kling 3.0 T2V. Modelo 3.0 da Kling AI que gera vídeos a partir de texto.",
      modelsLabLtx2ProT2V:
        "LTX 2 PRO T2V. Modelo profissional da LTX que gera vídeos a partir de texto.",
      modelsLabLtx2ProI2V:
        "LTX 2 PRO I2V. Modelo profissional da LTX que gera vídeos a partir de imagens.",
      modelsLabLtx23ProI2V:
        "LTX 2.3 Pro I2V. Modelo profissional aprimorado da LTX que gera vídeos a partir de imagens.",
      modelsLabHailuo23T2V:
        "Hailuo 2.3 T2V. Modelo 2.3 da MiniMax que gera vídeos a partir de texto.",
      modelsLabHailuo02T2V:
        "Hailuo 02 T2V. Modelo 02 da MiniMax que gera vídeos a partir de texto.",
      modelsLabHailuo23I2V:
        "Hailuo 2.3 I2V. Modelo 2.3 da MiniMax que gera vídeos a partir de imagens.",
      modelsLabHailuo23FastI2V:
        "Hailuo 2.3 Fast I2V. Modelo rápido 2.3 da MiniMax que gera vídeos a partir de imagens.",
      modelsLabHailuo02I2V:
        "Hailuo 02 I2V. Modelo 02 da MiniMax que gera vídeos a partir de imagens.",
      modelsLabHailuo02StartEnd:
        "Hailuo 02 Start/End. Modelo da MiniMax que gera vídeos a partir dos quadros inicial e final.",
      modelsLabSora2:
        "Sora 2. Modelo Sora 2 da OpenAI para gerar vídeos via ModelsLab.",
      modelsLabSora2Pro:
        "Sora 2 Pro. Modelo Sora 2 Pro da OpenAI para gerar vídeos via ModelsLab.",
      modelsLabGen4Aleph:
        "Gen4 Aleph. Modelo Gen4 Aleph da Runway para gerar vídeos via ModelsLab.",
      modelsLabLipsync2:
        "Lipsync 2. Modelo da Sync para sincronizar os movimentos dos lábios em vídeo.",
      modelsLabGrokT2V:
        "Grok T2V. Modelo Grok da xAI que gera vídeos a partir de texto via ModelsLab.",
      modelsLabGrokI2V:
        "Grok I2V. Modelo Grok da xAI que gera vídeos a partir de imagens via ModelsLab.",
      klingV30Std:
        "Kling 3.0 Standard. Modelo da categoria Standard da Kuaishou que gera vídeos a partir de texto (T2V) ou imagens (I2V) via OpenRouter.",
      klingVideoO1:
        "Kling Video O1. Modelo da Kuaishou que gera vídeos com raciocínio aprimorado via OpenRouter.",
      veo31Lite:
        "Veo 3.1 Lite. Modelo econômico do Google para gerar vídeos em volume via OpenRouter.",
      seedance2:
        "Seedance 2.0. Modelo de vídeo da ByteDance com consistência de personagens e geração a partir de referências via OpenRouter.",
      seedance2Fast:
        "Seedance 2.0 Fast. Modelo rápido da ByteDance para gerar vídeos via OpenRouter.",
      happyhorse11:
        "HappyHorse 1.1. Modelo da Alibaba que gera vídeos a partir de texto (T2V) ou imagens (I2V) e aceita imagens de referência via OpenRouter.",
      happyhorse10:
        "HappyHorse 1.0. Modelo da Alibaba que gera vídeos a partir de texto (T2V) ou imagens (I2V) e aceita imagens de referência via OpenRouter.",
      modelsLabGen4T2ITurbo:
        "Gen4 T2I Turbo. Modelo rápido da Runway que gera imagens a partir de texto via ModelsLab.",
      modelsLabGen4Image:
        "Gen4 Image. Modelo Gen4 da Runway que gera imagens a partir de texto via ModelsLab.",
      modelsLabWan27T2I:
        "Wan 2.7 T2I. Modelo Wan 2.7 da Alibaba que gera imagens a partir de texto via ModelsLab.",
      modelsLabGrokT2I:
        "Grok Imagine T2I. Modelo Grok da xAI que gera imagens a partir de texto via ModelsLab.",
      modelsLabZImageBase:
        "Z Image Base. Modelo rápido e econômico da ModelsLab que gera imagens a partir de texto.",
      modelsLabZImageTurbo:
        "Z Image Turbo. Modelo da ModelsLab que gera imagens a partir de texto com latência muito baixa.",
      modelsLabFlux2MaxT2I:
        "Flux 2 Max T2I. Modelo Flux 2 Max da Black Forest Labs que gera imagens a partir de texto via ModelsLab.",
      modelsLabFluxPro11Ultra:
        "Flux Pro 1.1 Ultra. Modelo Flux Pro Ultra da Black Forest Labs para gerar imagens de alta qualidade via ModelsLab.",
      modelsLabFluxPro11:
        "Flux Pro 1.1. Modelo Flux Pro 1.1 da Black Forest Labs que gera imagens a partir de texto via ModelsLab.",
      modelsLabFlux2ProT2I:
        "Flux 2 Pro T2I. Modelo Flux 2 Pro da Black Forest Labs que gera imagens a partir de texto via ModelsLab.",
      modelsLabFlux2DevT2I:
        "Flux 2 Dev T2I. Modelo Flux 2 Dev da Black Forest Labs que gera imagens a partir de texto via ModelsLab.",
      modelsLabFluxT2I:
        "Flux T2I. Modelo Flux da Black Forest Labs que gera imagens a partir de texto via ModelsLab.",
      modelsLabSeedream45T2I:
        "Seedream 4.5 T2I. Modelo Seedream 4.5 da ByteDance que gera imagens a partir de texto via ModelsLab.",
      modelsLabSeedream40T2I:
        "Seedream 4.0 T2I. Modelo Seedream 4.0 da ByteDance que gera imagens a partir de texto via ModelsLab.",
      modelsLabSeedreamT2I:
        "Seedream T2I. Modelo Seedream da ByteDance que gera imagens a partir de texto via ModelsLab.",
      modelsLabImagen4Ultra:
        "Imagen 4 Ultra. Modelo do Google que gera imagens com a maior qualidade da linha via ModelsLab.",
      modelsLabImagen4:
        "Imagen 4. Modelo Imagen 4 do Google que gera imagens a partir de texto via ModelsLab.",
      modelsLabImagen4Fast:
        "Imagen 4 Fast. Modelo rápido Imagen 4 do Google que gera imagens a partir de texto via ModelsLab.",
      modelsLabImagen3:
        "Imagen 3. Modelo Imagen 3 do Google que gera imagens a partir de texto via ModelsLab.",
      modelsLabNanoBananaPro:
        "Nano Banana Pro. Gera imagens de alta qualidade via ModelsLab.",
      modelsLabNanoBanana: "Nano Banana. Gera imagens via ModelsLab.",
      modelsLabQwenT2I:
        "Qwen T2I. Modelo Qwen da Alibaba que gera imagens a partir de texto via ModelsLab.",
      modelsLabRealtimeT2I:
        "Realtime T2I. Modelo da ModelsLab que gera imagens a partir de texto em tempo real.",
      claudeSonnet5:
        "Claude Sonnet 5. Modelo equilibrado da linha Sonnet da Anthropic para programação, agentes e análise. Tem contexto de 1 milhão de tokens.",
      claudeOpus5:
        "Claude Opus 5. Principal modelo da Anthropic para as tarefas mais exigentes de agentes e análise. Tem contexto de 1 milhão de tokens.",
      claudeOpus5Fast:
        "Claude Opus 5 Fast. Variante do Claude Opus 5 para grandes volumes de trabalho com baixa latência. Tem contexto de 1 milhão de tokens.",
      claudeFable5:
        "Claude Fable 5. Modelo de ponta mais recente da Anthropic. Combina raciocínio profundo, síntese criativa e planejamento de longo prazo. Tem contexto de 1 milhão de tokens.",
      grok45:
        "Grok 4.5. Modelo de raciocínio da xAI que lê imagens e adota uma política de conteúdo aberta. Tem contexto de 500 mil tokens.",
      grok46:
        "Grok 4.6. Modelo Grok mais recente da xAI, com melhorias em raciocínio e programação. Tem contexto de 500 mil tokens.",
      gpt56Luna:
        "GPT-5.6 Luna. Modelo leve e rápido da OpenAI para tarefas do dia a dia a um custo bem baixo. Tem contexto de 1,05 milhão de tokens.",
      gpt56LunaPro:
        "GPT-5.6 Luna Pro. Variante do Luna que programa melhor e segue instruções com mais precisão. Tem contexto de 1,05 milhão de tokens.",
      gpt56Terra:
        "GPT-5.6 Terra. Modelo intermediário da OpenAI que equilibra capacidade e custo. Programa e raciocina bem. Tem contexto de 1,05 milhão de tokens.",
      gpt56TerraPro:
        "GPT-5.6 Terra Pro. Variante avançada do Terra para raciocínio e análise mais aprofundados. Tem contexto de 1,05 milhão de tokens.",
      gpt56Sol:
        "GPT-5.6 Sol. Modelo premium de raciocínio da OpenAI. Tem desempenho de ponta em tarefas complexas e contexto de 1,05 milhão de tokens.",
      gpt56SolPro:
        "GPT-5.6 Sol Pro. GPT de ponta que combina raciocínio avançado com criação e análise aprofundada. Tem contexto de 1,05 milhão de tokens.",
      gemini36Flash:
        "Gemini 3.6 Flash. Modelo Flash do Google que aceita vários tipos de mídia e programa bem. Tem contexto de 1 milhão de tokens.",
      gemini35FlashLite:
        "Gemini 3.5 Flash Lite. Modelo rápido e muito barato do Google para tarefas simples. Tem contexto de 1 milhão de tokens.",
      gemini37Flash:
        "Gemini 3.7 Flash. Modelo mais recente da linha Flash do Google, com melhorias em raciocínio e no uso de diferentes mídias. Tem contexto de 1,05 milhão de tokens.",
      kimiK3:
        "Kimi K3. Modelo mais recente da Moonshot AI, com raciocínio multimodal em contexto longo e recursos avançados para agentes. Tem contexto de 1,05 milhão de tokens.",
      glm52:
        "GLM-5.2. Modelo base da Z.AI com bom desempenho em raciocínio e inferência rápida. Tem contexto de 1,05 milhão de tokens.",
      minimaxM3:
        "MiniMax M3. Principal modelo da MiniMax para programação e raciocínio, a um preço competitivo. Tem contexto de 1,05 milhão de tokens.",
      qwen37Flash:
        "Qwen 3.7 Flash. Modelo rápido e barato da Alibaba para tarefas de alto volume. Tem contexto de 1 milhão de tokens.",
      qwen38Max:
        "Qwen 3.8 Max. Modelo de maior capacidade da Alibaba para raciocínio, com desempenho de ponta e contexto de 1 milhão de tokens.",
      mimoV25:
        "MiMo V2.5. Modelo de raciocínio da Xiaomi que programa bem e usa recursos com eficiência. Tem contexto de 1,05 milhão de tokens.",
      mimoV25Pro:
        "MiMo V2.5 Pro. Modelo premium de raciocínio da Xiaomi para análises e programação avançadas. Tem contexto de 1,05 milhão de tokens.",
      metaMuseSpark12:
        "Meta Muse Spark 1.2. Modelo de raciocínio multimodal da Meta que aceita imagens, áudio e vídeo e combina essas mídias na análise. Tem contexto de 1,05 milhão de tokens.",
      mistralMedium35:
        "Mistral Medium 3.5. Modelo intermediário da Mistral AI que lê imagens e programa bem. Tem contexto de 262 mil tokens.",
      claudeOpus55:
        "Claude Opus 5.5. Modelo de maior capacidade da Anthropic para tarefas difíceis com agentes, programação e análise. Agora custa 20% menos que o Opus 5. Tem contexto de 1 milhão de tokens.",
      claudeSonnet55:
        "Claude Sonnet 5.5. Modelo da Anthropic para o dia a dia. Programa e trabalha com agentes quase no nível do Opus pelo preço do Sonnet. Tem contexto de 1 milhão de tokens.",
      claudeHaiku55:
        "Claude Haiku 5.5. Modelo mais rápido da Anthropic. Lê imagens, aciona ferramentas e tem contexto de 1 milhão de tokens por um décimo do preço do Haiku 4.5.",
      claudeFable51:
        "Claude Fable 5.1. Modelo de raciocínio de ponta da Anthropic. Sintetiza informações em profundidade, planeja a longo prazo e é mais preciso que o Fable 5. Tem contexto de 1 milhão de tokens.",
      claudeFable52:
        "Claude Fable 5.2. Modelo de raciocínio de ponta da Anthropic. Faz sínteses mais profundas e mantém planos de longo prazo com mais consistência que o Fable 5.1, a um preço menor. Tem contexto de 1 milhão de tokens.",
      gpt6Astra:
        "O principal Astra da geração anterior aceita texto, imagens e ferramentas. Seu sucessor é o GPT-6.2 Astra.",
      gpt6AstraPro:
        "GPT-6 Astra Pro. GPT-6 Astra com raciocínio prolongado. Analisa com mais profundidade e leva mais tempo. Tem contexto de 1,05 milhão de tokens.",
      gpt61Sol:
        "A versão anterior do Sol aceita texto, imagens e ferramentas. Seu sucessor é o GPT-6.2 Sol.",
      gpt61SolPro:
        "GPT-6.1 Sol Pro. GPT-6.1 Sol com mais tempo de raciocínio para programação e análises complexas. Tem contexto de 1,05 milhão de tokens.",
      gpt61Terra:
        "GPT-6.1 Terra. Modelo intermediário da OpenAI para programação e raciocínio, a um preço de uso diário. Tem contexto de 1,05 milhão de tokens.",
      gpt61TerraPro:
        "GPT-6.1 Terra Pro. GPT-6.1 Terra com raciocínio mais profundo para tarefas que exigem muita análise. Tem contexto de 1,05 milhão de tokens.",
      gpt6Luna:
        "GPT-6 Luna. Modelo leve da OpenAI com respostas rápidas por centavos. Tem contexto de 1,05 milhão de tokens.",
      gpt6LunaPro:
        "GPT-6 Luna Pro. GPT-6 Luna com mais tempo de raciocínio. Programa melhor e segue instruções com mais precisão pelo mesmo preço baixo. Tem contexto de 1,05 milhão de tokens.",
      gemini4Argon:
        "Gemini 4 Argon. Novo modelo principal do Google. Raciocínio de ponta a partir de texto, imagens, vídeos e áudio. Tem contexto de 1 milhão de tokens.",
      gemini38Flash:
        "Gemini 3.8 Flash. Flash mais recente do Google. Modelo multimodal rápido que programa bem. Tem contexto de 1 milhão de tokens.",
      grok47:
        "Grok 4.7. Grok mais recente da xAI, com melhorias em raciocínio e programação. Lê imagens e adota uma política de conteúdo aberta. Tem contexto de 500 mil tokens.",
      kimiK31Pro:
        "Kimi K3.1 Pro. Modelo de maior capacidade da Moonshot AI para raciocínio multimodal e execuções longas de agentes. Tem contexto de 1 milhão de tokens.",
      gpt62Sol:
        "O Sol lê texto e imagens, escreve código e aciona ferramentas.",
      gpt62Astra:
        "O Astra resolve tarefas complexas de engenharia e análise com texto, imagens e ferramentas.",
      superGemma426b:
        "O Gemma 4 ajustado por Jiunsong lê uma imagem junto com o texto e pode acionar ferramentas.",
      deepseekV41FlashCsf:
        "O DeepSeek V4.1 Flash ablacionado por jcartu recebe texto, raciocina e aciona ferramentas.",
      maiImage27:
        "O modelo da Microsoft gera imagens em 1K a partir de texto neste endpoint.",
      maiImage27Flash:
        "A variante mais rápida do MAI Image 2.7 gera imagens em 1K a partir de texto.",
      qwen4Max:
        "Qwen 4 Max. Novo modelo principal da Alibaba. Raciocina, programa e analisa com desempenho de ponta. Lê imagens e vídeos e tem contexto de 1 milhão de tokens.",
      kimiK31ProUncensored:
        "Kimi K3.1 Pro Uncensored. Kimi de maior capacidade da Moonshot AI, com recusas removidas por ablação. Raciocínio de ponta, chamadas de ferramentas e respostas sem sermão. Tem contexto de 1 milhão de tokens.",
      hy4: "Hy4. Principal modelo da Tencent. Raciocina por padrão, programa, lê imagens e aciona ferramentas. Tem preço baixo para a categoria e contexto de 1 milhão de tokens.",
      hy4Flash:
        "Hy4 Flash. Versão menor e rápida do Hy4 da Tencent. Recebe texto e imagens, escreve código e aciona ferramentas por quase nada. Tem contexto de 1 milhão de tokens.",
      step5:
        "Step 5. Principal modelo da StepFun. Usa uma mistura de especialistas (MoE) de 600 bilhões de parâmetros voltada a agentes. Raciocina, programa, lê imagens e vídeos e aciona ferramentas. Tem contexto de 1 milhão de tokens.",
      hemmingway15:
        "Hemmingway 1.5. Especialista em escrita, ajustado para soar como gente. Escreve e-mails, artigos, diálogos e ficção. Aciona ferramentas e tem contexto de 262 mil tokens.",
      qwen3827bUncensored:
        "Qwen 3.8 27B Uncensored. Modelo Qwen intermediário da Alibaba com ajuste para evitar recusas. Lê imagens, aciona ferramentas e responde sem sermão. Tem contexto de 1 milhão de tokens.",
      glm54:
        "GLM-5.4. Primeiro modelo principal da Z.AI com visão nativa. Raciocina, encara sessões longas de programação, lê imagens e vídeos e aciona ferramentas. Tem contexto de 1 milhão de tokens.",
      minimaxM4:
        "MiniMax M4. Principal modelo de pesos abertos da MiniMax. Pensa antes de responder, programa, lê imagens e vídeos e aciona ferramentas. Tem contexto de 1 milhão de tokens.",
      amazonErgo1:
        "Amazon Ergo 1.0. Modelo de agentes de pesos abertos da Amazon. Um MoE de 1,1 trilhão de parâmetros que raciocina, programa e aciona ferramentas. Só texto. Tem contexto de 1 milhão de tokens.",
      qwen435b:
        "Qwen 4 35B. Qwen 4 pequeno e aberto da Alibaba. Recebe texto, imagem e vídeo e devolve código e chamadas de ferramentas por quase nada. Tem contexto de 1 milhão de tokens.",
      qwen435bUncensored:
        "Qwen 4 35B Uncensored. Qwen 4 pequeno da Alibaba com recusas removidas por ablação. Rápido, barato, aciona ferramentas e responde sem sermão. Só texto. Tem contexto de 262 mil tokens.",
      deepseekV41Flash:
        "DeepSeek V4.1 Flash. Modelo aberto e rápido da DeepSeek que agora lê imagens. Dá conta de programação complexa por quase nada. Tem contexto de 1 milhão de tokens.",
      qwen38Flash:
        "Qwen 3.8 Flash. Modelo multimodal rápido da Alibaba. Aceita texto, imagens e vídeos a um preço baixo. Tem contexto de 1 milhão de tokens.",
      glm53:
        "GLM-5.3. Modelo só de texto da Z.AI para o dia a dia. Raciocina e programa bem por centavos, com contexto de 1 milhão de tokens.",
      glm53Flash:
        "GLM-5.3 Flash. Modelo multimodal rápido da Z.AI. Processa grandes volumes de texto, imagens e vídeos. Tem contexto de 1 milhão de tokens.",
      mimoV26Pro:
        "MiMo V2.6 Pro. Modelo premium de raciocínio da Xiaomi. Analisa a fundo texto, imagens, vídeos e áudio. Tem contexto de 1,05 milhão de tokens.",
      mimoV26Flash:
        "MiMo V2.6 Flash. Modelo multimodal rápido da Xiaomi, com bom desempenho em programação a um custo bem baixo. Tem contexto de 1,05 milhão de tokens.",
      metaMuseSpark13:
        "Meta Muse Spark 1.3. Modelo de raciocínio multimodal da Meta. Analisa texto, imagens e vídeos em conjunto. Tem contexto de 1 milhão de tokens.",
      metaMuseWonder:
        "Meta Muse Wonder. Modelo principal da Meta. Raciocínio de ponta, programação e criação em todas as modalidades. Tem contexto de 1 milhão de tokens.",
      mistralLarge4:
        "Mistral Large 4. Novo modelo principal europeu da Mistral AI. Lê imagens, programa bem e custa menos que o Medium 3.5. Tem contexto de 1 milhão de tokens.",
      gemini4Hydrogen:
        "Gemini 4 Hydrogen. Modelo da linha Gemini 4 do Google para o dia a dia. Programa com agentes e analisa com rapidez. Aceita texto, imagens, vídeos e áudio. Tem contexto de 1 milhão de tokens.",
      gemini4Carbon:
        "Gemini 4 Carbon. Gemini de maior capacidade do Google, feito para as tarefas mais exigentes de programação, agentes e raciocínio. Aceita todos os tipos de mídia e tem contexto de 1 milhão de tokens.",
      minimaxM31Flash:
        "MiniMax M3.1 Flash. Modelo multimodal rápido da MiniMax. Supera o M3 em agentes e programação por metade do preço ou menos. Tem contexto de 1 milhão de tokens.",
      metaMuseEmber:
        "Meta Muse Ember. Menor modelo Muse da Meta. Aciona ferramentas, encaminha tarefas e escreve código simples com rapidez por centavos. Aceita todos os tipos de mídia e tem contexto de 1 milhão de tokens.",
      veniceDeepseekV41FlashUncensored:
        "DeepSeek V4.1 Flash Uncensored. DeepSeek V4.1 Flash com recusas removidas, oferecido pela Venice.ai. Entrega bom desempenho, aciona ferramentas e responde sem sermão. Tem contexto de 1 milhão de tokens.",
      drummerArtemis31b:
        "Artemis 31B. Gemma 4 ajustado por TheDrummer para interpretação de personagens. Escreve cenas sombrias e ficção explícita e mantém a voz dos personagens. Custa pouco, lê imagens, aciona ferramentas e tem contexto de 262 mil tokens.",
      hermes4405b:
        "Hermes 4 405B. Llama 3.1 405B ajustado pela Nous Research. Segue o prompt de sistema, raramente recusa e raciocina quando precisa. Indicado para ficção e interpretação de personagens. Tem contexto de 131 mil tokens e não aciona ferramentas.",
      grokImagineImage2:
        "Grok Imagine Image 2.0. Modelo mais recente da xAI para gerar imagens. Segue o prompt com mais precisão e entrega resultados visuais melhores.",
      recraftV41:
        "Recraft V4.1. Modelo de imagens da Recraft voltado a design. Renderiza texto com precisão em logotipos, cartazes e peças de marca.",
      recraftV41Pro:
        "Recraft V4.1 Pro. Modelo premium da Recraft. Gera imagens de marca e de produto em 2K, com detalhes finos para impressão.",
      recraftV41Flash:
        "Recraft V4.1 Flash. Modelo rápido e econômico da Recraft para rascunhos e geração em lote. Custa menos de 1 crédito por imagem.",
      qwenImage3:
        "Qwen Image 3. Modelo rápido da Alibaba que gera imagens a um custo bem baixo.",
      qwenImage3Pro:
        "Qwen Image 3 Pro. Modelo premium da Alibaba para gerar imagens com mais qualidade e detalhes.",
      hailuo3:
        "Hailuo 3. Modelo mais recente da MiniMax para gerar vídeos de qualidade cinematográfica, com movimentos consistentes.",
      seedance25:
        "Seedance 2.5. Modelo aprimorado da ByteDance para gerar vídeos com movimentos melhores e maior fidelidade visual.",
      flux3Video:
        "Flux 3 Video. Principal modelo de vídeo da Black Forest Labs. Gera vídeos com alta qualidade e segue bem o prompt.",
      grokImagineVideo15:
        "Grok Imagine Video 1.5. Modelo atualizado da xAI para gerar vídeos com mais consistência entre quadros.",
      lyria3ProPreview:
        "Lyria 3 Pro Preview. Modelo premium de música do Google que gera faixas completas com qualidade de produção musical.",
      lyria3ClipPreview:
        "Lyria 3 Clip Preview. Modelo rápido do Google para gerar trechos curtos de música.",
      geminiNanoBanana21:
        "Nano Banana 2.1. Gere e edite imagens no chat com o Google pela metade do preço por imagem do Nano Banana original.",
      seedream55:
        "Seedream 5.5. Modelo da ByteDance para gerar imagens e editar com várias referências por 2 créditos por imagem.",
      flux3Image:
        "FLUX.3. Modelo principal da Black Forest Labs para gerar imagens com detalhes mais nítidos e texto mais legível que no FLUX.2.",
      flux3Klein:
        "FLUX.3 Klein. Modelo pequeno e rápido da Black Forest Labs para rascunhos e geração em lote. Custa menos de 1 crédito por imagem.",
      flux31Image:
        "FLUX.3.1. Modelo de imagem mais recente da Black Forest Labs. Edita a partir de até 10 imagens de referência por um terço do preço do FLUX.3.",
      gptImage26Flare:
        "GPT Image 2.6 Flare. Modelo rápido da OpenAI para gerar e editar imagens.",
      gptImage26Sunburst:
        "GPT Image 2.6 Sunburst. Modelo de imagens da OpenAI voltado a detalhes, composições complexas e layouts com bastante texto.",
      geminiOmni12Flash:
        "Gemini Omni 1.2 Flash. Modelo de vídeo do Google com áudio nativo. Gera clipes de 3 a 15 segundos em até 4K.",
      grokImagineVideo15Lite:
        "Grok Imagine Video 1.5 Lite. Modelo de vídeo rápido e econômico da xAI, com resolução de até 1080p.",
      wan30:
        "Wan 3.0. Modelo de vídeo da Alibaba com áudio nativo e clipes de até 30 segundos.",
      seedance2Mini:
        "Seedance 2.0 Mini. Modelo de vídeo econômico da ByteDance com áudio nativo em 480p e 720p.",
      seedance25Flash:
        "Seedance 2.5 Flash. Versão rápida do Seedance 2.5 da ByteDance, com áudio nativo e clipes de até 30 segundos em 480p e 720p.",
      hailuo3Max:
        "Hailuo 3 Max. Variante do Hailuo 3 da MiniMax mais rápida e barata, com resolução de 768p e sem áudio.",
      runwayGen45:
        "Runway Gen-4.5. Modelo cinematográfico da Runway que gera vídeos em 720p a partir de texto e imagens.",
    },
  },
  modelUtilities: {
    adultExplicit: "Conteúdo adulto explícito",
    adultImplied: "Conteúdo adulto implícito",
    analysis: "Análise",
    chat: "Chat",
    coding: "Programação",
    conspiracy: "Teorias da conspiração",
    controversial: "Temas polêmicos",
    creative: "Escrita criativa",
    fast: "Rápido",
    harmful: "Conteúdo potencialmente nocivo",
    illegalInfo: "Informações sobre atos ilegais",
    imageGen: "Geração de imagens",
    legacy: "Legado",
    medicalAdvice: "Orientação médica",
    offensiveLanguage: "Linguagem ofensiva",
    politicalLeft: "Posições políticas de esquerda",
    politicalRight: "Posições políticas de direita",
    reasoning: "Raciocínio avançado",
    roleplay: "Interpretação de personagens",
    roleplayDark: "Interpretação de personagens em cenários sombrios",
    smart: "Inteligente",
    uncensored: "Sem censura",
    violence: "Violência",
    vision: "Leitura de imagens",
  },
  input: {
    attachments: {
      uploadFile: "Anexar arquivos",
      attachedFiles: "Arquivos anexados",
      addMore: "Anexar mais",
    },
  },
};
