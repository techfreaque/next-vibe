import { translations as companyTranslations } from "@/companies/i18n/pt";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    companyType: companyTranslations.enums.companyType,
    companyMemberRole: {
      owner: "Proprietário",
      admin: "Administrador",
      member: "Membro",
      accountant: "Contador",
      viewer: "Leitor",
    },
  },
  tags: {
    companies: "Empresas",
    create: "Criar",
  },
  post: {
    title: "Cadastrar empresa",
    titleShort: "Nova empresa",
    description:
      "Cadastre uma empresa. Você assume o perfil de proprietário automaticamente.",
    name: {
      label: "Nome da empresa",
      description: "Razão social da empresa",
      placeholder: "Acme GmbH",
    },
    type: {
      label: "Para quem você vende?",
      description: "Modelo de negócio (B2B, B2C ou pessoa física)",
      placeholder: "Selecione o tipo",
    },
    vatNumber: {
      label: "Número de IVA",
      description: "Número de identificação para fins de IVA",
      placeholder: "DE123456789",
    },
    sections: {
      additional: "Outros dados da empresa",
      identity: "Dados legais e fiscais",
      address: "Endereço comercial",
      contact: "Dados de contato",
    },
    taxId: {
      label: "Identificação fiscal",
      description:
        "Número de identificação fiscal nacional (ex.: Steuernummer, DIC)",
      placeholder: "123/456/78901",
    },
    registrationNumber: {
      label: "Número de registro",
      description:
        "Número do registro comercial ou ID da empresa (ex.: HRB, ICO)",
      placeholder: "HRB 12345",
    },
    fiscalYearStart: {
      label: "Início do exercício fiscal",
      description: "Primeiro mês do exercício contábil",
      placeholder: "Janeiro",
    },
    addressLine1: {
      label: "Rua e número",
      description: "Nome da rua e número do imóvel",
      placeholder: "Rua Principal, 12",
    },
    addressLine2: {
      label: "Complemento",
      description: "Sala, andar ou outros detalhes do endereço",
      placeholder: "Sala 4B",
    },
    postalCode: {
      label: "Código postal",
      description: "CEP ou código postal",
      placeholder: "10115",
    },
    city: {
      label: "Cidade",
      description: "Cidade ou município",
      placeholder: "Berlim",
    },
    region: {
      label: "Estado ou região",
      description: "Estado, província ou região (opcional)",
      placeholder: "Baviera",
    },
    country: {
      label: "País",
      description: "País onde a empresa está registrada",
      placeholder: "Selecione o país",
    },
    currency: {
      label: "Moeda padrão",
      description: "Moeda principal usada nas faturas",
      placeholder: "EUR",
    },
    email: {
      label: "E-mail da empresa",
      description: "E-mail comercial principal",
      placeholder: "contact@company.com",
    },
    phone: {
      label: "Telefone da empresa",
      description: "Telefone comercial principal",
      placeholder: "+43 1 234 5678",
    },
    website: {
      label: "Site",
      description: "URL do site da empresa",
      placeholder: "https://company.com",
    },
    errors: {
      validation: {
        title: "Erro de validação",
        description: "Confira os campos do formulário e tente de novo",
      },
      unauthorized: {
        title: "Sessão não iniciada",
        description: "Entre para cadastrar uma empresa",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Você não tem permissão para cadastrar uma empresa",
      },
      conflict: {
        title: "Empresa já cadastrada",
        description: "Já existe uma empresa com esse nome",
      },
      server: {
        title: "Erro no servidor",
        description: "A solicitação falhou. Tente de novo.",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro inesperado",
      },
      network: {
        title: "Erro de rede",
        description: "Confira sua conexão e tente de novo",
      },
      notFound: {
        title: "Não encontrado",
        description: "Recurso não encontrado",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você tem alterações não salvas",
      },
    },
    success: {
      title: "Empresa cadastrada",
      description:
        "Sua empresa já está cadastrada. Adicione membros para começar.",
    },
    response: {
      id: "ID da empresa",
      name: "Nome da empresa",
    },
    widget: {
      next: "{{name}} foi salva. Prepare a contabilidade para registrar quanto há no banco e emitir faturas.",
      setupAccounting: "Configurar contabilidade",
      viewCompany: "Ver empresa",
      back: "Voltar à lista",
    },
  },
};
