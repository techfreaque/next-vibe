import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Endereços do usuário",
  tag: "endereços",

  list: {
    title: "Endereços de cobrança",
    titleShort: "Meus endereços",
    description: "Consulte seus endereços salvos",
    response: {
      addresses: "Endereços",
    },
    widget: {
      back: "Voltar",
      addAddress: "Adicionar endereço",
      edit: "Editar",
      delete: "Excluir",
      billing: "Cobrança",
      delivery: "Entrega",
      empty: "Nenhum endereço salvo",
      emptyHint: "Salve um endereço para evitar digitar tudo na hora de pagar.",
      emptyCta: "Adicionar meu primeiro endereço",
      loading: "Carregando endereços…",
    },
    errors: {
      validation: {
        title: "Erro de validação",
        description: "Solicitação inválida",
      },
      unauthorized: {
        title: "Acesso não autorizado",
        description: "Entre na sua conta",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Você não tem permissão para acessar",
      },
      notFound: {
        title: "Não encontrado",
        description: "Nenhum endereço encontrado",
      },
      conflict: { title: "Conflito", description: "Conflito de dados" },
      network: {
        title: "Erro de rede",
        description: "Ocorreu um erro de rede",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Há alterações não salvas",
      },
      internal: {
        title: "Erro no servidor",
        description: "Erro interno do servidor",
        detail: "Não foi possível carregar seus endereços: {{error}}",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro desconhecido",
      },
    },
    success: { title: "Sucesso", description: "Endereços carregados" },
  },

  create: {
    title: "Adicionar endereço",
    titleShort: "Adicionar endereço",
    description: "Salve um novo endereço na sua conta",
    fields: {
      label: {
        label: "Nome do endereço",
        description: "Dê um nome a este endereço, como Casa ou Trabalho",
        placeholder: "Casa",
      },
      fullName: {
        label: "Nome completo",
        description: "Nome do contato neste endereço",
        placeholder: "Jane Doe",
      },
      company: {
        label: "Empresa",
        description: "Nome da empresa (opcional)",
        placeholder: "Acme Corp",
      },
      phone: {
        label: "Telefone",
        description: "Telefone do contato",
        placeholder: "+1 555 000 0000",
      },
      vatNumber: {
        label: "Número de IVA",
        description: "Número de registro do IVA na União Europeia",
        placeholder: "DE123456789",
      },
      taxId: {
        label: "Identificação fiscal",
        description: "Número de identificação fiscal nacional",
        placeholder: "123-45-6789",
      },
      addressLine1: {
        label: "Endereço",
        description: "Rua e número",
        placeholder: "123 Main St",
      },
      addressLine2: {
        label: "Complemento",
        description: "Apartamento, sala ou unidade (opcional)",
        placeholder: "Sala 4B",
      },
      city: { label: "Cidade", description: "Cidade", placeholder: "Berlim" },
      region: {
        label: "Estado ou região",
        description: "Estado ou região (opcional)",
        placeholder: "Baviera",
      },
      postalCode: {
        label: "CEP ou código postal",
        description: "CEP ou código postal",
        placeholder: "10115",
      },
      country: {
        label: "País",
        description: "Código do país no formato ISO 3166-1 alfa-2",
        placeholder: "DE",
      },
      isDefaultBilling: {
        label: "Cobrança padrão",
        description: "Usar como endereço padrão de cobrança",
      },
      isDefaultDelivery: {
        label: "Entrega padrão",
        description: "Usar como endereço padrão de entrega",
      },
    },
    response: {
      id: "ID do endereço",
      label: "Nome do endereço",
    },
    errors: {
      validation: {
        title: "Erro de validação",
        description: "Confira os campos obrigatórios",
      },
      unauthorized: {
        title: "Acesso não autorizado",
        description: "Entre na sua conta",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Você não tem permissão para acessar",
      },
      notFound: {
        title: "Não encontrado",
        description: "Usuário não encontrado",
      },
      conflict: { title: "Conflito", description: "Conflito de dados" },
      network: {
        title: "Erro de rede",
        description: "Ocorreu um erro de rede",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Há alterações não salvas",
      },
      internal: {
        title: "Erro no servidor",
        description: "Erro interno do servidor",
        detail: "Não foi possível salvar o endereço: {{error}}",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro desconhecido",
      },
    },
    success: {
      title: "Endereço salvo",
      description: "O endereço já está disponível na sua conta",
    },
    widget: {
      saved: "Endereço salvo.",
      backToAddresses: "Voltar aos endereços",
    },
  },
};
