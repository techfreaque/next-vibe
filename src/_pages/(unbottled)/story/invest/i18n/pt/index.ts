import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Invista no {{appName}}",
  meta: {
    title: "Invista no {{appName}}: IA sem censura",
    description:
      "No {{appName}}, quem usa decide o que a IA pode responder. Quem paga, como ganhamos dinheiro e o que pode dar errado. A partir de {{ticket}}.",
    category: "Investir",
    imageAlt: "Invista no {{appName}}",
    keywords:
      "investir no {{appName}}, startup de IA, IA sem censura, investidor-anjo, IA de código aberto",
  },
  hero: {
    eyebrow: "Invista no {{appName}}",
    title: "Invista na IA que responde.",
    subtitle:
      "O {{appName}} reúne {{catalogChatCount}} modelos de chat em uma única conta, dos mais rígidos aos sem censura, e outros para imagens, vídeo e música. Quem usa escolhe quem responde. A gente não se mete.",
    cta: "Fale com a gente",
    ticket: "Aportes a partir de {{ticket}}",
  },
  choice: {
    title: "Uma pergunta. Quem deve responder?",
    tiers: {
      mainstream: "Os filtros dos fabricantes continuam ligados.",
      open: "Liberados pelos criadores para qualquer pessoa.",
      uncensored:
        "Não fogem da pergunta. Quem usa confirma uma vez que é maior de idade.",
    },
    link: "Ver todos os modelos",
  },
  who: {
    title: "Quem usa e quem paga?",
    intro:
      "Gente que levou um não de outras IAs. Testar é grátis. Quem precisa de mais de {{freeCredits}} créditos grátis por mês assina um plano.",
    items: {
      blunt: {
        title: "Quem pergunta sem rodeios",
        body: "Sobre saúde, leis, política ou sexo. Quer resposta, não sermão.",
      },
      writers: {
        title: "Escritores",
        body: "Vilão tem que ser vilão. Uma IA que recua no meio da cena não serve para nada.",
      },
      builders: {
        title: "Desenvolvedores e empresas",
        body: "Conectam nossos modelos ao próprio software ou rodam a plataforma inteira no próprio servidor.",
      },
    },
  },
  why: {
    title: "Por que agora e por que nós?",
    items: {
      models: {
        title: "Os bons modelos estão ao alcance de todos",
        body: "Hoje qualquer pessoa pode baixar um modelo de IA forte, às vezes já sem as recusas. Ninguém precisa mais pedir licença a um grande laboratório.",
      },
      live: {
        title: "O produto já funciona",
        body: "O {{appName}} está no ar desde {{foundedYear}}. Teste e leia o código antes de falar com a gente.",
      },
      team: {
        title: "Um fundador, muitos agentes de IA",
        body: "Nossos agentes escrevem código, atendem o suporte e corrigem erros. Dinheiro, questões jurídicas e design ficam com o fundador. Assim construímos muito com pouquíssimos salários.",
      },
    },
    teamLink: "Como trabalhamos com agentes",
  },
  moat: {
    title: "Por que as gigantes não fazem isso?",
    items: {
      rules: {
        title: "Elas precisam agradar a todos",
        body: "Escolas, bancos e governos usam a mesma IA. As regras acabam feitas para o cliente mais cauteloso.",
      },
      labs: {
        title: "Elas vendem os próprios modelos",
        body: "Aqui, modelos de {{catalogLabCount}} laboratórios ficam lado a lado. Nenhum gosta de mandar cliente para o concorrente.",
      },
      open: {
        title: "Elas escondem o código",
        body: "O nosso é aberto. Qualquer um pode conferir o que acontece com uma pergunta ou rodar a plataforma sem a gente.",
      },
    },
  },
  income: {
    title: "Como ganhamos dinheiro?",
    intro:
      "Cada resposta custa créditos. Um crédito vale {{creditValue}}. Eles são comprados em um plano mensal.",
    items: {
      free: {
        title: "Grátis",
        body: "{{guestCredits}} créditos por mês sem conta, {{freeCredits}} com conta e {{maxCredits}} com a nossa newsletter. Sem cartão.",
      },
      plans: {
        title: "Planos",
        body: "{{planList}} por mês. Quanto maior o plano, mais créditos.",
      },
      packs: {
        title: "Recargas",
        body: "Mais {{packCredits}} créditos por {{packPrice}}, para quem já tem um plano.",
      },
      margin: {
        title: "O que fica com a gente",
        body: "O preço de uma resposta cobre o modelo, as taxas de pagamento, os servidores e os créditos grátis. E ainda sobra algo para a gente.",
      },
      referrals: {
        title: "O que dividimos",
        body: "Até {{totalPct}} de um pagamento vai para as pessoas que trouxeram o cliente.",
      },
    },
  },
  money: {
    title: "O que acontece com o seu dinheiro?",
    items: {
      reach: {
        title: "Mais gente encontra a gente",
        body: "Pela busca, por criadores e em comunidades, em todos os idiomas que oferecemos.",
      },
      product: {
        title: "Mais gente fica",
        body: "Por causa das habilidades de IA que os usuários compartilham, dos chats públicos e de ferramentas que poupam trabalho.",
      },
      terms: {
        title: "Primeiro o contrato, depois o dinheiro",
        body: "Quanto você coloca, o que recebe em troca e como vamos gastar: tudo fica por escrito antes de qualquer transferência.",
      },
    },
  },
  risks: {
    title: "O que pode dar errado?",
    intro: "Bastante coisa. Leia isto antes de falar com a gente.",
    items: {
      loss: {
        title: "Você pode perder tudo",
        body: "Somos uma empresa jovem. Invista só o dinheiro que não vai fazer falta.",
      },
      founder: {
        title: "Muito depende de uma pessoa",
        body: "Se o fundador faltar, nossos agentes não conseguem assumir o lugar dele.",
      },
      providers: {
        title: "Compramos de terceiros",
        body: "Fornecedores de modelos podem subir preços ou tirar um modelo do ar. Temos vários, mas sentiríamos o baque.",
      },
      law: {
        title: "As leis estão mudando",
        body: "Cada vez mais países criam regras próprias para a IA. A que não tem censura vai ser olhada mais de perto.",
      },
      rivals: {
        title: "Outros também conseguem fazer",
        body: "Nosso código é aberto e os concorrentes pequenos são rápidos. Precisamos continuar melhores.",
      },
    },
  },
  start: {
    title: "Como começar?",
    steps: {
      write: {
        title: "Você escreve",
        body: "Conte quem você é, em que valor está pensando mais ou menos e o que quer saber.",
      },
      talk: {
        title: "A gente conversa",
        body: "Você pergunta. Nós também mostramos números que não estão nesta página.",
      },
      decide: {
        title: "Você decide",
        body: "Sem pressa, e com orientação independente. Nada está combinado até os dois lados assinarem.",
      },
    },
    notice:
      "Esta página é um convite para conversar. Não é uma oferta de venda de participações ou de outros valores mobiliários, e não prometemos nenhum retorno.",
  },
};
