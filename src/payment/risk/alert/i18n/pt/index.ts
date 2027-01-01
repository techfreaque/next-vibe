import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  event: {
    fraudRule: "Uma regra antifraude disparou",
    flagged: "Um pagamento foi denunciado",
    manyMethods: "Várias formas de pagamento testadas",
    refunded: "Pagamento reembolsado",
    disputed: "Contestação do cartão",
    held: "Pagamento reservado sem decisão",
  },
  flaggedBy: {
    issuer: "O banco do cartão",
    resolutionCenter: "O cliente, no Resolution Center da Whop,",
  },
  trigger: {
    manual: "Um administrador iniciou o reembolso.",
    blockedCard:
      "O cartão é de uma conta com pagamentos com cartão bloqueados, por isso o app reembolsou.",
    riskRule: "Uma regra antifraude reembolsou.",
    flagged:
      "O banco ou o cliente denunciou um pagamento desta conta, por isso o app reembolsou.",
    issuerAlert:
      "O banco avisou de uma fraude e o provedor de pagamento reembolsou.",
    provider: "O provedor de pagamento reembolsou por conta própria.",
    admin: "Um administrador reembolsou.",
    duplicate:
      "O cliente pagou duas vezes ao trocar de cartão, por isso o app reembolsou um dos pagamentos.",
    standard: "O provedor de pagamento informou o reembolso.",
  },
  deleted: "conta excluída",
  noAmount: "valor desconhecido",
  noDeadline: "sem prazo informado",
  steps: {
    dossier: {
      title: "Ver todas as tentativas com cartão da conta",
      effect:
        "Mostra cartões, nomes, endereços e contas ligadas. Não altera nada.",
      link: "Abrir os pagamentos da conta",
    },
    refund: {
      title: "Devolver {{amount}}",
      effect:
        "Escolha isto se as tentativas abaixo não parecem de uma única pessoa real. O dinheiro volta para o cartão, o plano termina, os créditos não usados são retirados, a conta não pode mais pagar com cartão e o cliente recebe um e-mail. Não dá para desfazer.",
      link: "Abrir o reembolso",
    },
    keep: {
      title: "Ficar com o dinheiro",
      effect:
        "Escolha isto se parece uma pessoa real. Encerra o caso e não altera mais nada.",
      link: "Fechar o caso",
      note: "Verificado: pessoa real, os pagamentos ficam.",
    },
    block: {
      undoReason: "Conferido: é uma pessoa real.",
      title: "Bloquear pagamentos com cartão desta conta",
      effect:
        "Escolha isto se as tentativas abaixo parecem de cartões roubados. A conta mantém os créditos e ainda pode pagar com cripto.",
      link: "Abrir o bloqueio",
      reason:
        "Várias formas de pagamento em poucos minutos, parecem cartões roubados.",
    },
    sweep: {
      title: "Decidir agora o pagamento reservado",
      effect:
        "Verifica de novo todos os pagamentos reservados e depois cobra ou libera. Um pagamento cobrado pode ser reembolsado depois.",
      link: "Abrir a verificação",
    },
    dispute: {
      title: "Responder à contestação até: {{deadline}}",
      effect:
        "Mostra a contestação, o motivo e as nossas provas. A resposta é dada no provedor de pagamento.",
      link: "Abrir a contestação",
    },
    told: {
      title: "Ver se o cliente recebeu o e-mail",
      effect:
        "Mostra os e-mails que enviamos para {{email}}. Se nenhum falar do reembolso, escreva para o cliente. Um segundo e-mail não faz mal.",
      link: "Abrir e-mails enviados",
      close: "Fechar o caso quando o cliente souber",
      closeEffect: "Fecha este caso e não muda mais nada.",
      closeNote: "O cliente já sabe do reembolso.",
    },
  },
  figures: {
    attempts: "Tentativas com cartão",
    amount: "Valor",
    paid: "Pago por esta conta até agora",
    score: "Pontuação de risco",
    fee: "Taxa que fica com o provedor",
    told: "Cliente avisado",
    yes: "sim",
    no: "não",
    deadline: "Responder até",
    account: "Conta",
    payments: "Pagamentos",
  },
  cases: {
    decided: {
      subject: "Resolvido: conta {{account}}",
      summary: "Não resta nada a decidir sobre a conta {{account}}.",
    },
    fraudRule: {
      subject:
        "Decidir sobre {{amount}}: regra antifraude na conta {{account}}",
      summary:
        "Uma regra antifraude disparou num pagamento com cartão da conta {{account}}. O dinheiro ainda está conosco. Ficamos com ele ou devolvemos?",
      ifNothing:
        "Ficamos com o dinheiro. Se o titular denunciar o pagamento, o banco o toma de volta e nos cobra uma taxa.",
    },
    flagged: {
      subject: "Decidir sobre {{amount}}: conta {{account}} denunciada",
      summary:
        "{{who}} denunciou um pagamento da conta {{account}}. Pagamentos que o app devolve sozinho: {{returning}}. Pagamentos que esperam por você: {{count}}.",
      ifNothing:
        "Ficamos com o dinheiro. Se o titular denunciar o pagamento, o banco o toma de volta e nos cobra uma taxa.",
    },
    flaggedReturned: {
      subject: "Conta {{account}} denunciada, nada a decidir",
      summary:
        "{{who}} denunciou um pagamento da conta {{account}}. Nenhum outro pagamento espera por você. Pagamentos que o app devolve sozinho: {{returning}}.",
      ifNothing: "Nada. Chega um e-mail para cada reembolso.",
    },
    methodsPaid: {
      subject:
        "Decidir sobre {{amount}}: a conta {{account}} testou várias formas de pagamento",
      summary:
        "A conta {{account}} testou várias formas de pagamento em poucos minutos e {{amount}} foram cobrados. Ficamos com o dinheiro ou devolvemos?",
      ifNothing:
        "Ficamos com o dinheiro. Se o titular denunciar o pagamento, o banco o toma de volta e nos cobra uma taxa.",
    },
    methodsUnpaid: {
      subject:
        "A conta {{account}} testou várias formas de pagamento, nada foi cobrado",
      summary:
        "A conta {{account}} testou várias formas de pagamento em poucos minutos. Nenhuma tentativa passou, então não há nada a devolver.",
      ifNothing:
        "A conta pode tentar de novo. Cada pagamento com cartão que passa recebe uma pontuação de risco. O caso se encerra após um dia sem novas tentativas.",
    },
    refunded: {
      subject: "{{amount}} devolvidos à conta {{account}}",
      summary:
        "{{amount}} voltaram para a conta {{account}}. Não resta nada a fazer.",
      ifNothing: "Nada. O reembolso está registrado.",
    },
    refundedUntold: {
      subject:
        "{{amount}} devolvidos à conta {{account}}, talvez o cliente não saiba",
      summary:
        "{{amount}} voltaram para a conta {{account}}, mas não temos a confirmação de que o cliente recebeu o nosso e-mail.",
      ifNothing:
        "O reembolso pode surpreender o cliente, que vai nos escrever.",
    },
    disputed: {
      subject: "Contestação do cartão de {{amount}}, conta {{account}}",
      summary:
        "O banco da conta {{account}} contesta {{amount}}. Responder até: {{deadline}}.",
      ifNothing:
        "Sem resposta, o banco costuma dar razão ao titular e o dinheiro se perde.",
    },
    disputeClosed: {
      subject: "Contestação de {{amount}} encerrada, conta {{account}}",
      summary:
        "A contestação de {{amount}} da conta {{account}} está encerrada. Não resta nada a responder.",
      ifNothing: "Nada.",
    },
    held: {
      subject: "{{amount}} reservados há {{minutes}} minutos, sem decisão",
      summary:
        "Um pagamento com cartão da conta {{account}} está reservado, mas nem cobrado nem liberado.",
      ifNothing:
        "O app tenta de novo sozinho. Após {{hours}} horas a Whop cobra o cartão, com ou sem decisão.",
    },
  },
};
