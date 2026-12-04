import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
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
      "Por que seu uso da API está limitado, quando ele é liberado e como liberar na hora com a verificação de documento.",
    response: {
      status: "Status da liberação",
    },
    success: {
      title: "Status carregado",
      description: "O status de liberação da sua API está atualizado.",
    },
    widget: {
      lockedTitle: "Seu uso da API está limitado por enquanto",
      why: "Cartões roubados são usados para torrar créditos de IA pela API, e cada chargeback ainda nos custa uma taxa. Por isso, créditos pagos com cartão liberam a API completa {{days}} dias depois do seu primeiro pagamento com cartão, ou na hora, assim que verificarmos seu documento.",
      meanwhile:
        "No chat, seus créditos funcionam normalmente. A API pode gastar até {{cap}} créditos por dia, o suficiente para testar sua integração.",
      usedToday: "Créditos usados na API hoje: {{spent}} de {{cap}}",
      resets: "O limite diário zera à meia-noite UTC.",
      trusted:
        "Mais {{credits}} créditos de pagamentos em cripto ou presentes, que a API pode usar sem limite.",
      unlocksAt: "Liberação automática em {{remaining}}, no dia {{date}}.",
      remainingDays: "{{count}} dias",
      remainingHours: "{{count}} hora(s)",
      verifyOnly:
        "Por causa de um reembolso, uma contestação ou uma verificação recusada, esta conta só é liberada com uma verificação de documento aprovada.",
      pending:
        "Documento enviado em {{date}}. Uma pessoa da nossa equipe analisa, geralmente em até um dia útil. Mandamos o resultado por e-mail.",
      rejected:
        "Sua última verificação foi recusada: {{reason}}. Você pode enviar outra.",
      verifyCta: "Liberar agora com verificação de documento",
      unlockedTitle: "Acesso total à API",
      source: {
        noCardPayment:
          "Esta conta não tem pagamento com cartão, então não há nada para liberar.",
        waitingPeriod:
          "Liberado: seu primeiro pagamento com cartão tem mais de {{days}} dias.",
        verified: "Liberado pela sua verificação de documento aprovada.",
        admin: "Conta de administrador: nunca tem limite.",
      },
      loading: "Carregando o status da sua API...",
    },
  },
  submit: {
    title: "Libere a API com a verificação de documento",
    titleShort: "Verificar documento",
    description:
      "Envie uma foto do seu passaporte, identidade ou carteira de motorista. Comparamos o nome com o do pagamento com cartão e liberamos a API.",
    intro:
      "Envie uma foto do seu passaporte, identidade ou carteira de motorista. Comparamos o nome com o do seu pagamento com cartão. Se bater, a API completa é liberada na hora.",
    privacy: {
      title: "O que acontece com a sua foto",
      manual:
        "Uma pessoa da nossa equipe confere tudo manualmente. Sem reconhecimento facial automático, sem serviço externo de verificação.",
      noStorage:
        "A foto nunca fica salva no app nem no banco de dados. Ela fica só na nossa caixa de análise até a decisão.",
      deletion:
        "Apagamos a foto assim que decidimos, aprovada ou não. Guardamos só a decisão e a data.",
      redact:
        "Você pode cobrir o número do documento. Só precisamos ler seu nome e ver sua foto.",
    },
    fields: {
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
        label: "Selfie segurando o documento (opcional)",
        description:
          "Deixa a análise mais rápida. No celular, dá para tirar a foto aqui mesmo.",
      },
      consent: {
        label:
          "Autorizo a unbottled.ai a verificar este documento para liberar meu acesso à API e a apagá-lo depois da decisão.",
        description: "Obrigatório. Sem isso, não podemos olhar o documento.",
        validation: {
          required: "Marque a caixa para podermos verificar o documento.",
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
        "Uma pessoa da nossa equipe analisa, geralmente em até um dia útil. Mandamos o resultado por e-mail.",
    },
    done: "Recebemos. A análise é manual, geralmente em até um dia útil, e o resultado chega por e-mail. Sua foto é apagada assim que decidimos.",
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
        "Não conseguimos encaminhar seu documento para análise. Nada foi guardado. Tente de novo em alguns minutos.",
    },
  },
  review: {
    list: {
      title: "Verificações para analisar",
      titleShort: "Verificações",
      description:
        "Verificações de quem pagou com cartão e quer a API completa antes do fim do prazo de espera. As imagens estão no e-mail de análise.",
      response: {
        pending: "Aguardando decisão",
      },
      success: {
        title: "Lista carregada",
        description: "Estas verificações aguardam decisão.",
      },
      widget: {
        empty: "Nenhuma verificação pendente.",
        submitted: "Enviado em {{date}}",
        selfie: "com selfie",
        sameDocument:
          "{{count}} outra(s) conta(s) enviaram exatamente este arquivo",
        approve: "Aprovar",
        reject: "Recusar",
      },
    },
    decide: {
      title: "Decidir uma verificação",
      titleShort: "Decidir",
      description:
        "Aprove ou recuse uma verificação. O e-mail de análise com as imagens é apagado logo em seguida.",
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
          description: "Aparece para o usuário no e-mail com o resultado.",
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
        deleted: "O e-mail de análise com as imagens foi apagado.",
        notDeleted:
          "Não foi possível apagar o e-mail de análise. Apague agora mesmo, manualmente, na caixa de entrada.",
      },
      errors: {
        reasonRequired: "Escolha um motivo para a recusa.",
        notPending: "Esta verificação não existe ou já foi decidida.",
      },
    },
  },
  mail: {
    approved: {
      subject: "Seu acesso à API foi liberado",
      greeting: "Olá, {{name}},",
      body: "verificamos seu documento. Seu acesso à API está liberado: sem limite diário, seus créditos valem por completo na API.",
    },
    rejected: {
      subject: "Sua verificação de documento não foi aprovada",
      greeting: "Olá, {{name}},",
      body: "não conseguimos aprovar sua verificação de documento: {{reason}}.",
      next: "Você pode enviar uma nova foto na página das suas chaves de API. Seus créditos continuam funcionando no chat, e a API mantém o limite diário.",
    },
    deleted: "Apagamos a foto do seu documento depois desta decisão.",
    link: "Suas chaves de API: {{url}}",
  },
};
