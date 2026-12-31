import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Parceiros {{appName}}: {{directPct}} recorrentes, sem teto",
    category: "Parceiros",
    description:
      "Criadores, newsletters, diretórios: ganhe {{directPct}} de cada compra de quem você indicar ao {{appName}}. Recorrente, sem teto, em créditos ou BTC/USDC.",
    imageAlt: "Programa de parceiros {{appName}}",
    keywords:
      "{{appName}}, programa de afiliados, programa de parceiros, afiliado de IA sem censura, comissão recorrente, programa para criadores, patrocínio de newsletter",
  },
  hero: {
    eyebrow: "Programa de parceiros",
    title: "Seu público quer IA sem sermão. Indique e receba.",
    subtitle:
      "{{directPct}} de cada compra que fizerem, enquanto continuarem pagando. Sem teto. Um link rastreado por vídeo, edição ou listagem, para você ver exatamente o que converte.",
    ctaPrimary: "Pegar meu link de parceiro",
    ctaSecondary: "Ler as condições",
  },
  facts: {
    commission: "de cada compra, recorrente",
    capValue: "Sem teto",
    cap: "em indicações ou ganhos",
    holdValue: "{{holdDays}} dias",
    hold: "de prazo de reembolso, depois é seu",
    minPayout: "saque mínimo",
  },
  audience: {
    label: "Para quem é",
    title: "Feito para quem já fala de IA",
    intro:
      "Se o seu público esbarra em recusas, filtros ou preços altos, você já tem o argumento. A gente dá o link e os números.",
    creators: {
      title: "Criadores",
      body: "YouTube, TikTok, lives. Coloque um link por vídeo na descrição. Veja qual vídeo traz usuários pagantes, não só cliques.",
    },
    newsletters: {
      title: "Newsletters e blogs",
      body: "Um link por edição ou post. Leitores que criam conta ficam atribuídos a você, então uma única menção continua rendendo.",
    },
    directories: {
      title: "Diretórios e sites de avaliação",
      body: "Liste a gente com o seu link. Cada usuário que cria conta pela sua listagem fica vinculado a você para sempre.",
    },
  },
  steps: {
    label: "Como funciona",
    title: "No ar em cinco minutos",
    intro: "Sem inscrição, sem fila de aprovação, sem público mínimo.",
    step1: {
      title: "Crie uma conta grátis",
      body: "Crie sua conta. A página de indicações abre logo em seguida.",
    },
    step2: {
      title: "Crie um código e um link por divulgação",
      body: "Escolha um código de indicação uma vez. Depois crie um link rastreado para cada vídeo, edição ou listagem. Cada um conta as próprias visitas, cadastros e ganhos.",
    },
    step3: {
      title: "Compartilhe",
      body: "Descrição, comentário fixado, rodapé da newsletter, listagem no diretório. Quem criar conta por ele é seu.",
    },
    step4: {
      title: "Receba por cada compra",
      body: "{{directPct}} de cada pagamento de assinatura e de cada pacote de créditos que comprarem. Depois do prazo de reembolso de {{holdDays}} dias, vira créditos que você pode gastar ou sacar.",
    },
  },
  terms: {
    label: "As condições",
    title: "Tudo o que define quanto você ganha",
    intro:
      "Sem níveis para alcançar. Tudo o que define o seu pagamento está nesta tabela.",
    rows: {
      commission: {
        term: "Comissão",
        value:
          "{{directPct}} de cada compra dos usuários que você indicar: assinaturas e pacotes de créditos.",
      },
      duration: {
        term: "Duração",
        value:
          "Recorrente enquanto continuarem pagando. Depois que alguém cria conta pelo seu link, fica seu.",
      },
      cap: {
        term: "Teto",
        value: "Nenhum. Nem de usuários, nem de ganhos.",
      },
      hold: {
        term: "Prazo de reembolso",
        value:
          "Novos ganhos ficam pendentes por {{holdDays}} dias. Um reembolso ou estorno nesse prazo os cancela. Depois disso, estão confirmados.",
      },
      payout: {
        term: "Pagamento",
        value:
          "Use os ganhos confirmados como créditos na proporção 1:1, ou saque em BTC ou USDC.",
      },
      minimum: {
        term: "Saque mínimo",
        value:
          "{{minPayout}}. Pagamentos em cripto são processados em até {{cryptoPayoutHours}} horas após a aprovação.",
      },
      second: {
        term: "Segundo nível",
        value:
          "Quando alguém que você indicou traz os próprios usuários, você também ganha {{level2Pct}} do que esses usuários pagam.",
      },
      tracking: {
        term: "Rastreamento",
        value:
          "Código de indicação mais tags UTM em cada link. Visitas, cadastros, usuários pagantes e ganhos por link, ao vivo na sua página de indicações.",
      },
    },
  },
  product: {
    label: "Para onde você manda o público",
    title: "Uma plataforma de IA que seu público pode indicar de verdade",
    intro: "Fácil de vender porque resolve aquilo de que as pessoas reclamam.",
    choice: {
      title: "Modelos populares, abertos e sem censura",
      body: "Os modelos das grandes marcas ao lado de modelos abertos e sem censura, num só chat. Sem censura vem em dois tipos: modelos populares com as recusas cortadas e o UncensoredLM, treinado com livros e documentos banidos da internet mainstream. Os usuários trocam quando quiserem.",
    },
    control: {
      title: "Eles definem os limites",
      body: "Nada de recusas silenciosas decididas por eles. Cada usuário escolhe modelos populares, abertos ou sem censura.",
    },
    free: {
      title: "Grátis para começar",
      body: "Novos usuários testam o chat sem cartão. Um sim fácil para o seu público, uma conversão fácil para você. Desenvolvedores: a API exige qualquer plano, a partir de {{subPrice}} por mês.",
    },
  },
  press: {
    label: "Avaliado por",
    title: "Testado num projeto real",
    intro:
      "Veículos independentes colocaram a gente para trabalhar e publicaram o resultado.",
    items: {
      tudoSobreIa: {
        meta: "Brasil · novembro de 2026",
        body: "Criaram o mascote deles e um filme de 50 segundos com nossos modelos de imagem, vídeo, voz e música. Veredito: vale a pena para criadores.",
        link: "Ler a análise",
      },
      companaya: {
        meta: "Avaliações de companheiros de IA · novembro de 2026",
        body: "Testaram nosso catálogo de modelos, o nível sem censura, os créditos grátis e o custo mensal real contra apps dedicados de companhia. Nota: 7,9/10, 5/5 em variedade de modelos.",
        link: "Ler a análise (em inglês)",
      },
    },
  },
  faq: {
    label: "Perguntas frequentes",
    title: "O que os parceiros perguntam",
    items: {
      audience: {
        q: "Preciso de um público mínimo?",
        a: "Não. Sem inscrição, sem número de seguidores. Um único leitor que assina paga você todo mês em que continuar.",
      },
      counts: {
        q: "O que conta como compra?",
        a: "Cada pagamento de assinatura e cada pacote de créditos que um usuário indicado comprar. Renovações também contam, todas as vezes.",
      },
      attribution: {
        q: "Quanto tempo dura a atribuição?",
        a: "Para sempre. Quando alguém cria conta pelo seu link, fica vinculado à sua conta de vez. Nenhum cookie expira depois do cadastro.",
      },
      placements: {
        q: "Posso rastrear cada divulgação separadamente?",
        a: "Sim. Crie um link rastreado por vídeo, edição ou listagem na sua página de indicações. Cada um mostra as próprias visitas, cadastros, usuários pagantes e ganhos.",
      },
      refunds: {
        q: "O que acontece num reembolso?",
        a: "Os ganhos ficam pendentes por {{holdDays}} dias. Se a compra for reembolsada ou estornada nesse prazo, o ganho é cancelado. Depois disso, é seu.",
      },
      payout: {
        q: "Como eu recebo?",
        a: "Ganhos confirmados entram como créditos para gastar na plataforma. Ou peça um saque em BTC ou USDC a partir de {{minPayout}}, processado em até {{cryptoPayoutHours}} horas após a aprovação.",
      },
    },
  },
  cta: {
    title: "Seu link está a cinco minutos.",
    subtitle:
      "Conta grátis. Sem aprovação. {{directPct}} de cada compra, recorrente, sem teto.",
    primary: "Pegar meu link de parceiro",
    secondary: "Como funcionam as indicações",
  },
};
