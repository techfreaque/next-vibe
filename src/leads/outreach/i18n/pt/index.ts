import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Prospecção",
  tags: {
    outreach: "prospecção",
    crm: "crm",
    deals: "acordos",
    import: "importação",
  },
  enums: {
    currency: { eur: "EUR", usd: "USD", pln: "PLN" },
    contactStatus: {
      sent: "Enviado",
      replied: "Respondeu",
      interested: "Demonstrou interesse",
      deal: "Fechou acordo",
      declined: "Recusou",
      optOut: "Pediu para sair da lista",
      bounced: "Falha na entrega",
    },
    contactKind: {
      creator: "Criador de conteúdo",
      newsletter: "Newsletter",
      directory: "Diretório",
      other: "Outro",
    },
    direction: {
      out: "Enviamos",
      in: "O contato respondeu",
    },
    dealStatus: {
      proposed: "Proposto",
      committed: "Confirmado",
      paid: "Pago",
      canceled: "Cancelado",
    },
    angleGroup: {
      affiliate: "A · Afiliação",
      audienceFit: "B · Afinidade com o público",
      mission: "C · Liberdade de expressão / privacidade",
      tryIt: "D · Teste / inclusão em diretório",
      video: "Consulta sobre vídeo",
      infoFirst: "Primeiro, saber o preço",
      negotiation: "Negociação",
      other: "Outro",
    },
    attributionBasis: {
      tracked: "Link rastreado / código de indicação",
      channel: "Canal inteiro",
      none: "Sem rastreamento",
    },
  },
  crm: {
    get: {
      title: "CRM de prospecção",
      titleShort: "Prospecção",
      description:
        "Acompanhe quem recebeu uma proposta, em que etapa está e quantos cadastros e quanta receita vieram dos acordos pagos.",
      fields: {
        status: {
          label: "Situação",
          description: "Mostre apenas contatos nesta situação",
        },
        kind: {
          label: "Tipo",
          description: "Criador de conteúdo, newsletter, diretório ou outro",
        },
        angle: {
          label: "Abordagem",
          description: "Prefixo da abordagem, como A, B-audience-fit ou VIDEO",
          placeholder: "B-audience-fit",
        },
        search: {
          label: "Buscar",
          description: "Nome, e-mail, assunto ou notas",
          placeholder: "Buscar por nome, e-mail ou assunto…",
        },
        page: { label: "Página", description: "Número da página" },
        limit: { label: "Por página", description: "Contatos por página" },
      },
      response: {
        summary: "Resumo",
        angles: "Abordagens",
        contacts: "Contatos",
        deals: "Acordos",
        dealTotals: "Totais dos acordos",
      },
      widget: {
        title: "Prospecção",
        subtitle:
          "Quem recebeu a proposta, quem respondeu e o que cada acordo pago entregou.",
        refresh: "Atualizar",
        back: "Voltar",
        previousPage: "Página anterior",
        nextPage: "Próxima página",
        addContact: "Registrar contato",
        addDeal: "Adicionar acordo",
        import: "Importar histórico",
        loading: "Carregando dados de prospecção…",
        allStatuses: "Todos",
        clearFilters: "Limpar filtros",
        kpi: {
          contacts: "Contatos",
          replyRate: "Taxa de resposta",
          replyRateHint: "{{replied}} de {{total}} responderam",
          deals: "Acordos pagos",
          spent: "Total gasto",
          spentHint: "{{committed}} em pagamentos pendentes",
        },
        angles: {
          title: "Abordagens",
          hint: "Taxa de resposta por abordagem. Priorize as que mais geram respostas.",
          row: "{{contacts}} contatados · {{replied}} responderam",
        },
        contacts: {
          title: "Contatos",
          columns: {
            contact: "Contato",
            status: "Situação",
            angle: "Abordagem",
            last: "Último contato",
            touches: "E-mails",
          },
          showing: "{{start}}–{{end}} de {{total}}",
          never: "nunca",
          replied: "respondeu em {{date}}",
        },
        deals: {
          prepareBill: "Preparar fatura de fornecedor",
          title: "Acordos pagos",
          hint: "Compare o valor gasto com as visitas, os cadastros e a receita que o link rastreado ou o código de indicação de cada acordo trouxe.",
          columns: {
            deal: "Fechou acordo",
            status: "Situação",
            spend: "Gasto",
            visits: "Visitas",
            signups: "Cadastros",
            paying: "Pagantes",
            revenue: "Receita",
            costPerSignup: "Custo por cadastro",
          },
          live: "publicado em {{date}}",
          basisChannel: "dados do canal inteiro",
          basisNone:
            "sem link, campanha ou código de indicação para atribuir os resultados",
          empty: {
            title: "Ainda não há acordos pagos",
            hint: "Registre o acordo assim que o criador aceitar o preço. Vincule o link rastreado ou o código de indicação para acompanhar os resultados aqui.",
          },
        },
        empty: {
          title: "Nenhum contato de prospecção registrado",
          hint: "Importe o histórico de envios ou registre cada e-mail ao enviar.",
          cta: "Importar histórico de envios",
          filtered: "Nenhum contato corresponde a esses filtros",
        },
        text: {
          header:
            "{{total}} contatos · {{replied}} responderam ({{rate}}) · acordos pagos: {{deals}}",
          statusLine: "Situação: {{counts}}",
          anglesTitle: "Abordagens (contatados / responderam):",
          contactsTitle: "Contatos {{start}}-{{end}} de {{total}}:",
          dealsTitle: "Acordos pagos:",
          dealLine:
            "{{name}} · {{deliverable}} · {{amount}} {{status}} · visitas {{visits}} · cadastros {{signups}} · pagantes {{paying}} · receita {{revenue}} · custo por cadastro {{cps}}",
          pageHint:
            "Página {{page}}/{{pages}}. Use --page={{next}} para ver mais",
          noContacts: "Nenhum contato encontrado.",
          noDeals: "Nenhum acordo pago registrado.",
        },
      },
    },
  },
  contact: {
    post: {
      title: "Registrar contato de prospecção",
      titleShort: "Registrar contato",
      description:
        "Crie ou atualize um contato pelo e-mail. Informe o assunto para registrar o e-mail que você acabou de enviar ou receber.",
      fields: {
        email: {
          label: "E-mail",
          description:
            "E-mail do contato. Maiúsculas e minúsculas são tratadas da mesma forma.",
          placeholder: "hello@creator.com",
        },
        name: {
          label: "Nome",
          description: "Criador de conteúdo, veículo de comunicação ou pessoa",
          placeholder: "AI Anytime (Sonu)",
        },
        kind: {
          label: "Tipo",
          description: "Criador de conteúdo, newsletter, diretório ou outro",
        },
        url: {
          label: "URL",
          description: "Página do canal, site ou newsletter",
          placeholder: "https://youtube.com/@creator",
        },
        angle: {
          label: "Abordagem",
          description:
            "Abordagem da proposta, como A-affiliate ou B-audience-fit",
          placeholder: "B-audience-fit",
        },
        status: {
          label: "Situação",
          description:
            "A situação só avança (sent → replied → interested → deal). As situações que encerram a prospecção sempre se aplicam.",
        },
        forceStatus: {
          label: "Forçar situação",
          description:
            "Aplique exatamente a situação informada, mesmo que seja uma etapa anterior",
        },
        notes: {
          label: "Notas",
          description: "Substitui as notas do contato",
          placeholder:
            "Tabela de preços: $550 por integração, 20-150 mil visualizações",
        },
        refCode: {
          label: "Código de indicação",
          description: "Código de indicação que o contato recebeu",
          placeholder: "moemoe",
        },
        channel: {
          label: "Canal",
          description:
            "Identificador do canal de aquisição, como youtube ou newsletter",
          placeholder: "youtube",
        },
        campaignLinkId: {
          label: "Link da campanha",
          description: "Escolha o link enviado para esse contato.",
        },
        subject: {
          label: "Assunto do e-mail",
          description: "Preencha para registrar este e-mail no histórico",
          placeholder: "Seu público já procura isso",
        },
        direction: {
          label: "Direção do e-mail",
          description: "E-mail que enviamos (padrão) ou resposta do contato",
        },
        at: {
          label: "Enviado em",
          description:
            "Momento do envio. Por padrão, usa a data e a hora atuais.",
        },
        touchNote: {
          label: "Nota sobre o e-mail",
          description: "O que o e-mail informou ou pediu",
          placeholder: "Pediu a tabela de preços",
        },
      },
      response: {
        id: "ID do contato",
        created: "Criado",
        status: "Situação",
        previousStatus: "Situação anterior",
        touchLogged: "E-mail registrado",
        contactCount: "E-mails enviados",
        warning: "Aviso",
      },
      widget: {
        back: "Voltar",
        hint: "Salve o contato e o link da campanha. Preencha os dados do e-mail para registrar uma conversa anterior.",
        touchSection: "Este e-mail",
        contactSection: "Contato",
        submit: "Salvar contato",
        warnOptOut:
          "Este contato pediu para sair da lista. Não envie mais e-mails para ele.",
        warnBounced:
          "Já houve falha na entrega para este endereço. Confira antes de enviar.",
        saved: "{{status}} · e-mails enviados: {{count}}",
      },
    },
  },
  deal: {
    post: {
      title: "Salvar acordo de prospecção",
      titleShort: "Salvar acordo",
      description:
        "Registre um acordo pago para um contato ou atualize um acordo pelo ID. Vincule o link da campanha, utm_campaign ou o código de indicação para medir os resultados.",
      fields: {
        id: {
          label: "ID do acordo",
          description: "Preencha para atualizar um acordo existente",
        },
        contactEmail: {
          label: "E-mail do contato",
          description:
            "Obrigatório para novos acordos. Se o contato ainda não existir, ele será criado.",
          placeholder: "youtube@creator.com",
        },
        contactName: {
          label: "Nome do contato",
          description: "Só é usado se o contato ainda não existir",
          placeholder: "MoeMoe",
        },
        deliverable: {
          label: "Entrega prevista",
          description: "O que o acordo inclui",
          placeholder: "Integração em vídeo no YouTube",
        },
        amount: {
          label: "Valor",
          description: "Preço total, em unidades da moeda selecionada",
        },
        currency: {
          label: "Moeda",
          description: "Moeda do valor informado",
        },
        status: {
          label: "Situação",
          description: "Proposto, confirmado, pago ou cancelado",
        },
        channel: {
          label: "Canal",
          description:
            "Identificador do canal de aquisição, o mesmo usado para os gastos do canal",
          placeholder: "youtube",
        },
        campaignLinkId: {
          label: "Link da campanha",
          description: "Escolha o link usado nesse acordo.",
        },
        utmCampaign: {
          label: "Tag da campanha (UTM)",
          description: "Valor da campanha no link rastreado",
          placeholder: "moemoe-2026-11-14",
        },
        refCode: {
          label: "Código de indicação",
          description: "Código de indicação que o criador divulga",
          placeholder: "moemoe",
        },
        liveAt: {
          label: "Data de publicação",
          description:
            "Data da publicação. A receita é contabilizada a partir desse dia.",
        },
        paidAt: {
          label: "Pago em",
          description:
            "Ao mudar a situação para pago, usa por padrão a data e hora atuais",
        },
        notes: {
          label: "Notas",
          description: "Forma de pagamento, fatura e condições",
          placeholder: "Payoneer, ref 1059964703",
        },
      },
      response: {
        id: "ID do acordo",
        created: "Criado",
        status: "Situação",
        linkFound: "Link da campanha encontrado",
      },
      widget: {
        back: "Voltar",
        hint: "Escolha um link de campanha para atribuir as visitas, os cadastros e a receita a este acordo.",
        submit: "Salvar acordo",
      },
    },
  },
  import: {
    post: {
      title: "Importar histórico de prospecção",
      titleShort: "Importar histórico",
      description:
        "Converta o histórico de envios (linhas separadas por tabulação ou tabelas Markdown) em contatos e registros de interação. Você pode importar de novo: o sistema ignora os e-mails já registrados.",
      fields: {
        content: {
          label: "Conteúdo do histórico",
          description:
            "Cole as linhas do histórico de envios ou as tabelas de sent-log.md. Também funciona em instâncias remotas.",
          placeholder:
            "2026-11-10\tModelFit\tpartnerships@modelfit.io\tA-affiliate\tA recurring cut\tSENT",
        },
        filePaths: {
          label: "Arquivos no servidor",
          description:
            "Caminhos separados por vírgula em .tmp/ no servidor, como .tmp/outreach/sent-log",
          placeholder: ".tmp/outreach/sent-log.md,.tmp/outreach/sent-log",
        },
        ignoreEmails: {
          label: "Ignorar endereços de e-mail",
          description: "Endereços alheios à prospecção, separados por vírgula",
          placeholder: "max@example.com",
        },
        dryRun: {
          label: "Simular importação",
          description: "Leia e conte as linhas sem gravar nada",
        },
      },
      response: {
        rowsParsed: "Linhas processadas",
        contactsCreated: "Contatos criados",
        contactsUpdated: "Contatos atualizados",
        touchesAdded: "E-mails adicionados",
        touchesDuplicate: "Já registrados",
        statusChanges: "Mudanças de situação",
        skipped: "Linhas ignoradas",
        skippedLines: "Motivos para ignorar linhas",
      },
      widget: {
        back: "Voltar",
        hint: "Cole o histórico ou informe os arquivos no servidor. Cada e-mail é registrado uma única vez, mesmo que você importe o histórico de novo.",
        submit: "Importar",
        line: "{{source}}:{{line}} {{reason}}",
      },
    },
  },
  skip: {
    noEmail: "nenhum e-mail válido",
    noDate: "nenhuma data válida",
    skippedStatus: "marcado como SKIPPED",
    ignored: "endereço ignorado",
    columns: "faltam colunas",
    unreadable: "não foi possível ler o arquivo",
    outsideTmp: "caminho fora de .tmp/",
  },
  errors: {
    campaignLinkNotFound:
      "Este link de campanha não está mais disponível. Escolha outro.",
    validation: {
      title: "Dados inválidos",
      description: "Confira os campos destacados",
    },
    unauthorized: {
      title: "Sessão não iniciada",
      description: "Entre com uma conta de administrador",
    },
    forbidden: {
      title: "As ferramentas de prospecção exigem um perfil de administrador",
      description:
        "As ferramentas de prospecção exigem um perfil de administrador",
    },
    notFound: {
      title: "Não encontrado",
      description: "Esse registro não existe",
    },
    conflict: {
      title: "Conflito",
      description: "O registro mudou. Recarregue e tente de novo.",
    },
    server: {
      title: "Erro no servidor",
      description: "Não foi possível concluir a solicitação",
    },
    network: {
      title: "Erro de rede",
      description: "A solicitação não chegou ao servidor",
    },
    unknown: {
      title: "Erro desconhecido",
      description: "Houve uma falha inesperada",
    },
    unsavedChanges: {
      title: "Alterações não salvas",
      description: "Salve ou descarte suas alterações primeiro",
    },
    dealNotFound: "Nenhum acordo com o ID {{id}}",
    dealNeedsContact: "Informe o e-mail do contato para criar um acordo",
    dealNeedsFields:
      "Informe a entrega prevista e o valor para criar um acordo",
    importEmpty:
      "Informe o conteúdo do histórico ou pelo menos um arquivo no servidor",
  },
  success: {
    title: "Concluído",
    description: "Salvo",
  },
};
