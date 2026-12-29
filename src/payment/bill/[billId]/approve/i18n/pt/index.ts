import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  vatReview: {
    action: "Revisar o IVA do fornecedor",
    useSupplierVat: "Usar o IVA cobrado pelo fornecedor",
    help: "Escolha entre o IVA da fatura e a autoliquidação calculada pelo pagamento bancário. A revisão não gera direito à dedução.",
    reason: "Motivo do tratamento fiscal",
    reasonRequired: "Informe o motivo deste tratamento fiscal.",
    unavailable:
      "A revisão exige uma fatura com IVA vinculada a um pagamento bancário contabilizado.",
    save: "Salvar revisão do IVA",
    saved: "Revisão do IVA salva.",
  },
  approvalIntent: "Ação sobre a fatura",
  statusChanged:
    "O estado da fatura mudou. Volte a abri-la e confirme o estado atual.",
  approveNow: "Aprovar já",
  approveNowHelp:
    "Lança o rascunho em um só passo em vez de apenas registrar a chegada.",
  receiveOnly: "Só marcar como recebida",
  receiveBill: "Marcar conta como recebida",
  supplierDocument: {
    confirmMissing: "Confirmar que não há documento do fornecedor disponível",
    confirmSeparate: "Confirmar que esta é uma cobrança separada",
    missingHelp:
      "Confira o comprovante bancário. A aprovação registra o valor bruto como custo, sem IVA dedutível.",
    required:
      "Vincule o documento do fornecedor ou confirme que ele não está disponível. A aprovação só com base no banco exige o valor bruto verificado e sem lançamento de IVA.",
    possibleDuplicate:
      "Há um rascunho bancário ou documento do fornecedor com dados semelhantes. Vincule o documento ou confirme que esta é uma cobrança separada.",
  },
  threeWayMatch: {
    accept: "Aceitar a diferença de preço em relação ao pedido",
    acceptHelp:
      "O preço da fatura difere mais de 2% do preço do pedido. Confirme antes com o fornecedor.",
    foreignLine:
      'A linha "{{line}}" aponta para uma linha de pedido de outra empresa ou moeda.',
    quantity:
      'A linha "{{line}}" fatura mais do que foi recebido e ainda não faturado. Registre o recebimento antes ou reduza a quantidade.',
    price:
      'A linha "{{line}}" difere mais de 2% do preço do pedido. Confirme a diferença de preço para aprovar.',
    missingRate:
      "Falta a taxa de câmbio da moeda da fatura na data da fatura. Cadastre a taxa e aprove de novo.",
    priceDifferenceLine: "Diferença de preço: {{line}}",
  },
  reverseCharge: {
    automatic:
      "Este fornecedor está configurado para autoliquidação alemã a 19%. Confira a data e, se aplicável, a base em EUR.",
    eurBase: "Base tributável em EUR à taxa de câmbio do § 16, n.º 6 UStG",
    taxDate:
      "Data de apuramento do IVA ao abrigo do § 13b, se diferente da data da fatura",
    review:
      "Verifique o país do fornecedor. Se houver imposto na fatura, indique a base tributável e a taxa confirmadas.",
    title: "Inversão do sujeito passivo (opcional)",
    base: "Base tributável na moeda da conta",
    rate: "Alíquota de IVA (%)",
    help: "Para contas recebidas sob o regime alemão de pequena empresa, informe os dois valores somente após confirmar que a inversão do sujeito passivo se aplica. O valor é contabilizado como custo e IVA a recolher.",
    invalid:
      "Informe uma base e uma alíquota confirmadas para uma conta recebida sob o regime alemão de pequena empresa.",
    cost: "IVA não dedutível por inversão do sujeito passivo",
  },
  existingBooking: {
    title: "Pagamento já lançado",
    choice: "Pagamento bancário desta fatura",
    choiceHelp:
      "Vários pagamentos já lançados batem com esta fatura. Escolha o certo.",
    chooseRequired:
      "Vários pagamentos lançados batem. Escolha um e aprove de novo.",
    choiceUnavailable:
      "Esse pagamento já não bate com a fatura. Recarregue a fatura e escolha outra vez.",
    onApproval:
      "Paga em {{date}} ({{amount}}) e já lançada a partir do banco. Ao aprovar, a fatura fica como comprovante desse lançamento. Nada é lançado duas vezes.",
    linkedResult:
      "Fatura anexada ao pagamento de {{date}} ({{amount}}). Sem novo lançamento.",
    pick: "{{date}} · {{amount}} · {{counterparty}}",
  },
  tags: { payment: "pagamento", bill: "conta", ap: "contas-a-pagar" },
  enums: {
    billSettlement: {
      LEDGER: "Lançada como fatura de fornecedor",
      EXISTING_BOOKING: "Anexada ao lançamento bancário",
    },
    billStatus: {
      DRAFT: "Rascunho",
      RECEIVED: "Recebida",
      APPROVED: "Aprovada",
      PAID: "Paga",
      DISPUTED: "Contestada",
      VOIDED: "Anulada",
    },
  },
  post: {
    title: "Aprovar conta",
    titleShort: "Aprovar conta",
    description:
      "Atualiza o status de uma conta de fornecedor em rascunho ou recebida.",
    billId: {
      label: "ID da conta",
      description: "Conta que você quer aprovar",
    },
    errors: {
      existingPosting:
        "Concilie o lançamento existente desta conta antes de aprová-la.",
      lineTotalsReview:
        "As linhas divergem dos totais líquido, de IVA ou bruto registrados. Revise o documento original do fornecedor antes de aprovar.",
      billLines:
        "Adicione linhas com total positivo e use contas de despesa ativas desta empresa.",
      posting:
        "Confira os totais da conta, a moeda da empresa, o período contábil e as contas de lançamento.",
      validation: {
        title: "Erro de validação",
        description: "ID da conta inválido",
      },
      unauthorized: {
        title: "Login necessário",
        description: "Entre na sua conta para aprovar contas a pagar",
      },
      forbidden: {
        title: "Acesso negado",
        description: "É necessário ter perfil de contador ou administrador",
      },
      conflict: {
        title: "Já aprovada",
        description: "Esta conta já foi aprovada ou paga",
      },
      server: {
        title: "Erro no servidor",
        description: "Não foi possível aprovar a conta",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro inesperado",
      },
      network: {
        title: "Erro de conexão",
        description: "Verifique sua conexão",
      },
      notFound: {
        title: "Conta não encontrada",
        description: "Esta conta não existe",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você tem alterações que ainda não foram salvas",
      },
    },
    success: {
      title: "Conta aprovada",
      description: "O status da conta foi atualizado com sucesso",
    },
    response: {
      status: "Novo status",
      journalEntryId: "ID do lançamento contábil",
    },
    widget: {
      back: "Voltar",
      submit: "Aprovar conta",
      confirmTitle: "Aprovar esta conta?",
      confirmDescription:
        "A conta é lançada como custo e fica pronta para pagar. Nenhum dinheiro é enviado.",
      confirmButton: "Sim, aprovar",
      cancelButton: "Cancelar",
      approved: "Status da conta atualizado",
    },
  },
};
