import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  error: {
    title: "Erro",
    message: "Ocorreu um erro. Tente de novo.",
    general: {
      unknown_validation_error: "Ocorreu um erro de validação desconhecido.",
    },
  },
  errorTypes: {
    auth_error: "Erro de autenticação",
    bad_request: "Requisição inválida",
    database_error: "Erro no banco de dados",
    email_error: "Erro de e-mail",
    external_service_error: "Erro em serviço externo",
    content_refused: "Filtro de conteúdo do provedor",
    forbidden: "Acesso proibido",
    http_error: "Erro HTTP",
    internal_error: "Erro interno",
    invalid_credentials_error: "Credenciais inválidas",
    invalid_data_error: "Dados inválidos",
    invalid_format_error: "Formato inválido",
    invalid_input_error: "Entrada inválida",
    invalid_method_error: "Método inválido",
    invalid_parameter_error: "Parâmetro inválido",
    invalid_path_error: "Caminho inválido",
    invalid_payload_error: "Payload inválido",
    invalid_query_error: "Consulta inválida",
    invalid_request_error: "Requisição inválida",
    invalid_response_error: "Resposta inválida",
    invalid_status_error: "Status inválido",
    invalid_token_error: "Token inválido",
    invalid_url_error: "URL inválida",
    no_response_data: "Sem dados de resposta",
    not_found: "Não encontrado",
    partial_failure: "Falha parcial",
    payment_failed: "Falha no pagamento",
    payment_required: "Pagamento necessário",
    permission_denied: "Permissão negada",
    permission_error: "Erro de permissão",
    sms_error: "Erro de SMS",
    token_expired_error: "Token expirado",
    email_confirmation_required: "Código de confirmação por e-mail",
    two_factor_required: "Autenticação em dois fatores necessária",
    unauthorized: "Não autorizado",
    unknown_error: "Erro desconhecido",
    validation_error: "Erro de validação",
  },
  stats: {
    chartType: {
      area: "Área",
      bar: "Barras",
      donut: "Rosca",
      line: "Linha",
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
    invalid_request_data: "Dados da requisição inválidos",
    serverError: {
      description: "Ocorreu um erro no servidor. Tente de novo.",
    },
    validationFailed: {
      description: "A validação falhou. Confira os dados informados.",
    },
  },
  cli: {
    vibe: {
      errors: {
        routeNotFound: "Rota não encontrada para a ferramenta: {{toolName}}",
        routeUnavailableOnServer:
          "{{toolName}} só roda no vibe CLI. Este servidor não oferece essa ferramenta.",
        executionFailed: "Falha na execução",
        // Bare label - the CLI error formatter renders it param-free as its
        // last-resort fallback, so the cause gets its own key.
        unknownError: "Ocorreu um erro desconhecido",
        unknownErrorDetail: "Ocorreu um erro desconhecido: {{error}}",
      },
    },
  },
  shared: {
    permissions: {
      errors: {
        definitionError: "Erro na definição do endpoint",
        platformAccessDenied: "Acesso negado em {{platform}}: {{reason}}",
        insufficientRoles:
          "O usuário {{userId}} não tem as funções exigidas: {{requiredRoles}}",
      },
    },
    endpoints: {
      definition: {
        loader: {
          errors: {
            endpointNotFound: "Endpoint não encontrado",
            loadFailed: "Não foi possível carregar o endpoint",
            batchLoadFailed: "Não foi possível carregar os endpoints",
          },
        },
      },
    },
  },
  utils: {
    parseJsonWithComments: {
      errors: {
        invalid_json: "JSON inválido",
      },
    },
    time: {
      errors: {
        invalid_time_format: {
          title: "Formato de hora inválido",
        },
        invalid_time_range: {
          title: "Intervalo de tempo inválido",
        },
      },
    },
  },
};
