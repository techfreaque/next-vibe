import { regionalCountryNames } from "next-vibe/core/i18n/core/regions";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Leads",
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
    emailJourneyVariant: {
      uncensoredConvert: "Conversão para IA sem censura",
      sideHustle: "Renda extra",
      quietRecommendation: "Recomendação discreta",
      signupNurture: "Acompanhamento pós-cadastro",
      retention: "Retenção",
      winback: "Reativação",
      newsletterMay2026: "Newsletter de maio de 2026",
      newsletterNov2026: "Newsletter de novembro de 2026",
    },
    emailCampaignStage: {
      notStarted: "Não iniciada",
      initial: "Primeiro contato",
      followup1: "Acompanhamento 1",
      followup2: "Acompanhamento 2",
      followup3: "Acompanhamento 3",
      nurture: "Relacionamento",
      reactivation: "Reativação",
    },
    leadStatus: {
      new: "Novo",
      pending: "Pendente",
      campaignRunning: "Campanha em andamento",
      websiteUser: "Usuário do site",
      newsletterSubscriber: "Inscrito na newsletter",
      inContact: "Em contato",
      signedUp: "Conta criada",
      subscriptionConfirmed: "Assinatura confirmada",
      unsubscribed: "Inscrição cancelada",
      bounced: "E-mail devolvido",
      invalid: "Inválido",
    },
    leadSource: {
      website: "Site",
      socialMedia: "Redes sociais",
      emailCampaign: "Campanha de e-mail",
      referral: "Indicação",
      csvImport: "Importação de CSV",
    },
  },
  tags: {
    campaigns: "Campanhas",
    leads: "Leads",
  },
  post: {
    title: "E-mail de teste",
    titleShort: "E-mail de teste",
    description: "Envia um e-mail de teste com dados de lead personalizados",
    form: {
      title: "Configuração do e-mail de teste",
      description: "Defina os dados do lead e as opções do envio de teste",
    },
    campaignType: {
      label: "Tipo de campanha",
      description: "Tipo de campanha de e-mail",
      placeholder: "Informe o tipo de campanha",
    },
    emailJourneyVariant: {
      label: "Variante da sequência de e-mails",
      description: "Variante da sequência de e-mails para o teste A/B",
      placeholder: "Selecione a variante da sequência",
    },
    emailCampaignStage: {
      label: "Etapa da campanha de e-mail",
      description: "Etapa atual da campanha de e-mail",
      placeholder: "Selecione a etapa da campanha",
    },
    testEmail: {
      label: "Endereço de e-mail de teste",
      description: "Endereço que deve receber o e-mail de teste",
      placeholder: "test@example.com",
    },
    leadData: {
      title: "Dados do lead",
      description: "Dados do lead usados para preencher o modelo de e-mail",
      businessName: {
        label: "Nome da empresa",
        description: "Nome da empresa",
        placeholder: "Acme Corporation",
      },
      contactName: {
        label: "Nome do contato",
        description: "Nome da pessoa de contato",
        placeholder: "John Doe",
      },
      website: {
        label: "Site",
        description: "URL do site da empresa",
        placeholder: "https://example.com",
      },
      country: {
        label: "País",
        description: "Código do país",
        placeholder: "GLOBAL",
      },
      language: {
        label: "Idioma",
        description: "Código do idioma de preferência",
        placeholder: "en",
      },
      status: {
        label: "Status",
        description: "Status do lead",
        placeholder: "NEW",
      },
      source: {
        label: "Origem",
        description: "Origem do lead",
        placeholder: "WEBSITE",
      },
      notes: {
        label: "Observações",
        description: "Observações adicionais sobre o lead",
        placeholder: "Insira outras observações",
      },
    },
    response: {
      title: "Resultado do e-mail de teste",
      description: "Resultado do envio do e-mail de teste",
      success: {
        content: "Sucesso",
      },
      messageId: {
        content: "ID da mensagem",
      },
      testEmail: {
        content: "E-mail de teste",
      },
      subject: {
        content: "Assunto do e-mail",
      },
      sentAt: {
        content: "Data e hora do envio",
      },
    },
    errors: {
      unauthorized: {
        title: "Não autorizado",
        description: "Autenticação obrigatória",
      },
      validation: {
        title: "Erro de validação",
        description: "Parâmetros da solicitação inválidos",
      },
      server: {
        title: "Erro no servidor",
        description: "Ocorreu um erro interno no servidor",
        detail: "Falha no envio de teste: {{error}}",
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
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Há alterações não salvas",
      },
      conflict: {
        title: "Conflito",
        description: "Houve um conflito de dados",
      },
      templateNotFound: {
        title:
          "Nenhum modelo para {{emailJourneyVariant}} / {{emailCampaignStage}}",
        description:
          "Nenhum modelo de e-mail corresponde aos parâmetros informados",
      },
      sendingFailed: {
        title: "Falha no envio para {{recipient}} ({{subject}}): {{error}}",
        description: "Não foi possível enviar o e-mail de teste",
      },
    },
    success: {
      title: "Sucesso",
      description: "E-mail de teste enviado",
    },
    selectionCriteria: "Critérios de seleção de SMTP",
    widget: {
      title: "Enviar e-mail de teste",
      send: "Enviar e-mail de teste",
      sending: "Enviando…",
      successMessage: "E-mail de teste enviado",
      sentTo: "Enviado para: ",
      subject: "Assunto: ",
      sentAt: "Enviado em: ",
      campaignConfig: "Configurações da campanha",
      sendAnother: "Enviar outro e-mail",
    },
  },
};
