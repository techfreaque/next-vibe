import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Orçamentos",
  tags: {
    payment: "pagamento",
    estimate: "Orçamento",
    ar: "Contas a receber",
  },
  post: {
    title: "Novo orçamento",
    titleShort: "Novo orçamento",
    description:
      "O que você oferece e por quanto. Fica como rascunho até ser enviado.",
    form: {
      title: "Novo orçamento",
      description: "Preencha os dados do orçamento.",
    },
    response: {
      success: "Orçamento criado",
      message: "Mensagem de status",
      estimate: {
        title: "Orçamento",
        subtitle: "Orçamento criado",
        id: "ID do orçamento",
        companyId: "ID da empresa",
        estimateNumber: "Número do orçamento",
        status: "Status",
        customerId: "ID do cliente",
        customerEmail: "E-mail do cliente",
        customerName: "Nome do cliente",
        currency: "Moeda",
        validUntil: "Válido até",
        title_field: "Título",
        notes: "Observações",
        terms: "Condições",
        subtotal: "Subtotal",
        taxAmount: "Valor do imposto",
        total: "Total",
        invoiceId: "ID da fatura",
        createdAt: "Criação",
        updatedAt: "Atualização",
      },
    },
    errors: {
      unauthorized: {
        title: "Acesso não autorizado",
        description: "Entre para continuar.",
      },
      validation: {
        title: "Erro de validação",
        description: "Os dados do orçamento são inválidos.",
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
        description:
          "Esta ação exige acesso de administrador ou contador da empresa.",
      },
      notFound: {
        title: "Não encontrado",
        description: "Empresa não encontrada",
      },
      conflict: {
        title: "Conflito",
        description: "Ocorreu um conflito",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Há alterações não salvas.",
      },
    },
    success: {
      title: "Sucesso",
      description: "O orçamento foi criado como rascunho.",
    },
    widget: {
      send: "Enviar ao cliente",
      more: "Observações e condições",
      linePlaceholder: "O que você oferece?",
      otherRate: "Outra alíquota",
      item: "Descrição",
      quantity: "Quantidade",
      price: "Preço unitário",
      vatRate: "IVA %",
      add: "Adicionar item",
      remove: "Remover item",
      empty: "Adicione os produtos ou serviços que você quer orçar.",
      summary: "Resumo",

      back: "Voltar",
      submit: "Salvar orçamento",
      viewButton: "Ver orçamento",
    },
  },
  companyId: {
    label: "ID da empresa",
    description: "Empresa que emite o orçamento",
    placeholder: "Informe o ID da empresa",
  },
  opportunityId: {
    label: "Oportunidade",
    description:
      "A oportunidade deste orçamento. Ela avança quando você envia e é ganha quando o cliente aceita.",
  },
  update: {
    title: "Editar orçamento",
    titleShort: "Editar",
    description:
      "Altere cliente, itens, preços e observações. Dá para fazer isso até enviar o orçamento.",
    linesDescription:
      "Todos os itens do orçamento. O que ficar de fora é removido.",
    success: "Orçamento salvo",
    submit: "Salvar orçamento",
    notFound: "Este orçamento não existe mais.",
    onlyDrafts:
      "Este orçamento já foi enviado. Duplique-o se quiser mudar algo.",
  },
  partnerId: {
    label: "Cliente",
    description: "Escolha o cliente nos seus contatos. Nome e e-mail vêm dele.",
  },
  customerId: {
    label: "ID do cliente",
    description: "UUID do cliente (opcional)",
    placeholder: "Informe o ID do cliente",
  },
  customerEmail: {
    label: "E-mail do cliente",
    description: "Endereço de e-mail do cliente",
    placeholder: "customer@example.com",
  },
  customerName: {
    label: "Nome do cliente",
    description: "Nome do cliente",
    placeholder: "Informe o nome do cliente",
  },
  currency: {
    code: "{{code}}",
    label: "Moeda",
    description: "Moeda do orçamento",
    placeholder: "Moeda da empresa",
  },
  validUntil: {
    label: "Válido até",
    description: "Data até a qual vale o orçamento",
    placeholder: "Selecione a data de validade",
  },
  title: {
    label: "Título",
    description: "Título curto do orçamento",
    placeholder: "Ex.: Orçamento para reformulação do site",
  },
  notes: {
    label: "Observações",
    description: "Observações opcionais que aparecem no orçamento",
    placeholder: "Ex.: Preços válidos por 30 dias",
  },
  terms: {
    label: "Condições",
    description: "Condições de pagamento ou entrega",
    placeholder: "Ex.: 50% na entrada e 50% na entrega",
  },
  lines: {
    label: "Itens",
    description: "Itens incluídos neste orçamento",
  },
};
