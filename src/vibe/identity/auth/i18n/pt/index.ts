import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Autenticação",
  search: {
    tag: "Autenticação",
  },
  authClient: {
    errors: {
      status_save_failed: "Não foi possível salvar o status da autenticação",
      status_remove_failed: "Não foi possível remover o status da autenticação",
      status_check_failed:
        "Não foi possível verificar o status da autenticação",
      token_save_failed: "Não foi possível salvar o token de autenticação",
      token_get_failed: "Não foi possível obter o token de autenticação",
      token_remove_failed: "Não foi possível remover o token de autenticação",
      token_save_failed_detail:
        "Não foi possível salvar o token de autenticação: {{error}}",
      token_get_failed_detail:
        "Não foi possível obter o token de autenticação: {{error}}",
      token_remove_failed_detail:
        "Não foi possível remover o token de autenticação: {{error}}",
    },
  },
  debug: {
    getAuthMinimalUserNext: {
      start: "getAuthMinimalUserNext: verificando a autenticação primeiro",
      result: "getAuthMinimalUserNext: resultado de getCurrentUserNext",
      authenticated:
        "getAuthMinimalUserNext: usuário autenticado. Obtendo leadId",
      returningAuth: "getAuthMinimalUserNext: retornando o usuário autenticado",
      notAuthenticated:
        "getAuthMinimalUserNext: usuário sem autenticação. Retornando o usuário público",
    },
    signingJwt: "Assinando JWT",
    jwtSignedSuccessfully: "JWT assinado",
    errorSigningJwt: "Erro ao assinar o JWT",
    verifyingJwt: "Verificando o JWT",
    invalidTokenPayload: "Payload do token inválido",
    jwtVerifiedSuccessfully: "JWT verificado",
    errorVerifyingJwt: "Erro ao verificar o JWT",
    userIdNotExistsInDb: "ID de usuário inexistente no banco de dados",
    sessionNotFound: "Sessão não encontrada",
    sessionExpired: "Sessão expirada",
    errorValidatingUserSession: "Erro ao validar a sessão do usuário",
    errorGettingUserRoles: "Erro ao obter os papéis do usuário",
    errorCheckingUserAuth: "Erro ao verificar a autenticação do usuário",
    authenticatingCliUserWithPayload:
      "Autenticando o usuário da CLI com o payload",
    errorAuthenticatingCliUserWithPayload:
      "Erro ao autenticar o usuário da CLI com o payload",
    creatingCliToken: "Criando token da CLI",
    errorCreatingCliToken: "Erro ao criar o token da CLI",
    validatingCliToken: "Validando o token da CLI",
    errorValidatingCliToken: "Erro ao validar o token da CLI",
    gettingCurrentUserFromNextjs: "Obtendo o usuário atual do Next.js",
    errorGettingAuthUserForNextjs:
      "Erro ao obter o usuário autenticado para o Next.js",
    settingNextjsAuthCookies: "Definindo os cookies de autenticação do Next.js",
    clearingNextjsAuthCookies: "Limpando os cookies de autenticação do Next.js",
    gettingCurrentUserFromToken: "Obtendo o usuário atual a partir do token",
    errorGettingCurrentUserFromCli: "Erro ao obter o usuário atual da CLI",
    errorGettingAuthUserForCli:
      "Erro ao obter o usuário autenticado para a CLI",
    errorGettingUserRolesForCli:
      "Erro ao obter os papéis do usuário para a CLI",
    tokenFromAuthHeader: "Token do cabeçalho de autenticação",
    tokenFromCookie: "Token do cookie",
    noTokenFound: "Nenhum token encontrado",
    errorExtractingToken: "Erro ao extrair o token",
    errorParsingCookies: "Erro ao interpretar os cookies",
  },
  errors: {
    token_generation_failed: "Não foi possível gerar o token de autenticação",
    idleSession:
      "Sua sessão expirou por inatividade. Entre novamente para continuar.",
    invalid_session: "A sessão é inválida ou expirou",
    missing_request_context: "Falta o contexto da solicitação",
    missing_locale: "A solicitação não inclui o código de idioma e região",
    unsupported_platform: "Plataforma sem suporte",
    session_retrieval_failed: "Não foi possível recuperar a sessão",
    missing_token: "Falta o token de autenticação",
    invalid_token_signature: "A assinatura do token é inválida",
    invalid_token_signature_detail:
      "Falha ao verificar a assinatura do token: {{error}}",
    jwt_payload_missing_id: "Falta o ID do usuário no payload do JWT",
    cookie_set_failed:
      "Não foi possível definir o cookie de autenticação: {{error}}",
    cookie_clear_failed:
      "Não foi possível limpar o cookie de autenticação: {{error}}",
    publicPayloadNotSupported:
      "A autenticação da CLI não aceita payload público de JWT",
    jwt_signing_failed: "Não foi possível assinar o JWT: {{error}}",
    authentication_failed: "Falha na autenticação: {{error}}",
    user_not_authenticated: "Usuário sem autenticação: {{email}}",
    publicUserNotAllowed: "Este endpoint exige um usuário autenticado",
    validation_failed: "Falha na validação",
    failed_to_create_lead: "Não foi possível criar o lead",
    native: {
      unsupported:
        "O React Native não oferece suporte a este método de autenticação",
      storage_failed:
        "Não foi possível salvar os dados de autenticação: {{error}}",
      clear_failed:
        "Não foi possível limpar os dados de autenticação: {{error}}",
    },
    not_implemented_native:
      "Este recurso ainda não foi implementado para React Native",
    unknownError: "Ocorreu um erro desconhecido durante a autenticação",
  },
  post: {
    title: "Autenticação",
    description: "Endpoint de autenticação",
    form: {
      title: "Configuração da autenticação",
      description: "Defina os parâmetros de autenticação",
    },
    response: {
      title: "Resposta",
      description: "Dados da resposta de autenticação",
    },
    errors: {
      unauthorized: {
        title: "Acesso não autorizado",
        description: "É preciso entrar na conta",
      },
      validation: {
        title: "Erro de validação",
        description: "Parâmetros da solicitação inválidos",
      },
      missing_locale: {
        title: "Código de idioma e região ausente",
        description: "O parâmetro de idioma e região é obrigatório",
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
        description: "Acesso negado",
      },
      notFound: {
        title: "Não encontrado",
        description: "Recurso não encontrado",
      },
      conflict: {
        title: "Conflito",
        description: "Houve um conflito de dados",
      },
      token_generation_failed: {
        title: "Falha ao gerar o token",
        description: "Não foi possível gerar o token de autenticação",
      },
      invalid_session: {
        title: "Sessão inválida",
        description: "A sessão é inválida ou expirou",
      },
      missing_request_context: {
        title: "Contexto da solicitação ausente",
        description: "Falta o contexto da solicitação",
      },
      unsupported_platform: {
        title: "Plataforma sem suporte",
        description: "Plataforma sem suporte",
      },
      session_retrieval_failed: {
        title: "Falha ao recuperar a sessão",
        description: "Não foi possível recuperar a sessão",
      },
      missing_token: {
        title: "Token ausente",
        description: "Falta o token de autenticação",
      },
      invalid_token_signature: {
        title: "Assinatura do token inválida",
        description: "A assinatura do token é inválida",
      },
      jwt_payload_missing_id: {
        title: "Payload do JWT sem ID",
        description: "Falta o ID do usuário no payload do JWT",
      },
      cookie_set_failed: {
        title: "Falha ao definir o cookie",
        description: "Não foi possível definir o cookie de autenticação",
      },
      cookie_clear_failed: {
        title: "Falha ao limpar o cookie",
        description: "Não foi possível limpar o cookie de autenticação",
      },
    },
    success: {
      title: "Sucesso",
      description: "Operação concluída",
    },
  },
  check: {
    get: {
      title: "Verificar autenticação",
      description: "Confira o status atual da autenticação",
      response: {
        title: "Status da autenticação",
        description: "Estado atual da autenticação",
        authenticated: "Autenticado",
        tokenValid: "Token válido",
      },
    },
  },
  enums: {
    webSocketErrorCode: {
      unauthorized: "Acesso não autorizado",
      forbidden: "Acesso negado",
      invalidToken: "Token inválido",
      tokenExpired: "Token expirado",
      serverError: "Erro no servidor",
    },
  },
};
