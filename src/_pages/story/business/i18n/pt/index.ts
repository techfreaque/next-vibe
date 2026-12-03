import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Contabilidade, CRM e IA no seu servidor | {{appName}}",
    description:
      "Contabilidade, faturamento, compras, estoque, PDV, CRM e newsletters de código aberto num app no seu servidor. Cada função é uma ferramenta que sua IA usa.",
    category: "Empresas",
    imageAlt: "{{appName}} no seu próprio servidor: contabilidade, CRM e IA",
    keywords:
      "software de contabilidade auto-hospedado, ERP de código aberto, contabilidade de código aberto, contabilidade por partidas dobradas, software de faturamento, contabilidade com IA, CRM auto-hospedado, {{appName}}",
  },
  hero: {
    badge: "Suíte empresarial de código aberto",
    title: "Sua contabilidade. Seu servidor.",
    titleHighlight: "IA já inclusa.",
    subtitle:
      "Contabilidade por partidas dobradas, faturamento, compras, estoque, ponto de venda, CRM e newsletters num único app de código aberto. Roda no seu servidor. Cada função é uma ferramenta que a sua IA pode usar.",
    ctaStart: "Rodar no seu servidor",
    ctaGithub: "Ver no GitHub",
    shotAlt:
      "Balancete de verificação de uma empresa de demonstração: débitos iguais aos créditos",
    stats: {
      actions: "ações que sua IA pode executar",
      reports: "relatórios contábeis, ao vivo",
      charts: "planos de contas: SKR03, ÖKR, SK, IFRS",
      languages: "idiomas integrados",
    },
  },
  trialBalance: {
    sample: "Contas selecionadas · {{date}} · EUR",
    account: "Conta",
    debit: "Débito",
    credit: "Crédito",
    bank: "Banco",
    sales: "Vendas",
    wages: "Salários",
    total: "Total do relatório",
    open: "Ver relatório completo",
  },
  ledger: {
    eyebrow: "A contabilidade",
    title: "Partidas dobradas. Sem exceção.",
    intro:
      "Faturas, contas a pagar, pagamentos e vendas no caixa são lançados no razão geral automaticamente, incluindo lançamentos em várias moedas com taxas diárias do BCE, ganhos e perdas cambiais realizados e reavaliação no fechamento do período. Débitos precisam ser iguais aos créditos, ou nada é lançado.",
    points: {
      balanced: {
        title: "Equilibrado ou recusado",
        body: "Todo lançamento contábil precisa de pelo menos duas linhas e equilíbrio exato. Verificado ao criar, lançar e estornar.",
      },
      final: {
        title: "Lançado é definitivo",
        body: "Nada de edições silenciosas. Um erro recebe um lançamento de estorno que espelha o original e aponta para ele.",
      },
      periods: {
        title: "Períodos que fecham de verdade",
        body: "Os lançamentos precisam cair num período aberto. O fechamento fica bloqueado enquanto houver rascunhos e registra quem fechou.",
      },
      templates: {
        title: "Comece pelo seu país",
        body: "Alemanha (SKR03), Áustria (ÖKR) ou Eslováquia (SK): alíquotas de IVA, contas de caixa e banco já vêm prontas. Em qualquer outro lugar: um plano de contas IFRS genérico, e você adiciona as alíquotas.",
      },
    },
    reportsLabel: "Relatórios, ao vivo a partir do razão",
    reports: {
      balanceSheet: "Balanço patrimonial",
      profitLoss: "Demonstração de resultado",
      trialBalance: "Balancete de verificação",
      aging: "Aging de contas a receber",
      vat: "Relatório de IVA",
      payablesAging: "Aging de contas a pagar",
      journalExport: "Exportação do diário em CSV",
      taxFilings:
        "Declarações fiscais por país (DE UStVA/EÜR, AT UVA, SK DPH/KV, IVA genérico)",
    },
    shotAlt:
      "Contas de fornecedores com status e valores no painel do {{appName}}",
  },
  flows: {
    eyebrow: "Dinheiro entrando, dinheiro saindo",
    title: "Do orçamento ao razão sem redigitar nada.",
    intro:
      "Cada documento passa para o próximo com uma ação. A contabilidade acontece no caminho.",
    posted: "Lançado no razão",
    sales: {
      title: "Vendas",
      steps: {
        estimate: "Orçamento",
        invoice: "Fatura",
        payment: "Pagamento registrado",
      },
      note: "Notas de crédito, PDFs com a sua marca, ZUGFeRD e códigos QR de pagamento, envio por e-mail com registro de reenvio, cobranças recorrentes e links de pagamento online via Stripe.",
    },
    purchasing: {
      title: "Compras",
      steps: {
        order: "Pedido de compra",
        receipt: "Mercadoria recebida",
        bill: "Conta do fornecedor",
        payment: "Conta paga",
      },
      note: "Fornecedores com alíquotas padrão. Entregas parciais acompanhadas por linha. Recebimentos dão entrada no estoque do armazém.",
    },
    pos: {
      title: "Ponto de venda",
      steps: {
        session: "Abrir caixa",
        order: "Registrar venda",
        payment: "Dinheiro, cartão ou transferência",
      },
      note: "Vendas e devoluções movimentam o estoque do armazém do caixa e lançam o CMV, com regras configuráveis para estoque negativo. O fechamento confere o dinheiro com os pedidos da sessão.",
    },
    inventory: {
      title: "Estoque",
      body: "Armazéns, entradas, saídas e ajustes de estoque, transferências entre locais. Cada movimentação fica num registro que só aceita acréscimos, com quem a fez.",
    },
  },
  suite: {
    eyebrow: "Além da contabilidade",
    title: "O resto da empresa, no mesmo app.",
    intro:
      "Mesmo login, mesmo banco de dados, mesmo painel. Nada de sincronizar cinco assinaturas.",
    aiLabel: "Qualquer modelo",
    toolCount: "{{count}} ações",
    cards: {
      crm: {
        title: "CRM e leads",
        body: "Importe contatos de CSV, acompanhe negócios e prospecção, exporte quando precisar.",
      },
      newsletter: {
        title: "Newsletter e campanhas",
        body: "Double opt-in, descadastro com um clique, tratamento de bounces, sequências automáticas de e-mail.",
      },
      messaging: {
        title: "Caixa de entrada e mensagens",
        body: "Sua caixa de e-mail via IMAP e SMTP, além de SMS, Telegram e WhatsApp Business.",
      },
      payments: {
        title: "Cobrança de assinaturas",
        body: "Checkout com Stripe e cripto, webhooks e reembolsos para planos de assinatura.",
      },
      team: {
        title: "Empresas e funções",
        body: "Gerencie várias empresas. Convide sua equipe como proprietário, admin, contador, membro ou leitor.",
      },
      ai: {
        title: "Agentes agendados",
        body: "Agentes geram relatórios e fazem verificações num cronograma. Use sua conta {{appName}} ou a sua própria chave de provedor.",
      },
    },
  },
  ai: {
    eyebrow: "IA que faz o trabalho",
    title: "Pergunte à sua contabilidade. Receba respostas, não gráficos.",
    intro:
      "Cada ação contábil é uma ferramenta tipada. Sua IA chama o mesmo código que os botões do painel chamam, com as mesmas verificações.",
    points: {
      chat: "Pergunte com palavras simples. O modelo roda o relatório e explica.",
      cli: "Automatize o fechamento do mês pelo terminal. Cada ferramenta é um comando de CLI.",
      mcp: "Claude Code, Cursor e Codex acessam as mesmas ferramentas via MCP.",
      permissions:
        "Agentes agem como o usuário que os executa. Mesma função na empresa, mesmas verificações.",
    },
    demo: {
      label: "Exemplo",
      question: "Quem nos deve dinheiro, e com quanto atraso?",
      tool: "Aging de contas a receber",
      answer:
        "Três clientes estão em atraso, 4.180 EUR no total. O maior, 2.380 EUR, está 47 dias atrasado. Quer os números das faturas?",
    },
    tabs: {
      cli: "CLI",
      mcp: "MCP",
    },
  },
  compare: {
    eyebrow: "A diferença",
    title: "SaaS de contabilidade típico vs. o seu próprio servidor.",
    intro:
      "Ferramentas hospedadas são práticas. Veja o que você troca por isso, e onde elas ainda ganham.",
    colSaas: "SaaS de contabilidade típico",
    colUs: "{{appName}}, no seu servidor",
    colSaasShort: "SaaS",
    colUsShort: "Próprio servidor",
    rows: {
      data: {
        label: "Onde fica sua contabilidade",
        saas: "Na nuvem deles, nos termos deles",
        us: "No seu servidor, no seu Postgres",
      },
      seats: {
        label: "Preço por usuário",
        saas: "Mensalidade por usuário",
        us: "Sem taxa por usuário. Você paga a hospedagem e a IA que usar.",
      },
      ai: {
        label: "IA",
        saas: "Um adicional, ou nada",
        us: "Cada função é uma ferramenta de IA, com qualquer modelo",
      },
      code: {
        label: "Código-fonte",
        saas: "Fechado",
        us: "Aberto no GitHub",
      },
      missing: {
        label: "Uma função de que você precisa",
        saas: "Esperar o roadmap",
        us: "Crie você mesmo: um arquivo de definição",
      },
      exit: {
        label: "Sair",
        saas: "Exportar o que eles permitem",
        us: "O banco de dados já é seu",
      },
      filings: {
        label: "Extratos bancários e declarações fiscais",
        saas: "Muitas vezes integrados",
        us: "Integrados: feeds do Enable Banking, importação e conciliação de extratos CAMT.053/MT940/CSV, além de exportações DE UStVA/EÜR, AT UVA, SK DPH/KV e de IVA genérico.",
      },
      hosting: {
        label: "Operação",
        saas: "Feita por eles",
        us: "Você opera. A gente ajuda se você pedir.",
      },
    },
  },
  start: {
    eyebrow: "Instalação",
    title: "Três comandos. Depois crie sua empresa.",
    intro:
      "Clone, instale, rode. O assistente de configuração cuida do login de admin e da IA. Depois adicione sua empresa no painel. Alemanha, Áustria ou Eslováquia: plano de contas, alíquotas de IVA, contas de caixa e banco num passo só. Em qualquer outro lugar: um plano de contas IFRS genérico como base.",
    terminalTitle: "Inicie sua instância",
    guide: "Guia completo de auto-hospedagem",
    developers: "Crie seus próprios módulos",
    dpaIntro:
      "Usando nossa versão hospedada com dados de clientes ou funcionários?",
    dpaLink: "Acordo de tratamento de dados (Art. 28 RGPD)",
  },
  code: {
    copy: "Copiar",
    copied: "Copiado",
    wrap: "Quebrar linhas",
  },
  help: {
    title: "Vai migrar uma empresa para cá?",
    description:
      "Ajuda na instalação, migração de dados, módulos sob medida. Uma pessoa lê cada mensagem.",
  },
};
