import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Agente",
  "claude-code": "Claude Code",
  "open-code": "OpenCode",
  codex: "Codex",
  antigravity: "Antigravity CLI",
  idle: "Inativo",
  running: "Em execução",
  completed: "Concluído",
  interrupted: "Interrompido",
  failed: "Falhou",
  "read-only": "Somente leitura",
  "workspace-write": "Escrita na área de trabalho",
  "danger-full-access": "Acesso total",
  start: "Iniciado",
  message: "Mensagem",
  tool: "Atividade da ferramenta",
  "antigravity-google": "Antigravity (Google)",
  "antigravity-claude": "Antigravity (Claude)",
  codingAgent: {
    follow: {
      title: "Acompanhar agentes de código",
      description:
        "Receba os eventos dos agentes em linhas JSON na CLI. Use o modo de consulta para recuperar eventos por cursor em qualquer interface.",
      all: "Todos os agentes",
      since: "Após o cursor",
      sinceDescription:
        "Use o último cursor recebido para continuar. Use 0 para ler desde o início.",
      poll: "Consultar uma vez",
      pollDescription: "Retorna uma página e o próximo cursor, depois encerra.",
      events: "Eventos",
      cursor: "Cursor",
      nextCursor: "Próximo cursor",
      more: "Há mais eventos",
      turnId: "ID do turno",
      at: "Hora",
      type: "Evento",
      text: "Mensagem ou resumo da ferramenta",
      invalidFilter: "Escolha o nome de um agente ou selecione todos.",
      readFailed:
        "Não foi possível ler o registro de eventos do agente de código.",
    },
    accounts: {
      title: "Contas Claude",
      description:
        "Mostra as contas Claude que os agentes podem usar, a cota de cada uma e qual será usada na próxima execução.",
      intro:
        "Cada execução usa a conta que precisa ser gasta mais rápido para chegar a 100% até a renovação semanal. Uma conversa em andamento fica na mesma conta enquanto o cache estiver ativo.",
      refresh: "Medir de novo",
      refreshDescription:
        "Verifica as contas medidas há pelo menos uma hora. Custa uma resposta curta por conta.",
      account: "Conta",
      email: "E-mail",
      main: "Conta principal",
      numbered: "Conta {{number}}",
      add: "Adicionar conta",
      back: "Voltar",
      next: "Próxima a ser usada",
      signedOut: "Não conectada",
      signInAgain: "Entrar de novo",
      unmeasured: "Sem medição na última hora.",
      providers: {
        "claude-code": "Claude Code",
        codex: "Codex",
        antigravity: "Antigravity",
      },
      signIn: {
        newLink: "Gerar outro link",
        titleFor: "Entrar em {{provider}}",
        provider: "Assinatura",
        providerDescription:
          "Em qual assinatura entrar. Se ficar vazio, Claude Code.",
        finish: "Concluir login",
        finishDescription:
          "Para o Codex: ative depois de digitar o código no site.",
        introSingle:
          "Você recebe um link para entrar com a sua conta. Se já estiver conectado, o novo login substitui o anterior.",
        stepOpenSingle: "1. Abra o link e entre na sua conta.",
        userCode: "Código para o site",
        stepUserCode: "2. Digite este código na página:",
        stepReturn: "3. Volte aqui quando a página avisar que terminou.",
        signedInButton: "Já entrei",
        title: "Entrar em uma assinatura",
        description:
          "Entra no Claude, Codex ou Antigravity, ou adiciona uma conta Claude. Sem código, retorna um link. Depois chame de novo com o código mostrado no navegador ou, no caso do Codex, com finish.",
        accountDescription:
          "Número da conta para entrar de novo. Deixe vazio para adicionar uma nova.",
        intro:
          "Você recebe um link para entrar com a conta que quer adicionar. As outras continuam conectadas.",
        getLink: "Obter link",
        gettingLink: "Obtendo o link…",
        stepOpen: "1. Abra o link e entre com a conta que quer adicionar.",
        openLink: "Abrir página de login",
        stepCode: "2. Copie o código mostrado na página e cole aqui.",
        code: "Código",
        codeDescription:
          "O código do navegador. Vale uma vez e só para o último link.",
        done: "{{account}} está conectada. As próximas execuções já podem usá-la.",
      },
      remove: {
        title: "Remover conta Claude",
        description:
          "Desconecta a conta nesta máquina e apaga as sessões de agente salvas. As conversas ficam.",
        accountDescription: "Número da conta a remover.",
        submit: "Remover",
        done: "Conta removida.",
      },
      errors: {
        waiting:
          "O login ainda não terminou. Digite o código na página e tente de novo.",
        unsupported:
          "O login por aqui não funciona no Windows. Rode o servidor no Linux ou no macOS.",
        noCli:
          "{{provider}} não está instalado nesta máquina. Instale primeiro.",
        mainAccount:
          "A conta principal já está conectada. Para trocar, rode `claude auth login` no terminal.",
        unknownAccount: "Esta conta não existe.",
        noLink: "{{provider}} não retornou um link. {{detail}}",
        expired: "Este link expirou. Peça um novo.",
        rejected:
          "Não foi possível entrar. {{detail}} Peça um novo link e tente outra vez.",
        duplicate:
          "{{email}} já está conectada. No navegador, troque antes para a outra conta Claude.",
      },
    },
    usage: {
      title: "Uso dos agentes de código",
      description:
        "Confira as cotas semanais e de cinco horas, os horários de renovação e as metas de consumo regular. Veja qual provedor tem mais cota semanal disponível.",
      refresh: "Atualizar cotas dos provedores",
      refreshDescription:
        "Mede o Antigravity na hora. Claude Code e Codex só são verificados se a última leitura tiver pelo menos uma hora.",
      weekly: "Semanal",
      fiveHour: "Cinco horas",
      capturedAt: "Hora da leitura",
      snapshotAgeHours: "Idade da leitura em horas",
      stale: "Leitura desatualizada",
      probeError: "A última leitura da cota falhou",
      probeErrorSummary: "Leitura da cota falhou: {{error}}",
      recommend: "Provedor recomendado",
      unavailable: "Indisponível",
      windowSummary:
        "{{title}} · {{used}}% usados · meta {{target}} · renova {{reset}}",
      windowSummaryNoTarget: "{{title}} · {{used}}% usados · renova {{reset}}",
      snapshot: "Leitura em {{at}}",
      recommended: "Maior saldo na cota semanal: {{provider}}",
      recommendOwner: "Recomendado para o proprietário",
      recommendedOwner: "Recomendação interativa do proprietário: {{provider}}",
      evaluatedAt: "Avaliado em",
      policy: "Política de ritmo",
      reserve: "Reserva do proprietário",
      reserveSummary: "{{percent}}% reserva",
      override: "Substituição ativa",
      overrideActive: "{{mode}} até {{expiresAt}}",
      overrideNone: "Nenhuma",
      status: "Status",
      ceiling: "Teto autônomo {{ceiling}}%",
      manageProviders: "Provedores de IA",
      managePolicy: "Configurar Políticas",
      overrideModes: {
        "free-today": "Livre hoje",
        "burn-until-reset": "Usar até redefinição",
        pause: "Pausado",
      },
      reasons: {
        eligible: "Elegível",
        paused: "Pausado",
        unknown: "Cota desconhecida",
        exhausted: "Esgotado",
        reserve: "Reserva do proprietário",
        pace: "Acima do ritmo",
        source_weekly_budget: "Orçamento semanal atingido",
      },
    },
    tags: {
      tasks: "Tarefas",
    },
    run: {
      post: {
        standaloneNotice:
          "O agente foi executado em modo independente. O aplicativo não salvou a conversa nem registrou o uso dessa execução.",
        title: "Executar agente de código",
        titleShort: "Agente de código",
        dynamicTitle: "Agente de código: {{prompt}}",
        description:
          "Execute Claude Code, OpenCode, Codex ou Antigravity. Para retomar Claude Code, Codex ou Antigravity, use o mesmo nome. Use interactiveMode=true para abrir um terminal.",
        fields: {
          name: {
            label: "Nome do agente",
            description:
              "Nome opcional para manter o agente salvo (de 1 a 40 letras, números, hífens ou sublinhados). Use o mesmo nome para retomar a conversa.",
          },
          prompt: {
            label: "Prompt",
            description:
              "Tarefa ou pergunta para o agente de código. Inclua os caminhos dos arquivos, o contexto e como verificar o resultado.",
          },
          promptFile: {
            label: "Arquivo com o prompt",
            description:
              "Caminho do arquivo de instruções relativo ao diretório atual. Use como alternativa ao prompt digitado.",
          },
          provider: {
            label: "Provedor",
            description:
              "CLI do agente de código a usar: claude-code, open-code, codex ou antigravity. O padrão é codex para agentes novos com nome e claude-code para execuções sem nome.",
            options: {
              claudeCode: "Claude Code",
              openCode: "OpenCode",
              codex: "Codex",
              antigravity: "Antigravity CLI",
            },
          },
          model: {
            label: "Modelo",
            description:
              "ID do modelo no provedor. Deixe em branco para usar o padrão (Gemini 4 Neon High no Antigravity e gpt-6.2-sol no Codex).",
          },
          effort: {
            label: "Esforço de raciocínio",
            description:
              "Esforço de raciocínio do Codex ou Antigravity (por exemplo, low, medium, high).",
          },
          sandbox: {
            label: "Sandbox do Codex",
            description:
              "Restrições de acesso ao sistema de arquivos para execuções do Codex (read-only, workspace-write ou danger-full-access).",
          },
          cwd: {
            label: "Diretório de trabalho",
            description:
              "Diretório em que o agente roda. Por padrão, usa o diretório de trabalho atual.",
          },
          fresh: {
            label: "Começar do zero",
            description:
              "Inicia outra conversa com este nome de agente em vez de retomar a conversa salva.",
          },
          taskTitle: {
            label: "Título da tarefa",
            description:
              "Título curto para arquivar a tarefa (por exemplo, 'Corrigir falha de login'). Se ficar em branco, o sistema gera o título a partir do prompt.",
          },
          interactiveMode: {
            label: "Modo interativo",
            description:
              "false (padrão): roda sem interface e retorna a saída no fim. true: abre uma janela de terminal para interagir com a sessão e envia o resultado quando termina.",
          },
          output: {
            label: "Saída",
            description:
              "Resposta final ou saída padrão consolidada do processo do agente de código. Fica em branco se o processo passar a rodar em segundo plano.",
          },
          durationMs: {
            label: "Duração (ms)",
            description: "Tempo total decorrido durante a execução.",
          },
          threadId: {
            label: "ID da conversa",
            description:
              "ID da sessão ou conversa salva no provedor para retomar um agente com nome.",
          },
          status: {
            label: "Status",
            description: "Resultado do turno do agente salvo.",
          },
          taskId: {
            label: "ID da tarefa",
            description:
              "No modo interativo, é o ID para acompanhar a tarefa. O resultado chega automaticamente ao término.",
          },
          hint: {
            label: "Orientação",
            description:
              "Instruções para a IA sobre como o resultado vai chegar.",
          },
        },
        errors: {
          validation: {
            title: "Erro de validação",
            description:
              "Parâmetros de solicitação inválidos. Confira o nome do agente, o prompt e as opções.",
          },
          unauthorized: {
            title: "Autenticação necessária",
            description:
              "Entre com uma conta de administrador ou autentique-se na CLI do provedor.",
          },
          internal: {
            title: "Falha na execução",
            description:
              "O processo do agente de código não iniciou ou encerrou de forma inesperada.",
          },
          binaryMissing: {
            title:
              "{{bin}} não está instalado nesta instância. Instale o programa ou escolha outro provedor.",
            description:
              "O executável da CLI do agente de código não está no PATH deste servidor.",
          },
          internalExitCode: {
            title: "Falha na execução (código de saída {{exitCode}})",
            description:
              "O processo do agente de código encerrou com um código de saída diferente de zero.",
          },
          forbidden: {
            title: "Acesso negado",
            description:
              "Acesso negado. Confira as permissões do provedor escolhido.",
          },
          notFound: {
            title: "Não encontrado",
            description:
              "Agente, arquivo de instruções ou diretório de trabalho não encontrado.",
          },
          vibeCoderRedirect: {
            title: "Use ai-run com vibe-coder",
            description:
              "A configuração aponta para o agente vibe-coder. Use a ferramenta ai-run com a habilidade vibe-coder.",
          },
          network: {
            title: "Erro de rede",
            description:
              "O provedor ou o agente de código está indisponível agora.",
          },
          unknown: {
            title: "Erro desconhecido",
            description: "Ocorreu um erro inesperado durante a execução.",
          },
          unsaved: {
            title: "Alterações não salvas",
            description: "Há um conflito com alterações ainda não salvas.",
          },
          conflict: {
            title: "Conflito",
            description:
              "Já existe uma sessão em execução com esse nome, ou a conversa salva usa outro provedor.",
          },
          detail: "Falha no agente de código: {{detail}}",
        },
        backButton: {
          label: "Voltar",
        },
        submitButton: {
          label: "Enviar",
          loadingText: "Executando...",
        },
        success: {
          title: "Agente de código concluiu a tarefa",
          description:
            "O agente de código terminou. Se a saída estiver em branco, o resultado chega na conversa.",
        },
        widget: {
          runningBatch: "Executando...",
          runningInteractive: "Abrindo sessão interativa no terminal...",
          escalated:
            "Em execução em segundo plano. O resultado chega na conversa quando terminar.",
          taskIdLabel: "ID da tarefa",
          outputLabel: "Saída",
          interactiveSessionLaunched: "Sessão interativa aberta no terminal.",
          copyOutput: "Copiar",
          copied: "Copiado!",
          interactive: "Interativo",
          emptyPromptHint:
            "Digite um prompt abaixo para executar o agente de código",
          agentNamePlaceholder: "Nome do agente (opcional)",
        },
      },
    },
    say: {
      post: {
        title: "Orientar agente de código",
        titleShort: "Orientar agente",
        description:
          "Envie orientações a um agente em execução. Codex e Antigravity as recebem durante o turno. Se nenhum turno puder recebê-las, e sempre no Claude Code, elas aguardam a próxima execução com esse nome.",
        success: {
          title: "Mensagem entregue",
          description: "O agente em execução recebeu a orientação.",
        },
        fields: {
          message: {
            label: "Mensagem",
            description: "Instruções para o agente seguir no turno atual.",
          },
          messageFile: {
            label: "Arquivo da mensagem",
            description:
              "Caminho do arquivo com a orientação, relativo ao diretório de trabalho atual.",
          },
          queued: { label: "Na fila para o próximo turno" },
          delivered: {
            label: "Entregue",
          },
        },
      },
    },
    interrupt: {
      post: {
        title: "Interromper agente de código",
        titleShort: "Interromper agente",
        description:
          "Interrompa um turno em andamento do Codex, Antigravity ou Claude Code. Use o mesmo nome para retomar.",
        success: {
          title: "Interrupção solicitada",
          description:
            "O sistema processou o sinal de interrupção do agente de código.",
        },
        fields: {
          interrupted: {
            label: "Sinal de interrupção enviado",
          },
          noInterrupt: {
            label: "Nenhum turno em andamento",
          },
        },
      },
    },
    list: {
      post: {
        title: "Listar agentes de código",
        titleShort: "Listar agentes",
        description:
          "Liste agentes ativos e salvos. Use --name=<name> --lines=0 para ver apenas a última resposta final, sem a transcrição.",
        success: {
          title: "Agentes listados",
          description: "Agentes de código ativos e salvos carregados.",
        },
        fields: {
          summary: "{{name}} · {{provider}} · {{status}}",
          agents: {
            label: "Agentes",
          },
          noAgents: {
            label: "Ainda não há agentes de código salvos.",
          },
          lines: {
            label: "Linhas da transcrição",
            description:
              "Informe o nome do agente e defina este campo como 0 para ver apenas a última resposta final, sem a transcrição.",
          },
          tail: {
            label: "Transcrição recente",
          },
          emptyTail: {
            label: "A transcrição está vazia.",
          },
          lastMessage: {
            label: "Última resposta",
          },
          lastError: {
            label: "Último erro",
          },
          startedAt: {
            label: "Iniciado",
          },
          finishedAt: {
            label: "Término",
          },
        },
      },
    },
  },
};
