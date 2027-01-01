import { regionalCountryNames } from "next-vibe/core/i18n/core/regions";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Usuários",
  tags: {
    create: "Criar",
    admin: "Admin",
  },
  post: {
    title: "Criar usuário",
    titleShort: "Criar usuário",
    description: "Crie uma nova conta de usuário",
    form: {
      title: "Formulário de criação de usuário",
      description: "Preencha os dados para criar um novo usuário",
    },
    email: {
      label: "Endereço de e-mail",
      description: "E-mail do usuário para acesso e comunicação",
    },
    password: {
      label: "Senha",
      description:
        "Pelo menos 8 caracteres. Deixe vazio e enviamos um e-mail com o link para criar a senha.",
    },
    privateName: {
      label: "Nome privado",
      description:
        "Nome civil completo do usuário (visível apenas para admins)",
    },
    publicName: {
      label: "Nome público",
      description: "Nome de exibição do usuário (visível para todos)",
    },
    firstName: {
      label: "Nome",
      description: "Primeiro nome do usuário",
    },
    lastName: {
      label: "Sobrenome",
      description: "Sobrenome do usuário",
    },
    company: {
      label: "Empresa",
      description: "Empresa ou organização do usuário",
    },
    phone: {
      label: "Telefone",
      description: "Número de telefone para contato",
    },
    preferredContactMethod: {
      label: "Canal de contato preferido",
      description: "Como o usuário prefere ser contatado",
    },
    roles: {
      label: "Perfis do usuário",
      placeholder: "Atribuir perfis",
      description: "Atribua perfis de acesso ao usuário",
    },
    imageUrl: {
      label: "URL da foto de perfil",
      description: "Endereço da imagem de perfil do usuário",
    },
    bio: {
      label: "Biografia",
      description: "Breve descrição sobre o usuário",
    },
    website: {
      label: "Site",
      description: "Site pessoal ou da empresa do usuário",
    },
    jobTitle: {
      label: "Cargo",
      description: "Cargo ou função do usuário",
    },
    emailVerified: {
      label: "E-mail verificado",
      description: "Indica se o e-mail do usuário está verificado",
    },
    isActive: {
      label: "Status ativo",
      description: "Indica se a conta do usuário está ativa",
    },
    leadId: {
      label: "ID do lead",
      description: "Identificador do lead associado",
    },
    country: {
      label: "País",
      placeholder: "Escolha um país",
      description: "País de residência do usuário",
    },
    language: {
      label: "Idioma",
      placeholder: "Escolha um idioma",
      description: "Idioma preferido do usuário",
    },
    response: {
      title: "Usuário criado",
      description: "Detalhes do usuário recém-criado",
      id: {
        content: "ID do usuário",
      },
      leadId: {
        content: "ID do lead associado",
      },
      country: {
        label: "País",
        description: "País de residência do usuário",
      },
      language: {
        label: "Idioma",
        description: "Idioma preferido do usuário",
      },
      email: {
        content: "Endereço de e-mail",
      },
      privateName: {
        content: "Nome privado",
      },
      publicName: {
        content: "Nome público",
      },
      firstName: {
        content: "Nome",
      },
      lastName: {
        content: "Sobrenome",
      },
      company: {
        content: "Empresa",
      },
      phone: {
        content: "Telefone",
      },
      preferredContactMethod: {
        content: "Canal de contato preferido",
      },
      imageUrl: {
        content: "Foto de perfil",
      },
      bio: {
        content: "Biografia",
      },
      website: {
        content: "Site",
      },
      jobTitle: {
        content: "Cargo",
      },
      emailVerified: {
        content: "E-mail verificado",
      },
      isActive: {
        content: "Status ativo",
      },
      stripeCustomerId: {
        content: "ID do cliente no Stripe",
      },
      userRoles: {
        content: "Perfis do usuário",
        id: {
          content: "ID do perfil",
        },
        role: {
          content: "Perfil",
        },
      },
      createdAt: {
        content: "Criado em",
      },
      updatedAt: {
        content: "Atualizado em",
      },
    },
    errors: {
      unauthorized: {
        title: "Acesso não autorizado",
        description: "Você precisa entrar para criar usuários",
      },
      validation: {
        title: "Falha na validação",
        description: "Verifique os dados do formulário e tente novamente",
      },
      server: {
        title: "Erro no servidor",
        description: "Não foi possível criar o usuário por um erro no servidor",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro inesperado ao criar o usuário",
      },
      network: {
        title: "Erro de rede",
        description: "Falha de conexão ao criar o usuário",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Você não tem permissão para criar usuários",
      },
      notFound: {
        title: "Recurso não encontrado",
        description:
          "Recurso necessário para criar o usuário não foi encontrado",
      },
      conflict: {
        title: "Usuário já existe",
        description: "Já existe um usuário com este e-mail",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você tem alterações não salvas que serão perdidas",
      },
      internal: {
        title: "Erro interno: {{details}}",
        description: "Ocorreu um erro interno ao criar o usuário",
      },
    },
    sms: {
      errors: {
        welcome_failed: {
          title: "Falha no SMS de boas-vindas",
          description:
            "Não foi possível enviar o SMS de boas-vindas ao usuário",
        },
        verification_failed: {
          title: "Falha no SMS de verificação",
          description:
            "Não foi possível enviar o SMS de verificação ao usuário",
        },
      },
    },
    success: {
      title: "Usuário criado com sucesso",
      description: "A nova conta de usuário foi criada",
      message: {
        content: "Usuário criado com sucesso",
      },
      created: {
        content: "Criado",
      },
    },
  },
  widget: {
    headerCreated: "Usuário criado",
    headerCreate: "Novo usuário",
    headerSubtitle:
      "Adicione uma conta de administrador ou cliente. Ela já pode entrar na hora.",
    activeBadge: "Ativo",
    verifiedBadge: "Verificado",
    copiedTooltip: "Copiado!",
    copyUserIdTooltip: "Copiar ID do usuário",
    copyIdButton: "Copiar ID",
    copiedButton: "Copiado!",
    viewUserButton: "Ver usuário",
    fullProfileButton: "Perfil completo",
    creditHistoryButton: "Histórico de créditos",
    createAnotherButton: "Criar outro usuário",
    createdPrefix: "Criado em",
    createButton: "Criar usuário",
    sections: {
      signIn: "Acesso",
      profile: "Perfil",
      access: "Permissões",
    },
  },
  email: {
    users: {
      welcome: {
        greeting: "Boas-vindas à nossa plataforma, {{firstName}}!",
        preview: "Sua conta foi criada com sucesso",
        subject: "Boas-vindas à {{companyName}}: sua conta está pronta!",
        introduction:
          "Olá {{firstName}}, que bom ter você por aqui! Sua conta foi criada e todos os recursos já estão liberados para uso.",
        accountDetails: "Dados da conta",
        email: "E-mail",
        name: "Nome",
        publicName: "Nome de exibição",
        company: "Empresa",
        phone: "Telefone",
        nextSteps: "Próximos passos",
        loginButton: "Entrar na sua conta",
        support:
          "Se tiver qualquer dúvida, nosso suporte está à disposição. Fale com a gente quando precisar.",
      },
      admin: {
        newUser: "Novo usuário criado",
        preview: "O novo usuário {{firstName}} {{lastName}} foi criado",
        subject: "Nova conta de usuário criada: {{firstName}} {{lastName}}",
        notification:
          "Uma nova conta de usuário foi criada no sistema. Veja os detalhes:",
        userDetails: "Dados do usuário",
        viewUser: "Ver perfil do usuário",
      },
      errors: {
        missing_data:
          "Faltam dados obrigatórios do usuário para o modelo de e-mail",
      },
      error: {
        general: {
          internal_server_error: "Ocorreu um erro interno no servidor",
        },
      },
      labels: {
        id: "ID:",
        email: "E-mail:",
        name: "Nome:",
        privateName: "Nome completo:",
        publicName: "Nome de exibição:",
        company: "Empresa:",
        created: "Criado em:",
        leadId: "ID do lead:",
      },
    },
  },
  sms: {
    welcome: {
      message:
        "Boas-vindas, {{firstName}}! Sua conta foi criada com sucesso. Acesse em {{appUrl}}",
    },
    verification: {
      message:
        "{{firstName}}, seu código de verificação é: {{code}}. Use o código em até 10 minutos.",
    },
    errors: {
      welcome_failed: {
        title: "Falha no SMS de boas-vindas",
        description: "Não foi possível enviar o SMS de boas-vindas ao usuário",
      },
      verification_failed: {
        title: "Falha no SMS de verificação",
        description: "Não foi possível enviar o SMS de verificação ao usuário",
      },
    },
  },
  countries: {
    ...regionalCountryNames("pt"),
    global: "Global",
    de: "Alemanha",
    pl: "Polônia",
    fr: "França",
    us: "Estados Unidos",
  },
  languages: {
    it: "Italiano",
    es: "Espanhol",
    sk: "Eslovaco",
    hi: "Hindi",
    pt: "Português",
    id: "Indonésio",
    en: "Inglês",
    de: "Alemão",
    pl: "Polonês",
    fr: "Francês",
  },
  enums: {
    userRole: {
      public: "Público",
      customer: "Cliente",
      partnerAdmin: "Admin parceiro",
      partnerEmployee: "Colaborador parceiro",
      admin: "Admin",
      cliOff: "CLI desativado",
      cliAuthBypass: "Dispensa de auth no CLI",
      aiToolOff: "Ferramenta de IA desativada",
      aiAsksFirst: "A IA pergunta primeiro",
      webOff: "Web desativada",
      mcpOff: "MCP desativado",
      mcpVisible: "Visível no MCP",
      productionOff: "Produção desativada",
      skillOff: "Skill desativada",
    },
  },
  invite: {
    name: "Sua conta está pronta",
    subject: "Sua conta em {{appName}}",
    preview: "Crie sua senha e entre",
    title: "Sua conta está pronta",
    greeting: "Oi, {{name}}!",
    body: "Um administrador criou uma conta para você em {{appName}}. Você entra com este e-mail: {{email}}. Crie sua senha primeiro.",
    button: "Criar senha",
    expiry:
      'O link funciona por {{hours}} horas. Depois, abra {{loginUrl}} e escolha "Esqueceu a senha?". Você recebe um novo link.',
  },
};
