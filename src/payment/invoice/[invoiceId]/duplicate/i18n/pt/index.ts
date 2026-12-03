import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Faturamento",
  tags: {
    payment: "pagamento",
    invoice: "Fatura",
    ar: "Contas a receber",
  },
  post: {
    title: "Duplicar fatura",
    titleShort: "Duplicar fatura",
    description:
      "Crie um rascunho a partir de uma fatura existente. A cópia mantém todos os itens, o cliente, a empresa e a moeda e recebe um novo número e a data de hoje.",
    form: {
      title: "Duplicar fatura",
      description: "Crie um novo rascunho a partir desta fatura",
    },
    response: {
      success: "Fatura duplicada",
      message: "Mensagem de status",
      invoice: {
        title: "Nova fatura",
        subtitle: "Rascunho da fatura duplicada",
        id: "Fatura",
        companyId: "Empresa",
        customerId: "Cliente",
        invoiceSequenceNumber: "Número da fatura",
        currency: "Moeda",
        status: "Status",
        dueDate: "Vencimento",
        notes: "Observações",
        amount: "Valor",
        createdAt: "Criada em",
        updatedAt: "Atualizada em",
      },
    },
    errors: {
      unauthorized: {
        title: "Não autorizado",
        description: "É preciso entrar na conta",
      },
      validation: {
        title: "Erro de validação",
        description: "Parâmetros inválidos",
      },
      server: {
        title: "Erro no servidor",
        description: "Ocorreu um erro interno no servidor",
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
        description: "Fatura não encontrada",
      },
      conflict: {
        title: "Conflito",
        description: "Ocorreu um conflito",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Há alterações que ainda não foram salvas",
      },
    },
    success: {
      title: "Sucesso",
      description: "Fatura duplicada como novo rascunho",
    },
  },
  invoiceId: {
    label: "Fatura",
    description: "ID da fatura a duplicar",
    placeholder: "Informe o ID da fatura",
  },
  widget: {
    duplicate: "Duplicar",
    cancel: "Cancelar",
    loading: "Carregando fatura…",
    total: "Total",
    duplicateNote:
      "Você terá um novo rascunho com o mesmo cliente, a mesma moeda e os mesmos itens. A fatura recebe um número próprio na emissão.",
    back: "Voltar",
    submit: "Duplicar fatura",
    duplicated: "Fatura duplicada",
    invoiceNumber: "Nº da fatura",
    viewDuplicate: "Abrir a cópia",
  },
};
