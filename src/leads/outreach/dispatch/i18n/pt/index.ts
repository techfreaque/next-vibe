import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tag: "Contato com parceiros",
  pacing: {
    title: "Limites de envio para contatos",
    titleShort: "Limites de envio",
    description:
      "Confira os envios por dia UTC, as devoluções no período e a capacidade disponível.",
  },
  verify: {
    title: "Verificar endereço de contato",
    titleShort: "Verificar endereço",
    description:
      "Confira cancelamentos e devoluções anteriores. A verificação ao vivo consulta o servidor do destinatário.",
  },
  cold: {
    title: "Enviar os primeiros e-mails",
    titleShort: "Enviar lote",
    description:
      "Veja a prévia da fila ou envie a lista revisada após a verificação ao vivo.",
  },
  followup: {
    title: "Enviar lembretes",
    titleShort: "Enviar lembretes",
    description:
      "Veja a prévia da fila ou envie os lembretes após verificar as mensagens originais e as respostas.",
  },
  run: "Executar",
  configMissing:
    "Configure a pasta privada e a caixa de e-mail na máquina de envio.",
  queueMissing: "Confira o nome da fila e o caminho do cache, se houver.",
  fields: {
    address: "Endereço de e-mail",
    live: "Consultar o servidor de e-mail",
    source: "Nome do arquivo ou da pasta da fila",
    execute: "Enviar a fila revisada",
    skip: "Identificadores a pular, separados por espaços ou vírgulas",
    scheduled: "Executar apenas na data UTC da fila",
    strictWindow: "Aplicar o prazo mais curto de acompanhamento",
    stopFile:
      "Caminhos dos arquivos de parada na pasta de contatos, separados por vírgulas",
    overdueFirstTouch: "Data adicional de primeiro contato permitida (UTC)",
    verificationCache: "Caminho do cache de verificação na pasta de contatos",
    coldSent: "Primeiros e-mails enviados hoje",
    followupsSent: "Lembretes enviados hoje",
    coldReserved: "Primeiros e-mails aguardando confirmação de envio",
    followupsReserved: "Lembretes aguardando confirmação de envio",
    bounced: "Devoluções registradas hoje",
    verified: "Endereços verificados no período",
    verifiedBounced: "Devoluções de endereços verificados",
    allSent: "Endereços contatados no período",
    allBounced: "Endereços com devolução no período",
    coldMode: "Estado do envio de primeiros e-mails",
    coldCap: "Limite diário de primeiros e-mails",
    followupCap: "Limite diário de lembretes",
    followupOpen: "Ainda há capacidade para enviar lembretes",
    status: "Estado da verificação",
    reason: "Motivo",
    result: "Resultado da rodada",
    queued: "Itens na fila",
    ready: "Elegíveis na prévia",
    skipped: "Ignorados",
    sent: "Enviados",
    held: "Retidos por verificação ou por regras do provedor",
    deferred: "Adiados",
    sentCopyFailures: "Cópias ausentes da pasta de enviados",
    crmFailures: "Contatos ausentes do histórico do CRM",
  },
  status: {
    verified: "Verificado",
    unverified: "Não verificado",
    fail: "Rejeitado",
  },
  reason: {
    syntax: "Endereço de e-mail inválido",
    optOut: "O destinatário pediu para sair da lista",
    junk: "Endereço de exemplo ou automático",
    bounced: "Devolução anterior do endereço ou domínio",
    cache: "Resultado do cache de verificação",
    offline: "Nenhum resultado atual no cache",
    dnsUnavailable: "Consulta DNS indisponível",
    noMx: "Domínio sem servidor de e-mail",
    parked: "Servidor de e-mail de estacionamento ou encaminhamento",
    confirmed: "O servidor confirmou o endereço",
    nonexistent: "O servidor rejeitou a caixa de e-mail",
    catchAll: "Domínio que aceita qualquer endereço",
    inconclusive: "O servidor não deu uma resposta conclusiva",
    domainHold: "Envios suspensos para este provedor",
  },
  mode: {
    open: "Aberto",
    verifiedOnly: "Só endereços verificados",
    trickle: "Rodada limitada para endereços verificados",
    coldCap: "Limite diário de primeiros e-mails atingido",
    hardStop: "Primeiros e-mails pausados por devoluções",
    trickleCap: "Limite da rodada atingido",
  },
  result: {
    complete: "Concluído",
    stopped: "Interrompido",
    sendLockBusy:
      "Outro envio está com o bloqueio ou uma rodada antiga em Python segue em execução.",
    followupCap: "Limite diário de lembretes atingido",
    hourlyCap: "Limite por hora da caixa atingido",
    mailboxUnavailable: "Caixa ou verificação de bloqueios indisponível",
    deliveryUncertain:
      "Entrega incerta. Confira o registro de envios antes de continuar.",
    ledgerUncertain:
      "O servidor aceitou o e-mail. Concilie o registro de envios.",
  },
  errors: {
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
  },
  success: {
    title: "Concluído",
    description: "Salvo",
  },
};
