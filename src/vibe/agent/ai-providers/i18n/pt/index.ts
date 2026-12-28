import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { providers: "Provedores de IA" },
  list: {
    title: "Provedores de IA",
    description:
      "Todos os provedores de IA em um só lugar: logins, cotas, chaves de API e saldos. O que precisa de atenção vem primeiro.",
    refresh: "Verificar de novo",
    refreshDescription:
      "Consulta todos os provedores de novo em vez de usar os dados do último minuto.",
    subscriptions: "Assinaturas",
    quotas: "Cotas",
    keys: "Chaves de API",
    writable: "As chaves podem ser salvas aqui",
    attention: "Precisa de atenção",
    rules: "Regras de uso",
    back: "Voltar",
    notInstalled: "Não instalado neste servidor",
    signedOut: "Desconectado",
    signedIn: "Conectado",
    signIn: "Entrar",
    signInAgain: "Entrar de novo",
    addAccount: "Adicionar conta",
    addKey: "Adicionar chave",
    replaceKey: "Trocar chave",
    openAccount: "Abrir conta",
    readOnly: "Este servidor lê as chaves do próprio ambiente. Altere por lá.",
    balance: "Saldo {{amount}}",
    credits: "{{amount}} créditos",
    lowBelow: "Baixo a partir de {{amount}}",
    pausedUntil: "Pausado até {{time}}",
    asOf: "Lido em {{time}}",
    states: {
      rejected: "Chave recusada",
      empty: "Saldo esgotado",
      paused: "Recusado pelo provedor",
      low: "Saldo baixo",
      unreachable: "Sem resposta",
      restart: "Salva, ativa após reiniciar",
      working: "Funciona",
      saved: "Salva, sem teste gratuito",
      missing: "Sem chave",
    },
  },
  key: {
    title: "Chave do provedor",
    description:
      "Testa uma chave de API com o provedor e salva. Uma chave recusada não é salva.",
    envKey: "Configuração",
    envKeyDescription:
      "Nome da configuração da chave, por exemplo OPENROUTER_API_KEY.",
    apiKey: "Chave de API",
    apiKeyDescription: "Testada com uma requisição gratuita antes de salvar.",
    provider: "Provedor",
    checked: "Testada pelo provedor",
    balance: "Saldo",
    submit: "Testar e salvar",
    saved: "Chave salva.",
    savedWorks: "{{provider}} aceitou a chave. Ela está salva.",
    savedUnchecked:
      "A chave de {{provider}} está salva. Este provedor não tem teste gratuito: a primeira requisição vai mostrar se ela funciona.",
    restart: "Reinicie o servidor para usar a chave.",
    getKey: "Obter uma chave em {{provider}}",
    errors: {
      unknownProvider: "Nenhum provedor usa esta configuração.",
      rejected:
        "{{provider}} recusou esta chave. Nada foi alterado. Confira se você copiou a chave inteira.",
    },
  },
  errors: {
    validation: {
      title: "Confira os dados",
      description: "Falta um valor ou ele não é válido.",
    },
    network: {
      title: "Sem conexão",
      description: "Não foi possível acessar o servidor.",
    },
    unauthorized: {
      title: "Não conectado",
      description: "Entre para gerenciar os provedores.",
    },
    forbidden: {
      title: "Sem acesso",
      description: "Só administradores podem gerenciar provedores.",
    },
    notFound: {
      title: "Não encontrado",
      description: "Este provedor não existe.",
    },
    server: {
      title: "Erro no servidor",
      description: "Não foi possível carregar ou salvar os provedores.",
    },
    unknown: {
      title: "Erro desconhecido",
      description: "Algo inesperado aconteceu.",
    },
    unsavedChanges: {
      title: "Alterações não salvas",
      description: "Você tem alterações não salvas.",
    },
    conflict: {
      title: "Conflito",
      description:
        "As configurações mudaram nesse meio-tempo. Recarregue e tente de novo.",
    },
  },
};
