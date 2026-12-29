import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    payment: "pagamento",
    settings: "configurações",
  },
  settings: {
    stripeAccountLabelHint: "Uma anotação para você. Os clientes não a veem.",
    invalidBic: "O BIC {{value}} não está correto. Ele tem 8 ou 11 caracteres.",
    invalidIban:
      "O IBAN {{value}} não está correto. Compare com seu extrato bancário.",
    noBankHint:
      "Os clientes não veem para onde transferir. Adicione o titular e o IBAN.",
    noBankTitle: "Suas faturas não mostram uma conta bancária",
    title: "Configurações de pagamento",
    titleShort: "Configurações",
    description:
      "Para onde seus clientes enviam o dinheiro e se podem pagar on-line.",
    saveTitle: "Alterar configurações de pagamento",
    saveSuccess: "Salvo",
    loadSuccess: "Configurações de pagamento carregadas",
    bankSection: "Transferência bancária",
    bankAccountHolder: "Titular da conta",
    bankIban: "IBAN",
    bankBic: "BIC / SWIFT",
    stripeSection: "Pagamento on-line",
    stripeEnabled: "Colocar um link de pagamento em cada fatura",
    stripeAccountLabel: "Nome da conta de pagamento",
    stripeClearingAccountId: "Conta contábil dos pagamentos on-line",
    autoBookStripePayments: "Lançar pagamentos on-line automaticamente",
    onlinePaymentProvider: "Provedor de pagamento",
    onlinePaymentsPaused:
      "Nenhum provedor de pagamento está conectado, por isso as faturas não têm link. Os clientes pagam por transferência.",
    recurringSection: "Faturas recorrentes",
    recurringInvoicesEnabled: "Criar faturas recorrentes sozinhas na data",
    saveAction: "Salvar",
    editAction: "Alterar",
    notConfigured: "Não informado",
    enabledLabel: "Sim",
    disabledLabel: "Não",
    back: "Voltar",
    openRecurring: "Ver todas",
    pickCompany: "Escolha uma empresa para ver as configurações dela",
    retry: "Tentar de novo",
    noBankAction: "Adicionar conta bancária",
  },
  fields: {
    companyId: "Empresa",
  },
  errors: {
    validation: {
      title: "Verifique os dados informados",
      description: "Confira datas, valores e campos obrigatórios.",
    },
    network: {
      title: "Erro de rede",
      description: "Verifique sua conexão e tente de novo.",
    },
    unauthorized: {
      title: "É preciso entrar",
      description:
        "Entre para gerenciar faturas recorrentes e configurações de pagamento.",
    },
    forbidden: {
      title: "Acesso negado",
      description: "Seu papel nesta empresa não permite essa ação.",
    },
    notFound: {
      title: "Registro não encontrado",
      description: "A empresa, fatura ou agenda solicitada não existe.",
    },
    server: {
      title: "A operação falhou",
      description: "Tente de novo.",
    },
    unknown: {
      title: "Erro inesperado",
      description: "Tente de novo.",
    },
    unsavedChanges: {
      title: "Alterações não salvas",
      description: "Suas alterações ainda estão neste formulário.",
    },
    conflict: {
      title: "Ação bloqueada",
      description:
        "Verifique o estado da fatura ou das configurações da empresa.",
    },
  },
};
