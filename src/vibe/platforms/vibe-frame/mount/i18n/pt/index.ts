import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Sistema",
  tags: {
    vibeFrame: "Vibe Frame",
    embed: "Incorporação",
    widget: "Widget",
    config: "Configuração",
  },
  post: {
    title: "Configuração do Vibe Frame",
    titleShort: "Vibe Frame",
    description:
      "Retorna as URLs de iframe das integrações solicitadas. O servidor lê os cookies de autenticação da sessão (credentials: include) e gera tokens de troca de curta duração para manter segredos fora das URLs.",
    container: {
      title: "Configuração do Vibe Frame",
      description: "Solicite URLs de iframe para uma ou mais integrações.",
    },
    fields: {
      leadId: {
        label: "ID do lead",
        description:
          "ID do lead visitante, vindo da página que incorpora o iframe. Como a origem é diferente, não dá para ler o ID dos cookies.",
      },
      authToken: {
        label: "Token de autenticação",
        description:
          "Token JWT da sessão da página que incorpora o iframe (para widgets que exigem autenticação)",
      },
      integrations: {
        label: "Integrações",
        description: "Lista de integrações a configurar",
      },
      integration: {
        label: "Integração",
        description: "Configuração de uma integração",
      },
      id: {
        label: "ID da integração",
        description: "Identificador único desta posição de integração",
        placeholder: "contact_POST",
      },
      endpoint: {
        label: "Endpoint",
        description:
          "Identificador alternativo do endpoint. Se omitido, usa o campo id.",
        placeholder: "contact_POST",
      },
      hasRendered: {
        label: "Já renderizada",
        description:
          "Defina como true se a integração já estiver montada. Assim, o servidor pode ignorá-la.",
      },
      theme: {
        label: "Tema",
        description: "Tema de cores do frame",
      },
      urlPathParams: {
        label: "Parâmetros do caminho da URL",
        description: "Parâmetros do caminho da URL em JSON",
        placeholder: '{"id":"123"}',
      },
      data: {
        label: "Dados",
        description: "Dados em JSON para preencher os campos",
        placeholder: "{}",
      },
      widgets: {
        label: "Widgets",
        description: "Mapa de IDs de integração para configurações de widgets",
      },
      widget: {
        label: "Widget",
        description: "Configuração do widget para uma integração",
      },
      frameId: {
        label: "ID do frame",
        description: "ID único do frame para comunicação pela ponte",
      },
      widgetUrl: {
        label: "URL do widget",
        description: "URL do atributo src do iframe com o token de troca",
      },
    },
    errors: {
      validation: {
        title: "Parâmetros inválidos",
        description: "Os parâmetros informados são inválidos.",
      },
      unauthorized: {
        title: "Acesso não autorizado",
        description: "Entre para continuar.",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Você não tem permissão.",
      },
      notFound: {
        title: "Endpoint não encontrado",
        description: "Um ou mais endpoints não existem.",
      },
      internal: {
        title: "Falha na configuração",
        description: "Ocorreu um erro ao montar a resposta de configuração.",
      },
      network: {
        title: "Erro de rede",
        description: "Ocorreu um erro de rede",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro desconhecido",
      },
      unsaved: {
        title: "Alterações não salvas",
        description: "Há alterações não salvas.",
      },
      conflict: {
        title: "Conflito",
        description: "Ocorreu um conflito",
      },
    },
    repository: {
      invalidUrlPathParams: "Formato inválido dos parâmetros do caminho da URL",
      invalidData: "Formato de dados inválido",
      endpointNotFound: "Endpoint não encontrado",
      configFailed: "Não foi possível montar a configuração do frame.",
      tokenMintFailed: "Não foi possível gerar o token de troca.",
      invalidAuthToken:
        "Token de autenticação rejeitado. Informe um token de sessão autenticada válido ou deixe o campo em branco.",
    },
    success: {
      configured: {
        title: "Configuração pronta",
        description: "As URLs de iframe foram geradas.",
      },
    },
  },
};
