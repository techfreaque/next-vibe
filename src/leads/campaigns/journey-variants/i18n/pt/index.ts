import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Variantes da sequência de e-mails",
  description: "Gerencia o cadastro de variantes da sequência de e-mails",
  enums: {
    campaignType: {
      leadCampaign: "Campanha para leads",
      newsletter: "Newsletter",
      signupNurture: "Acompanhamento pós-cadastro",
      retention: "Retenção",
      winback: "Reativação",
      transactional: "Transacional",
      notification: "Notificação",
      system: "Sistema",
    },
  },
  get: {
    title: "Variantes da sequência de e-mails",
    titleShort: "Variantes da sequência",
    description: "Lista todas as variantes de sequência de e-mails cadastradas",
    response: {
      id: "ID",
      variantKey: "Chave da variante",
      displayName: "Nome de exibição",
      description: "Descrição",
      weight: "Peso",
      active: "Ativa",
      campaignType: "Tipo de campanha",
      sourceFilePath: "Caminho do arquivo-fonte",
      senderName: "Nome do remetente",
      companyName: "Nome da empresa",
      companyEmail: "E-mail da empresa",
      checkErrors: "Erros de verificação",
      createdAt: "Criado em",
      updatedAt: "Última atualização",
      items: "Variantes",
      total: "Total de variantes",
    },
    errors: {
      unauthorized: {
        title: "Não autorizado",
        description: "Acesso exclusivo para administradores",
      },
      forbidden: { title: "Acesso negado", description: "Sem permissão" },
      server: {
        title: "Erro no servidor",
        description: "Não foi possível carregar as variantes da sequência",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro desconhecido",
      },
      validation: {
        title: "Erro de validação",
        description: "Parâmetros da solicitação inválidos",
      },
      notFound: { title: "Não encontrado", description: "Não encontrado" },
      conflict: { title: "Conflito", description: "Conflito" },
      network: { title: "Erro de rede", description: "Erro de rede" },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Alterações não salvas",
      },
    },
    success: {
      title: "Variantes carregadas",
      description: "As variantes da sequência foram carregadas",
    },
  },
  post: {
    title: "Cadastrar variante da sequência",
    titleShort: "Nova variante",
    description: "Cadastra uma variante da sequência de e-mails",
    fields: {
      variantKey: {
        label: "Chave da variante",
        description:
          "Identificador único, como MY_VARIANT. Deve corresponder a uma chave do enum EmailJourneyVariant.",
      },
      displayName: {
        label: "Nome de exibição",
        description: "Nome da variante exibido na interface",
      },
      description: {
        label: "Descrição",
        description: "Descreva o objetivo desta sequência",
      },
      weight: {
        label: "Peso",
        description:
          "Peso no teste A/B (1 a 100). Vale só para campanhas com leads frios.",
      },
      campaignType: {
        label: "Tipo de campanha",
        description: "Tipo de campanha que usa esta variante (opcional)",
      },
      sourceFilePath: {
        label: "Caminho do arquivo-fonte",
        description:
          "Caminho relativo do arquivo .email.tsx, como journeys/my-variant.email",
      },
      senderName: {
        label: "Nome do remetente",
        description:
          "Nome que aparece como remetente no e-mail, como Alex da Unbottled",
      },
      companyName: {
        label: "Nome da empresa",
        description:
          "Nome da empresa que aparece no modelo ou no rodapé do e-mail",
      },
      companyEmail: {
        label: "E-mail da empresa",
        description:
          "E-mail de contato da empresa que aparece no modelo ou no rodapé do e-mail",
      },
    },
    errors: {
      unauthorized: {
        title: "Não autorizado",
        description: "Acesso exclusivo para administradores",
      },
      forbidden: { title: "Acesso negado", description: "Sem permissão" },
      server: {
        title: "Erro no servidor",
        description: "Não foi possível cadastrar a variante da sequência",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro desconhecido",
      },
      validation: {
        title: "Erro de validação",
        description: "Chave ou dados da variante inválidos",
      },
      notFound: {
        title: "Não encontrado",
        description: "A chave da variante não consta no enum",
      },
      conflict: {
        title: "Conflito",
        description: "A chave da variante já está cadastrada",
      },
      network: { title: "Erro de rede", description: "Erro de rede" },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Alterações não salvas",
      },
    },
    success: {
      title: "Variante cadastrada",
      description: "A variante da sequência foi cadastrada",
    },
  },
  patch: {
    title: "Atualizar variante da sequência",
    titleShort: "Editar variante",
    description: "Atualiza uma variante da sequência de e-mails já cadastrada",
    fields: {
      id: {
        label: "ID da variante",
        description: "ID da variante que você quer atualizar",
      },
      active: {
        label: "Ativa",
        description: "Ative ou desative esta variante",
      },
      weight: {
        label: "Peso",
        description: "Peso no teste A/B (1 a 100)",
      },
      displayName: {
        label: "Nome de exibição",
        description: "Nome da variante exibido na interface",
      },
      description: {
        label: "Descrição",
        description: "Descreva o objetivo desta sequência",
      },
      senderName: {
        label: "Nome do remetente",
        description: "Nome que aparece como remetente no e-mail",
      },
      companyName: {
        label: "Nome da empresa",
        description:
          "Nome da empresa que aparece no modelo ou no rodapé do e-mail",
      },
      companyEmail: {
        label: "E-mail da empresa",
        description:
          "E-mail de contato da empresa que aparece no modelo ou no rodapé do e-mail",
      },
    },
    errors: {
      unauthorized: {
        title: "Não autorizado",
        description: "Acesso exclusivo para administradores",
      },
      forbidden: { title: "Acesso negado", description: "Sem permissão" },
      server: {
        title: "Erro no servidor",
        description: "Não foi possível atualizar a variante da sequência",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro desconhecido",
      },
      validation: {
        title: "Erro de validação",
        description: "Dados inválidos para atualização",
      },
      notFound: {
        title: "Não encontrado",
        description: "Variante não encontrada",
      },
      conflict: { title: "Conflito", description: "Conflito" },
      network: { title: "Erro de rede", description: "Erro de rede" },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Alterações não salvas",
      },
    },
    success: {
      title: "Variante atualizada",
      description: "A variante da sequência foi atualizada",
    },
  },
  widget: {
    title: "Variantes da sequência de e-mails",
    refresh: "Atualizar",
    register: "Cadastrar variante",
    noVariants: "Nenhuma variante cadastrada",
    activeLabel: "Ativa",
    inactiveLabel: "Inativa",
    weightLabel: "Peso",
    campaignTypeLabel: "Tipo de campanha",
    sourceFileLabel: "Arquivo-fonte",
    toggleActivate: "Ativar",
    toggleDeactivate: "Desativar",
    checkErrorsLabel: "Erros de verificação:",
    unsavedChanges: "alterações não salvas",
    saving: "Salvando…",
    saveChanges: "Salvar alterações",
  },
};
