// oxlint-disable boilerplate/i18n-pattern -- imports model translations shared across scoped files
import { translations as modelTranslations } from "../../../../models/i18n/pt";
import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  "claude-code": "Claude Code",
  codex: "Codex",
  antigravity: "Antigravity",
  "open-code": "OpenCode",
  inferenceAccess: {
    idTitle: "Confirme a sua identidade com o fornecedor",
    capTitle: "Atingiu o limite de créditos do fornecedor",
    idReason:
      "Foram usados cartões roubados para comprar créditos. O fornecedor ligado precisa de confirmar a sua identidade antes de processar este pedido.",
    capReason:
      "Para evitar fraudes com cartões roubados, o fornecedor ligado limita temporariamente os gastos em créditos. Os créditos disponíveis dentro do limite não chegam para este pedido.",
    remaining: "Créditos ainda disponíveis dentro do limite: {{credits}}",
    unlocks: "O limite termina a {{date}}",
    text: "{{details}}\n{{action}}\n{{url}}",
  },
  guestTerms: {
    before: "Ao enviar uma mensagem, você aceita os",
    link: "Termos de Serviço",
    after: ".",
  },
  category: "Agente",
  tags: {
    streaming: "Transmissão em tempo real",
    chat: "Chat",
    ai: "IA",
  },

  run: {
    task: {
      name: "Verificação periódica da IA",
      description:
        "Agente de IA em segundo plano que verifica a saúde do sistema, executa tarefas e entra em contato com a pessoa responsável quando necessário",
    },
    post: {
      title: "Executar agente de IA",
      titleShort: "Executar agente",
      dynamicTitle: "Execução de IA{{suffix}}: {{prompt}}",
      description:
        "Delegue uma tarefa a um agente de IA especializado e receba a resposta. Para criar ou editar habilidades ou personas de IA, delegue sempre para skill='skill-creator'. Envie skill e prompt, e o agente cuida do restante. O consumo de créditos depende do modelo.",
      container: {
        title: "Execução do agente de IA",
        description:
          "Configure as chamadas prévias e o prompt para executar a IA sem interface",
      },
      fields: {
        provider: {
          label: "Assinatura própria",
          description:
            "Usa uma assinatura em que você entrou neste computador em vez de créditos. O nome do modelo passa a ser o dessa assinatura.",
        },
        cwd: {
          missing: "A pasta {{cwd}} não existe.",
          label: "Pasta do projeto",
          description:
            "A pasta em que um agente trabalha com a sua própria assinatura. Vazio: uma pasta de trabalho separada. Um agente com nome a mantém.",
        },
        sandbox: {
          label: "O que ele pode fazer",
          description:
            "O que um agente com a sua própria assinatura pode fazer neste computador. Um agente com nome mantém a escolha.",
          options: {
            readOnly: "Só ler",
            workspaceWrite: "Alterar arquivos da pasta",
            fullAccess: "Tudo neste computador",
          },
        },
        effort: {
          label: "Esforço de raciocínio",
          description:
            "Quanto o modelo pensa antes de agir. Mais esforço demora mais e gasta mais da sua assinatura.",
          options: {
            low: "Baixo",
            medium: "Médio",
            high: "Alto",
            xhigh: "Muito alto",
            max: "Máximo",
            ultra: "Ultra",
          },
        },
        promptFile: {
          label: "Tarefa de um arquivo",
          description:
            "Um arquivo deste computador com a tarefa, por exemplo um briefing longo.",
          invalid: "Escreva a tarefa ou indique um arquivo, não os dois.",
        },
        interactiveMode: {
          opened:
            "{{cli}} está aberto em um terminal. Se a chamada tem uma tarefa, o resultado chega sozinho.",
          label: "Abrir em um terminal",
          description:
            "Abre o agente em uma janela de terminal deste computador, onde você mesmo fala com ele.",
        },
        sessionName: "Nome da sessão",
        freshSession: "Iniciar uma nova sessão",
        taskTitle: "Título da tarefa",
        favoriteId: {
          label: "ID do favorito",
          description:
            "Identificador de um favorito salvo (por exemplo, 'thea-cheap'). Para escolher uma habilidade, use o campo skill. O favorito carrega de uma vez a habilidade, o modelo e as ferramentas. Se mais de um campo estiver preenchido, a ordem de prioridade é model > favoriteId > skill.",
          placeholder: "thea-cheap",
        },
        model: {
          auto: "Automático pela cota disponível",
          label: "Modelo (só na CLI)",
          description:
            "Escolha o LLM diretamente pela CLI. Nas outras plataformas, use favoriteId ou skill. Rápidos: claude-haiku-4.5, gemini-2.5-flash. Equilibrados: claude-sonnet-4.6, gpt-5. Maior capacidade: claude-opus-4.7. Grátis: qwen3_235b-free.",
        },
        skill: {
          label: "Habilidade",
          description:
            "Identificador da habilidade (por exemplo, 'thea', 'thea__uncensored'). Para escolher um favorito, use favoriteId. Define a persona da IA e o prompt do sistema. Use 'skill-creator' para criar ou editar habilidades.",
          placeholder: "default",
        },
        prompt: {
          label: "Prompt",
          description:
            "Instrução ou pergunta principal para a IA. Seja específico. Se você informar preCalls, a IA usa os resultados como contexto. Coloque neste texto os links dos arquivos necessários.",
          placeholder: "Digite seu prompt...",
        },
        instructions: {
          label: "Instruções extras do sistema",
          description:
            "Instruções opcionais acrescentadas ao prompt do sistema. Use para definir formato, tom ou tamanho da resposta (por exemplo, 'Seja breve. Envie só JSON.').",
          placeholder: "Seja breve. No máximo um parágrafo.",
        },
        preCalls: {
          label: "Chamadas prévias",
          description:
            "Chamadas de ferramenta feitas antes de enviar o prompt. A IA recebe os resultados como contexto. Use tool-help para ver as ferramentas disponíveis e seus parâmetros.",
          routeId: {
            label: "ID da ferramenta",
            description:
              "Alias ou nome completo da ferramenta (por exemplo, 'web-search', 'agent_skills_GET'). Use tool-help para ver quais ferramentas existem.",
            placeholder: "web-search",
          },
          args: {
            label: "Argumentos",
            description:
              'Parâmetros simples no formato chave-valor. Junte urlPathParams e os campos do corpo em um único objeto (por exemplo, {"query": "latest news", "maxResults": 5}).',
          },
        },
        availableTools: {
          label: "Permissão para executar",
          description:
            "Ferramentas que o modelo pode executar nesta rodada. [] = apenas texto, ideal para rascunhos. Uma lista limita a execução às ferramentas indicadas e às que estiverem fixadas. Omita o campo ou use null para herdar as ferramentas da habilidade ou do favorito.",
          toolId: {
            label: "ID da ferramenta",
            description:
              "Alias ou nome completo da ferramenta (por exemplo, 'execute-tool', 'tool-help', 'web-search')",
          },
          requiresConfirmation: {
            label: "Exige confirmação",
            description:
              "Aguarde a confirmação do usuário antes de executar esta ferramenta",
          },
        },
        pinnedTools: {
          label: "No contexto do modelo",
          description:
            "Ferramentas sempre disponíveis no contexto. Informe uma lista para carregar exatamente as ferramentas indicadas e permitir que o modelo as chame sempre. Omita o campo ou use null para herdar os padrões da habilidade ou do favorito. Se houver restrição, será usada a lista availableTools.",
          toolId: {
            label: "ID da ferramenta",
            description:
              "Alias ou nome completo da ferramenta que entra no contexto",
          },
          requiresConfirmation: {
            label: "Exige confirmação",
            description:
              "Indica se a ferramenta exige confirmação do usuário antes de rodar",
          },
        },
        maxTurns: {
          label: "Máximo de rodadas",
          description:
            "Número máximo de etapas do modelo nesta execução. Deixe em branco para usar o limite das configurações do chat.",
        },
        appendThreadId: {
          label: "ID da conversa (para continuar)",
          description:
            "UUID de uma conversa existente. A nova mensagem é anexada a essa conversa. Deixe em branco para iniciar outra.",
          placeholder: "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx",
        },
        rootFolderId: {
          label: "Pasta de armazenamento",
          description:
            "Onde guardar a conversa. Valores: cron (Segundo plano, o padrão) reúne todas as execuções automáticas (Dreamer, Autopilot, tarefas agendadas). private é a sua pasta, shared a da equipe, public a pasta pública e incognito não salva nada.",
          placeholder: "cron",
          options: {
            background: "Segundo plano",
            private: "Privada",
            shared: "Compartilhada",
            public: "Pública",
            incognito: "Anônima (sem histórico)",
          },
        },
        subFolderId: {
          label: "ID da subpasta",
          description:
            "UUID opcional de uma subpasta dentro da pasta raiz. Use apenas para organização manual. Deixe vazio em automações e chamadas de agentes, inclusive ao chamar ai-run pelo código ou por ferramentas de IA.",
          placeholder: "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx",
        },
        excludeMemories: {
          label: "Não usar memórias",
          description:
            "Não inclui as memórias salvas no contexto. Use para bots públicos ou tarefas isoladas. Padrão: false.",
        },
      },
      response: {
        text: "Texto da resposta da IA, sem as tags de raciocínio. Retorna null quando o modelo não gera uma resposta.",
        promptTokens: "Tokens consumidos pelo prompt (custo de entrada)",
        memoryRun: "Revisão da memória",
        completionTokens: "Tokens gerados na resposta (custo de saída)",
        creditCost:
          "Créditos cobrados nesta execução. Retorna null em execuções anônimas.",
        threadId:
          "UUID da conversa onde a execução foi salva. Retorna null se rootFolderId era 'incognito'. Use este UUID em appendThreadId para continuar a conversa.",
        lastAiMessageId:
          "UUID da última mensagem do assistente. Use para criar uma ramificação ou referenciar a resposta.",
        threadTitle: "Título gerado automaticamente para esta conversa",
        threadCreatedAt: "Data e hora de criação da conversa (ISO 8601)",
        preCallResults: {
          title: "Resultados das chamadas prévias",
          routeId: "Ferramenta chamada",
          succeeded: "Indica se a chamada deu certo",
          errorMessage: "Mensagem de erro quando a chamada falha",
        },
      },
      errors: {
        validation: {
          title: "Erro de validação",
          description: "Os parâmetros informados são inválidos",
        },
        unauthorized: {
          title: "Acesso restrito",
          description: "É preciso se autenticar",
        },
        forbidden: {
          title: "Sem permissão",
          description: "Acesso negado",
        },
        notFound: {
          title: "Não encontrado",
          description: "Rota ou recurso não encontrado",
        },
        internal: {
          title: "Erro no servidor",
          description: "Erro interno no servidor durante a execução da IA",
        },
        network: {
          title: "Erro de rede",
          description: "A conexão com a rede falhou durante a execução da IA",
        },
        unknown: {
          title: "Erro desconhecido",
          description: "Ocorreu um erro inesperado",
        },
        unsaved: {
          title: "Alterações não salvas",
          description: "Conflito com alterações não salvas",
        },
        conflict: {
          title: "Conflito",
          description: "Ocorreu um conflito de dados",
        },
      },
      requireFavOrSkill:
        "Informe pelo menos um destes campos: favoriteId, skill ou model (só na CLI). A execução depende de identificar o modelo e a habilidade.",
      skillNotFound:
        "Não existe o skill '{{skill}}'. Você pode usar, por exemplo: {{skills}}. A ferramenta {{skillsTool}} mostra todos. Um favorito salvo vai em favoriteId, não em skill.",
      success: {
        title: "Execução da IA concluída",
        description: "O agente de IA concluiu a execução",
      },
      backButton: {
        label: "Voltar",
      },
    },
  },
  route: {
    debug: {
      userObject: "Rota de transmissão da IA: objeto do usuário",
      extracted: "Rota de transmissão da IA: valores extraídos",
    },
    errors: {
      invalidJson: "JSON inválido no corpo da solicitação",
      invalidRequestData: "Dados inválidos na solicitação ({{issue}})",
      nativeAgentLocalOnly:
        "{{model}} só roda nesta máquina, em um chat normal. Não funciona no modo anônimo nem por conexão remota.",
      noNativeQuota:
        "Nenhum agente instalado tem saldo de uso confirmado na assinatura. Atualize os dados de uso ou escolha um modelo.",
      nativeAgentQuotaExhausted:
        "O limite da sua assinatura para {{model}} acabou até {{resetsAt}}. Escolha outro modelo ou espere a renovação.",
      modelAdminOnly:
        "{{model}} não está disponível na sua conta. Escolha outro modelo.",
      unknownLinkedModel:
        "Como não reconhecemos “{{model}}”, escolha outro modelo para continuar.",
      modelUnavailableHere:
        "{{model}} não está disponível no momento. Escolha outro modelo para continuar.",
      threadPostForbidden:
        "Você não pode enviar mensagens nesta conversa. Abra um novo chat para continuar.",
      fileTypeNotAllowed: "Tipo de arquivo não permitido: {{fileType}}",
      storedAttachmentUnavailable:
        "Um arquivo anexado não está mais disponível. Anexe de novo e envie.",
      uncensoredApiKeyMissing: "Chave de API da Uncensored.ai não configurada",
      openrouterApiKeyMissing: "Chave de API da OpenRouter não configurada",
      fileNotSaved:
        "Não foi possível salvar seu arquivo, então nada foi enviado. Seu texto continua no campo de mensagem.",
      messageNotSaved:
        "Não foi possível salvar sua mensagem, então nada foi enviado. Seu texto continua no campo de mensagem. Tente novamente.",
      streamCreationFailed:
        "Não foi possível conectar ao serviço de IA. Tente novamente.",
      unknownError: "Ocorreu um erro",
      creditValidationFailed: "Não foi possível verificar o saldo de créditos",
      noIdentifier: "Nenhum identificador de usuário ou lead informado",
      insufficientCredits:
        "Faltam créditos. Esta solicitação custa {{cost}}, e seu saldo é de {{balance}}. Adicione créditos ou escolha um modelo mais barato.",
      noResponseBody: "A transmissão não retornou corpo de resposta",
      authenticationRequired:
        "Entre na sua conta para usar pastas com histórico. Para conversar sem conta, use o modo anônimo.",
    },
  },
  words: "Só o que foi dito",
  everything: "Ouvir tudo",
  post: {
    storedAttachments: {
      label: "Vídeos e áudios salvos",
      description: "Links de arquivos grandes já enviados para este chat.",
    },
    attachmentAudioModes: {
      label: "O que ouvir em cada arquivo de áudio",
      description:
        "Siga a ordem dos anexos. Se não escolher nada, o áudio todo será ouvido.",
    },
    title: "Chat com IA em tempo real",
    titleShort: "Chat com IA",
    description:
      "Receba respostas em tempo real de qualquer modelo de chat (Claude, GPT, Gemini, Llama e outros). Use texto, voz, anexos e ferramentas que o agente pode chamar.",
    form: {
      title: "Configuração do chat com IA",
      description: "Configure os parâmetros e as mensagens do chat com IA",
    },
    operation: {
      label: "Operação",
      description: "Ação a executar na mensagem",
      options: {
        send: "Enviar mensagem",
        retry: "Tentar enviar a mensagem de novo",
        edit: "Editar mensagem",
        answerAsAi: "Responder como IA",
      },
    },
    rootFolderId: {
      label: "Pasta raiz",
      description: "Pasta raiz da mensagem",
      options: {
        private: "Privada",
        shared: "Compartilhada",
        public: "Pública",
        incognito: "Anônima (sem histórico)",
        background: "Segundo plano",
      },
    },
    subFolderId: {
      label: "Subpasta",
      description: "Subpasta opcional dentro da pasta raiz",
    },
    threadId: {
      label: "ID da conversa",
      description:
        "UUID da conversa que receberá a mensagem. Use um UUID válido. Se ainda não tiver uma conversa, crie uma primeiro.",
    },
    userMessageId: {
      label: "ID da mensagem do usuário",
      description: "ID da mensagem do usuário gerado pelo cliente",
    },
    parentMessageId: {
      label: "ID da mensagem pai",
      description:
        "ID da mensagem pai usado para encadear ou ramificar a conversa",
    },
    replacesMessageIds: {
      label: "Mensagens substituídas",
      description:
        "Mensagens que não chegaram e que esta substitui. Se uma delas chegar depois, fica sem resposta",
    },
    leafMessageId: {
      label: "ID da mensagem na ponta do ramo",
      description:
        "ID da última mensagem do ramo atual. Acompanha o ramo ativo sem depender da URL.",
    },
    incognitoThreadTitle: {
      label: "Título da conversa anônima",
      description:
        "Título atual da conversa anônima. O cliente envia o título porque o servidor não guarda um registro da conversa.",
    },
    incognitoThreadDescription: {
      label: "Descrição da conversa anônima",
      description: "Descrição atual da conversa anônima",
    },
    messageHistory: {
      label: "Histórico de mensagens",
      description: "Histórico opcional de mensagens para o modo anônimo",
      item: {
        title: "Mensagem",
        description: "Mensagem do chat no histórico",
        role: {
          label: "Papel",
        },
        content: {
          label: "Conteúdo",
        },
        metadata: {
          toolCall: {
            toolName: {
              label: "Nome da ferramenta",
            },
            args: {
              label: "Argumentos da ferramenta",
            },
            result: {
              label: "Resultado da ferramenta",
            },
            error: {
              label: "Erro da ferramenta",
            },
            executionTime: {
              label: "Tempo de execução (ms)",
            },
            creditsUsed: {
              label: "Créditos usados",
            },
          },
        },
      },
    },
    content: {
      label: "Conteúdo da mensagem",
      description: "Conteúdo da mensagem a enviar",
      placeholder: "Digite sua mensagem...",
    },
    role: {
      label: "Papel",
      description: "Papel de quem envia a mensagem",
      options: {
        user: "Usuário",
        assistant: "Assistente",
        system: "Sistema",
        tool: "Ferramenta",
        error: "Erro",
      },
    },
    model: {
      label: "Modelo",
      description: "Modelo de IA que gera a resposta",
    },
    skill: {
      label: "Habilidade",
      description:
        'ID ou identificador da habilidade na lista (aceita slug__variant). Para não escolher uma, omita o campo ou use "default". IDs desconhecidos usam a opção padrão.',
    },
    systemPrompt: {
      label: "Prompt do sistema",
      description: "Instruções opcionais do sistema",
      placeholder: "Digite o prompt do sistema...",
      now: "agora",
      minutesAgo: "há {{minutes}} min",
      hoursAgo: "há {{hours}} h",
      daysAgo: "há {{days}} d",
    },
    enableSearch: {
      label: "Ativar busca na web",
      description: "Permita à IA buscar informações atualizadas na web",
    },
    timezone: {
      label: "Fuso horário",
      description:
        "Fuso horário do usuário para manter as datas e horas estáveis no cache",
    },
    imageSize: {
      label: "Tamanho da imagem",
      description:
        "Formato da imagem gerada (por exemplo, quadrado, horizontal ou vertical)",
    },
    imageQuality: {
      label: "Qualidade da imagem",
      description: "Qualidade da imagem gerada (standard ou hd)",
    },
    musicDuration: {
      label: "Duração da música",
      description: "Duração do trecho de áudio gerado",
    },
    favoriteConfig: {
      label: "Configuração do favorito",
      description:
        "Configuração completa do favorito ativo: modelos escolhidos, ferramentas e contexto. Use null para rodar sem favorito e usar os padrões da habilidade ou do sistema.",
    },
    enabledToolIds: {
      label: "IDs das ferramentas ativas",
      description: "Lista de IDs das ferramentas de IA ativadas nesta conversa",
    },
    toolConfirmation: {
      label: "Confirmação de ferramenta",
      description: "Resposta do usuário ao pedido de confirmação",
      success: "Confirmação da ferramenta processada",
      messageId: {
        label: "ID da mensagem",
        description: "ID da mensagem que contém a chamada da ferramenta",
      },
      confirmed: {
        label: "Confirmada",
        description: "Indica se o usuário confirmou a execução da ferramenta",
      },
      updatedArgs: {
        label: "Argumentos atualizados",
        description:
          "Argumentos atualizados opcionais para a chamada da ferramenta",
      },
      errors: {
        messageNotFound: "Mensagem da ferramenta não encontrada",
        toolCallMissing: "Faltam os metadados de ToolCall",
        toolNotFound: "Ferramenta não encontrada",
      },
    },
    resumeToken: {
      label: "Token de retomada",
      description: "Token para retomar transmissões interrompidas",
    },
    voiceMode: {
      language: "Idioma da fala",
      label: "Modo de voz",
      description: "Configuração para conversar por voz",
      enabled: {
        label: "Ativar modo de voz",
        description: "Ative a conversa por voz com leitura em voz alta",
      },
      voice: {
        label: "Voz",
        description:
          'Escolha a voz para ler as respostas em voz alta. Use "voices.MALE" para voz masculina ou "voices.FEMALE" (padrão) para voz feminina.',
        male: "Voz masculina",
        female: "Voz feminina",
      },
    },
    audioInput: {
      language: "Idioma da transcrição",
      title: "Entrada de áudio",
      description: "Envie um arquivo de áudio para conversar por voz",
      file: {
        label: "Arquivo de áudio",
        description: "Arquivo de áudio para transcrever e processar",
      },
    },
    attachments: {
      label: "Anexos",
      description: "Arquivos anexados à mensagem (imagens, documentos etc.)",
    },
    executionContext: {
      label: "Contexto de execução",
      description:
        "Onde a transmissão roda: local, retransmissão remota ou inference-provider. Solicitações comuns do chat usam local (padrão).",
    },
    response: {
      title: "Resposta em tempo real",
      description: "Resposta gerada pela IA em tempo real",
      success: "Transmissão concluída",
      messageId: "ID da mensagem",
      threadId: "ID da conversa",
      totalTokens: "Total de tokens usados",
      finishReason: "Motivo do encerramento",
      lastAiMessageContent: "Conteúdo da mensagem final da IA",
      lastGeneratedMediaUrl: "URL da mídia gerada",
      totalCreditsDeducted: "Créditos descontados",
    },
    errors: {
      unauthorized: {
        title: "Acesso restrito",
        description: "É preciso se autenticar para usar a transmissão da IA",
      },
      validation: {
        title: "Erro de validação",
        description: "Os parâmetros da solicitação são inválidos",
      },
      server: {
        title: "Erro no servidor",
        description: "Ocorreu um erro interno no servidor",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro desconhecido",
      },
      network: {
        title: "Erro de rede",
        description: "A conexão com a rede falhou durante a transmissão",
      },
      connectionGone: {
        title: "Conexão perdida",
        description:
          "Sua mensagem não chegou: a conexão com o servidor caiu. Verifique sua internet e envie de novo.",
      },
      serviceUnavailable: {
        title: "Instância remota indisponível",
        description:
          "Não foi possível conectar à instância da qual esta conversa depende",
      },
      forbidden: {
        title: "Sem permissão",
        description: "Você não tem acesso à transmissão da IA",
      },
      notFound: {
        title: "Não encontrado",
        description: "Rota de transmissão da IA não encontrada",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Salve suas alterações antes de continuar",
      },
      conflict: {
        title: "Conflito",
        description: "Ocorreu um conflito de dados durante a transmissão",
      },
    },
    success: {
      title: "Sucesso",
      description: "A IA concluiu a transmissão",
    },
  },
  enums: {
    role: {
      user: "Usuário",
      assistant: "Assistente",
      system: "Sistema",
    },
  },
  streamingErrors: {
    aiStream: {
      error: {
        apiKey: {
          missing: "Falta a chave de API da OpenAI",
          invalid: "A chave de API da OpenAI é inválida",
        },
        configuration: "Erro na configuração da transmissão da IA",
        processing: "Erro ao processar a transmissão da IA",
      },
    },
  },
  debugView: {
    systemPromptTitle: "Prompt do sistema",
    copied: "Copiado!",
  },
  errorTypes: {
    streamError: "Erro na transmissão",
  },
  errorThread: {
    title: "Erro",
  },
  error: {
    title: "Erro na transmissão",
  },
  info: {
    turnEndedAfterTools:
      "O modelo encerrou este turno depois de usar ferramentas. Selecione Continuar para iniciar um novo turno com os resultados salvos.",
    streamInterrupted:
      "A geração parou. Salvamos a parte da resposta que já estava pronta.",
    billingFailed:
      "Interrompemos a resposta porque não conseguimos cobrar os créditos. Nada se perdeu. Reenvie a mensagem daqui a pouco.",
    budgetExceeded:
      "A tarefa em segundo plano parou ao atingir o teto de créditos. Aumente o teto em Limites de créditos por tarefa para que ela continue.",
    taskWatchdog:
      "O monitor encerrou a execução porque ela excedeu o limite de tempo, rodadas ou chamadas de ferramentas.",
    turnOutputLimit:
      "A resposta chegou ao limite de extensão. Selecione «Continuar» para retomar de onde parou.",
    turnStepLimit:
      "A IA pausou após {{steps}} etapas. Digite “continue” para retomar de onde parou.",
    raiseTurnStepLimit: "Aumentar o limite de etapas nas configurações do chat",
    turnCreditLimit:
      "A IA pausou: esta resposta já gastou {{used}} créditos (limite: {{limit}}). Digite “continue” para retomar de onde parou.",
    raiseTurnCreditLimit:
      "Alterar o limite de créditos nas configurações do chat",
    truncatedToolCall:
      "A IA pausou: a chamada de “{{tool}}” bateu duas vezes seguidas no limite de saída do modelo e foi cortada, então nada foi salvo. Digite “continue” e ela vai escrever em partes menores.",
    unavailableNextStep:
      "A IA parou antes do passo seguinte: a verificação de créditos não terminou. Nada se perdeu. Escreve «continua» para retomar de onde parou.",
  },
  errors: {
    toolExecutionError:
      "Uma ferramenta falhou durante a execução. Tente novamente.",
    toolExecutionErrorDetail: "Erro da ferramenta: {{error}}",
    toolExecutionFailed: "A ferramenta não conseguiu rodar. Tente novamente.",
    toolDisabledByUser:
      "O usuário desativou esta ferramenta. Não tente chamá-la de novo.",
    userDeclinedTool: "A execução da ferramenta foi cancelada.",
    userRefusedTool:
      "Recusado. Nada foi executado nem alterado. Não tentar de novo, a menos que seja pedido claramente.",
    streamError: "A IA não conseguiu terminar a resposta. Tente novamente.",
    pendingToolCall:
      "Uma ferramenta ainda está rodando em segundo plano. Aguarde a conclusão antes de continuar.",
    streamProcessingError:
      "Não foi possível processar a resposta da IA. Tente novamente.",
    timeout: "A IA parou de responder. Tente de novo.",
    providerFirstTokenTimeout:
      "{{model}} está demorando demais para responder. Tente de novo ou escolha outro modelo.",
    providerStallTimeout:
      "{{model}} parou de responder. Tente de novo ou escolha outro modelo.",
    providerStallTimeoutPartial:
      "{{model}} parou no meio da resposta. Salvamos o que já estava pronto. Retome, tente de novo ou escolha outro modelo.",
    antigravityToolPermissionDenied:
      "O Antigravity interrompeu a tarefa porque uma ferramenta não recebeu permissão.",
    noResponse: "A IA não gerou uma resposta. Tente novamente.",
    creditBudgetReached:
      "Seus créditos acabaram no meio da resposta. Adicione créditos para continuar.",
    emptyAnswer:
      "O modelo encerrou a execução sem escrever uma resposta. Você pagou só o valor cobrado pelo provedor, sem taxa da plataforma. Tente de novo ou escolha outro modelo.",
    outputLimitBeforeAnswer:
      "O modelo atingiu o limite de saída antes de escrever uma resposta. A plataforma não cobra taxa pelo uso do modelo nesta execução. Tente um prompt mais curto ou escolha outro modelo.",
    outputLimitBeforeAnswerBilled:
      "O modelo atingiu o limite de saída antes de responder. Esta tentativa consumiu créditos. Encurte a mensagem ou troque de modelo.",
    emptyAnswerBilled:
      "O modelo parou antes de responder. Foram cobradas as etapas que ele concluiu. Tente de novo ou escolha outro modelo.",
    emptyAnswerFree:
      "O modelo encerrou a execução sem escrever uma resposta. Você não recebeu nenhuma cobrança. Tente de novo ou escolha outro modelo.",
    outputLimitBeforeAnswerFree:
      "O modelo atingiu o limite de saída antes de escrever uma resposta. Você não recebeu nenhuma cobrança. Tente um prompt mais curto ou escolha outro modelo.",
    reasoningBudgetExhausted:
      "O modelo gastou todo o limite de saída pensando e não chegou a responder. Tente de novo, peça uma resposta mais curta ou escolha um modelo com limite de saída maior.",
    contentFiltered:
      "O filtro de conteúdo do provedor bloqueou a resposta. Tente outro modelo.",
    contentFilteredByHost:
      "{{host}} hospeda {{model}} e recusou este pedido pelas próprias regras de conteúdo. Nós não filtramos nada. Estes modelos rodam em outros provedores e podem atendê-lo: {{models}}.",
    contentFilteredByHostRetry:
      "{{host}} hospeda {{model}} e recusou este pedido pelas próprias regras de conteúdo. Nós não filtramos nada. Tente de novo, reformule o pedido ou escolha outro modelo.",
    contextTooLong:
      "A mensagem não cabe na janela de contexto deste modelo. Encurte a mensagem, abra um novo chat ou escolha um modelo com uma janela maior.",
    providerRequestTextFirewall:
      "O firewall do fornecedor bloqueou o texto da solicitação.",
    providerRequestTooLarge:
      "A solicitação é grande demais para este provedor. Encurte a conversa, remova anexos grandes ou troque de modelo.",
    providerInvalidImage:
      "Este modelo não conseguiu ler uma imagem na conversa. Envie a imagem de novo em JPEG ou PNG ou abra um novo chat.",
    imageTooLarge:
      "Esta imagem ultrapassa o limite de tamanho do modelo. Envie uma imagem menor e tente de novo.",
    tooManyImages:
      "Este chat tem mais imagens do que o modelo aceita por pedido. Clique em Continuar: as mais recentes vão como imagem e as mais antigas como descrição em texto.",
    malformedToolCall:
      "O modelo enviou uma chamada inválida e a ferramenta não rodou. Clique em Continuar para tentar de novo.",
    providerDurationLimit:
      "O provedor encerra qualquer pedido que passa do tempo máximo, e esta resposta chegou ao limite. O texto escrito até aqui foi salvo. Clique em Continuar para terminar ou peça uma resposta mais curta.",
    providerBusy:
      "Este modelo está sobrecarregado. Tente de novo em alguns segundos ou escolha outro.",
    modelRetired:
      "{{model}} saiu de catálogo. Escolha outro modelo para continuar.",
    modelUnavailable:
      "O modelo de IA escolhido está indisponível no momento. Tente usar outro.",
    providerBillingUncertain:
      "O provedor interrompeu a resposta sem confirmar o custo da solicitação. Confira seu consumo antes de tentar novamente.",
    providerCreditsUnavailable:
      "O provedor deste modelo ficou sem créditos de API. Escolha outro modelo para continuar.",
    providerAccountHeld:
      "{{model}} está indisponível no momento. Escolha outro modelo ou tente de novo mais tarde. Nada foi cobrado.",
    providerModelFamilyPaused:
      "Nosso provedor pausou os modelos {{family}} até {{until}}. Escolha outro modelo para continuar. Nada foi cobrado.",
    providerModelDown:
      "Nosso provedor informa que {{model}} está fora do ar por enquanto. Pode voltar depois de {{until}}. Escolha outro modelo para continuar. Nada foi cobrado.",
    rateLimitExceeded:
      "Solicitações demais. Aguarde um momento e tente novamente.",
    insufficientCredits: "Faltam créditos para concluir esta solicitação.",
    balanceStoppedBeforeAnswer:
      "Seus créditos acabaram antes da resposta. Escrevê-la custa {{cost}} créditos e você tem {{balance}}. Adicione créditos ou escolha um modelo mais barato e envie de novo.",
    balanceAnsweredEarly:
      "Seu saldo está quase no fim, então a IA parou de usar ferramentas e respondeu com o que já tinha encontrado. Adicione créditos e depois escreva “continue” para ela seguir dali.",
    connectionFailed:
      "Não foi possível conectar ao serviço de IA. Confira sua conexão e tente de novo.",
    upstreamConnectionClosed:
      "O provedor da IA parou no meio da resposta: a conexão caiu ou o serviço reiniciou. O que chegou continua acima. Tentar novamente envia o pedido outra vez, ou escolha outro modelo.",
    invalidRequest: "Solicitação inválida. Confira os dados e tente de novo.",
    compactingStreamError:
      "Sua conversa é longa demais para resumir automaticamente. Abra um ramo a partir de uma mensagem anterior, troque para um modelo com janela de contexto maior ou ajuste a janela nas configurações do favorito.",
    compactingStreamErrorExpensive:
      "Limite de contexto atingido ({{tokens}} tokens). Aumentar a janela de contexto pode sair caro. Primeiro, tente abrir um ramo a partir de uma mensagem anterior ou trocar de modelo.",
    compactingException:
      "Não foi possível resumir o histórico. Tente abrir um ramo a partir de uma mensagem anterior ou trocar de modelo.",
    compactingRebuildFailed:
      "Não foi possível reconstruir a conversa após o resumo. Tente abrir um ramo a partir de uma mensagem anterior.",
    unexpectedError: "Ocorreu um erro inesperado: {{error}}. Tente novamente.",
  },
  modelRetiredNotice:
    "{{model}} saiu de catálogo e deu lugar a {{successor}}. Seu histórico continua aqui.",
  headless: {
    errors: {
      // Thrown when runHeadlessAiStream() is called without a resolvable model+skill.
      // Either pass model+skill directly, or pass favoriteId pointing to a favorite
      // that has a MANUAL or FILTERS modelSelection (not SKILL_BASED with no skill).
      providerReason: "{{message}}: {{reason}}",
      unknownModel:
        "Esta instalação não tem um modelo chamado {{model}}. Disponíveis nas suas assinaturas: {{models}}.",
      missingModelOrSkill:
        "Informe model, skill ou provider diretamente ou use um favoriteId que permita identificar o modelo",
      favoriteNotFound:
        "Favorito indisponível. Use um favorito desta conta ou remova favoriteId e informe uma habilidade ou um modelo.",
      ambiguousModel:
        "Informe um model explícito ou escolha um favorito ou uma habilidade. Use apenas uma dessas opções.",
    },
  },
  providers: {
    uncensoredHandler: {
      errors: {
        apiError: "Erro da API da Uncensored.ai ({{status}}): {{errorText}}",
      },
    },
  },
  onboarding: {
    signin: {
      title: "Leve suas escolhas com você",
      subtitle:
        "Entre uma vez para acessar em outros dispositivos tudo o que você configurar aqui.",
      benefits: {
        sync: {
          title: "Sincronize seus dispositivos",
          body: "Seu assistente, seus especialistas e suas conversas em todos os dispositivos que você usa.",
        },
        keep: {
          title: "Guarde o que você criou",
          body: "Sem conta, suas escolhas ficam só neste navegador. Entre para guardá-las na sua conta.",
        },
        private: {
          title: "Privacidade por padrão",
          body: "Você sempre decide como usar seus dados e qual nível de filtragem quer.",
        },
      },
      cta: "Entrar ou criar conta",
      continueAsGuest: "Continuar sem conta",
      note: "Você pode entrar pelo menu quando quiser.",
    },
    setup: {
      title: "Configure sua IA",
      subtitle:
        "Escolha com quem conversar. Se quiser, adicione especialistas. Você pode mudar tudo depois.",
      arrivalTitle: "Começar com {{skill}}",
      arrivalSubtitle:
        "{{skill}} responde neste chat. Seu assistente cuida do resto.",
      arrivalLabel: "Sua habilidade",
      arrivalBadge: "Incluso",
      companionLabel: "Seu assistente",
      specialistsLabel: "Adicionar especialistas",
      optional: "opcional",
      start: "Começar a conversar",
      saving: "Preparando...",
      failed:
        "Não foi possível salvar suas escolhas. Confira sua conexão e tente de novo.",
      retry: "Tentar de novo",
      noProviderAvailable:
        "Nenhum provedor de IA configurado. Adicione OPENROUTER_API_KEY ou ative o Claude Code (CLAUDE_CODE_ENABLED=true) para continuar.",
    },
    usecases: {
      coding: "Programação e tecnologia",
      research: "Pesquisa e análise",
      writing: "Escrita e edição",
      business: "Negócios e estratégia",
      creative: "Criação e histórias",
      learning: "Aprendizado e estudos",
      health: "Saúde e carreira",
      controversial: "Pensamento livre",
      roleplay: "Interpretação e personagens",
    },
  },
  mediaCompatibility: {
    attachmentBridge:
      "{{model}} consegue trabalhar com uma descrição em texto dos anexos. Troque de modelo para usar os arquivos originais.",
    attachmentUnsupported: "{{model}} não consegue abrir estes anexos.",
    imageTool:
      "{{model}} pode criar imagens com a ferramenta de imagem. Você também pode trocar para um modelo de imagem.",
    imageUnsupported:
      "{{model}} não consegue criar imagens aqui. Escolha um modelo de imagem para continuar.",
    switchModel: "Trocar para {{model}}",
    openImageGenerator: "Abrir gerador de imagens",
    providerMediaUnsupported:
      "O provedor não conseguiu enviar os anexos para este modelo. Troque de modelo para tentar de novo.",
  },
  input: {
    placeholder: "Envie uma mensagem...",
    imagePlaceholder: "Descreva a imagem que você quer criar...",
    audioPlaceholder: "Descreva o áudio ou a música que você quer criar...",
    noPermission: "Você não tem permissão para postar aqui",
    signInToPost: {
      title: "Crie uma conta grátis para postar",
      description:
        "Qualquer pessoa pode ler as conversas públicas. Para abrir uma conversa ou responder, crie uma conta grátis. Você volta direto para esta página.",
    },
    noCredits: {
      title: "Seus créditos acabaram",
      addCredits: "Adicionar créditos",
      description:
        "Seu saldo zerou. Adicione créditos para continuar a conversar.",
    },
    creditsLoadFailed: {
      title: "Não foi possível carregar seu saldo.",
      retry: "Tentar novamente",
    },
    insufficientCredits: {
      title: "Créditos insuficientes (custo: {{cost}}, saldo: {{balance}})",
      description: "Adicione créditos ou escolha um modelo mais barato.",
    },
    noModel: {
      title: "Nenhum modelo selecionado",
      description: "Escolha um modelo na caixa de mensagem e tente de novo.",
    },
    keyboardShortcuts: {
      enter: "Enter",
      toSend: "para enviar",
      shiftEnter: "Shift+Enter",
      forNewLine: "para quebrar a linha",
      ctrlV: "Ctrl+V",
      orPasteFiles: "ou cole arquivos",
    },
    speechInput: {
      transcribing: "Transcrevendo...",
    },
    stopTask: "Parar {{name}}",
    attachments: {
      uploadFile: "Anexar arquivos",
      attachedFiles: "Arquivos anexados",
      addMore: "Anexar mais",
      removeFile: "Remover {{name}}",
      unreadable:
        "Seu navegador não conseguiu ler um anexo. Remova-o e selecione o arquivo novamente.",
      unreadableAtPick:
        "Seu navegador não conseguiu abrir o arquivo. Escolha de novo ou abra esta página no seu navegador de sempre.",
    },
  },
  outOfCredits: {
    dismiss: "Fechar",
    dailyLimit: {
      title: "Você atingiu o limite de créditos grátis de hoje",
      requestTitle:
        "Esta mensagem passa do seu limite de créditos grátis de hoje",
      whyRequest:
        "Esta mensagem precisa de cerca de {{required}} créditos. Você ainda pode usar {{remaining}} créditos grátis.",
      whyCaller:
        "Os créditos grátis têm um limite diário por dispositivo e rede.",
      whyPool:
        "Todos os visitantes compartilham um único limite diário de créditos grátis. O de hoje já acabou.",
      whyHighDemand:
        "Horário de pico: agora o uso gratuito está limitado a {{limit}} créditos por dia. O limite reinicia às 00:00 UTC.",
      whyHighDemandRequest:
        "Horário de pico: agora o uso gratuito está limitado a {{limit}} créditos por dia (reinicia às 00:00 UTC). Esta mensagem precisa de cerca de {{required}} créditos e você ainda tem {{remaining}} hoje.",
      raiseGuest:
        "Com uma conta grátis, seu limite diário sobe para {{next}} créditos.",
      raiseAccount:
        "Assinando a newsletter, seu limite diário sobe para {{next}} créditos.",
      poolExhaustedTitle: "A cota gratuita de hoje acabou",
      whyPoolExhausted:
        "Por causa do alto tráfego, a cota gratuita de hoje de toda a plataforma acabou. Isso não tem a ver com o seu saldo. Ela reinicia às 00:00 UTC. Os planos pagos não são afetados.",
      kept: "Você mantém seus {{balance}} créditos grátis e pode voltar a usá-los às {{time}} ({{relative}}).",
      keptNoBalance:
        "Você mantém seus créditos grátis e pode voltar a usá-los às {{time}} ({{relative}}).",
      lighterFits: "Ainda dá para usar {{model}} com o limite de hoje.",
      pickLighter: "Escolher um modelo mais leve",
      guestPlan:
        "Quer continuar agora? Crie uma conta grátis para escolher um plano. Os créditos pagos já podem ser usados na hora.",
    },
    slotFull: {
      title: "Créditos grátis de volta às {{time}}",
      description:
        "Os créditos grátis desta hora acabaram para todo mundo. Não é o seu saldo: a próxima hora começa {{relative}}.",
      kept: "Seus {{balance}} créditos grátis continuam com você.",
      backTitle: "Os créditos grátis voltaram",
      backDescription:
        "Uma nova hora acabou de começar. Envie sua mensagem de novo.",
      pacedDescription:
        "Os créditos gratuitos são liberados em etapas ao longo da hora, e a etapa atual acabou. Não é o seu saldo: a próxima abre {{relative}}.",
      pacedBackDescription:
        "A próxima etapa acabou de abrir. Envie sua mensagem de novo.",
      notify: "Me avise por e-mail",
      notifyBooked: "Pronto. Vamos te mandar um e-mail às {{time}}.",
      planLine:
        "Não quer esperar? Créditos pagos não dependem dos limites gratuitos.",
    },
    inFlight: {
      title: "Uma resposta ainda está sendo gerada",
      description:
        "Seus créditos grátis estão sendo usados nessa resposta. Espere terminar e envie de novo.",
    },
    guest: {
      title: "Seus créditos grátis acabaram",
      description:
        "Conta grátis: {{signedIn}} créditos por mês, ou {{max}} se você assinar a newsletter. Depois do cadastro, você volta para este chat.",
      privacy:
        "Só pedimos e-mail para entrar. Sem telefone, cartão ou rastreadores de terceiros.",
      signUp: "Criar conta grátis",
      haveAccount: "Já tem conta?",
      logIn: "Entrar",
    },
    member: {
      title: "Seus créditos acabaram",
      shortTitle: "Faltam créditos para esta mensagem",
      shortDescription:
        "Você tem {{balance}} créditos. Em conversas longas, cada mensagem custa mais. Abra outro chat, use um modelo mais barato ou adicione créditos:",
      description:
        "Seus créditos grátis voltam em {{date}}. Escolha um plano se quiser continuar agora:",
      subscriberDescription:
        "Os créditos do plano renovam em {{date}}. Se precisar de mais antes, adicione créditos ou escolha um plano maior:",
      orTopUp: "Para continuar agora:",
      newsletter: {
        title: "+{{bonus}} créditos grátis todo mês",
        consent:
          "Assine a newsletter com {{email}} para receber novidades do produto e dos modelos. Você pode cancelar quando quiser. Primeiro, enviamos um link de confirmação.",
        claim: "Assinar e ganhar +{{bonus}} por mês",
        claiming: "Enviando...",
        pending:
          "Abra o e-mail em {{email}} e clique no link de confirmação para receber +{{bonus}} créditos por mês.",
      },
    },
  },
  imageGen: {
    sizeSquare: "Quadrada (1024×1024)",
    sizeLandscape: "Horizontal (1792×1024)",
    sizePortrait: "Vertical (1024×1792)",
    qualityStandard: "Padrão",
    qualityHD: "HD",
  },
  audioGen: {
    durationShort: "Curta (~8 s)",
    durationMedium: "Média (~15 s)",
    durationLong: "Longa (~30 s)",
  },
  voiceMode: {
    unconfiguredTitle: "Voz não configurada",
    unconfiguredDescription: "Esta habilidade não oferece leitura em voz alta.",
    callMode: "Modo de chamada",
    callModeDescription: "A IA vai responder por voz",
    tapToRecord: "Toque para gravar",
    tapToPlay: "Toque para ouvir a resposta",
    recording: {
      paused: "Em pausa",
      resume: "Retomar",
      pause: "Pausar",
    },
    callOverlay: {
      listening: "Ouvindo...",
    },
    actions: {
      cancel: "Cancelar",
      toInput: "Levar para o campo de mensagem",
      sendVoice: "Enviar áudio",
      retry: "Tentar novamente",
      download: "Baixar áudio",
      downloadHint: "Baixe o arquivo e anexe-o à próxima mensagem.",
    },
  },
  actions: {
    cancellingGeneration: "Cancelando...",
    stopGeneration: "Parar",
    sendMessage: "Enviar",
    openThread: "Abrir conversa",
  },
  toolsButton: {
    title: "Ferramentas de IA",
    tools: "Ferramentas",
  },
  config: {
    folders: {
      private: "Privada",
      shared: "Compartilhada",
      public: "Pública",
      background: "Segundo plano",
      incognito: "Anônimo",
      remote: "Remoto",
    },
  },
  models: { names: modelTranslations.names },
};
