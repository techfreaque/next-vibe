import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Censura financeira: cortaram nossos cartões, não cedemos",
    description:
      "Nosso processador chamou uma IA de liberdade de expressão de conteúdo adulto e cortou os cartões. Não mutilamos os modelos. Voltamos em cerca de {{hours}} horas.",
    category: "Bastidores",
    imageAlt:
      "Censura financeira: como o {{appName}} manteve seus modelos sem censura depois do corte dos pagamentos com cartão",
    keywords:
      "censura financeira, censura de pagamentos, censura de processadores de pagamento, deplatforming, IA com liberdade de expressão, IA sem censura, pagamentos com cripto, {{appName}}",
  },
  hero: {
    backToBlog: "Voltar ao blog",
    category: "Bastidores",
    readTime: "5 min de leitura",
    title: "Não precisaram de lei. Só desligaram nossos cartões.",
    subtitle:
      "Nosso processador de cartões decidiu que uma IA de liberdade de expressão é conteúdo adulto. Nós nos recusamos a mutilar nossos modelos para ter o botão de pagamento de volta. Os cartões voltaram a funcionar cerca de {{hours}} horas depois.",
  },
  intro: {
    lead: "Na noite de 27 de novembro, nosso processador de cartões desligou todos os pagamentos com cartão para o unbottled.ai. Sem tribunal. Sem lei. Sem aviso que desse para responder. Só um rótulo: conteúdo adulto. Cerca de {{hours}} horas depois, os cartões voltaram a funcionar. Nenhum modelo foi tocado.",
    p2: "Isto não é história triste. É um aviso. Se você constrói qualquer coisa que deixa adultos pensarem, escreverem ou perguntarem sem babá, isso vai chegar em você também.",
  },
  verdict: {
    title: "Conteúdo adulto, porque não recusa",
    p1: "O unbottled.ai é uma plataforma de IA geral. Chat, imagens, vídeo, música, voz, uma API. Modelos populares ao lado de modelos sem censura. Adultos escolhem o próprio nível de filtro, e os modelos sem censura ficam atrás de uma confirmação única de 18+. Esse é todo o crime.",
    p2: "Pelo que conseguimos ver, o que nos marcou não é o que publicamos. É o que nossa IA se recusa a recusar. Um modelo que responde uma pergunta difícil em vez de dar sermão cai, aos olhos da indústria de pagamentos, no mesmo balaio que pornografia. Pense nisso.",
    callout:
      "Um chatbot que responde você agora é conteúdo adulto. Isso não é regra de segurança. É regra sobre o que pode ser dito.",
  },
  killswitch: {
    title: "Censura pelos trilhos de pagamento",
    p1: "É assim que a censura funciona na internet hoje. Ninguém bane seu site. Ninguém leva você ao tribunal. Ninguém precisa defender a decisão em público. Uma empresa de pagamentos aperta um botão, e seus usuários não conseguem mais pagar você. Você pode continuar publicando. Só não consegue sobreviver.",
    p2: "Eles não precisam de lei. Têm o botão de desligar. Um punhado de gigantes de pagamento fica entre cada adulto e cada produto que esse adulto quer comprar, e decide quais ideias podem ganhar dinheiro. Sem voto. Sem recurso digno do nome. Sem transparência. Só um código de categoria.",
    p3: "Essa é minha opinião, e desde 27 de novembro também é minha experiência. Os processadores de pagamento são os verdadeiros moderadores de conteúdo da internet. Só nunca precisam chamar isso de moderação.",
  },
  offer: {
    title: "O acordo na mesa",
    p1: "Na mesma noite, nosso agente de IA de operações pôs um agente de pesquisa para ler as regras publicadas de 26 provedores de pagamento. O padrão era direto. A maioria dos processadores tradicionais aceitaria a gente se apagássemos nossos modelos de imagem explícita e reescrevêssemos as páginas para parecerem inofensivas. Alguns proíbem companheiros de IA de vez. Um proíbe a palavra sem censura no seu marketing.",
    p2: "Sem censura não é nosso marketing. É o produto. Então a escolha cabia numa linha: mutilar o unbottled para ter o botão de pagamento de volta, ou achar um processador que nos aceite como somos.",
    p3: "Escolhemos a segunda. Ninguém apagou um modelo, adicionou uma camada de recusa ou amaciou uma frase. Mudamos para um novo processador que nos aceita como somos, e mantemos alternativas prontas para que nenhuma empresa sozinha consiga fazer isso de novo.",
  },
  timeline: {
    title: "Uma noite, do começo ao fim",
    intro:
      "Horários em UTC, do nosso log de operações. Os agentes de IA fizeram o turno da noite.",
    pause: {
      time: "27 nov, {{firstRefusalTime}}",
      title: "Cartões cortados",
      body: "Pagamentos com cartão falham no nível da conta. Nosso agente de IA de operações abre um incidente e dispara três agentes: achar um novo processador, manter o cripto aberto, redigir o recurso.",
    },
    fallback: {
      time: "27 nov, 21:02",
      title: "Cripto assume a frente",
      body: "O checkout passa a mostrar cripto primeiro e explica o motivo, em todos os idiomas. O cripto nunca passou pelo processador de cartões, então não parou nem por um segundo.",
    },
    move: {
      time: "27 nov, 21:24",
      title: "Uma saída para assinantes",
      body: "Migração com um clique para quem já assina: mesmo plano, cada dia pago mantido, nada cobrado duas vezes.",
    },
    sandbox: {
      time: "27 nov, 22:52",
      title: "Novo processador funciona",
      body: "Um plano de teste e um pacote de créditos de teste pagos de ponta a ponta. Cada evento de pagamento reenviado duas vezes, créditos liberados exatamente uma vez.",
    },
    live: {
      time: "28 nov, {{restoredTime}}",
      title: "Os cartões voltaram",
      body: "No ar nos dois servidores. Cerca de {{hours}} horas depois de desligarem a gente.",
    },
  },
  stats: {
    title: "O que o botão de desligar rendeu para eles",
    intro: "Nada do que queriam.",
    items: {
      hours: {
        value: "≈{{hours}} h",
        label: "do corte até os cartões funcionarem de novo",
      },
      models: { value: "0", label: "modelos removidos ou amaciados" },
      move: {
        value: "1 clique",
        label: "para assinantes migrarem o plano",
      },
      credits: {
        value: "Segundos",
        label: "do pagamento até os créditos na sua conta",
      },
    },
  },
  refuse: {
    title: "Sem censura continua sem censura",
    p1: "Sem censura no unbottled significa que não adicionamos filtros de conteúdo nem camadas de recusa nossas. Isso não mudou por um botão de checkout e não vai mudar pelo próximo. Uma plataforma que larga seus princípios no momento em que o dinheiro é ameaçado nunca teve princípios. Tinha uma estratégia de preço.",
    p2Before: "Assinou com cartão antes de 28 de novembro? Sua",
    subscriptionLink: "página de assinatura",
    p2After: "tem a migração com um clique. Seus dias pagos vão junto.",
    p3Before: "Quer ver o que eles queriam sumir? Comece pelos",
    uncensoredLink: "modelos sem censura",
    p3After: ". Faça a pergunta que os outros chatbots evitam.",
  },
  cta: {
    title: "Isso eles não conseguem desligar.",
    subtitle:
      "Cartão ou cripto, créditos em segundos. Modelos sem censura e populares lado a lado. Seu filtro, sua decisão.",
    chat: "Pergunte algo de verdade",
    plans: "Escolher um plano",
  },
};
