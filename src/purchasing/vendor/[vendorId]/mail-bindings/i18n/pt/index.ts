import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    purchasing: "compras",
    mailBindings: "faturas por e-mail",
  },
  list: {
    title: "Remetentes de faturas",
    titleShort: "Remetentes",
    description:
      "Quais remetentes enviam as faturas deste fornecedor e em qual conta elas são lançadas.",
    success: {
      title: "Remetentes carregados",
      description: "A lista está atualizada.",
    },
  },
  add: {
    title: "Adicionar remetente",
    titleShort: "Novo remetente",
    description:
      "Diga quais faturas recebidas por e-mail são deste fornecedor e onde lançá-las.",
    success: {
      title: "Remetente salvo",
      description:
        "A próxima leitura da caixa pega as faturas deste remetente.",
    },
  },
  edit: {
    title: "Editar remetente",
    titleShort: "Editar",
    description:
      "Mude o remetente, a conta de lançamento ou como os rascunhos são criados.",
    success: {
      title: "Remetente atualizado",
      description: "A próxima leitura da caixa usa as novas configurações.",
    },
  },
  remove: {
    title: "Remover remetente",
    titleShort: "Remover",
    description:
      "Parar de ler as faturas deste remetente para este fornecedor.",
    consequence:
      "Os rascunhos já criados ficam. Novos e-mails deste remetente deixam de ser lidos para este fornecedor.",
    success: {
      title: "Remetente removido",
      description:
        "Novos e-mails deste remetente são ignorados para este fornecedor.",
    },
  },
  fields: {
    vendorId: {
      label: "Fornecedor",
      description: "O fornecedor cujas faturas chegam por e-mail.",
    },
    bindingId: {
      label: "Remetente",
      description: "O remetente que você vai alterar.",
    },
    sender: {
      label: "Endereço do remetente",
      description:
        "O endereço de onde vêm as faturas. Em e-mails encaminhados, o seu próprio endereço de encaminhamento.",
      placeholder: "faturas@fornecedor.example",
    },
    recipient: {
      label: "Chega em",
      description:
        "Só contam e-mails enviados para este endereço. Vazio significa qualquer endereço da caixa.",
      placeholder: "faturas@suaempresa.example",
    },
    debitAccountId: {
      label: "Lançar na conta",
      description:
        "A conta de despesa destas faturas ou, para recargas, a conta de saldo pré-pago.",
      placeholder: "Escolha uma conta",
    },
    nativeCurrency: {
      label: "Moeda da fatura",
      description:
        "Moeda do fornecedor quando o documento não informa. Vazio significa ler do documento.",
      placeholder: "Do documento",
    },
    costDocument: {
      label: "Tipo de documento",
      description:
        "Recibos de recarga somam ao saldo pré-pago, despesas do fornecedor vão para custo. O cálculo de custos de fornecedores precisa disso.",
      placeholder: "Não definido",
    },
    autoDraft: {
      label: "Criar rascunhos automaticamente",
      description:
        "As execuções agendadas salvam faturas completas como rascunho. Exige o endereço de chegada, o remetente original e o início do assunto.",
    },
    providerSender: {
      label: "Remetente original",
      description:
        "Em e-mails encaminhados: o endereço do próprio fornecedor dentro da mensagem encaminhada.",
      placeholder: "recibos@fornecedor.example",
    },
    providerSubjectPrefix: {
      label: "Assunto começa com",
      description:
        "Só viram rascunho automático os e-mails cujo assunto original começa assim.",
      placeholder: "Seu recibo de",
    },
    allowAiReview: {
      label: "Permitir revisão assistida",
      description:
        "Documentos incompletos podem ir para revisão assistida em vez de esperar por você.",
    },
    isActive: {
      label: "Ativo",
      description: "Remetentes inativos ficam salvos, mas não são lidos.",
    },
    bindings: {
      label: "Remetentes",
    },
    binding: {
      label: "Remetente",
    },
    vendorName: {
      label: "Fornecedor",
    },
    companyId: {
      label: "Empresa",
    },
    canWrite: {
      label: "Pode editar",
    },
    accounts: {
      label: "Contas para lançamento",
    },
  },
  enums: {
    costDocument: {
      prepaidFunding: "Recarga pré-paga",
      supplierExpense: "Despesa de fornecedor",
    },
  },
  widget: {
    matchingSection: "Identificação de e-mails",
    bookingSection: "Contabilização",
    chooseAccount: "Escolher conta",
    panelTitle: "Faturas por e-mail",
    panelHint:
      "Os e-mails destes remetentes são lidos da caixa de faturas e salvos como rascunho para este fornecedor.",
    empty:
      "Nenhum remetente ainda. Adicione o endereço de onde este fornecedor envia as faturas.",
    add: "Adicionar remetente",
    edit: "Editar",
    remove: "Remover",
    active: "Ativo",
    inactive: "Inativo",
    anyRecipient: "Qualquer endereço",
    automatic: "Rascunho automático",
    reviewFirst: "Revisar antes",
    back: "Voltar",
    cancel: "Cancelar",
    save: "Salvar remetente",
    saveChanges: "Salvar alterações",
    loading: "Carregando remetentes",
    loadFailed: "Não foi possível carregar os remetentes",
    retry: "Tentar de novo",
    account: "Conta",
    arrivesAt: "Chega em",
    mode: "Rascunhos",
  },
  errors: {
    validation: {
      title: "Confira o remetente",
      description: "Algum campo está faltando ou é inválido.",
    },
    network: {
      title: "Problema de conexão",
      description: "O servidor não respondeu. Tente de novo.",
    },
    unauthorized: {
      title: "Login necessário",
      description: "Entre para gerenciar remetentes.",
    },
    forbidden: {
      title: "Sem acesso",
      description: "Você precisa poder gerenciar os documentos desta empresa.",
    },
    notFound: {
      title: "Remetente não encontrado",
      description: "Este remetente não existe ou pertence a outra empresa.",
    },
    server: {
      title: "Erro no servidor",
      description: "Não foi possível salvar o remetente. Tente de novo.",
    },
    unknown: {
      title: "Erro inesperado",
      description: "Algo deu errado. Tente de novo.",
    },
    unsavedChanges: {
      title: "Alterações não salvas",
      description: "Salve ou descarte suas alterações primeiro.",
    },
    conflict: {
      title: "Já configurado",
      description:
        "Este fornecedor já tem este remetente com as mesmas configurações.",
    },
    autoDraftIncomplete:
      "Rascunhos automáticos exigem o endereço de chegada, o remetente original e o início do assunto.",
    accountUnusable:
      "Escolha uma conta de despesa ativa ou, para recargas, uma conta de saldo pré-pago.",
    vendorNotFound: "Este fornecedor não existe ou pertence a outra empresa.",
  },
};
