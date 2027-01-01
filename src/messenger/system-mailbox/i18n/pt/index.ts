import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  attachments: {
    label: "Anexos",
    hint: "Escolha ou arraste até {{count}} documentos ou imagens, com um máximo de {{size}} no total.",
    description:
      "Nas ferramentas, indique os caminhos ou as referências dos ficheiros guardados (@path).",
    invalid: "Escolha um documento ou uma imagem num formato compatível.",
    tooLarge: "Os anexos podem ter até {{size}} no total.",
    unreadable: "Não foi possível ler o anexo.",
    tooMany: "Escolha até {{count}} ficheiros.",
    remove: "Remover anexos",
  },
  dailyMail: {
    previous: "Comparação com o período anterior",
    action:
      "Confira os novos erros e os alertas financeiros antes de tomar decisões com base nos totais.",
    subject: "Estado diário",
    window: "Estado da plataforma nas últimas {{hours}} h",
    generated: "Gerado",
    skipped: "Secções omitidas",
    failed: "falhou",
    missing: "Falta a tabela {{table}}",
    finance: "Finanças",
    signups: "Registos",
    subscriptions: "Subscrições",
    credits: "Créditos",
    funnel: "Funil de conversão",
    incidents: "Incidentes de tarefas",
    tasks: "Execuções de cron",
    errors: "Erros em produção",
    newUsers: "Novos utilizadores",
    totalUsers: "Total de utilizadores",
    automated:
      "Registos automáticos: {{count}} (incluídos nos novos utilizadores)",
    wave: "Uma vaga de registos partilha agora créditos gratuitos: {{count}} contas, {{wave}}. Desfazer: {{command}}",
    activeSubs: "Subscrições ativas",
    newSubs: "Novas",
    canceled: "Canceladas",
    spent: "Créditos gastos: {{credits}} ({{events}} eventos de utilização)",
    purchased: "Créditos comprados",
    visits: "Visitas",
    chats: "Conversas",
    signup: "Registos",
    paid: "Pagamentos",
    retained: "Retidos",
    opened: "Abertos no período",
    open: "Abertos agora",
    runs: "Execuções",
    failedRuns: "Falharam ou excederam o tempo",
    distinct: "Erros distintos: {{count}} ({{total}} ocorrências)",
    occurrences: "{{count}} ocorrências",
  },
  category: "Caixa de e-mail da plataforma",
  tag: "Caixa de e-mail da plataforma",

  task: {
    description:
      "Prepare o relatório interno diário e envie pela caixa de e-mail da plataforma",
  },

  send: {
    title: "Enviar e-mail da plataforma",
    titleShort: "Enviar e-mail",
    description:
      "Envie um e-mail transacional pela caixa da plataforma e guarde uma cópia em Enviados",
    container: {
      title: "Enviar e-mail da plataforma",
      description:
        "Uma mensagem para um destinatário. A cópia fica em Enviados após a entrega.",
    },
    fields: {
      to: {
        label: "Destinatário",
        description: "Um único endereço de e-mail",
        placeholder: "name@example.com",
      },
      subject: {
        label: "Assunto",
        description: "Linha de assunto",
        placeholder: "Qual é o assunto?",
      },
      body: {
        label: "Mensagem",
        description: "Corpo em texto simples",
        placeholder: "Escreva a mensagem...",
      },
      html: {
        label: "Corpo em HTML",
        description: "Versão em HTML simples (opcional)",
        placeholder: "<p>HTML opcional</p>",
      },
    },
    response: {
      messageId: "ID da mensagem",
      from: "De",
      to: "Até",
      storedInSent: "Guardado em Enviados",
      sentFolder: "Pasta Enviados",
      sentLastHour: "Enviados na última hora",
      rateLimitPerHour: "Limite por hora",
      waiting: "Aguardando envio",
    },
    widget: {
      submit: "Enviar e-mail",
      submitting: "Enviando...",
      sent: "E-mail enviado",
      filed: "Guardado em Enviados",
      waiting:
        "Ainda não enviado: limite por hora atingido. O e-mail sai sozinho.",
      notFiled: "Entregue, com falha ao guardar em Enviados",
      yes: "Sim",
      no: "Não",
    },
    success: {
      title: "E-mail enviado",
      description: "O servidor de e-mail recebeu a mensagem",
    },
  },

  inbox: {
    folders: {
      inbox: "Caixa de entrada",
      sent: "Enviados",
    },
    title: "Caixa de entrada da plataforma",
    titleShort: "Caixa de entrada da plataforma",
    description: "Liste as mensagens recentes da pasta INBOX da plataforma",
    container: {
      title: "Caixa de entrada da plataforma",
      description:
        "As mais recentes aparecem primeiro. Você pode ler sem marcar como lida.",
    },
    fields: {
      limit: {
        label: "Limite",
        description: "Número de mensagens a retornar (1-200)",
        placeholder: "20",
      },
      beforeUid: {
        label: "Antes do UID",
        description:
          "Mostra as mensagens anteriores a este UID. Deixe em branco para ver as mais recentes.",
      },
      unreadOnly: {
        label: "Apenas não lidas",
        description: "Retorne apenas as mensagens não lidas",
      },
      folder: {
        label: "Pasta",
        description: "Pasta de e-mail a listar (Caixa de entrada ou Enviados)",
      },
    },
    response: {
      nextBeforeUid: "UID limite para a próxima página",
      address: "Caixa de e-mail",
      messages: {
        forwardedFrom: "Reencaminhado de {{sender}}",
        forwardedFromLabel: "Remetente original",
        title: "Mensagens",
        uid: "UID",
        from: "De",
        subject: "Assunto",
        date: "Data",
        snippet: "Trecho",
        unread: "Não lida",
      },
    },
    widget: {
      clearFilters: "Limpar filtros",
      search: "Buscar nos e-mails",
      previousPage: "Mensagens mais recentes",
      nextPage: "Mensagens mais antigas",
      submit: "Atualizar caixa de entrada",
      submitting: "Carregando...",
      empty: "Nenhuma mensagem",
      emptyDescription: "Nenhuma mensagem corresponde aos filtros.",
      unread: "Não lida",
      noSubject: "(sem assunto)",
      open: "Abertura",
    },
    success: {
      title: "Caixa de entrada carregada",
      description:
        "As mensagens da caixa de e-mail da plataforma foram carregadas",
    },
  },

  message: {
    attachmentExport: {
      title: "Salvar anexo do e-mail",
      description:
        "Execute mail-read-attachment na CLI com o UID da mensagem, o valor UIDVALIDITY da caixa de entrada e o ID da parte exibidos por mail-read.",
      done: "Anexo salvo",
    },
    title: "Ler e-mail da plataforma",
    titleShort: "Ler e-mail",
    description: "Consulte uma mensagem da pasta INBOX da plataforma pelo UID",
    container: {
      title: "Ler e-mail da plataforma",
      description:
        "Leia o texto completo de uma mensagem sem marcá-la como lida.",
    },
    fields: {
      uid: {
        label: "UID",
        description: "UID da mensagem na lista da caixa de entrada",
        placeholder: "42",
      },
    },
    response: {
      uid: "UID",
      from: "De",
      to: "Até",
      subject: "Assunto",
      date: "Data",
      messageId: "ID da mensagem",
      unread: "Não lida",
      bodyText: "Corpo da mensagem",
      attachments: {
        title: "Anexos",
        partId: "ID da parte",
        filename: "Nome do arquivo",
        mimeType: "Tipo MIME",
        size: "Tamanho",
      },
    },
    widget: {
      submit: "Ler mensagem",
      submitting: "Carregando...",
      unread: "Não lida",
      noSubject: "(sem assunto)",
      unnamedAttachment: "(anexo sem nome)",
    },
    success: {
      title: "Mensagem carregada",
      description: "A mensagem da caixa de e-mail da plataforma foi carregada",
    },
  },

  report: {
    title: "Relatório diário da plataforma",
    titleShort: "Relatório diário",
    description:
      "Prepare o relatório das últimas 24 horas da plataforma e envie pela caixa de e-mail da plataforma",
    container: {
      title: "Relatório diário da plataforma",
      description:
        "Cadastros, assinaturas, gasto de créditos, funil, incidentes em tarefas e erros. Em texto simples.",
    },
    fields: {
      to: {
        label: "Destinatário",
        description:
          "Deixe em branco para usar o endereço configurado para relatórios",
        placeholder: "name@example.com",
      },
      dryRun: {
        label: "Só visualizar",
        description: "Prepare o relatório sem enviá-lo",
      },
    },
    response: {
      subject: "Assunto",
      body: "Relatório",
      recipient: "Destinatário",
      sent: "Enviados",
      sections: "Seções incluídas",
      skippedSections: "Seções omitidas",
    },
    widget: {
      submit: "Enviar relatório",
      submitting: "Preparando...",
      sent: "Relatório enviado",
      preview: "Prévia",
    },
    success: {
      title: "Relatório pronto",
      description: "O relatório diário foi preparado",
    },
  },

  replyProtection: {
    allowSecondReply: "Permitir uma segunda resposta",
    secondReplyReason: "Motivo para enviar uma segunda resposta",
    answered: "Respondido",
    inReplyTo: "ID da mensagem em In-Reply-To",
    references: "References",
    referencesDescription:
      "Insira os IDs das mensagens separados por espaços, começando pelo mais antigo. Se In-Reply-To estiver vazio, o último ID indica a mensagem à qual está a responder.",
  },
  ops: {
    readEInvoice: "Ler como fatura eletrónica",
    replyDraft: {
      title: "Salvar rascunho de resposta",
      description:
        "Salva uma resposta na pasta Rascunhos do e-mail para revisão.",
      folder: "Pasta Rascunhos",
      done: "Rascunho salvo",
      submit: "Salvar rascunho",
      submitting: "Salvando rascunho…",
    },
    unreadCount: "Não lida",
    matchingCount: "Mensagens encontradas",
    uidValidity: {
      label: "Validade dos UIDs da caixa de entrada",
      description:
        "Copie o valor de validade dos UIDs na lista da caixa de entrada.",
    },
    body: {
      label: "Mensagem em Markdown",
      description:
        "Use títulos, listas e tabelas. O e-mail também inclui uma versão em texto simples.",
    },
    tagLinks: {
      label: "Marcar links de prospecção",
      description:
        "Adicione parâmetros UTM aos links de unbottled.ai. Deixe desativado para backlinks e artigos.",
    },
    utmCampaign: "Campanha UTM (opcional)",
    utmContent: "Conteúdo UTM (opcional)",
    markSeen: {
      title: "Marcar e-mail como lido",
      description:
        "Marque mensagens da caixa de entrada como lidas usando seus UIDs de IMAP.",
      uids: "UIDs das mensagens",
      uidDescription: "Copie cada UID da lista da caixa de entrada.",
      marked: "Marcadas como lidas",
      missing: "UIDs ausentes na caixa de entrada",
      none: "Nenhum",
      submit: "Marcar como lido",
      submitting: "Atualizando…",
      done: "Marcações de e-mail atualizadas",
      doneDescription:
        "Confira quais UIDs foram marcados e quais não foram encontrados.",
    },
    suppression: {
      title: "Importar regras de bloqueio de contato",
      description:
        "Adicione regras de endereço e domínio à lista compartilhada de bloqueio de contato.",
      digests: "Hashes das regras",
      digestDescription:
        "Informe os hashes SHA-256 das regras normalizadas, em minúsculas.",
      accepted: "Regras aceitas",
      added: "Novas regras adicionadas",
      submit: "Importar regras",
      importing: "Importando…",
      done: "Regras de bloqueio de contato importadas",
      doneDescription:
        "As regras aceitas valem para respostas da caixa de e-mail e envios em Markdown.",
    },
    ticketRef: {
      label: "Salvo no ticket",
      description:
        "Ticket em que este e-mail ficou salvo como resposta do suporte. Vazio se o assunto não indicar nenhum ticket.",
    },
    reply: {
      title: "Responder e-mail",
      description:
        "Envie uma resposta em Markdown na conversa da mensagem selecionada na caixa de entrada. Se o assunto tiver um número de ticket como [#T-42] e a resposta for para o cliente desse ticket, ela também fica salva no ticket como resposta do suporte.",
      submit: "Enviar resposta",
    },
    send: {
      title: "Enviar e-mail em Markdown",
      description:
        "Envie uma mensagem da caixa de e-mail da Thea para um destinatário. Coloque um número de ticket como [#T-42] no assunto e o e-mail também fica salvo nesse ticket como resposta do suporte.",
      recipient: "Informe o endereço de e-mail do destinatário.",
    },
    fileInvoice: {
      title: "Registrar anexo como fatura de fornecedor",
      titleShort: "Registrar fatura anexa",
      description:
        "Busca um anexo PDF de uma mensagem da caixa de entrada e processa pelo fluxo de envio de fatura de fornecedor (leitura, deduplicação por SHA-256, conciliação bancária e rascunho).",
      fields: {
        partId: {
          label: "ID da parte do anexo",
          description: "ID da parte do anexo PDF obtido no mail-read.",
          placeholder: "2",
        },
        companyId: {
          label: "Empresa",
          description: "A empresa que recebeu a fatura.",
        },
        vendorId: {
          label: "Fornecedor",
          description: "O fornecedor que enviou a fatura.",
        },
        filename: {
          label: "Nome do arquivo",
          description:
            "Nome opcional para arquivamento. Por padrão usa o nome do anexo.",
        },
        debitAccountId: {
          label: "Conta de lançamento",
          description:
            "Conta de despesa para esta fatura ou conta de saldo pré-pago para recargas.",
        },
        reference: {
          label: "Número da fatura",
          description: "Corrija se a leitura estiver incorreta.",
        },
        date: {
          label: "Data da fatura",
          description: "Data impressa na fatura.",
        },
        currency: {
          label: "Moeda",
          description: "Moeda da fatura.",
        },
        grossAmount: {
          label: "Total com impostos",
          description:
            "Valor total cobrado pelo fornecedor com ponto decimal, ex.: 119.00.",
        },
        taxAmount: {
          label: "Imposto",
          description: "Imposto indicado na fatura. Informe 0 se não houver.",
        },
        bankDraftBillId: {
          label: "Pagamento já lançado",
          description:
            "Rascunho criado a partir do pagamento bancário que aguarda esta fatura.",
        },
        dryRun: {
          label: "Somente ler, não salvar",
          description:
            "Mostra os dados lidos e os pagamentos correspondentes sem salvar uma fatura.",
        },
      },
      response: {
        documentSha256: "SHA-256 do documento",
        outcome: "Resultado",
        extracted: "Lido do PDF",
        issue: "Problema de leitura",
        missing: "Campos pendentes",
        billId: "Fatura",
        archivedOriginalId: "Original arquivado",
        bankMatches: "Pagamentos bancários correspondentes",
      },
      widget: {
        actionButton: "Registrar como fatura de fornecedor",
        attachmentSummary: "Anexo",
      },
      success: {
        title: "Anexo de fatura processado",
        description:
          "O anexo PDF foi processado pelo fluxo de envio de faturas de fornecedor.",
      },
    },
  },

  errors: {
    replyAlreadySent:
      "Já foi enviada uma resposta às {{time}} com o assunto «{{subject}}».",
    replyReserved:
      "Foi reservada uma resposta com o assunto «{{subject}}» às {{time}}. O envio está pendente ou não foi possível confirmá-lo.",
    secondReplyReasonRequired:
      "Indique o motivo para enviar uma segunda resposta.",
    invalidReplyHeaders:
      "Use IDs de mensagem válidos em In-Reply-To e References.",
    replyCheckFailed:
      "Não foi possível verificar ou reservar a resposta. Nenhum e-mail foi enviado.",
    mailDeliveryFailed: "O servidor de e-mail não aceitou a mensagem.",
    mailConnectionFailed: "Não foi possível conectar à caixa de e-mail.",
    cannotReply: "Esta mensagem precisa de um único endereço de resposta.",
    replyInvalidMessageId: "O Message-ID desta mensagem é inválido.",
    replySelfAddress:
      "O endereço de resposta pertence a esta caixa de correio.",
    replyOriginalUnresolved:
      "Não foi possível identificar a mensagem original neste encaminhamento.",
    staleInbox:
      "Os IDs da caixa de entrada mudaram. Atualize a caixa de entrada e use os IDs atuais.",
    suppressionUnavailable:
      "A lista compartilhada de bloqueio de contato está indisponível.",
    suppressedRecipient: "O destinatário está na lista de bloqueio de contato.",
    neverContactRecipient:
      "Este endereço está na lista de nunca contatar. Nada foi enviado.",
    unauthorized: {
      title: "Acesso não autorizado",
      description: "Autenticação obrigatória",
    },
    forbidden: {
      title: "Acesso negado",
      description:
        "Apenas administradores podem usar a caixa de e-mail da plataforma",
    },
    server: {
      title: "Erro no servidor",
      description: "A solicitação à caixa de e-mail da plataforma falhou",
    },
    unknown: {
      title: "Erro desconhecido",
      description: "Ocorreu um erro desconhecido",
    },
    validation: {
      title: "Erro de validação",
      description: "Parâmetros da solicitação inválidos",
    },
    notConfigured:
      "A caixa de e-mail da plataforma ainda precisa de configuração. Defina THEA_MAIL_ADDRESS, THEA_MAIL_HOST e THEA_MAIL_PASSWORD.",
    invalidRecipient:
      "Informe um único endereço de e-mail válido como destinatário",
    noRecipient: "Informe um destinatário ou defina THEA_MAIL_REPORT_TO.",
    smtpFailed: "O servidor de e-mail recusou a mensagem ({{error}})",
    imapFailed: "Não foi possível acessar a caixa de e-mail ({{error}})",
    messageNotFound:
      "Não há mensagem com esse UID nesta pasta. Cada pasta numera as próprias mensagens: pegue o UID e a pasta em system-mail-inbox.",
    attachmentNotFound:
      "Nenhum anexo com esse ID de parte foi encontrado nesta mensagem",
    attachmentNotPdf: "O anexo selecionado não é um arquivo PDF válido.",
    attachmentTooLarge: "O anexo selecionado é maior que 2 MB.",
    reportFailed: "Não foi possível preparar o relatório ({{error}})",
  },
};
