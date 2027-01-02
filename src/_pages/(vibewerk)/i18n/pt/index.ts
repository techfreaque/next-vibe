import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title:
      "{{name}}: um programa para a empresa inteira. O que faltar, a IA cria.",
    description:
      "{{count}} apps para faturas, compras, estoque, projetos e equipe. Precisa de mais um? Descreva em uma frase e a IA cria. Um preço só para a equipe inteira.",
    category: "Software para empresas e órgãos públicos",
  },
  nav: {
    label: "Menu principal",
    apps: "Apps",
    industries: "Setores",
    prices: "Preços",
    contact: "Pedir orçamento",
    /** The same on a phone, where the whole menu shares one line: 9 letters at most. */
    contactShort: "Consultar",
    home: "Página inicial",
    toContent: "Ir para o conteúdo",
    account: "Sua conta",
  },
  hero: {
    title: "Vá para casa\ncom a mesa limpa.",
    text: "O Vibewerk é um programa só para a empresa inteira: faturas, horas, estoque, equipe. Pode pegar um bilhete.",
    action: "Pedir orçamento",
    price: "Um preço para a equipe toda, não por pessoa",
  },
  /** An evening at the sample company. Each note opens the real app. */
  desk: {
    left: "Faltam {{count}} bilhetes.",
    lastOne: "Falta um.",
    clear: "Era só isso.",
    evening: "Hora de ir para casa.",
    again: "Colocar os bilhetes de volta",
    back: "Devolver o bilhete",
    /** The button that ends a finished job, and the note with it. */
    away: "Tirar o bilhete",
    yours: "E na sua mesa, o que tem?",
    write: "Escreva aqui.",
    send: "Pedir orçamento para isso",
    /** What lies on the desk of each company, the easiest first. */
    companies: {
      /** The evening on the start page. It is the trade company too. */
      start: {
        sample:
          "Um fim de tarde na Elétrica Tamarindo, 12 pessoas. Dados de exemplo.",
        notes: {
          reminder: {
            text: "O consultório da Dra. Siqueira não pagou.",
            done: "Lembrete enviado.",
          },
          payment: {
            text: "A pousada pagou. Mas qual fatura?",
            done: "Pagamento conciliado.",
          },
          cable: {
            text: "O cabo está quase acabando.",
            done: "Pedido pronto. Agora é só enviar.",
          },
          leave: {
            text: "A Lorena quer uns dias de folga.",
            done: "A Lorena já tem resposta.",
          },
        },
      },
      trade: {
        sample:
          "Um fim de tarde na Elétrica Tamarindo, 12 pessoas. Dados de exemplo.",
        notes: {
          signOff: {
            text: "O hotel aprovou as luzes do corredor.",
            done: "Aprovação anotada.",
          },
          extra: {
            text: "A dona Nara quer mais um carregador na parede.",
            done: "Orçamento extra enviado.",
          },
          hours: {
            text: "Há 15 horas que não estão em nenhuma fatura.",
            done: "O rascunho da fatura está pronto.",
          },
          quoteToInvoice: {
            text: "Os carregadores da Ipezal funcionam. Sem fatura.",
            done: "Fatura enviada.",
          },
        },
      },
      townHall: {
        sample:
          "Um fim de tarde na Prefeitura de Vale das Paineiras, 12 pessoas. Dados de exemplo.",
        notes: {
          quoteToInvoice: {
            text: "A banda já fez a festa. Ninguém cobrou.",
            done: "Fatura enviada.",
          },
          payment: {
            text: "A pousada pagou. Mas é pelo quê?",
            done: "Pagamento conciliado.",
          },
          cable: {
            text: "A massa asfáltica está quase acabando.",
            done: "Pedido pronto. Agora é só enviar.",
          },
          key: {
            text: "A banda ainda está com a chave do salão.",
            done: "A chave voltou para o gancho.",
          },
        },
      },
      office: {
        sample:
          "Um fim de tarde na Gavião Pardo Projetos, 12 pessoas. Dados de exemplo.",
        notes: {
          reminder: {
            text: "O consultório da Dra. Siqueira não pagou.",
            done: "Lembrete enviado.",
          },
          quoteToInvoice: {
            text: "O levantamento acabou. Falta cobrar.",
            done: "Fatura enviada.",
          },
          cable: {
            text: "O papel está quase acabando.",
            done: "Pedido pronto. Agora é só enviar.",
          },
          cancel: {
            text: "Cancelar o telefone já, ou pagar mais um ano.",
            done: "Cancelamento anotado. Falta mandar a carta.",
          },
        },
      },
      security: {
        sample:
          "Um fim de tarde na Guará Manso Segurança Digital, 12 pessoas. Dados de exemplo.",
        notes: {
          quoteToInvoice: {
            text: "O teste na Ipezal acabou. Ninguém cobrou.",
            done: "Fatura enviada.",
          },
          payment: {
            text: "A pousada pagou. Mas qual fatura?",
            done: "Pagamento conciliado.",
          },
          cable: {
            text: "O cabo de rede está quase acabando.",
            done: "Pedido pronto. Agora é só enviar.",
          },
          finding: {
            text: "As contas antigas de admin seguem ativas.",
            done: "Lembrete enviado ao Emerson Caetano.",
          },
        },
      },
    },
  },
  wall: {
    title: "{{count}} apps prontos para usar.\nO próximo é o seu.",
    text: "Tudo incluído no preço. Desative o que não precisar.",
    yours: { name: "Seu app", question: "O que falta?" },
  },
  day: {
    letter: "Aqui está o lembrete:",
    approve: "Está bom, pode enviar",
    decline: "Não, não envie",
  },
  jobs: {
    names: {
      money: "Dinheiro",
      customers: "Clientes",
      stock: "Estoque e compras",
      people: "Equipe",
      projects: "Projetos e escritório",
    },
    all: "Ver os {{count}} apps",
  },
  sample: {
    note: "Dados de exemplo",
    scheduleQuestion: "O que você faz todo dia sem ninguém pedir?",
    scheduleAnswer:
      "Toda manhã às 7 eu confiro suas tarefas em aberto. A conferência de hoje deu certo.",
    schedule: "Tarefas em aberto de manhã",
    contractQuestion: "Até quando dá para cancelar o contrato do telefone?",
    contractAnswer: "Até {{date}}. Depois disso, renova.",
    invoiceQuestion: "Quais faturas ainda estão em aberto?",
    invoiceAnswer:
      "Uma está vencida: {{invoice}}, {{customer}}, {{amount}}. As outras ainda estão no prazo.",
  },
  yours: {
    get: "A IA cria",
  },
  talk: {
    message: "{{customer}} ainda não pagou. Mande um lembrete gentil.",
    confirmed: "Lembrete enviado para {{customer}}, com a fatura em anexo.",
    again: "Tentar de novo",
    reminder:
      "Olá,\n\nNossa fatura {{invoice}}, de {{amount}}, venceu em {{due}}. Imagino que tenha passado batido. Vocês conseguem pagar até {{until}}?\n\nUm abraço,\n{{company}}",
    denied: "Certo, não enviei nada.",
    finding: {
      message: "Lembre {{name}} das contas de administrador.",
      letter:
        "Olá, {{name}},\n\nficou uma pendência do relatório de auditoria: {{task}}. O prazo é {{due}}. Dá para resolver até lá?",
      confirmed: "Lembrete enviado para {{name}}.",
    },
  },
  tools: {
    tag: "Exemplo",
    save: "Salvar",
    note: "Pode testar. O que você escrever some quando recarregar a página.",
    added: "Salvo. Já está na lista.",
    pickDay: "Escolha um dia",
    saved: "Salvo.",
    failed: "Não deu certo.",
    keys: {
      list: "Chaves emprestadas",
      until: "devolver até {{date}}",
      paid: "caução de {{amount}}",
      entries: {
        first: { key: "Prefeitura, porta lateral" },
        second: { key: "Sala dos jovens", holder: "Banda de música" },
      },
      title: "Anotar empréstimo de chave",
      key: "Chave",
      holder: "Quem está com ela",
      back: "Devolução",
      deposit: "Caução",
      sample: { key: "Ginásio", holder: "Clube esportivo" },
    },
    siteReport: {
      list: "Relatórios da semana",
      worked: "{{hours}} horas",
      missing: "ainda falta: {{what}}",
      entries: {
        first: {
          site: "Pousada Sete Marolas",
          material: "6 tomadas",
          open: "duas molduras",
        },
        second: {
          site: "Autocenter Ipezal",
          material: "8 luminárias LED",
          open: "a aprovação",
        },
      },
      title: "Relatório do dia",
      site: "Obra",
      hours: "Horas",
      material: "Material instalado",
      open: "Ainda falta",
      sample: {
        site: "Família Benevides",
        material: "12 m de cabo",
        open: "a tampa",
      },
    },
    calls: {
      list: "Ligações para retornar",
      returns: "{{name}} retorna",
      until: "até {{date}}",
      entries: {
        first: { about: "Dúvida sobre uma fatura" },
        second: { about: "Quer mudar uma reunião" },
      },
      title: "Anotar uma ligação",
      caller: "Quem ligou",
      about: "Sobre o quê",
      who: "Quem retorna",
      due: "Retornar até",
      sample: { about: "Quer um orçamento" },
    },
    snags: {
      list: "Pendências antes da entrega",
      until: "até {{date}}",
      entries: {
        first: { room: "Cozinha", what: "Espelho do interruptor" },
        second: { room: "Subsolo", what: "Etiquetas no quadro de luz" },
      },
      title: "Anotar uma pendência",
      room: "Cômodo",
      what: "O que falta",
      who: "Quem resolve",
      due: "Pronto até",
      sample: { room: "Corredor de cima", what: "Detector de fumaça" },
    },
    weakness: {
      list: "Vulnerabilidades em aberto",
      until: "corrigir até {{date}}",
      entries: {
        first: {
          system: "Serviço de diretório",
          what: "Contas de administrador antigas",
        },
        second: { system: "Servidor web", what: "Certificado quase vencendo" },
      },
      title: "Anotar uma vulnerabilidade",
      system: "Sistema",
      severity: "Gravidade",
      what: "Descrição",
      due: "Corrigir até",
      levels: { high: "Alta", medium: "Média", low: "Baixa" },
      sample: { system: "Servidor de e-mail", what: "Porta aberta" },
    },
  },
  /** For the one who runs the servers. */
  technology: {
    metaTitle: "A tecnologia por trás do {{name}}",
    title: "Para o pessoal de TI.",
    text: "O que roda onde, o que sai da empresa e como ir embora se quiser.",
    source: "Ver o código-fonte no GitHub",
    drawing: {
      server: "Seu servidor",
      stays: {
        database: "O banco de dados: cada lançamento, cada cliente",
        files: "Todos os arquivos e comprovantes",
        access: "Acessos, permissões e aprovações",
      },
      asks: "Só se você usar a IA",
      provider: "Fornecedor de IA",
      gets: "Para responder, ele recebe:",
      leaves: {
        question: "Sua pergunta",
        read: "O que a IA consulta nos seus apps",
      },
    },
    items: {
      server: {
        title: "Servidor",
        text: "Cada empresa tem seu próprio servidor com seu próprio banco de dados. O programa roda ali em Docker com PostgreSQL. Nós hospedamos na Alemanha, ou você usa o seu.",
      },
      models: {
        title: "O que vai para a IA",
        text: "Os modelos rodam nos fornecedores deles. O fornecedor vê a pergunta e o que a IA consulta para responder. Você escolhe quais modelos podem ser usados.",
      },
      rights: {
        title: "Permissões",
        text: "Você decide quem pode fazer o quê. A IA nunca faz mais do que a pessoa que está perguntando pode fazer.",
      },
      ask: {
        title: "Aprovações",
        text: "Ação por ação, você decide se a IA precisa perguntar antes.",
      },
      budgets: {
        title: "Limites de gasto",
        text: "Defina um limite por dia, semana ou mês: um para todos ou um para cada pessoa.",
      },
      export: {
        title: "Outros programas",
        text: "Tudo o que dá para fazer no programa, outro software faz pela API. Sua loja virtual pode criar pedidos, por exemplo. Essa ligação a gente monta nas horas de implantação.",
      },
      exit: {
        title: "Se você sair",
        text: "Você leva o banco de dados e todos os arquivos. O código-fonte é aberto (GPL-3.0 no núcleo, MIT no resto) e se chama next-vibe. Com essas duas coisas, o sistema roda sem a gente.",
      },
      contract: {
        title: "Tratamento de dados",
        text: "Antes de receber qualquer dado seu, assinamos com você um contrato de tratamento de dados.",
      },
    },
  },
  duties: {
    title: "{{country}}: o que funciona e o que ainda não.",
    general: "Impostos, fatura eletrônica\ne mudança de dados.",
    states: { full: "Funciona", partly: "Em parte" },
    /** Under the title: which country the answers are for. */
    country: {
      own: "Como está hoje. País: {{country}}.",
      general:
        "As regras fiscais do seu país ainda não estão no programa. Isto aqui já funciona hoje.",
      other:
        "{{country}}: suas regras fiscais ainda não estão no programa. O que você vê aqui vale para {{shown}}.",
      open: "Escolha seu país no alto da página para ver o que funciona lá.",
      list: "Por enquanto, estão incluídos: {{countries}}.",
    },
    items: {
      eInvoice: {
        DE: {
          title: "Fatura eletrônica",
          text: "Você envia e importa ZUGFeRD e XRechnung. Só falta o envio pela rede Peppol.",
        },
        AT: {
          title: "Fatura eletrônica",
          text: "Você cria e importa arquivos ZUGFeRD e Peppol. Por enquanto, quem encaminha os arquivos é você.",
        },
        SK: {
          title: "eFaktúra",
          text: "Na Eslováquia é obrigatória a partir de {{from}}. O {{name}} escreve e lê o arquivo. A entrega precisa ser feita por um serviço certificado.",
        },
        XX: {
          title: "Fatura eletrônica",
          text: "Você cria e importa arquivos Factur-X e Peppol. Se o seu país tem uma plataforma própria, o registro lá é com você.",
        },
        PL: {
          title: "Fatura eletrônica",
          text: "Você cria e importa arquivos Factur-X e Peppol. O {{name}} ainda não comunica com o KSeF.",
        },
        IT: {
          title: "Fatura eletrônica",
          text: "Você cria e importa arquivos Factur-X e Peppol. O {{name}} ainda não envia para o SdI.",
        },
        GLOBAL: {
          title: "Fatura eletrônica",
          text: "Você cria e importa arquivos Factur-X e Peppol. Por enquanto, quem encaminha os arquivos é você.",
        },
      },
      books: {
        DE_HGB: {
          title: "DATEV",
          text: "Seu contador recebe lançamentos e comprovantes no formato DATEV, para SKR03 ou SKR04. Os lançamentos de fechamento voltam em um arquivo.",
        },
        AT_UGB: {
          title: "Contabilidade",
          text: "Contas, balanço e resultado seguem o UGB austríaco. Seu contador recebe o razão em CSV, não no formato BMD.",
        },
        SK_MUJ: {
          title: "Contabilidade",
          text: "O plano de contas eslovaco e o fechamento do ano para pequenas empresas já vêm prontos. O primeiro, revise com seu contador.",
        },
        IFRS: {
          title: "Contabilidade",
          text: "Você começa com um plano de contas geral e ajusta do seu jeito. O plano oficial do seu país ainda não está incluído.",
        },
        GLOBAL: {
          title: "Contabilidade",
          text: "Você começa com um plano de contas geral e ajusta do seu jeito. Há planos nacionais prontos para: {{countries}}.",
        },
      },
      vat: {
        DE_USTVA: {
          title: "ELSTER",
          text: "O {{name}} calcula sua declaração alemã de IVA e entrega o arquivo para o Mein ELSTER. O envio é feito por você, lá.",
        },
        AT_UVA: {
          title: "Declaração de IVA (UVA)",
          text: "O {{name}} calcula cada campo do formulário U30. Quem digita os números no FinanzOnline é você.",
        },
        SK_DPH: {
          title: "Declaração de IVA (DPH)",
          text: "O {{name}} calcula sua declaração de IVA linha por linha. A declaração de controle sai em arquivo. As duas são enviadas por você.",
        },
        GENERIC: {
          title: "Impostos sobre vendas",
          text: "Você informa as alíquotas e o {{name}} soma o imposto. Os números você copia na sua declaração.",
        },
      },
      audit: {
        GDPDU: {
          title: "GoBD",
          text: "Fatura emitida ninguém mais altera. Numa fiscalização, você exporta o ano inteiro. Não temos certificado de auditoria.",
        },
        NONE: {
          title: "Fiscalização",
          text: "Fatura emitida ninguém mais altera. Numa fiscalização, você entrega o razão em CSV, não no formato próprio do fisco.",
        },
      },
      people: {
        RATES: {
          title: "Salários e viagens",
          text: "A folha é calculada pelo escritório de contabilidade e você importa. O {{name}} conhece a diária e o valor por quilômetro do seu país.",
        },
        NO_RATES: {
          title: "Salários e viagens",
          text: "A folha é calculada pelo escritório de contabilidade e você importa. Nas viagens, você lança o que gastou de verdade.",
        },
      },
      move: {
        DE: {
          title: "Mudança dos dados",
          text: "Clientes, fornecedores e produtos vêm do lexoffice, do sevdesk ou do Excel. Você vê cada linha antes de gravar qualquer coisa.",
        },
        AT: {
          title: "Mudança dos dados",
          text: "Clientes, fornecedores e produtos vêm do sevdesk ou do Excel. Você vê cada linha antes de gravar qualquer coisa.",
        },
        SK: {
          title: "Mudança dos dados",
          text: "Clientes e produtos vêm do Excel, e as faturas de fornecedores, do POHODA. Você vê cada linha antes de gravar qualquer coisa.",
        },
        XX: {
          title: "Mudança dos dados",
          text: "Clientes, fornecedores e produtos vêm de uma lista em Excel ou CSV. Você vê cada linha antes de gravar qualquer coisa.",
        },
      },
    },
    /** Goes on behind the text about wages and travel. */
    holidays: {
      KNOWN: "Os feriados já vêm cadastrados.",
      NONE: "Os feriados você mesmo cadastra.",
    },
  },
  wish: {
    /** What people ask for. Each part in brackets becomes a field, in this order. */
    examples: {
      siteReport: {
        sentence:
          "Todo fim de dia quero que a equipe anote [onde esteve], [quanto tempo] e [o que instalou].",
        question: "Eles anotam também o que ficou por fazer?",
      },
      snags: {
        sentence:
          "Antes da entrega quero todas as pendências numa lista: [qual cômodo], [o que falta] e [quem resolve].",
        question: "Cada uma precisa de uma data?",
      },
      keys: {
        sentence:
          "Quero saber [qual chave] está fora, [quem está com ela] e [quando volta].",
        question: "Anoto a caução também?",
      },
      calls: {
        sentence:
          "De cada ligação quero saber [quem era], [qual era o assunto] e [quem retorna].",
        question: "Coloco uma data para o retorno?",
      },
      weakness: {
        sentence:
          "De cada vulnerabilidade quero saber [qual sistema], [qual a gravidade] e [o que exatamente está errado].",
        question: "Dou um prazo para cada uma?",
      },
    },
    title: "Uma frase.\nMais um app.",
    text: "Escreva o que está faltando. A IA cria. Você testa.",
    asks: "A IA tem uma pergunta",
    yes: "Sim",
    no: "Não",
    added: "Adicionado.",
    left: "Beleza, fica de fora.",
    sample: "Exemplo pronto",
    own: "Escreva o seu",
    how: "Sua implantação inclui {{hours}} horas para isso. Depois, a hora custa {{price}}, e só se você pedir.",
  },
  job: {
    title: "Digite uma vez só.",
    text: "A Autocenter Ipezal aprova o orçamento. O orçamento vira pedido, o pedido vira fatura. Quando o dinheiro cai, você envia o arquivo do banco e o programa já sabe do que era.",
    label: "Um serviço, do orçamento ao dinheiro",
    steps: {
      quote: "Orçamento",
      order: "Pedido",
      invoice: "Fatura",
      bank: "Dinheiro",
    },
    /** Where the sale stands, above each of the four screens. */
    state: {
      accepted: "Aprovado",
      toInvoice: "Entregue, ainda sem fatura",
      invoiced: "Entregue e faturado",
      noInvoice: "Ninguém fez ainda",
      sent: "{{number}} foi enviada",
      noMoney: "Primeiro vem a fatura",
      arrived: "O dinheiro caiu. Conciliar?",
      matched: "Paga e conciliada",
    },
    open: "Envie a fatura você mesmo",
    openBank: "Concilie o dinheiro você mesmo",
    see: "Abrir a fatura",
    sent: "Fatura enviada.",
    next: "Ver na página",
  },
  cost: {
    amount: "por mês.\nPara a equipe toda.",
    text: "Mais {{setup}}, uma vez só, pela implantação. A IA você paga conforme usa: uma equipe de {{people}} pessoas pode gastar de {{low}} a {{high}} por mês, nunca acima do seu limite. Preços sem impostos. Cancele quando quiser, e acaba no fim do mês.",
    ai: "Mais a IA conforme o uso, nunca acima do seu limite. Uma equipe de {{people}} pessoas pode gastar de {{low}} a {{high}} por mês.",
    term: "Cancele quando quiser, no fim do mês",
    exit: {
      server: {
        title: "Seu próprio servidor",
        text: "Sua empresa tem o próprio servidor e o próprio banco de dados. Os dados são seus.",
      },
      word: {
        title: "A última palavra é sua",
        text: "Você decide o que a IA precisa perguntar antes. E ela nunca mostra a ninguém o que a pessoa não pode ver.",
      },
      source: {
        title: "O código-fonte é aberto",
        text: "Se um dia a gente fechar, seu programa continua rodando. Qualquer empresa de TI pode assumir.",
      },
    },
    includes: {
      install: {
        title: "Seu próprio sistema",
        text: "Montado e pronto, no nosso servidor ou no seu.",
      },
      access: {
        title: "Acesso para a equipe",
        text: "Cada pessoa tem o próprio login e vê só o que deve.",
      },
      hours: {
        title: "{{hours}} horas do nosso trabalho",
        text: "Para trazer seus dados, por exemplo, ou criar seu primeiro app. Depois, a hora custa {{price}} sem impostos, e só se você pedir.",
      },
    },
    all: "Ver todos os preços",
  },
  prices: {
    metaTitle: "Preços do {{name}}",
    text: "Três pessoas ou trinta, um app ou os {{count}}: o preço é o mesmo.",
    start: "{{price}} para começar.\nVeja o que vem junto:",
    terms:
      "Sem impostos, no nosso servidor. Cancele quando quiser, e acaba no fim do mês.",
    perMonthNet: "por mês, sem impostos",
    cloud: {
      name: "No nosso servidor",
      text: "Um servidor só para a sua empresa. Montamos junto com você, pessoalmente. Hospedagem, atualizações e manutenção incluídas.",
    },
    server: {
      name: "No seu servidor",
      text: "Tudo roda dentro da sua empresa. Nós instalamos e cuidamos. Para o fornecedor do modelo vai só o que a IA precisa para responder.",
      cta: "Pedir orçamento",
      enquiry: "Queremos rodar o {{name}} no nosso próprio servidor.",
    },
    self: {
      text: "Tem gente de TI? O software do {{name}} é aberto: dá para instalar e cuidar por conta própria, de graça.",
      cta: "Mais sobre a tecnologia",
    },
    setup: "Implantação, uma vez",
    safety: {
      title: "E se …",
      items: {
        backup: {
          title: "o servidor cair?",
          text: "Se for o nosso, colocamos de volta no ar, sem cobrar a mais. Seus dados voltam do backup. O orçamento diz de quanto em quanto tempo fazemos um e onde ele fica. Antes de começar, restauramos um para provar que funciona.",
        },
        help: {
          title: "alguma coisa não funcionar?",
          text: "Mande um e-mail que a gente resolve. Não temos atendimento por telefone.",
        },
        leave: {
          title: "eu quiser sair?",
          text: "Mande um e-mail, e acaba no fim do mês. Quer seus dados? Você recebe tudo: o banco de dados e todos os arquivos. Guardamos uma cópia por 90 dias e depois apagamos.",
        },
        gone: {
          title: "o {{name}} fechar?",
          text: "O código-fonte é aberto e os dados são seus. Qualquer empresa de TI pode manter o programa rodando.",
        },
      },
    },
    detailsTitle: "Mais alguma dúvida sobre o preço?",
    details: {
      usage: {
        title: "Quanto custa a IA?",
        text: "Digamos que {{people}} pessoas façam {{questions}} perguntas por dia cada uma, {{days}} dias úteis por mês. Com o {{small}}, sai por volta de {{low}} por mês. Com o {{large}}, por volta de {{high}}. Os dois sem impostos, e nunca acima do limite que você definir.",
      },
      pay: {
        title: "Como pago?",
        text: "Mandamos a fatura todo mês. Você paga por transferência ou cartão. O primeiro mês começa no dia em que seu sistema fica pronto.",
      },
      who: {
        title: "Quem pode contratar?",
        text: "Empresas e órgãos públicos. Não vendemos para pessoa física.",
      },
    },
  },
  contact: {
    /** What the page was about decides what it asks at the end. */
    about: {
      desk: {
        title: "O que ainda está na sua mesa?",
        text: "Uma frase basta. Respondemos até o próximo dia útil.",
      },
      prices: {
        title: "Do que você precisa?",
        text: "Uma frase basta. Respondemos até o próximo dia útil.",
      },
      technology: {
        title: "Ficou alguma dúvida?",
        text: "Pergunte, ou mande isto antes para o seu pessoal de TI. Respondemos até o próximo dia útil.",
      },
    },
    direct: "Prefere e-mail?",
    reads:
      "Quem lê sua mensagem é o proprietário e a Thea, nossa assistente de IA.",
    plain: "Tenho interesse no {{name}}. Por favor, entrem em contato.",
    fields: {
      message: "Sua frase (opcional)",
      name: "Seu nome",
      email: "Seu e-mail",
    },
    problems: {
      message: "O texto ficou longo demais. Encurte um pouco, por favor.",
      name: "Diga seu nome, por favor.",
      email: "Informe um e-mail válido para a gente responder.",
    },
    send: "Enviar mensagem",
    failed:
      "Sua mensagem não chegou. Tente de novo ou escreva para o endereço do aviso legal.",
    sent: {
      title: "Obrigado. Recebemos.",
      text: "Escrevemos para você até o próximo dia útil.",
    },
  },
  footer: {
    imprint: "Aviso legal",
    privacy: "Privacidade",
    technology: "Tecnologia",
  },
  missing: {
    metaTitle: "Página não encontrada",
    title: "Esta página\nnão existe.",
    text: "Talvez ela tenha mudado de lugar. Todos os apps e os preços estão aqui:",
  },
  imprint: {
    title: "Aviso legal",
    description: "Quem opera o {{name}} e como falar com a gente.",
    provider: "Prestador",
    contact: "Contato",
    responsible: "Responsável pelo conteúdo",
  },
  privacy: {
    title: "Privacidade",
    description: "Quais dados este site trata e por quê.",
    controller: {
      title: "Controlador",
    },
    visit: {
      title: "Quando você visita a página",
      text: "Na primeira visita, nosso servidor cria um registro: um identificador aleatório do navegador, seu endereço IP e o país a que ele pertence, seu navegador, aparelho e idioma, e a página de onde você veio. Usamos isso para proteger o site contra ataques e o formulário contra abusos, e para ver como os visitantes chegam até nós. Esse é o nosso interesse legítimo (art. 6º, nº 1, alínea f do RGPD). Não usamos ferramentas de análise de terceiros.",
    },
    cookies: {
      title: "Cookies",
      text: "Dois cookies guardam o identificador do navegador e duram até dez anos. Um protege os formulários contra requisições forjadas e expira depois de um dia. Outros lembram seu idioma e país. Não há cookies de publicidade aqui.",
    },
    form: {
      title: "Quando você escreve para nós",
      text: "Guardamos seu nome, e-mail e mensagem, o horário e a página de onde você enviou o formulário. Precisamos disso para responder e preparar um orçamento (art. 6º, nº 1, alínea b do RGPD).",
    },
    readers: {
      title: "Quem lê sua mensagem",
      text: "Sua mensagem fica guardada no nosso banco de dados e chega por e-mail a duas caixas de entrada do nosso servidor de e-mail. Uma é do operador, a outra é da nossa assistente de IA, Thea. Quando a Thea lê a mensagem, o conteúdo vai para o fornecedor do modelo de linguagem dela nos EUA, a Anthropic ou a OpenAI.",
    },
    hosting: {
      title: "Onde ficam os dados",
      text: "Alugamos nossos servidores da Hostinger, em centros de dados na Alemanha. Nosso servidor de e-mail fica na hosttech, na Suíça, país coberto por uma decisão de adequação da UE. E-mails para endereços da Microsoft e da Deutsche Telekom saem pelo Amazon SES, na Suécia.",
    },
    storage: {
      title: "Por quanto tempo guardamos",
      text: "Apagamos os registros de erro depois de 180 dias. Apagamos seu registro de visitante se você nunca escreveu para nós e não voltou em doze meses. Sua mensagem não é apagada automaticamente, mas assim que você pedir.",
    },
    rights: {
      title: "Seus direitos",
      text: "Você pode pedir acesso, correção, exclusão, restrição e portabilidade dos seus dados e se opor ao tratamento. Pode reclamar à autoridade de proteção de dados da Baviera (BayLDA), em Ansbach.",
    },
  },
};
