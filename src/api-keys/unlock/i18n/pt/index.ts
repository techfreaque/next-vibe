import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  reviewMail: {
    appealCooldown:
      "A conta continua limitada. Outro recurso pode ser apresentado após {{days}} dias.",
    appeal: "Recurso para desbloqueio da API {{id}}",
    check: "Verificação de identidade para desbloqueio da API {{id}}",
    person: "Verificação humana de identidade para desbloqueio da API {{id}}",
    refund: "Recurso contra reembolso preventivo {{id}}",
    instructions:
      "Para evitar compras com cartões roubados, compare o nome no documento com o do titular, confira o rosto e o código manuscrito e leia eventuais recursos antes de decidir.",
    personInstructions:
      "Uma pessoa deve verificar o nome, os dados do cartão, o rosto na selfie e o código antes de decidir. Essa análise não pode ser delegada à IA.",
    rejectReason: "Motivo da rejeição anterior",
    message: "Mensagem do usuário",
    document: "Documento de identidade",
    absent: "Sem anexo",
    selfie: "Selfie com documento e código em anexo",
    noSelfie: "Selfie ausente",
    code: "Código manuscrito esperado: {{code}}. Rejeite se o rosto, o documento ou o código exato não aparecer.",
    duplicates:
      "Outras contas que enviaram o mesmo arquivo: {{count}}. Confira se ele foi reutilizado.",
    unique: "Nenhuma outra conta enviou o mesmo arquivo.",
    cards: "Pagamentos com cartão, do mais recente ao mais antigo",
    noCards: "Nenhum pagamento encontrado",
    holder: "Titular do cartão",
    approve: "Aprovar",
    reject: "Rejeitar",
    keep: "Mantenha os anexos na caixa de análise até terminar a verificação.",
    cleanup:
      "A decisão inicia a limpeza da caixa de análise. Se falhar, exclua manualmente a mensagem e os anexos.",
    personTime: "Responda em até {{hours}} h após o envio, conforme prometido.",
    open: "Abrir análise na web",
    database:
      "As fotos ficam no banco de dados e são excluídas após a decisão.",
    refundDetails:
      "Analise o recurso {{id}} na área de recursos de risco de pagamento. O documento e a selfie ficam disponíveis até a decisão.",
  },
  lockedCase: {
    refundSubject: "API bloqueada após reembolso ou contestação",
    capSubject: "Uma conta bloqueada atingiu o limite da API",
    insufficientSubject:
      "O pedido à API excedeu o saldo disponível de uma conta bloqueada",
    refundIntro:
      "Foi recusado um pedido /v1 porque o pagamento por cartão desta conta foi reembolsado ou contestado.",
    capIntro:
      "Uma conta que pagou por cartão esgotou a quota de /v1 durante o período de espera.",
    insufficientIntro:
      "Este pedido /v1 exigia mais créditos do que restavam na conta bloqueada.",
    lockedSince: "Bloqueada desde",
    user: "Utilizador",
    unlockCondition:
      "Um novo pagamento por cartão inicia outro período de espera. A aprovação da verificação de identidade também desbloqueia a API.",
    allowance: "Quota restante",
    window: "Quota durante o período de espera",
    unlockAt: "Desbloqueio automático",
    rejected:
      "Após a rejeição da verificação de identidade, só um recurso aceite desbloqueia a API.",
    waiting:
      "Após um reembolso ou contestação, o próximo pagamento por cartão inicia outro período de espera.",
    cause:
      "Clientes novos com cartão têm {{window}} créditos para a API até o fim da espera. O limite funciona como planejado.",
    ifNothing:
      "Nada quebra. A API recusa esta conta até o desbloqueio, e o chat continua funcionando.",
    step: "Veja os pagamentos desta conta",
    stepEffect: "Só é preciso se a pessoa nos escrever. Não muda nada.",
    stepLink: "Abrir os pagamentos",
    over: "Encerrado: {{subject}}",
  },
  tag: "Acesso à API",
  enums: {
    unlockSource: {
      noCardPayment: "Sem pagamento com cartão",
      waitingPeriod: "Prazo de espera cumprido",
      verified: "Documento verificado",
      admin: "Conta de administrador",
      locked: "Limitado",
    },
    verificationStatus: {
      pending: "Aguardando análise",
      approved: "Aprovado",
      rejected: "Recusado",
    },
    verificationKind: {
      idCheck: "Verificação de documento",
      appeal: "Pedido de revisão",
      refundAppeal: "Revisão de estorno",
    },
    unlockHold: {
      cardVerification: "Verificação de pagamentos com cartão",
      paymentRisk: "Pagamento com cartão exige verificação de identidade",
      rejectedCheck: "Verificação recusada",
      awaitingCardPayment:
        "Após um reembolso: aguardando um novo pagamento com cartão",
    },
    documentType: {
      passport: "Passaporte",
      idCard: "RG ou carteira de identidade",
      drivingLicence: "Carteira de motorista",
    },
    rejectReason: {
      nameMismatch: "o nome não bate com o nome do pagamento com cartão",
      unreadable: "a foto está desfocada ou cortada e não dá para ler",
      notAnId:
        "o arquivo não é passaporte, identidade nem carteira de motorista",
      expired: "o documento está vencido",
      other: "não conseguimos confirmar os dados com essa foto",
    },
    decision: {
      approve: "Aprovar",
      reject: "Recusar",
    },
    reviewer: {
      ai: "Nossa assistente de IA Thea analisa meu documento",
      person: "Quero que uma pessoa analise meu documento, não a IA",
    },
  },
  errors: {
    validation: {
      title: "Confira os dados",
      description: "Há campos vazios ou inválidos.",
    },
    unauthorized: {
      title: "Entre primeiro",
      description: "Entre na sua conta para ver ou liberar seu acesso à API.",
    },
    server: {
      title: "Deu erro do nosso lado",
      description: "Não conseguimos concluir. Tente de novo daqui a um minuto.",
    },
    unknown: {
      title: "Erro inesperado",
      description: "Algo deu errado. Tente de novo.",
    },
    network: {
      title: "Sem conexão",
      description: "Verifique sua conexão e tente de novo.",
    },
    forbidden: {
      title: "Não permitido",
      description: "Sua conta não pode fazer isso.",
    },
    notFound: {
      title: "Não encontrado",
      description: "Não encontramos esta conta ou esta verificação.",
    },
    conflict: {
      title: "Não é possível agora",
      description:
        "Isso conflita com o estado atual. Recarregue e tente de novo.",
    },
    unsaved: {
      title: "Alterações não salvas",
      description: "Envie ou descarte suas alterações primeiro.",
    },
  },
  status: {
    title: "Liberação da API",
    titleShort: "Liberar API",
    description:
      "Por que seu uso da API está limitado, quando ele é liberado sozinho e como antecipar com uma verificação de documento opcional.",
    response: {
      status: "Status da liberação",
    },
    success: {
      title: "Status carregado",
      description: "O status de liberação da sua API está atualizado.",
    },
    widget: {
      paymentRiskTitle: "Verifique sua identidade para usar a API",
      cardVerificationError:
        "Seu banco não conseguiu confirmar o endereço de cobrança nos dois primeiros pagamentos com cartão. Esta solicitação ultrapassa os {{remaining}} créditos ainda disponíveis para usar a API. O limite termina em {{date}} (UTC). Um pagamento verificado via 3D Secure ou a aprovação da verificação de identidade pode remover o limite antes. Confira os detalhes em {{url}}.",
      cardVerificationWhy:
        "Seu banco não conseguiu confirmar o endereço de cobrança nos dois primeiros pagamentos com cartão. O limite de créditos da API continua valendo até a data indicada. Ele pode ser removido antes se o banco confirmar um pagamento via 3D Secure ou se sua verificação de identidade for aprovada.",
      paymentRiskWhy:
        "Isso protege contra fraudes com cartões roubados. Enquanto sua identidade estiver em análise, a API só pode usar créditos pagos com criptomoeda. Você pode continuar usando os outros créditos no chat.",
      paymentRiskError:
        "Seus créditos pagos com criptomoeda não cobrem esta solicitação da API. Pague com criptomoeda ou verifique sua identidade em {{url}} para usar créditos pagos com cartão.",
      cryptoCredits:
        "{{credits}} créditos pagos com criptomoeda disponíveis para a API.",
      paymentRiskVerify: "Iniciar verificação de identidade",
      paymentRiskSupport: "Pedir ajuda com a verificação",
      lockedTitle: "Seu uso da API está limitado por enquanto",
      why: "Um pagamento com cartão pode vir de um cartão roubado, e esse tipo de fraude muitas vezes só aparece dias depois. Por isso o acesso completo à API fica disponível {{days}} dias após o primeiro pagamento com cartão, automaticamente. Créditos pagos com cripto funcionam na API na hora. A verificação de identidade opcional libera antes o acesso completo.",
      meanwhile:
        "Enquanto você espera, a API e as instâncias conectadas compartilham um limite de {{cap}} créditos. Você pode continuar usando seus créditos no chat aqui.",
      usedInWindow:
        "{{spent}} de {{cap}} créditos usados pela API e pelas instâncias conectadas",
      trusted:
        "Mais {{credits}} créditos de pagamentos em cripto ou presentes, que a API pode usar sem limite.",
      unlocksAt: "Liberação automática em {{remaining}}, no dia {{date}}.",
      remainingDays: "{{count}} dias",
      remainingHours: "{{count}} hora(s)",
      whyNoId:
        "Um pagamento com cartão pode vir de um cartão roubado, e esse tipo de fraude muitas vezes só aparece dias depois. Por isso o acesso completo à API fica disponível {{days}} dias após o primeiro pagamento com cartão. Pagamentos em cripto valem na API na hora.",
      afterRefund:
        "Um pagamento desta conta foi reembolsado ou contestado. A API completa é liberada {{days}} dias depois do seu próximo pagamento com cartão. Pagamentos em cripto valem na API na hora.",
      rejectedHold:
        "Como sua verificação foi recusada, esta conta não é liberada sozinha. Você pode pedir que a gente revise essa decisão.",
      appealPending:
        "Você pediu uma revisão em {{date}}. Uma pessoa da nossa equipe vai ler o pedido e enviar o resultado por e-mail.",
      appealRejected: "Analisamos seu pedido e não podemos liberar a API.",
      appealHint:
        "Deixamos passar alguma coisa? Conte para a gente o que precisamos saber, e alguém de nossa equipe vai analisar seu caso.",
      appealCta: "Pedir revisão",
      appealLater: "Você pode pedir outra revisão a partir de {{date}}.",
      idCheckSoon: "A verificação de documento chega em breve.",
      code: "Seu código para a selfie:",
      codeHow:
        "Escreva este código à mão num papel. Depois tire uma selfie segurando seu documento e o papel, com rosto, documento e código legíveis. Exemplo: um papel escrito {{example}} ao lado do seu passaporte.",
      codeExpires:
        "Válido até {{date}}. Depois disso você recebe um código novo.",
      pending:
        "Recebemos sua solicitação de verificação em {{date}}. Nossa assistente de IA Thea vai analisá-la, e vamos enviar o resultado por e-mail.",
      pendingPerson:
        "Recebemos sua solicitação de verificação em {{date}}. Uma pessoa da nossa equipe vai analisá-la, o que pode levar até {{hours}} horas. Vamos enviar o resultado por e-mail.",
      rejected: "Não conseguimos confirmar a identidade do titular do cartão.",
      verifyCta: "Liberar antes com verificação opcional",
      waitingTitle: "Acesso total à API a partir de {{date}}",
      idCheckOptional:
        "A verificação de documento é opcional. Sem ela, a API é liberada automaticamente nessa data.",
      unlockedTitle: "Acesso total à API",
      source: {
        noCardPayment:
          "Esta conta não tem pagamento com cartão, então não há nada para liberar.",
        waitingPeriod:
          "Liberado: seu primeiro pagamento com cartão tem mais de {{days}} dias.",
        verified: "Liberado pela sua verificação de documento aprovada.",
        appeal: "Liberado depois que analisamos seu pedido.",
        admin: "Conta de administrador: nunca tem limite.",
      },
      loading: "Carregando o status da sua API...",
      remoteRiskError:
        "Seus créditos pagos com criptomoeda não cobrem esta solicitação da API. Pague com criptomoeda ou verifique sua identidade em {{url}} para usar créditos pagos com cartão.",
      remoteAllowanceError:
        "O provedor conectado limita o uso de créditos para evitar compras com cartões roubados, e os {{remaining}} créditos que restam nesse limite não cobrem esta solicitação ({{url}}).",
      remoteWaitingError:
        "O provedor conectado limita o uso de créditos por {{days}} dias após um pagamento com cartão, porque a fraude com cartões roubados muitas vezes só aparece dias depois. Os {{remaining}} créditos que restam não cobrem esta solicitação. O acesso total é liberado automaticamente em {{date}} UTC. Créditos pagos com cripto funcionam na hora, e a verificação de identidade opcional libera antes o acesso completo: {{url}}",
      remoteVerify: "Abrir verificação de identidade",
      remoteReviewPrivacy:
        "A assistente de IA Thea confere seu documento e sua selfie com os dados do pagamento e do código de uso único, e a decisão inicia a exclusão das fotos da caixa de e-mail de verificação.",
      remoteErrorWithPrivacy: "{{reason}} {{privacy}}",
      reviewPrivacy:
        "Nossa assistente de IA Thea confere seu documento e sua selfie com os dados do pagamento e do código de uso único. A decisão inicia a exclusão das fotos da nossa caixa de verificação, e você pode pedir uma revisão por uma pessoa da equipe.",
    },
  },
  submit: {
    title: "Libere a API com a verificação de documento",
    titleShort: "Verificar documento",
    description:
      "Verificamos documentos porque já usaram cartões roubados para comprar créditos. Nossa assistente de IA Thea confere o documento e a selfie com os dados do pagamento e do código, e a decisão inicia a exclusão das fotos da nossa caixa de verificação.",
    intro:
      "Verificamos documentos porque já usaram cartões roubados para comprar créditos. Envie uma foto do seu passaporte, da carteira de identidade ou da carteira de motorista e uma selfie com o documento e o código.",
    privacy: {
      title: "O que acontece com a sua foto",
      aiReview:
        "Nossa assistente de IA Thea confere o nome no documento com o do pagamento, compara seu rosto com a foto do documento e verifica o código escrito à mão. Depois ela decide se aprova a verificação.",
      provider:
        "A Anthropic (EUA) processa as fotos e os dados da verificação por IA, diretamente ou por meio da OpenRouter.",
      human:
        "Se a Thea recusar a verificação, você pode pedir que uma pessoa revise a decisão nesta página.",
      noStorage:
        "As fotos chegam à nossa caixa de e-mail de verificação. O registro da análise fica no banco de dados.",
      deletion:
        "A decisão inicia a exclusão do e-mail que contém as fotos da nossa caixa de verificação. Guardamos o registro e uma impressão digital do arquivo para identificar quando contas diferentes enviam o mesmo documento.",
      redact:
        "Você pode cobrir o número do documento. Deixe visíveis o nome, a foto, o tipo de documento e a data de validade.",
      personReview:
        "Uma pessoa da nossa equipe, o operador do serviço, confere o nome no documento com o do pagamento com cartão, compara seu rosto com a foto do documento, verifica o código escrito à mão e então decide.",
      personNoAi:
        "Suas fotos não vão para nenhum provedor de IA. Elas ficam no nosso banco de dados, nos nossos servidores na Alemanha, e só o operador as vê na nossa área de administração.",
      personDeletion:
        "A decisão apaga suas fotos do nosso banco de dados. Guardamos o registro e uma impressão digital do arquivo para identificar quando contas diferentes enviam o mesmo documento.",
      linkPrefix: "Todos os detalhes:",
      link: "Política de privacidade, verificação de identidade para a API",
    },
    fields: {
      reviewer: {
        label: "Quem analisa seu documento",
        description:
          "Por padrão, nossa assistente de IA Thea faz a análise. Se você escolher uma pessoa, suas fotos não vão para nenhum provedor de IA.",
      },
      documentType: {
        label: "Documento",
        description: "Qual documento aparece na foto.",
      },
      document: {
        label: "Foto do documento",
        description:
          "JPG, PNG, WebP, HEIC ou PDF, até 8 MB. O lado com seu nome e sua foto.",
        validation: {
          required: "Adicione uma foto do documento.",
          tooLarge: "O arquivo tem mais de 8 MB.",
        },
      },
      selfie: {
        label: "Selfie com documento e código",
        description:
          "Você, segurando o documento ao lado de um papel com seu código de uso único da página de chaves de API escrito à mão. JPG, PNG, WebP ou HEIC, até 8 MB.",
        validation: {
          required: "Adicione a selfie com documento e código.",
        },
      },
      consent: {
        label:
          "Autorizo a assistente de IA Thea a verificar a foto do meu documento e os dados do pagamento e decidir se libera meu acesso à API. A Anthropic (EUA) processa as fotos e os dados da análise, e posso pedir que uma pessoa revise a decisão.",
        description:
          "Consentimento obrigatório nos termos dos arts. 6(1)(a) e 22(2)(c) do RGPD. Você pode retirar seu consentimento quando quiser.",
        validation: {
          required:
            "Marque a caixa para que Thea possa analisar seu documento.",
        },
      },
      biometricConsent: {
        label:
          "Autorizo a Thea a comparar meu rosto na selfie com a foto do documento. A comparação pode envolver dados biométricos.",
        personLabel:
          "Autorizo uma pessoa da equipe da unbottled.ai a comparar meu rosto na selfie com a foto do documento. A comparação pode envolver dados biométricos.",
        description:
          "É preciso um consentimento separado (art. 9(2)(a) do RGPD). A decisão inicia a exclusão da selfie da caixa de e-mail de verificação.",
        validation: {
          required:
            "Marque a caixa para que Thea possa comparar sua selfie com o documento.",
        },
      },
    },
    response: {
      verificationId: "Verificação",
      status: "Status",
    },
    backButton: "Voltar",
    submitButton: {
      label: "Enviar para análise",
      loading: "Enviando...",
    },
    success: {
      title: "Documento enviado",
      description:
        "Nossa assistente de IA Thea compara as fotos com os dados do pagamento e do código. Vamos enviar o resultado por e-mail.",
    },
    done: "Valeu por enviar as fotos. Nossa assistente de IA Thea vai conferi-las com os dados do pagamento e do código, e vamos enviar o resultado por e-mail.",
    donePerson:
      "Valeu por enviar as fotos. Uma pessoa da nossa equipe vai conferi-las com os dados do pagamento e do código. Isso pode levar até {{hours}} horas, e vamos enviar o resultado por e-mail.",
    personTiming:
      "Se uma pessoa fizer a análise, pode levar até {{hours}} horas.",
    errors: {
      alreadyUnlocked:
        "Seu acesso à API já está liberado. Não precisa verificar documento.",
      alreadyPending:
        "Você já enviou um documento. Espere o resultado antes de mandar outro.",
      badDocument:
        "Não conseguimos ler este arquivo. Envie JPG, PNG, WebP, HEIC ou PDF de até 8 MB.",
      badSelfie:
        "Não conseguimos ler a selfie. Envie JPG, PNG, WebP ou HEIC de até 8 MB.",
      mailFailed:
        "Não conseguimos enviar suas fotos à caixa de e-mail de verificação. Tente de novo em alguns minutos.",
      disabled:
        "O envio do documento de identidade está indisponível no momento. Veja como prosseguir na página «Chaves de API».",
      useAppeal:
        "Sua verificação foi recusada. Em vez de enviar outra, peça uma revisão.",
      selfieRequired:
        "Adicione a selfie com o documento e o código escrito à mão. Precisamos das duas fotos.",
      codeExpired:
        "Seu código expirou. Recarregue a página para receber um novo e tire a selfie de novo.",
    },
  },
  appeal: {
    title: "Peça a revisão da sua verificação",
    titleShort: "Pedir revisão",
    description:
      "Verificamos documentos porque já usaram cartões roubados para comprar créditos. Se recusamos a verificação, você pode pedir que alguém da nossa equipe revise a decisão.",
    intro:
      "Verificamos documentos porque já usaram cartões roubados para comprar créditos. Conte para a gente o que precisamos saber, e alguém da nossa equipe vai avaliar seu pedido.",
    privacy: {
      decision:
        "Uma pessoa da nossa equipe decide sobre seu pedido de revisão. Se você enviar novas fotos, elas serão usadas para verificar o pagamento com cartão, e nossa assistente de IA Thea pode ajudar na comparação.",
      deletion:
        "A decisão inicia a exclusão das novas fotos da nossa caixa de verificação. Guardamos sua mensagem e o registro da análise, incluindo uma impressão digital do arquivo se você enviar um novo documento.",
    },
    fields: {
      message: {
        label: "Sua mensagem",
        description: "De 10 a 1.000 caracteres. O que precisamos saber?",
        placeholder: "O cartão é da minha esposa, nós dividimos esta conta.",
        validation: {
          tooShort: "Escreva pelo menos 10 caracteres.",
          tooLong: "Use no máximo 1.000 caracteres.",
        },
      },
      documentType: {
        label: "Documento (opcional)",
        description: "Qual documento aparece na nova foto.",
      },
      document: {
        label: "Nova foto de um documento (opcional)",
        description:
          "JPG, PNG, WebP, HEIC ou PDF, até 8 MB. Só se uma foto nova ajudar.",
      },
      consent: {
        label:
          "Autorizo a unbottled.ai a analisar minhas novas fotos e os dados do pagamento para atender ao meu pedido de revisão. Uma pessoa toma a decisão, e a assistente de IA Thea pode ajudar na comparação por meio da Anthropic (EUA).",
        description: "Obrigatório só se você anexar uma foto.",
      },
    },
    response: {
      verificationId: "Pedido de revisão",
      status: "Status",
    },
    backButton: "Voltar",
    submitButton: {
      label: "Enviar pedido",
      loading: "Enviando...",
    },
    success: {
      title: "Pedido enviado",
      description:
        "Uma pessoa da nossa equipe vai ler seu pedido e enviar o resultado por e-mail.",
    },
    done: "Agradecemos por contar o que aconteceu. Uma pessoa da nossa equipe vai avaliar seu pedido e enviar o resultado por e-mail.",
    errors: {
      notRejected:
        "Só dá para pedir revisão depois de uma verificação recusada.",
      alreadyPending:
        "Você já tem um pedido aguardando. Espere o resultado antes de enviar outro.",
      cooldown: "Você pode pedir outra revisão a partir de {{date}}.",
      documentDisabled:
        "O envio de fotos ainda não está disponível. Mande sua mensagem sem foto.",
      documentTypeRequired: "Escolha qual documento aparece na foto.",
      mailFailed:
        "Não conseguimos enviar seu pedido à caixa de e-mail de verificação. Tente de novo em alguns minutos.",
    },
  },
  review: {
    list: {
      title: "Verificações para analisar",
      titleShort: "Verificações",
      description:
        "Verificações de identidade e pedidos de revisão ajudam a evitar compras com cartões roubados. As fotos das análises da Thea ficam na caixa de verificação. As das verificações que o usuário enviou para uma pessoa abrem aqui.",
      response: {
        pending: "Aguardando decisão",
      },
      success: {
        title: "Lista carregada",
        description: "Estas verificações aguardam decisão.",
      },
      widget: {
        cardHolderNames: "Titulares dos cartões: {{names}}",
        empty: "Nenhuma verificação pendente.",
        submitted: "Enviado em {{date}}",
        selfie: "com selfie",
        sameDocument:
          "{{count}} outra(s) conta(s) enviaram exatamente este arquivo",
        approve: "Aprovar",
        reject: "Recusar",
        noDocument: "sem documento",
        message: "Mensagem: {{message}}",
        code: "código {{code}}",
        person: "análise por uma pessoa",
        viewPhotos: "Ver fotos",
      },
    },
    decide: {
      title: "Decidir uma verificação",
      titleShort: "Decidir",
      description:
        "Aprove ou recuse a verificação ou o pedido de revisão. Ao salvar a decisão, o sistema tenta apagar o e-mail e os anexos da caixa de verificação.",
      fields: {
        verificationId: {
          label: "Verificação",
          description: "O id que aparece no assunto do e-mail de análise.",
        },
        decision: {
          label: "Decisão",
          description: "Aprovar libera a API na hora.",
        },
        rejectReason: {
          label: "Motivo (em caso de recusa)",
          description:
            "Obrigatório numa verificação, opcional num pedido de revisão. Aparece para o usuário no e-mail com o resultado.",
        },
      },
      response: {
        status: "Status",
        decidedAt: "Decidido em",
        documentDeleted: "E-mail de análise apagado",
      },
      backButton: "Voltar",
      submitButton: {
        label: "Salvar decisão",
        loading: "Salvando...",
      },
      success: {
        title: "Decisão salva",
        description: "O usuário recebe um e-mail com o resultado.",
      },
      widget: {
        deleted:
          "Apagamos o e-mail de revisão e seus anexos da caixa de verificação.",
        notDeleted:
          "Não conseguimos confirmar que o e-mail saiu da caixa de verificação. Apague-o manualmente nessa caixa.",
      },
      errors: {
        reasonRequired: "Escolha um motivo para a recusa.",
        notPending: "Esta verificação não existe ou já foi decidida.",
        personOnly:
          "O usuário pediu que uma pessoa confira o documento. Registre a decisão no painel de administração web.",
      },
    },
    files: {
      title: "Fotos da verificação",
      titleShort: "Fotos",
      description:
        "Fotos e dados de pagamento de uma verificação de identidade pendente atribuída a uma pessoa.",
      fields: {
        verificationId: {
          label: "Verificação",
          description: "O id do e-mail de aviso ou da lista de análise.",
        },
      },
      response: {
        accountName: "Nome na conta",
        selfieCode: "Código esperado na selfie",
        cardHolderNames: "Nomes dos titulares dos cartões",
        document: "Documento",
        selfie: "Selfie",
        details: "Conta e pagamentos com cartão",
      },
      backButton: "Voltar",
      success: {
        title: "Fotos carregadas",
        description: "Compare e depois aprove ou recuse.",
      },
      widget: {
        unavailable: "Indisponível",
        personOnly:
          "O usuário pediu uma pessoa em vez da IA. Decida você mesmo e nunca passe estas fotos para uma IA.",
        missing: "Nenhuma foto salva.",
        openFile: "Abrir o arquivo",
      },
      errors: {
        viewerOnly: "Somente um administrador pode abrir estes arquivos.",
        notFound:
          "Não há verificação pendente para uma pessoa com este id. Talvez já tenha sido decidida ou esteja com a Thea.",
      },
    },
  },
  waitOverride: {
    get: {
      title: "Espera da API para uma conta",
      titleShort: "Espera",
      description:
        "Mostra qual espera após pagamento com cartão vale para uma conta: o valor próprio dela ou o global.",
      success: {
        title: "Espera carregada",
        description: "Esta é a espera que vale para esta conta.",
      },
    },
    post: {
      title: "Definir a espera da API para uma conta",
      titleShort: "Definir espera",
      description:
        "Dê a uma conta outra espera após pagamento com cartão, ou remova para voltar a valer o valor global.",
      submitButton: {
        label: "Salvar",
        loading: "Salvando...",
      },
      success: {
        title: "Espera salva",
        description: "A API da conta já segue a nova espera.",
      },
    },
    fields: {
      userId: {
        label: "ID do usuário",
        description: "A conta que você quer alterar.",
      },
      days: {
        label: "Espera em dias",
        description:
          "Dias após o primeiro pagamento com cartão até a API completa ser liberada. 0 libera na hora.",
      },
      clear: {
        label: "Usar a espera global",
        description: "Remove o valor próprio desta conta.",
      },
    },
    response: {
      overrideDays: "Valor próprio desta conta",
      globalDays: "Espera global",
      effectiveDays: "Espera aplicada",
    },
    widget: {
      days: "{{count}} dias",
      none: "nenhum",
      change: "Alterar",
      explain:
        "Fraude com cartão muitas vezes só aparece dias depois do pagamento. Uma espera menor para uma conta significa que você confia mais nela.",
    },
    errors: {
      daysRequired:
        "Informe um número de dias ou marque a caixa para remover o valor.",
    },
  },
  mail: {
    approved: {
      subject: "Seu acesso à API foi liberado",
      body: "Sua verificação de identidade foi aprovada. A API agora roda com todos os seus créditos: os mesmos modelos sem censura do chat, com a sua própria chave.",
    },
    rejected: {
      subject: "Verificação não aprovada. Seu chat continua funcionando.",
      body: "Não conseguimos confirmar que o cartão é seu, então a API fica bloqueada por enquanto. Chat e créditos não mudam: você segue conversando sem censura como antes.",
      next: "Você tem dois caminhos: recorra da decisão se o cartão era seu, ou use a API na hora com créditos pagos em cripto.",
    },
    appealApproved: {
      subject: "Seu acesso à API está liberado",
      body: "Aprovamos seu pedido de revisão. Você já pode usar todos os seus créditos pela API.",
    },
    appealRejected: {
      subject: "Seu pedido de revisão não foi aprovado",
      body: "Analisamos seu pedido de revisão e não conseguimos liberar seu acesso à API.",
      next: "A partir de {{date}} você pode enviar um novo pedido na página de chaves de API. Créditos pagos com cripto funcionam na API na hora. Chat e créditos continuam funcionando.",
    },
    deleted:
      "Depois da decisão, apagamos a foto do seu documento e a selfie da nossa caixa de verificação.",
    cta: {
      keys: "Abrir suas chaves de API",
      appeal: "Recorrer da decisão",
      crypto: "Pagar com cripto",
    },
    idReview:
      "Pedimos para confirmar a identidade porque já usaram cartões roubados para comprar créditos. Nossa assistente de IA Thea conferiu o documento e a selfie com os dados do pagamento e do código de uso único.",
    appealReview:
      "Verificamos documentos porque já usaram cartões roubados para comprar créditos. Uma pessoa da nossa equipe analisou seu pedido de revisão.",
    appealPhotoReview:
      "Usamos as novas fotos que você enviou para conferir o pagamento com cartão.",
    deletionUnconfirmed:
      "Não conseguimos confirmar a exclusão da foto do seu documento e da selfie da nossa caixa de verificação.",
    idReviewPerson:
      "Pedimos para confirmar a identidade porque já usaram cartões roubados para comprar créditos. Uma pessoa da nossa equipe comparou o documento e a selfie com os dados do pagamento e do código de uso único.",
    deletedPerson:
      "Depois da decisão, apagamos a foto do seu documento e a selfie do nosso banco de dados.",
    deletionUnconfirmedPerson:
      "Não conseguimos confirmar a exclusão da foto do seu documento e da selfie do nosso banco de dados. Vamos apagá-las manualmente.",
  },
};
