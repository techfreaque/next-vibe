import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Agente",
  tags: {
    models: "Modelos",
  },

  get: {
    title: "Verificação do catálogo de modelos",
    titleShort: "Verificar catálogo",
    description:
      "Última consulta às listas de modelos de todos os provedores. Mostra modelos novos ainda indisponíveis aqui, mudanças de preço, IDs removidos e desativações anunciadas. Somente leitura.",
    success: {
      title: "Verificação carregada",
      description: "A última verificação do catálogo de modelos foi carregada.",
    },
  },

  post: {
    title: "Verificar catálogo de modelos",
    titleShort: "Verificar agora",
    description:
      "Consulte os modelos e preços atuais de todos os provedores, compare com nossas definições, salve o relatório e envie por e-mail à equipe de operações. O código permanece intacto.",
    fields: {
      force: {
        label: "Executar mesmo com verificação recente",
        description:
          "Faz uma nova verificação mesmo que já exista um relatório de hoje. Sem essa opção, você recebe o relatório de hoje.",
      },
      sendEmail: {
        label: "Enviar relatório por e-mail",
        description: "Envie o relatório para hi@ e thea@unbottled.ai.",
      },
    },
    success: {
      title: "Verificação concluída",
      description: "A verificação do catálogo de modelos foi salva.",
    },
  },

  response: {
    scan: "Verificação",
    report: "Relatório",
    history: "Verificações anteriores",
    skipped: "Ignorada (já houve uma verificação recente)",
    reportText: "Relatório",
  },

  widget: {
    model: "Modelo",
    providerModel: "Fornecedor e ID do modelo",
    details: "Detalhes",
    kind: "Tipo",
    publishedAt: "Data de publicação",
    expiresAt: "Data de desativação",
    back: "Voltar",
    runNow: "Verificar agora",
    running: "Verificando...",
    empty: {
      title: "Nenhuma verificação ainda",
      message:
        "A primeira verificação segue a agenda diária. Rode uma agora para ver o que mudou nos provedores.",
    },
    skipped:
      "Já existe um relatório de hoje, então nada novo foi buscado. Para verificar de novo, marque “Executar mesmo com verificação recente”.",
    scannedAt: "Data da verificação",
    newSince: "Novidades desde",
    emailedTo: "Enviado para",
    notEmailed: "E-mail não enviado",
    emailError: "Falha no envio do e-mail",
    metrics: {
      newModels: "Novos modelos",
      uncensored: "Possivelmente sem censura",
      priceChanges: "Mudanças de preço",
      missing: "Removidos nos provedores",
      deprecations: "Desativações anunciadas",
      sourceErrors: "Fontes com falha",
    },
    sections: {
      newModels: "Novos modelos dos provedores",
      priceChanges: "Mudanças de preço e de contexto",
      missing: "Removidos nos provedores",
      deprecations: "Desativações anunciadas",
      sources: "Fontes",
      history: "Verificações anteriores",
    },
    legacy: "legado",
    suspect: "resultado suspeito, confira a coleta",
    uncensored: "sem censura",
    ok: "ok",
    failed: "falhou",
    models: "modelos",
    perMillion: "por 1 milhão",
    context: "contexto",
  },

  reportEmail: {
    subject:
      "Verificação do catálogo de modelos em {{date}}: {{new}} novos, {{changes}} alterações de preço{{underPriced}}, {{gone}} retirados",
    since:
      "Novos modelos dos fornecedores desde {{date}}. A verificação não fez alterações automáticas.",
    underPriced: "{{count}} com preço abaixo do devido",
    belowLive: "Preço no catálogo inferior ao preço atual",
    rises: "Aumentos de preço até a próxima versão",
    riseRates: "preço antigo → novo",
    riseUnits: {
      tokens: "entrada / saída / cache, USD por 1 mi de tokens",
      imageTokens: "por 1 mi de tokens de imagem",
      image: "por imagem",
      clip: "por música",
      second: "por segundo",
      character: "por 1.000 caracteres",
      request: "por solicitação",
    },
    riseCost: "com o uso atual, nos custa cerca de {{cost}} por dia",
    riseCostUnknown: "custo por dia desconhecido",
    observed: "Preço no catálogo inferior ao custo observado",
    observedRow:
      "O custo mediano por turno foi {{ratio}} vezes o preço no catálogo ({{samples}} turnos, total pelo catálogo {{listed}}, custo estimado {{observed}})",
    additional: "Mais {{count}} entradas no relatório guardado",
    fullReport: "Relatório completo: {{command}}",
    input: "entrada",
    output: "saída",
  },

  task: {
    name: "Verificação do catálogo de modelos",
    description:
      "Todos os dias, compara as listas de modelos e preços dos provedores com nosso catálogo, salva o relatório e o envia por e-mail quando há novidades.",
  },

  errors: {
    scanFailed: "Falha na verificação do catálogo de modelos: {{error}}",
    loadFailed:
      "Não foi possível carregar a verificação do catálogo de modelos: {{error}}",
    server: {
      title: "Erro no servidor",
      description:
        "Não foi possível concluir a verificação. Confira os logs do servidor.",
    },
    network: {
      title: "Erro de rede",
      description: "Não foi possível conectar ao servidor.",
    },
    unknown: {
      title: "Erro desconhecido",
      description: "Ocorreu uma falha inesperada.",
    },
    validation: {
      title: "Dados inválidos",
      description: "Confira as opções da verificação.",
    },
    unauthorized: {
      title: "Sessão não iniciada",
      description:
        "Entre como administrador para consultar as verificações do catálogo.",
    },
    forbidden: {
      title: "Só administradores",
      description:
        "Só administradores podem consultar ou executar verificações do catálogo.",
    },
    notFound: {
      title: "Não encontrado",
      description: "Nenhuma verificação do catálogo encontrada.",
    },
    conflict: {
      title: "Conflito",
      description:
        "Já há uma verificação em andamento. Tente de novo em instantes.",
    },
    unsavedChanges: {
      title: "Alterações não salvas",
      description: "Salve ou descarte suas alterações antes de continuar.",
    },
  },
};
