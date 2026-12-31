import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  setup: {
    install: {
      post: {
        title: "Instalar",
        description: "Endpoint de instalação",
        form: {
          title: "Configuração da instalação",
          description: "Configure os parâmetros de instalação",
        },
        response: {
          title: "Resposta",
          description: "Dados retornados pela instalação",
        },
        errors: {
          unauthorized: {
            title: "Acesso não autorizado",
            description: "Autenticação obrigatória",
          },
          validation: {
            title: "Erro de validação",
            description: "Parâmetros da solicitação inválidos",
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
            description: "Ocorreu um erro de rede",
          },
          forbidden: {
            title: "Acesso negado",
            description: "Acesso proibido",
          },
          notFound: {
            title: "Não encontrado",
            description: "Recurso não encontrado",
          },
          conflict: {
            title: "Conflito",
            description: "Ocorreu um conflito de dados",
          },
        },
        success: {
          title: "Sucesso",
          description: "Operação concluída",
        },
      },
    },
    status: {
      post: {
        title: "Status da instalação da CLI",
        description: "Consulte o status da instalação da CLI do Vibe",
        form: {
          title: "Parâmetros da consulta de status",
          description: "Configure os parâmetros da consulta de status",
        },
        response: {
          title: "Status da instalação",
          description: "Detalhes da instalação atual da CLI",
          fields: {
            success: "Status da operação",
            installed: "Instalado",
            version: "Versão da CLI",
            path: "Caminho da instalação",
            message: "Mensagem de status",
          },
        },
        errors: {
          unauthorized: {
            title: "Acesso não autorizado",
            description: "Autenticação obrigatória",
          },
          validation: {
            title: "Erro de validação",
            description: "Parâmetros da solicitação inválidos",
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
            description: "Ocorreu um erro de rede",
          },
          forbidden: {
            title: "Acesso negado",
            description: "Acesso proibido",
          },
          notFound: {
            title: "Não encontrado",
            description: "Recurso não encontrado",
          },
          conflict: {
            title: "Conflito",
            description: "Ocorreu um conflito de dados",
          },
        },
        success: {
          title: "Sucesso",
          description: "Operação concluída",
        },
      },
    },
    uninstall: {
      post: {
        title: "Desinstalar",
        description: "Endpoint de desinstalação",
        form: {
          title: "Configuração da desinstalação",
          description: "Configure os parâmetros de desinstalação",
        },
        response: {
          title: "Resposta",
          description: "Dados retornados pela desinstalação",
        },
        errors: {
          unauthorized: {
            title: "Acesso não autorizado",
            description: "Autenticação obrigatória",
          },
          validation: {
            title: "Erro de validação",
            description: "Parâmetros da solicitação inválidos",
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
            description: "Ocorreu um erro de rede",
          },
          forbidden: {
            title: "Acesso negado",
            description: "Acesso proibido",
          },
          notFound: {
            title: "Não encontrado",
            description: "Recurso não encontrado",
          },
          conflict: {
            title: "Conflito",
            description: "Ocorreu um conflito de dados",
          },
        },
        success: {
          title: "Sucesso",
          description: "Operação concluída",
        },
      },
    },
    update: {
      post: {
        title: "Atualizar",
        description: "Endpoint de atualização",
        form: {
          title: "Configuração da atualização",
          description: "Configure os parâmetros de atualização",
        },
        response: {
          title: "Resposta",
          description: "Dados retornados pela atualização",
        },
        errors: {
          unauthorized: {
            title: "Acesso não autorizado",
            description: "Autenticação obrigatória",
          },
          validation: {
            title: "Erro de validação",
            description: "Parâmetros da solicitação inválidos",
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
            description: "Ocorreu um erro de rede",
          },
          forbidden: {
            title: "Acesso negado",
            description: "Acesso proibido",
          },
          notFound: {
            title: "Não encontrado",
            description: "Recurso não encontrado",
          },
          conflict: {
            title: "Conflito",
            description: "Ocorreu um conflito de dados",
          },
        },
        success: {
          title: "Sucesso",
          description: "Operação concluída",
        },
      },
    },
  },
  request: "Solicitação",
  response: {
    success: "Resposta",
    error: "Erro",
  },
  auth: {
    errors: {
      userNotFound:
        "O usuário {{email}} da CLI não foi encontrado. Inicie a instância configurada para preparar o banco de dados.",
      databaseError:
        "Erro no banco de dados ao buscar o usuário da CLI: {{error}}",
      authNotAvailable: "A autenticação está indisponível",
    },
  },
  vibe: {
    noFields: "Nenhum campo para exibir",
    startingUp: "Iniciando a CLI do Vibe…",
    executeCommand: "Executando comando",
    executing: "Em execução",
    listCommands: "Listar todos os comandos disponíveis",
    output: "Formato de saída",
    utils: {
      debug: {
        executionSummary:
          "Execução: {{executionSeconds}}s | Sobrecarga: {{overheadSeconds}}s | Total: {{totalSeconds}}s",
      },
    },
    confirmation: {
      prompt:
        "{{toolName}} pede confirmação antes de rodar em {{instanceId}}. Executar agora? [y/N] ",
    },
    help: {
      title: "Ajuda da CLI do Vibe",
      description: "CLI do Vibe para executar chamadas de API",
      usage: "Uso: vibe <command> [options]",
      commands: "Comandos disponíveis",
      options: "Opções",
      examples: "Exemplos",
      locale: "Especifique o idioma e a região (en-GLOBAL, de-DE, pl-PL)",
      verbose: "Ative a saída detalhada",
      target:
        "Ambiente de execução: dev (padrão) ou local (banco de dados de prévia com --hermes)",
      thea: "Atalho para --remote (usa a instância 'thea')",
      remote:
        "Execute em uma instância remota pelo ID (padrão: thea). A conexão vem do banco de dados ativo.",
      site: "Trabalhar em outro site (uma pasta em src/_pages), ao lado do indicado no .env",
      interactive: "Entre no modo interativo",
      yes: "Aprova as ferramentas que pedem confirmação. Obrigatório numa instância remota quando o terminal não pode perguntar",
    },
    errors: {
      routeNotFound: "Ferramenta não encontrada: {{toolName}}",
      executionFailed: "Falha na execução",
      executionFailedDetail: "Falha na execução: {{error}}",
      unreadableData:
        "--data está vazio ou não é um objeto JSON. Nada foi enviado. Confira o comando que gera o valor.",
      unknownArgs:
        "Opções desconhecidas: {{args}}. Nada foi enviado. Os nomes dos campos estão na ajuda da ferramenta.",
      confirmationRequired:
        "{{toolName}} precisa da sua confirmação antes de rodar em {{instanceId}}. Nada foi enviado. Rode o comando de novo com --yes para aprovar.",
      unknownError: "Ocorreu um erro desconhecido",
      publicPayloadNotSupported:
        "Dados de autenticação pública não são compatíveis",
      invalidTokenPayload: "Dados do token inválidos",
      invalidToken: "Token inválido",
      signingFailed: "Falha ao assinar o token",
      userNotFound: "Usuário não encontrado",
      authenticationFailed: "Falha na autenticação",
      invalidFormat: "Formato da sessão inválido",
      sessionExpired: "A sessão expirou",
      notFound: "Sessão não encontrada",
      readFailed: "Falha ao ler a sessão",
      invalidData: "Dados da sessão inválidos",
      writeFailed: "Falha ao gravar a sessão: {{error}}",
      deleteFailed: "Falha ao excluir a sessão: {{error}}",
      storeFailed: "Falha ao armazenar a sessão: {{error}}",
      clearFailed: "Falha ao limpar a sessão: {{error}}",
      setLeadIdCookieFailed: "Falha ao definir o cookie com o ID do lead",
      remoteNoToken: "A sessão remota está sem token ativo",
      remoteExpired: "A sessão remota expirou",
      remoteNotFound:
        "Nenhuma sessão remota encontrada. Execute: vibe login --target remote",
      remoteReadFailed: "Falha ao ler a sessão remota",
      remoteWriteFailed: "Falha ao gravar a sessão remota",
      remoteClearFailed: "Falha ao limpar a sessão remota",
      remoteNoConnection:
        "Nenhuma conexão ativa para a instância '{{instanceId}}'. Execute: vibe connect <url>",
      remoteNotLoggedIn:
        "Você ainda precisa entrar no host remoto. Execute: vibe --remote login",
      remoteNoLeadId: "Falha ao obter a identidade do host remoto",
      remoteServerError: "Erro no servidor remoto",
      remoteNotAvailable: "Esta versão não oferece execução remota",
    },
    endpoints: {
      endpointHandler: {
        error: {
          form_validation_failed: "Falha na validação do formulário",
          unauthorized: "Acesso não autorizado",
          errors: {
            unknown_validation_error: "Erro de validação desconhecido",
            invalid_request_data: "Dados da solicitação inválidos",
            invalid_url_parameters: "Parâmetros da URL inválidos",
          },
          general: {
            internal_server_error: "Erro interno no servidor",
          },
        },
      },
      renderers: {
        cliUi: {
          helpHandler: {
            noDescription: "Nenhuma descrição disponível",
            flagDataDesc: "Informe os dados da solicitação em JSON",
            flagUserTypeDesc:
              "Especifique o tipo de usuário (admin, customer, public)",
            flagLocaleDesc:
              "Especifique o idioma e a região (en-GLOBAL, de-DE, pl-PL)",
            flagOutputDesc: "Formato de saída (pretty, json)",
            flagVerboseDesc: "Ative a saída detalhada",
            flagDryRunDesc: "Simule a operação sem executar",
            usageLabel: "Uso",
            availableCommandsLabel: "Comandos disponíveis",
            globalOptionsLabel: "Opções globais",
            examplesLabel: "Exemplos",
          },
          noEndpoint:
            "Este recurso ainda está indisponível. Tente de novo mais tarde.",
          widgets: {
            common: {
              noDataAvailable: "Nenhum dado disponível",
              noIssuesFound: "Nenhum problema encontrado",
              invalidDataFormat: "Formato de dados inválido",
              invalidFormType:
                "O contexto do formulário não contém o estado esperado pelo Ink. Falha ao exibir o campo interativo.",
              info: "Informações",
              items: "itens",
              andMoreItems: "e mais {{count}} itens",
              affectedFiles: "Arquivos afetados",
              summary: "Resumo",
              files: "Arquivos",
              issues: "Problemas",
              other: "Outros",
              error: "Erro",
              errors: "Erros",
              warning: "Aviso",
              warnings: "Avisos",
              hints: {
                spaceToToggle: "(espaço para alternar)",
                arrowsToChange: "(←/→ para mudar)",
                dollarPrompt: "$ ",
                executing: "Executando…",
                tabNextField:
                  "tab: próximo campo | enter: enviar | q/esc: sair",
                ctrlCExitHint: "Pressione Ctrl+C de novo para sair",
                escExitHint: "Pressione Esc de novo para sair",
              },
            },
            pagination: {
              notImplemented:
                "A CLI ainda não tem paginação. Use filtros para restringir os resultados.",
            },
          },
        },
      },
    },
    interactive: {
      welcome: "Boas-vindas ao modo interativo do Vibe",
      goodbye: "Até mais!",
      help: {
        selectCategory: "Escolha uma categoria para ver as ferramentas",
        selectTool: "Escolha uma ferramenta para ver os detalhes",
        category: "Categoria  ",
        method: "Método  ",
        credits: "Créditos  ",
        callAs: "Executar como   ",
        fields: "Campos",
        hintsNavSelect: "setas: navegar | enter: selecionar | q: sair",
        hintsNavSelectBack:
          "setas: navegar | enter: selecionar | esc: voltar | q: sair",
        hintsExecuteBack: "enter: executar | esc: voltar | q: sair",
        hintsBack: "enter/esc: voltar | q: sair",
        success: "Sucesso",
        error: "Erro",
        result: "Resultado",
      },
      navigation: {
        rootName: "Raiz",
        directoryIcon: "📁",
        upIcon: "⬆️",
        goUp: "Subir um nível",
        routeIcon: "🔗",
        routes: "Rotas",
        settingsIcon: "⚙️",
        settings: "Configurações",
        exitIcon: "🚪",
        exit: "Sair",
        navigate: "Navegar",
        route: "Rota",
        method: "Método",
        description: "Descrição",
        noDefinition: "Nenhuma definição encontrada",
        executionFailed: "Falha na execução",
        executeAnother: "Executar outra",
        selectLocale: "Selecionar idioma e região",
        englishGlobal: "Inglês (global)",
        requestData: "Dados da solicitação",
        urlParameters: "Parâmetros da URL",
        preview: "Prévia",
        executeWithParams: "Executar com parâmetros",
        navigationError: "Erro de navegação",
        chooseSettingToModify: "Escolha a configuração que quer alterar",
        outputFormatCurrent: "Formato de saída (atual",
        verboseModeCurrent: "Modo detalhado (atual",
        localeCurrent: "Idioma e região (atual",
        backToMainMenu: "Voltar ao menu principal",
        chooseOutputFormat: "Escolha o formato de saída",
        prettyFormatted: "Formatado",
        jsonRaw: "JSON bruto",
        enableVerboseOutput: "Ative a saída detalhada",
        chooseLocale: "Escolha o idioma e a região",
        german: "Alemão",
        polish: "Polonês",
        settingUpdated: "Configuração atualizada",
        viewAllRoutes: "Ver todas as rotas",
        selectRoute: "Selecione uma rota para executar",
        backToNavigation: "Voltar à navegação",
      },
    },
  },
};
