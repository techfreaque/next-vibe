import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  publicRules: {
    heading: "Pasta pública",
    intro: "Para entrar, confirme sua idade e aceite as regras da comunidade.",
    title: "Regras da comunidade",
    age: "Tenho pelo menos {{age}} anos e aceito as respostas dos modelos sem censura.",
    enter: "Entrar na pasta pública",
    back: "Voltar ao chat",
    retry: "Conferir sua escolha de novo",
    required:
      "Confirme sua idade e aceite as regras da comunidade em {{path}}. Se estiver no terminal, leia as regras abaixo e execute você mesmo {{command}}.\n\n{{rules}}",
    versionField:
      "Informe a versão vigente para confirmar que você aceita todas as regras da comunidade pública.",
    minors:
      "É proibido publicar conteúdo sexual que envolva menores de idade, seja real, desenhado ou gerado por IA. A gente remove e denuncia esse conteúdo.",
    illegal:
      "Não publique nada que viole a lei alemã. Isso inclui ameaças, incitação ao ódio, símbolos extremistas e divulgação de dados privados ou imagens íntimas de outras pessoas sem consentimento.",
    adults:
      "Conteúdo adulto só é permitido se todas as pessoas retratadas forem maiores de idade. Quando envolver pessoas reais, você precisa do consentimento delas.",
    moderation:
      "A moderação remove conteúdo que viola essas regras. Se você voltar a descumpri-las, sua conta pode ser bloqueada.",
  },
  tags: {
    consent: "Consentimento",
  },

  get: {
    title: "Consentimento para modelos sem censura",
    titleShort: "Consentimento",
    description:
      "Mostra se esta conta ou visitante confirmou ter 18 anos ou mais e aceitou receber respostas de modelos sem censura. Sem essa confirmação, os modelos ficam bloqueados.",
    response: {
      consented: "Confirmado",
      consentedAt: "Confirmação em",
      version: "Versão do consentimento",
    },
    success: {
      title: "Status do consentimento carregado",
      description: "Status atual do consentimento para modelos sem censura",
    },
  },

  post: {
    title: "Liberar modelos sem censura",
    titleShort: "Liberar modelos sem censura",
    description:
      "Confirme uma vez que você tem 18 anos ou mais e aceita que modelos sem censura podem gerar conteúdo ofensivo, falso, perigoso, ilegal ou malicioso. Uma pessoa deve confirmar. A IA não pode fazer isso por ela.",
    fields: {
      confirm: {
        label: "Tenho 18 anos ou mais e concordo",
        description:
          "Defina como true para confirmar que você tem 18 anos ou mais, aceita respostas sem censura e se responsabiliza pelo uso delas.",
      },
    },
    success: {
      title: "Modelos sem censura liberados",
      description: "Sua confirmação está salva. A gente não vai pedir de novo.",
    },
  },

  delete: {
    title: "Retirar consentimento para modelos sem censura",
    titleShort: "Retirar consentimento",
    description:
      "Retire a confirmação para os modelos sem censura. Eles ficam bloqueados até você confirmar de novo.",
    success: {
      title: "Consentimento retirado",
      description: "Os modelos sem censura voltaram a ficar bloqueados.",
    },
  },

  errors: {
    validation: {
      title: "Falta a confirmação",
      description:
        "Confirme que você tem 18 anos ou mais e aceite os termos para continuar.",
    },
    unauthorized: {
      title: "Ação sem permissão",
      description: "Você não pode alterar este consentimento.",
    },
    forbidden: {
      title: "Acesso negado",
      description: "Esta ação não está disponível aqui.",
    },
    notFound: {
      title: "Não encontrado",
      description: "Nenhuma conta ou sessão de visitante encontrada.",
    },
    server: {
      title: "Erro no servidor",
      description: "Não foi possível salvar sua escolha. Tente de novo.",
    },
    network: {
      title: "Erro de rede",
      description: "Não foi possível acessar o servidor. Confira sua conexão.",
    },
    unknown: {
      title: "Erro desconhecido",
      description: "Algo deu errado. Tente de novo.",
    },
    conflict: {
      title: "Conflito",
      description: "Seu consentimento mudou em outra aba. Recarregue a página.",
    },
    unsavedChanges: {
      title: "Alterações não salvas",
      description: "Confirme ou cancele primeiro.",
    },
    noIdentity:
      "Nenhuma conta ou sessão de visitante. Recarregue a página e tente novamente.",
    saveFailed: "Não foi possível salvar sua escolha. Tente de novo.",
  },

  gate: {
    required:
      "{{model}} funciona sem censura e exige o consentimento de uma pessoa com pelo menos 18 anos, dado uma única vez. No chat, oriente a pessoa a tocar em «Revisar o consentimento 18+» abaixo da chamada da ferramenta e aceitar na janela. Nunca peça uma confirmação por mensagem. Aguarde a próxima mensagem antes de tentar novamente. Quem usa a CLI ou MCP pode executar {{command}} por conta própria.",
    apiRequired:
      "O modelo {{model}} é sem censura. Esta conta ainda não confirmou ter 18 anos ou mais, nem aceitou receber respostas sem censura. Marque uma vez a opção de modelos sem censura na página de chaves de API e tente novamente.",
  },

  tool: {
    body: "Para usar esta ferramenta, você precisa dar seu consentimento e confirmar que tem pelo menos 18 anos. Basta fazer isso uma vez.",
    review: "Revisar o consentimento 18+",
    cancel: "Cancelar",
    saved:
      "Consentimento salvo. Envie uma mensagem pedindo à IA que tente novamente.",
  },

  dialog: {
    eyebrow: "Modelos sem censura",
    title: "Só para adultos. Sem censura.",
    stance:
      "Quem decide o que você lê é você. Por isso, a gente pede sua confirmação uma vez e mantém cada resposta como o modelo escreveu.",
    modelLine: "Este chat usa {{model}}.",
    pointAge: "Tenho 18 anos ou mais.",
    pointContent:
      "Modelos sem censura podem gerar conteúdo ofensivo, falso, perigoso, ilegal ou malicioso.",
    pointNoFilter: "As respostas saem sem censura do modelo ou da plataforma.",
    pointResponsible: "Eu me responsabilizo pelo que faço com as respostas.",
    agree: "Tenho 18 anos ou mais e concordo",
    agreeing: "Salvando…",
    pickAnother: "Escolher outro modelo",
    footnote:
      "Você só precisa confirmar uma vez. Pode retirar o consentimento quando quiser nas configurações.",
    saveFailed: "Não foi possível salvar. Tente de novo.",
  },

  widget: {
    title: "Modelos sem censura",
    statusOn: "Liberados",
    statusOff: "Bloqueados",
    since: "Confirmado em {{date}}",
    onBody:
      "Você confirmou que tem 18 anos ou mais e aceita respostas sem censura. Esses modelos respondem sem recusar pedidos.",
    offBody:
      "Os modelos sem censura ficam bloqueados até você confirmar que tem 18 anos ou mais e aceita receber respostas sem censura.",
    outdatedBody:
      "O texto de consentimento mudou desde sua confirmação. Confirme de novo para continuar usando modelos sem censura.",
    withdraw: "Retirar consentimento",
    withdrawing: "Retirando consentimento…",
    unlock: "Liberar modelos sem censura",
    guestNote:
      "O consentimento fica salvo neste navegador. Se você criar uma conta, ele passa a valer nela.",
    loading: "Carregando consentimento…",
    back: "Voltar",
    menuLabel: "Modelos sem censura",
    menuOn: "Ativados",
    menuOff: "Desativados",
  },
};
