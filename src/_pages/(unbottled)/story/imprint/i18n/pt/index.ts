import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Aviso legal (Impressum): {{appName}}",
    category: "Jurídico",
    description:
      "Aviso legal e identificação obrigatória do provedor do {{appName}}: operador, endereço na Alemanha, contato, direitos autorais e resolução de disputas.",
    imageAlt: "Aviso legal",
    keywords:
      "Impressum, aviso legal, identificação do provedor, informações jurídicas, aviso legal {{appName}}",
    ogTitle: "Aviso legal (Impressum): {{appName}}",
    ogDescription:
      "Aviso legal e identificação obrigatória do provedor do {{appName}}: operador, endereço na Alemanha, contato, direitos autorais e resolução de disputas.",
    twitterTitle: "Aviso legal (Impressum): {{appName}}",
    twitterDescription:
      "Aviso legal e identificação obrigatória do provedor do {{appName}}: operador, endereço na Alemanha, contato, direitos autorais e resolução de disputas.",
  },
  printAriaLabel: "Imprimir aviso legal",
  onThisPage: "Nesta página",
  printButton: "Imprimir",
  title: "Aviso legal",
  lastUpdated: "Última atualização: novembro de 2026",
  bindingVersionNotice:
    "Esta tradução serve apenas para informação. A versão juridicamente vinculante deste documento é a versão em alemão.",
  introduction:
    "Este aviso legal contém as informações exigidas por lei sobre o {{appName}}, conforme a legislação aplicável.",
  sections: {
    companyInfo: {
      title: "Provedor",
      description: "O {{appName}} é operado por:",
      vat: "Imposto sobre valor agregado (USt): nos termos do § 19 da lei alemã do IVA (UStG), não é cobrado imposto sobre valor agregado.",
    },
    responsiblePerson: {
      title: "Responsável pelo conteúdo",
      description: "Responsável pelo conteúdo deste site:",
    },
    contactInfo: {
      title: "Contato",
      description:
        "Como falar com a gente sobre assuntos jurídicos e comerciais.",
    },
    disclaimer: {
      title: "Isenção de responsabilidade",
      copyright: {
        title: "Direitos autorais",
        content:
          "Todo o conteúdo deste site é protegido por direitos autorais. Qualquer uso sem autorização é proibido.",
      },
      liability: {
        title: "Responsabilidade pelo conteúdo",
        content:
          "Não garantimos que as informações deste site sejam completas, corretas ou confiáveis.",
      },
      links: {
        title: "Responsabilidade por links",
        content:
          "Nosso site pode conter links para sites externos. Não somos responsáveis pelo conteúdo deles.",
      },
    },
    disputeResolution: {
      title: "Resolução de disputas",
      description:
        "Informações sobre como as disputas são tratadas e resolvidas.",
      content:
        "Não estamos dispostos nem somos obrigados a participar de procedimentos de resolução de disputas perante um órgão de conciliação de consumidores.",
    },
  },
  post: {
    title: "Aviso legal",
    description: "Endpoint do aviso legal",
    form: {
      title: "Configuração do aviso legal",
      description: "Configure os parâmetros do aviso legal",
    },
    response: {
      title: "Resposta",
      description: "Dados de resposta do aviso legal",
    },
    errors: {
      unauthorized: {
        title: "Não autorizado",
        description: "É preciso fazer login",
      },
      validation: {
        title: "Erro de validação",
        description: "Parâmetros da requisição inválidos",
      },
      server: {
        title: "Erro no servidor",
        description: "Erro interno no servidor",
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
        title: "Acesso proibido",
        description: "Acesso negado",
      },
      notFound: {
        title: "Não encontrado",
        description: "Recurso não encontrado",
      },
      conflict: {
        title: "Conflito",
        description: "Ocorreu um conflito de dados",
      },
    },
    success: {
      title: "Sucesso",
      description: "Operação concluída",
    },
  },
};
