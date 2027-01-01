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
    update: "Atualizar",
    management: "Gestão",
  },
  patch: {
    logo: {
      label: "Logotipo",
      description:
        "Aparece nas suas faturas, notas de crédito e orçamentos. PNG, JPG, WebP ou SVG.",
      remove: "Remover logotipo",
      removed: "O logotipo será removido ao salvar.",
      notReadable:
        "Não conseguimos ler este arquivo como imagem. Escolha PNG, JPG, WebP ou SVG.",
    },
    title: "Atualizar empresa",
    titleShort: "Atualizar empresa",
    description:
      "Nome, morada, números fiscais e logótipo da sua empresa. Podem alterá-los proprietários e administradores.",
    companyId: {
      label: "ID da empresa",
      description: "Empresa que você quer atualizar",
    },
    name: {
      label: "Nome da empresa",
      description: "Razão social da empresa",
      placeholder: "Acme GmbH",
    },
    type: {
      label: "Para quem você vende?",
      description: "Modelo de negócio",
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
      placeholder: "",
    },
    addressLine2: {
      label: "Complemento",
      description: "Sala, andar ou outros detalhes do endereço",
      placeholder: "",
    },
    postalCode: {
      label: "Código postal",
      description: "CEP ou código postal",
      placeholder: "",
    },
    city: {
      label: "Cidade",
      description: "Cidade ou município",
      placeholder: "",
    },
    region: {
      label: "Estado ou região",
      description: "Estado, província ou região (opcional)",
      placeholder: "",
    },
    country: {
      label: "País",
      description: "País de registro da empresa",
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
        description: "Confira o formulário e tente de novo",
      },
      unauthorized: {
        title: "Sessão não iniciada",
        description: "Entre para atualizar os dados da empresa",
      },
      forbidden: {
        title: "Acesso negado",
        description:
          "Você precisa ter o perfil de administrador ou proprietário para atualizar os dados da empresa",
      },
      conflict: {
        title: "Conflito",
        description: "Conflito de dados",
      },
      server: {
        title: "Erro no servidor",
        description: "Algo deu errado. Tente de novo.",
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
        title: "Empresa não encontrada",
        description: "Esta empresa não existe",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você tem alterações não salvas",
      },
    },
    success: {
      title: "Empresa atualizada",
      description: "Dados da empresa salvos",
    },
    response: {
      id: "ID da empresa",
      name: "Nome da empresa",
    },
    widget: {
      next: "As alterações em {{name}} foram salvas. Você pode conferir os dados ou criar uma fatura.",
      back: "Voltar",
      successLabel: "Empresa atualizada",
      viewCompany: "Ver empresa",
    },
  },
};
