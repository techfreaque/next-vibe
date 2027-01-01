import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  mailNext: {
    review: "Revise o risco do pagamento",
    reason: "Abra o histórico de pagamentos e confira o padrão sinalizado.",
    none: "Nenhuma ação necessária.",
  },
  category: "Notificações operacionais",
  template: {
    subscription: {
      name: "Nova assinatura (ops)",
      description:
        "E-mail operacional para assinaturas novas, recorrentes, migradas e alteradas, com atribuição e receita.",
    },
    pack: {
      name: "Compra de pacote de créditos (ops)",
      description:
        "E-mail operacional para cada venda de pacote de créditos, com atribuição e receita acumulada.",
    },
  },
  title: {
    subscriptionNew: "Nova assinatura",
    subscriptionReturning: "Assinante que retornou",
    subscriptionRenewal: "Assinatura renovada",
    subscriptionRefused: "Renovação recusada",
    subscriptionRecovered: "Renovação paga afinal",
    subscriptionLost: "Renovação perdida",
    subscriptionSwitch: "Plano migrado para outro provedor",
    subscriptionChange: "Plano alterado",
    pack: "Pacote de créditos vendido",
  },
  subject: {
    purchaseCluster:
      "Possível série de fraudes: {{payments}} pagamentos, {{names}} nomes",
    subscriptionNew:
      "Nova assinatura: {{offer}} {{amount}} via {{provider}} | {{source}} -> {{landing}} | {{country}}",
    subscriptionReturning:
      "Retorno de assinatura: {{offer}} {{amount}} via {{provider}} | {{source}} -> {{landing}} | {{country}}",
    subscriptionRenewal:
      "Renovação: {{offer}} {{amount}}, {{period}} | {{account}}",
    subscriptionRefused:
      "Renovação recusada: {{offer}} {{amount}}, {{period}} | {{account}}",
    subscriptionRecovered:
      "Renovação paga afinal: {{offer}} {{amount}}, {{period}} | {{account}}",
    subscriptionLost:
      "Renovação perdida: {{offer}} {{amount}}, {{period}} | {{account}}",
    subscriptionSwitch:
      "Migração: {{offer}} {{previous}} -> {{provider}} {{amount}} | {{country}}",
    subscriptionChange:
      "Mudança de plano: {{previous}} -> {{offer}} via {{provider}} | {{country}}",
    pack: "Pacote: {{offer}} {{amount}} via {{provider}} | {{source}} -> {{landing}} | {{country}}",
  },
  refusal: {
    subscriptionRefused: "Nada a fazer. Pode ser paga até {{date}}.",
    subscriptionRecovered: "Paga afinal. O prazo era {{date}}.",
    subscriptionLost: "Perdida. O prazo era {{date}}.",
    text: "Primeira recusa em {{date}}. Motivo do banco: {{reason}}",
  },
  reason: {
    funds: "saldo insuficiente ou limite do cartão ultrapassado",
    bankDeclined: "o banco recusou sem dizer porquê",
    notAllowed: "o cartão não permite este pagamento",
    security: "bloqueada por risco de segurança",
    cardDetails: "dados do cartão errados ou expirados",
    verificationFailed: "a confirmação no banco falhou",
    verificationExpired: "a confirmação no banco expirou",
    reviewVoided: "parada por uma verificação de risco, nossa ou do fornecedor",
    other: "outro motivo",
    none: "nenhum indicado",
  },
  preview: "{{source}} -> {{landing}}",
  cardholderAttempts: {
    heading: "Titulares por tentativa de pagamento",
    failed: "Recusado",
    open: "Em aberto",
    paid: "Pago",
    refunded: "Reembolsado",
  },
  section: {
    who: "Quem",
    source: "De onde veio",
    value: "Valor",
    risk: "Risco",
  },
  row: {
    user: "Usuário",
    offer: "Comprou",
    payment: "Pagamento",
    previous: "Antes",
    firstSource: "Primeiro contato",
    landing: "Página de entrada",
    referrer: "Referência",
    lastCampaign: "Último contato de campanha",
    lastPage: "Última página antes de pagar",
    signupPath: "Cadastro",
    localeCountry: "Idioma / país",
    device: "Dispositivo",
    timeline: "Linha do tempo",
    purchases: "Compras anteriores",
    revenue: "Receita acumulada",
    usedLastMonth: "Créditos usados no último mês",
    nextRenewal: "Próxima renovação",
    usedSinceRefusal: "Créditos usados desde a recusa",
    balance: "Saldo de créditos",
    balanceAfterPurchase: "Saldo de créditos após a compra",
    firstModel: "Primeiro modelo",
    topModel: "Modelo mais usado",
    abuse: "Sinais",
    admin: "Admin",
  },
  value: {
    month: "mês {{number}}",
    year: "ano {{number}}",
    endsOn: "termina em {{date}}",
    partialPayment: "pagamento parcial",
    signupAt: "cadastro {{date}}",
    paymentVia: "{{amount}} via {{provider}}",
    none: "nenhum",
    unknown: "desconhecido",
    noLanding: {
      api: "cadastro via API ou script, sem visita no navegador",
      noVisit: "nenhuma visita no navegador registrada",
      noLead: "nenhum lead vinculado",
    },
    direct: "Direto",
    firstVisit: "primeira visita {{date}}",
    signup: "cadastro +{{duration}}",
    payment: "pagamento +{{duration}}",
    purchases: "{{count}} antes desta",
    topModel: "{{model}} ({{credits}} créditos)",
    openUser: "Abrir usuário",
    openBilling: "Cobrança",
  },
  sourceKind: {
    search: "busca",
    ai: "assistente de IA",
    referral: "código de indicação",
    campaign: "campanha",
    website: "site",
    direct: "direto",
  },
  abuse: {
    disposable: "domínio de e-mail descartável",
    sharedNetwork: "compartilha rede com mais {{count}} contas",
    hosting: "rede de hospedagem / VPN (ASN {{asn}})",
  },
  footer:
    "E-mail operacional interno. Sem endereços IP e com e-mail mascarado.",
};
