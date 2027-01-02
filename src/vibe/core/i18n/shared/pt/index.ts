import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  boolean: { yes: "Sim", no: "Não" },
  error: {
    title: "Erro",
    message: "Ocorreu um erro. Tente de novo.",
    general: {
      unknown_validation_error: "Ocorreu um erro de validação desconhecido.",
    },
  },
  errorTypes: {
    too_many_requests:
      "Muitas solicitações. Aguarde um momento e tente de novo.",
    auth_error: "Erro de autenticação",
    script_use_public_api:
      "Este endereço atende o app web e precisa do cookie de sessão dele. Para scripts, use a API com uma chave de API: {{docsUrl}}",
    script_refusal_public_api:
      "{{reason}}. Este endereço atende o app web. Para scripts, use a API com uma chave de API: {{docsUrl}}",
    bad_request: "Solicitação incorreta",
    conflict: "Conflito",
    purchased_model_required:
      "Este modelo exige créditos comprados. Escolha um modelo gratuito ou adicione créditos.",
    shared_allowance_reached:
      "Você usou todo o limite compartilhado de créditos gratuitos. Adicione créditos ou aguarde a renovação do limite.",
    spend_limit_reached:
      "Seu limite de créditos acabou. Ele volta quando o próximo período começar.",
    public_rules_consent_required:
      "É preciso aceitar as regras da pasta pública",
    approval_required: "Sua aprovação é necessária",
    consent_required: "Consentimento obrigatório",
    database_error: "Erro no banco de dados",
    email_error: "Erro de e-mail",
    external_service_error: "Erro no serviço externo",
    content_refused: "Filtro de conteúdo do provedor",
    forbidden: "Acesso negado",
    http_error: "Erro HTTP",
    internal_error: "Erro interno",
    invalid_credentials_error: "Credenciais inválidas",
    invalid_data_error: "Dados inválidos",
    invalid_format_error: "Formato inválido",
    invalid_input_error: "Entrada inválida",
    invalid_method_error: "Método inválido",
    invalid_parameter_error: "Parâmetro inválido",
    invalid_path_error: "Caminho inválido",
    invalid_payload_error: "Conteúdo inválido na solicitação",
    invalid_query_error: "Consulta inválida",
    invalid_request_error: "Solicitação inválida",
    invalid_response_error: "Resposta inválida",
    invalid_status_error: "Status inválido",
    invalid_token_error: "Token inválido",
    invalid_url_error: "URL inválida",
    no_response_data: "Resposta sem dados",
    not_found: "Não encontrado",
    partial_failure: "Falha parcial",
    payment_failed: "Falha no pagamento",
    payment_required: "Pagamento obrigatório",
    permission_denied: "Permissão negada",
    permission_error: "Erro de permissão",
    sms_error: "Erro de SMS",
    token_expired_error: "Token expirado",
    email_confirmation_required: "Código de confirmação do e-mail",
    two_factor_required: "Autenticação de dois fatores obrigatória",
    still_running: "Ainda em andamento",
    unauthorized: "Não autorizado",
    unknown_error: "Erro desconhecido",
    validation_error: "Erro de validação",
  },
  stats: {
    chartType: {
      area: "Área",
      bar: "Barras",
      donut: "Rosca",
      line: "Linhas",
      pie: "Pizza",
    },
    dateRange: {
      custom: "Personalizado",
      last30Days: "Últimos 30 dias",
      last7Days: "Últimos 7 dias",
      last90Days: "Últimos 90 dias",
      lastMonth: "Mês passado",
      lastQuarter: "Trimestre passado",
      lastWeek: "Semana passada",
      lastYear: "Ano passado",
      thisMonth: "Este mês",
      thisQuarter: "Este trimestre",
      thisWeek: "Esta semana",
      thisYear: "Este ano",
      today: "Hoje",
      yesterday: "Ontem",
    },
    timePeriod: {
      day: "Dia",
      month: "Mês",
      quarter: "Trimestre",
      week: "Semana",
      year: "Ano",
    },
  },
  errors: {
    serverError: {
      description: "Ocorreu um erro no servidor. Tente de novo.",
    },
    validationFailed: {
      description: "A validação falhou. Confira os dados informados.",
    },
    invalid_request_data: "Dados da solicitação inválidos",
    // Detailed variants. The bare labels above and every `errorTypes.*` entry
    // double as generic, param-free banner text, so the cause gets its own key
    // rather than a placeholder bolted onto a shared label.
    invalidLocaleDetail: 'Configuração regional "{{locale}}" inválida',
    invalidRequestDataDetail: "Dados da solicitação inválidos: {{error}}",
    invalidResponseDetail: "Dados da resposta inválidos: {{error}}",
    invalidErrorResponseDetail: "Resposta de erro malformada: {{error}}",
    csrfFailedDetail:
      "A proteção contra CSRF bloqueou a solicitação: {{reason}}",
    csrfReasonUnknown: "Falha na validação do token CSRF",
    uploadTooLargeDetail:
      "Anexos acima do limite: {{size}} MB. Cada mensagem aceita até {{limit}} MB em fotos e documentos. Remova um arquivo ou reduza o tamanho e tente enviar de novo.",
    mediaUploadTooLargeDetail:
      "Este arquivo tem {{size}} MB. Cada vídeo ou áudio pode ter até {{limit}} MB.",
    mediaUploadCountLimitDetail:
      "Você selecionou {{count}} arquivos de mídia grandes. Uma mensagem pode incluir até {{limit}}.",
    streamBodyTooLargeDetail:
      "Sua solicitação tem {{size}} MB. O limite é de {{limit}} MB. Encurte a mensagem, remova um anexo ou abra uma nova conversa.",
    handlerDeadlineDetail:
      "Nenhum resultado em {{seconds}} segundos, então a chamada terminou sem ele. O trabalho ainda pode estar em andamento: verifique antes de repetir.",
    internalDetail: "Erro interno: {{error}}",
    idempotentRequestStillRunning:
      "Seu pedido anterior ainda está em andamento. Confira seus resultados em alguns minutos antes de iniciá-lo de novo.",
    idempotentClaimUnavailable:
      "Não conseguimos salvar isso agora. Nada foi alterado. Tente de novo em instantes.",
    idempotentRequestAlreadyRan:
      "Isso já foi feito. Recarregue a página para ver o resultado.",
    authenticationFailed: "Falha na autenticação do usuário",
  },
  validation: {
    invalidEmail: "Informe um endereço de e-mail válido.",
    missingFields: "Campos obrigatórios faltando ({{count}}):",
    failedOne: "Falha na validação (1 erro):",
    failedMany: "Falha na validação ({{count}} erros):",
    cliHints:
      "\n\nExemplo:\n  {{example}}\n\nOu execute no modo interativo:\n  {{interactive}}\n\nMais informações:\n  {{help}}",
    /**
     * Assembly shell, deliberately word-free so it is identical in every
     * language: `fail()` takes a single already-translated message, so the
     * header/bullet/hint parts have to meet inside one final `t()` call.
     */
    report: "{{header}}{{fields}}{{hints}}",
    unexpected: "Erro inesperado na validação: {{error}}",
  },
  cli: {
    vibe: {
      errors: {
        routeUnavailableOnServer:
          "{{toolName}} só roda no vibe CLI. Este servidor não oferece essa ferramenta.",
        executionFailed: "Falha na execução",
        unknownErrorDetail: "Ocorreu um erro desconhecido: {{error}}",
      },
    },
  },
  shared: {
    permissions: {
      errors: {
        definitionError: "Erro na definição do endpoint: {{reason}}",
        allowedRolesMissing:
          "Erro na definição do endpoint: allowedRoles está ausente ou não é uma lista",
        /**
         * One key per denial cause from checkPlatformAccess. The cause code
         * selects the key; `platform` is the only parameter, and it is a raw
         * runtime value.
         */
        platformAccessDenied: {
          productionDisabled:
            "Acesso negado em {{platform}}: este endpoint está desativado em produção",
          platformExcluded:
            "Acesso negado em {{platform}}: este endpoint não está disponível nesta plataforma",
          cliPackageAuthRequired:
            "Acesso negado em {{platform}}: este endpoint exige autenticação, que o pacote da CLI não oferece",
          mcpNotListed:
            "Acesso negado em {{platform}}: este endpoint não está listado no MCP",
        },
        /**
         * Four variants instead of one key with `{{userId}}`/`{{userRoles}}`
         * placeholders filled by translated nouns: "public" and "none" are
         * words, not values, so they belong inside the sentence.
         */
        insufficientRoles:
          "O usuário {{userId}} precisa destas funções: {{requiredRoles}} (funções atuais: {{userRoles}}). Repetir a chamada dá a mesma resposta.",
        insufficientRolesNoRoles:
          "O usuário {{userId}} precisa destas funções: {{requiredRoles}} (funções atuais: nenhuma). Repetir a chamada dá a mesma resposta.",
        insufficientRolesPublic:
          "O usuário public precisa destas funções: {{requiredRoles}} (funções atuais: {{userRoles}})",
        insufficientRolesPublicNoRoles:
          "O usuário public precisa destas funções: {{requiredRoles}} (funções atuais: nenhuma)",
      },
    },
    endpoints: {
      definition: {
        loader: {
          errors: {
            endpointNotFound: "Endpoint não encontrado: {{identifier}}",
            loadFailed:
              "Não foi possível carregar o endpoint {{identifier}}: {{error}}",
            batchLoadFailed:
              "Não foi possível carregar {{failedCount}} de {{totalCount}} endpoints",
            batchLoadError:
              "Não foi possível carregar {{failedCount}} de {{totalCount}} endpoints: {{error}}",
          },
        },
      },
    },
  },
  regions: {
    global: "Global",
  },
};
