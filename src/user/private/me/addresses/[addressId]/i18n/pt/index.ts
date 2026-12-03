import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Endereços do usuário",
  tag: "endereços",

  widget: {
    chooseAddress: "Escolha um endereço salvo",
    addressUnavailable: "Endereço indisponível",
    saveChanges: "Salvar alterações",
    reviewDeletion: "Revisar exclusão",
    confirmDeletion: "Remover {{label}} dos seus endereços salvos?",
    cancel: "Cancelar",
  },

  update: {
    title: "Editar endereço",
    titleShort: "Editar endereço",
    description: "Edite um endereço salvo",
    fields: {
      addressId: {
        label: "ID do endereço",
        description: "Endereço que você quer editar",
      },
      label: {
        label: "Nome do endereço",
        description: "Dê um nome a este endereço",
        placeholder: "Casa",
      },
      fullName: {
        label: "Nome completo",
        description: "Nome do contato",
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
      updated: "Atualizado",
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
        description: "Este endereço não pertence à sua conta",
      },
      notFound: {
        title: "Não encontrado",
        description: "Endereço não encontrado",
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
        detail: "Não foi possível atualizar o endereço: {{error}}",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro desconhecido",
      },
    },
    success: {
      title: "Endereço atualizado",
      description: "As alterações do endereço foram salvas",
    },
    widget: {
      updated: "Endereço atualizado.",
      backToAddresses: "Voltar aos endereços",
    },
  },

  delete: {
    title: "Excluir endereço",
    titleShort: "Excluir endereço",
    description: "Remova um endereço salvo da sua conta",
    fields: {
      addressId: {
        label: "ID do endereço",
        description: "Endereço que você quer excluir",
      },
    },
    response: {
      deleted: "Excluído",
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
        description: "Este endereço não pertence à sua conta",
      },
      notFound: {
        title: "Não encontrado",
        description: "Endereço não encontrado",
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
        detail: "Não foi possível excluir o endereço: {{error}}",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro desconhecido",
      },
    },
    success: {
      title: "Endereço excluído",
      description: "O endereço saiu da sua conta",
    },
    widget: {
      deleted: "Endereço excluído.",
      backToAddresses: "Voltar aos endereços",
    },
  },
};
