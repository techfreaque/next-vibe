// oxlint-disable boilerplate/i18n-pattern -- imports model translations shared across scoped files
import { translations as modelTranslations } from "../../../../models/i18n/pt";
import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Chat",
  tags: {
    settings: "Configurações",
  },
  voices: {
    MALE: "Voz masculina",
    FEMALE: "Voz feminina",
  },
  enums: {
    viewMode: {
      linear: "Linear",
      threaded: "Em tópicos",
      flat: "Sem hierarquia",
      debug: "Depuração",
    },
    detailsDisplay: {
      auto: "Automático (aberto enquanto a IA trabalha)",
      compact: "Compacto",
      expanded: "Sempre expandido",
      collapsed: "Sempre recolhido",
      answersOnly: "Só respostas",
      hidden: "Oculto (só perguntas e respostas)",
    },
    provider: {
      AUTO: "Automático",
      BRAVE: "Brave",
      MOJEEK: "Mojeek",
      YEP: "Yep",
      KAGI: "Kagi",
    },
  },
  get: {
    automationTitle: "Automação em segundo plano",
    fields: {
      section: {
        label: "Seção",
      },
    },
    title: "Configurações",
    titleShort: "Configurações do chat",
    description: "Consulte as configurações e preferências de chat do usuário",
    errors: {
      validation: {
        title: "Erro de validação",
        description: "Os parâmetros da solicitação são inválidos",
      },
      network: {
        title: "Erro de rede",
        description: "Não foi possível conectar ao servidor",
      },
      unauthorized: {
        title: "Autenticação necessária",
        description: "Entre na sua conta para acessar as configurações",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Você não tem permissão para acessar este recurso",
      },
      notFound: {
        title: "Não encontrado",
        description: "As configurações não foram encontradas",
      },
      server: {
        title: "Erro no servidor",
        description: "Ocorreu um erro ao carregar as configurações",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro inesperado",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você tem alterações não salvas",
      },
      conflict: {
        title: "Conflito",
        description: "A solicitação entrou em conflito com o estado atual",
      },
    },
    success: {
      title: "Sucesso",
      description: "Configurações carregadas",
    },
  },
  post: {
    title: "Salvar configurações",
    titleShort: "Salvar configurações",
    description: "Atualize as configurações e preferências de chat do usuário",
    container: {
      title: "Configurações do chat",
    },
    selectedModel: {
      label: "Modelo selecionado",
    },
    selectedSkill: {
      label: "Habilidade selecionada",
    },
    activeFavoriteId: {
      label: "Favorito ativo",
    },
    ttsLanguage: "Idioma da voz",
    sttLanguage: "Idioma da transcrição",
    ttsAutoplay: {
      label: "Leitura em voz alta automática",
    },
    viewMode: {
      label: "Modo de exibição",
    },
    contextMemory: {
      title: "Limite da memória da conversa",
      description:
        "Quando a IA precisa ler mais tokens do que este limite para responder, ela resume antes as mensagens mais antigas. Conta tudo o que ela lê: conversa, anexos, memórias, skill e ferramentas.",
      costNote:
        "Com um valor maior, a IA lembra mais e cada resposta custa mais;",
      costExplain: "com um menor, ela lembra menos e custa menos.",
      tooltipTitle: "O que conta para o limite",
      tooltipBody:
        "Tudo o que a IA lê para responder, não só as suas mensagens. Memórias salvas, arquivos fixados, a skill e a lista de ferramentas ocupam uma parte. Se o resumo liberar pouco espaço, ele fica para depois.",
      tooltipModelCap: "O modelo atual aceita até {cap} tokens.",
      default: "padrão",
      tokens: "tokens",
      modelMax: "limite do modelo",
      resetToDefault: "Restaurar padrão ({value})",
      cheaper: "menor custo",
      moreMemory: "mais memória",
      barCheap: "Menor custo · menos memória",
      barBalanced: "Equilíbrio entre custo e memória",
      barRich: "Mais memória · custo maior",
      barMax: "Memória máxima · custo máximo",
      tools: "Ferramentas",
      toolsInherited: "herdado",
    },
    detailsDisplay: {
      label: "Raciocínio e ferramentas",
      description:
        "Como o raciocínio e as chamadas de ferramentas aparecem no chat. O modo “Compacto” reúne todos os passos em uma linha acima da resposta.",
    },
    turnStepLimit: {
      save: "Salvar",
      label: "Etapas por turno",
      description:
        "Quantas rodadas de uso de ferramentas a IA pode executar antes de pausar. Escolha um valor de 5 a 500.",
    },
    monthlyCreditLimit: {
      refused:
        "Este pedido ultrapassaria o seu limite mensal de créditos. Altere o limite nas definições para iniciar mais tarefas pagas.",
      label: "Limite mensal de créditos",
      description:
        "O mesmo limite vale para conversas, ferramentas, chamadas de API e subagentes cobrados nesta conta. Ele é renovado no primeiro dia de cada mês, às 00h00 UTC.",
    },
    turnCreditLimit: {
      label: "Créditos por turno",
      description:
        "Quantos créditos uma resposta pode gastar, incluindo o uso de ferramentas, antes de a IA pausar. 0 significa sem limite.",
      save: "Salvar",
      noLimit: "Sem limite",
    },
    searchProvider: {
      label: "Mecanismo de busca",
      description:
        "Escolha seu mecanismo de busca na web. No modo automático, o sistema tenta Brave, Mojeek, Yep e Kagi, nessa ordem, e usa o primeiro que estiver configurado e retornar resultados.",
    },
    codingAgent: {
      label: "Agente de programação",
      description:
        "Qual CLI de agente de programação usar quando a IA chamar essa ferramenta. Só administradores podem alterar esta opção.",
      options: {
        claudeCode: "Claude Code (padrão)",
        openCode: "OpenCode",
        nextVibeCoder: "Next Vibe Coder",
      },
    },
    pulseCost: {
      last: "Última sessão cobrada: {{last}} créditos.",
      average:
        "Última sessão cobrada: {{last}} créditos. Média das últimas {{sessions}}: {{average}}.",
    },
    dreaming: {
      title: "Sonhos",
      description:
        "Enquanto você dorme, a IA reúne memórias, organiza documentos e destaca o que importa.",
      toggle: {
        label: "Ativar sonhos",
      },
      schedule: {
        label: "Agendamento",
        options: {
          nightlyAt2: "Todos os dias às 2h",
          weekdaysAt2: "Em dias úteis às 2h",
          weekdaysAt8: "Em dias úteis às 8h",
          every6h: "A cada 6 horas",
          every12h: "A cada 12 horas",
        },
      },
      favoriteId: {
        label: "Posição nos favoritos",
        defaultOption: "Padrão (Thea)",
      },
      prompt: {
        label: "Prompt da sessão",
        placeholder:
          "Em que a Thea deve se concentrar nesta sessão? Deixe em branco para usar o prompt padrão.",
        defaultPrompt:
          "Inicie uma sessão de sonhos. Reorganize e consolide as memórias, os documentos e as conversas do córtex.",
      },
      lastRun: "Última execução:",
      neverRun: "Nunca executado",
      folderLink: "Abrir a pasta Sonhos",
      nightCost: {
        one: "Sua última noite custou {{credits}} créditos.",
        usual:
          "Uma noite costuma custar {{credits}} créditos para você, pelas suas últimas {{nights}}.",
        none: "O preço depende de quanto você escreveu no dia. Depois da primeira noite, você vê aqui quanto ela custou.",
        free: "Se não houver nada novo, você não paga nada.",
      },
      sessionCost:
        "Até {{steps}} etapas por sessão. A execução para ao passar de {{cap}} créditos.",
      runNow: "Executar agora",
    },
    autopilot: {
      title: "Piloto automático",
      description:
        "Enquanto você está fora, a IA cuida da fila, retoma projetos e resolve tarefas pendentes.",
      toggle: {
        label: "Ativar piloto automático",
      },
      schedule: {
        label: "Agendamento",
        options: {
          nightlyAt2: "Todos os dias às 2h",
          weekdaysAt2: "Em dias úteis às 2h",
          weekdaysAt8: "Em dias úteis às 8h",
          every6h: "A cada 6 horas",
          every12h: "A cada 12 horas",
        },
      },
      favoriteId: {
        label: "Posição nos favoritos",
        defaultOption: "Padrão (Thea)",
      },
      prompt: {
        label: "Prompt da sessão",
        placeholder:
          "Em que o Hermes deve se concentrar nesta sessão? Deixe em branco para usar o prompt padrão.",
        defaultPrompt:
          "Inicie uma sessão de piloto automático. Retome os projetos em andamento, execute as próximas etapas e cuide da fila de tarefas.",
      },
      lastRun: "Última execução:",
      neverRun: "Nunca executado",
      folderLink: "Abrir a pasta Piloto automático",
      sessionCost:
        "Até {{steps}} etapas por sessão. A execução para ao passar de {{cap}} créditos.",
      runNow: "Executar agora",
    },
    mama: {
      title: "Monitoramento da plataforma",
      description:
        "A Thea acompanha sua instância de produção. Ela verifica a saúde da plataforma, desenvolve funcionalidades, cuida do marketing e envia novidades. Todos os administradores usam a mesma configuração.",
      toggle: {
        label: "Ativar modo Mama",
      },
      schedule: {
        label: "Agendamento",
        options: {
          every4h: "A cada 4 horas",
          every6h: "A cada 6 horas",
          every12h: "A cada 12 horas",
          daily: "Todos os dias à meia-noite",
        },
      },
      prompt: {
        label: "Prompt da sessão",
        placeholder:
          "Em que a Thea deve se concentrar? Deixe em branco para usar o prompt padrão.",
        defaultPrompt:
          "Inicie uma sessão do modo Mama. Verifique a saúde da plataforma, revise os logs de erros, avance as funcionalidades pendentes e prepare os avisos necessários. Deixe um resumo em /documents/mama/log/.",
      },
      lastRun: "Última execução:",
      neverRun: "Nunca executado",
      runNow: "Executar agora",
    },
    webPinnedTools: {
      label: "Ferramentas fixadas na barra lateral da web",
    },
    errors: {
      scheduleTooFrequent: {
        title: "Agendamento frequente demais",
        description:
          "As sessões em segundo plano rodam no máximo a cada {{minutes}} minutos. Cada execução é uma sessão de IA cobrada. Escolha um agendamento por hora ou diário.",
      },
      validation: {
        title: "Erro de validação",
        description: "As configurações informadas são inválidas",
      },
      network: {
        title: "Erro de rede",
        description: "Não foi possível salvar as configurações",
      },
      unauthorized: {
        title: "Autenticação necessária",
        description: "Entre na sua conta para atualizar as configurações",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Você não tem permissão para atualizar as configurações",
      },
      notFound: {
        title: "Não encontrado",
        description: "As configurações não foram encontradas",
      },
      server: {
        title: "Erro no servidor",
        description: "Não foi possível salvar as configurações",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro inesperado",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você tem alterações não salvas",
      },
      conflict: {
        title: "Conflito",
        description: "Houve um conflito nas configurações",
      },
    },
    success: {
      title: "Configurações salvas",
      description: "Suas configurações foram salvas",
    },
  },
  patch: {
    chatModel: {
      label: "Modelo de chat",
      placeholder: "Padrão do sistema",
    },
  },
  models: { names: modelTranslations.names },
};
