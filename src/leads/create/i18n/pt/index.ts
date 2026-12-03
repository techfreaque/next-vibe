import { regionalCountryNames } from "next-vibe/core/i18n/core/regions";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Leads",
  tags: {
    leads: "Leads",
    create: "Criar",
  },

  enums: {
    leadSource: {
      website: "Site",
      socialMedia: "Redes sociais",
      emailCampaign: "Campanha de e-mail",
      referral: "Indicação",
      csvImport: "Importação de CSV",
    },
  },
  widget: {
    headerLeadCreated: "Lead criado",
    headerCreateLead: "Novo lead",
    subheaderFillDetails: "Preencha os dados abaixo",
    fallbackLeadName: "Lead",
    buttonCopyId: "Copiar ID",
    buttonViewLead: "Ver lead",
    buttonEditLead: "Editar lead",
    buttonBackToList: "Voltar à lista",
  },
  post: {
    title: "Criar lead",
    titleShort: "Novo lead",
    description: "Cadastra um novo lead no sistema",
    backButton: {
      label: "Voltar para leads",
    },
    submitButton: {
      label: "Criar lead",
      loadingText: "Criando lead…",
    },
    form: {
      title: "Cadastro de lead",
      description: "Informe os dados do lead para cadastrá-lo",
    },
    validation: {
      country: "Selecione um país.",
      language: "Selecione um idioma.",
      source: "Informe como esse lead chegou até você.",
    },
    contactInfo: {
      title: "Contato",
      description: "Principais dados de contato do lead",
    },
    email: {
      label: "E-mail",
      description: "Endereço de e-mail principal para falar com o lead",
      placeholder: "john@example.com",
    },
    businessName: {
      label: "Nome da empresa",
      description: "Nome da empresa ou do negócio",
      placeholder: "Example Corp",
    },
    phone: {
      label: "Telefone",
      description: "Telefone de contato com código do país",
      placeholder: "+1234567890",
    },
    website: {
      label: "Site",
      description: "URL do site da empresa",
      placeholder: "https://example.com",
    },
    locationPreferences: {
      title: "Localização e idioma",
      description: "Preferências de localização e idioma",
    },
    country: {
      label: "País",
      description: "Sede da empresa ou mercado-alvo",
      placeholder: "Selecione um país",
    },
    language: {
      label: "Idioma",
      description: "Idioma de preferência para contato",
      placeholder: "Selecione um idioma",
    },
    leadDetails: {
      title: "Origem e observações",
      description: "Outras informações sobre o lead",
    },
    source: {
      label: "Origem",
      description: "Como o lead chegou até você",
      placeholder: "Selecione a origem",
    },
    notes: {
      label: "Observações",
      description: "Observações ou comentários adicionais",
      placeholder: "Adicione outras informações…",
    },
    response: {
      title: "Lead cadastrado",
      description: "Dados do lead recém-cadastrado",
      summary: {
        title: "Resumo do lead",
        id: "ID do lead",
        businessName: "Nome da empresa",
        email: "Endereço de e-mail",
        status: "Status do lead",
      },
      contactDetails: {
        title: "Dados de contato",
        phone: "Número de telefone",
        website: "URL do site",
        country: "País",
        language: "Idioma",
      },
      trackingInfo: {
        title: "Dados de acompanhamento",
        source: "Origem do lead",
        emailsSent: "Total de e-mails",
        currentCampaignStage: "Etapa da campanha",
      },
      metadata: {
        title: "Metadados",
        notes: "Observações",
        createdAt: "Data de criação",
        updatedAt: "Última atualização",
      },
    },
    errors: {
      unauthorized: {
        title: "Não autorizado",
        description: "Entre na sua conta para criar leads",
      },
      validation: {
        title: "Erro de validação",
        description: "Os dados informados para o lead são inválidos",
      },
      server: {
        title: "Erro no servidor",
        description: "Ocorreu um erro interno no servidor ao criar o lead",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro desconhecido ao criar o lead",
      },
      network: {
        title: "Erro de rede",
        description: "Ocorreu um erro de rede ao criar o lead",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Você não tem permissão para criar leads",
      },
      notFound: {
        title: "Não encontrado",
        description:
          "O recurso necessário para criar o lead não foi encontrado",
      },
      conflict: {
        title: "Conflito",
        description: "O lead já existe ou houve um conflito de dados",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Há alterações não salvas no formulário do lead",
      },
    },
    success: {
      title: "Lead criado",
      description: "O lead foi cadastrado",
    },
  },
  email: {
    welcome: {
      subject: "Boas-vindas à {{companyName}}",
      title: "Boas-vindas à {{companyName}}, {{businessName}}!",
      preview: "Que bom ter você aqui. Veja como começar.",
      greeting: "Olá, {{businessName}}! Que bom ter você na {{companyName}}.",
      defaultName: "visitante",
      introduction:
        "Valeu pelo interesse. Já recebemos seus dados. Uma pessoa da equipe vai ler o que você enviou.",
      nextSteps: {
        title: "E agora?",
        step1Number: "1.",
        step1: "Comece a conversar na hora. Sem configuração nem cartão.",
        step2Number:
          "Ficou com alguma dúvida? Responda a este e-mail. Alguém da equipe vai ler.",
        step2: "Questions? Reply to this email. A human reads it.",
        step3Number: "3.",
        step3: "A gente responde assim que puder.",
      },
      cta: {
        getStarted: "Começar a conversar",
      },
      support:
        "Tem dúvidas? Responda a este e-mail ou escreva para {{supportEmail}}",
      error: {
        noEmail:
          "Informe um endereço de e-mail para enviar a mensagem de boas-vindas",
      },
    },
    admin: {
      newLead: {
        subject: "Novo lead: {{businessName}}",
        title: "Novo lead cadastrado",
        preview: "Veja os dados de {{businessName}} para fazer contato",
        message:
          "Um novo lead de {{businessName}} entrou no sistema e precisa de acompanhamento.",
        leadDetails: "Dados do lead",
        businessName: "Nome da empresa",
        email: "E-mail",
        phone: "Telefone",
        website: "Site",
        source: "Origem",
        status: "Status",
        notes: "Observações",
        notProvided: "Não informado",
        viewLead: "Ver dados do lead",
        viewAllLeads: "Ver todos os leads",
        error: {
          noData: "A notificação ao administrador exige os dados do lead",
        },
        defaultName: "Novo lead",
      },
    },
    error: {
      general: {
        internal_server_error: "Ocorreu um erro interno no servidor",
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
};
