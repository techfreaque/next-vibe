import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "O que os bugs relatados por um usuário mudaram aqui",
    description:
      "Um usuário, mais de 50 tickets em dez dias. O que consertamos, o que exigiu várias tentativas, o que continua em aberto e quanto rende um bom relato.",
    category: "Bastidores",
    imageAlt: "Como os relatos de um usuário mudaram o {{appName}}",
    keywords:
      "relato de bugs, feedback de usuários, bugs em chat de IA, tickets de suporte, agente de IA, {{appName}}",
  },
  hero: {
    backToBlog: "Voltar ao blog",
    category: "Bastidores",
    readTime: "5 min de leitura",
    title: "Mais de 50 tickets de um usuário só. Ainda bem.",
    subtitle:
      "Teve conserto que funcionou de primeira. Teve um problema que já está na quinta tentativa. E alguns bugs continuam em aberto. Foi assim.",
  },
  intro: {
    lead: "Eu toco o unbottled.ai. Entre 17 e 26 de dezembro, um único usuário abriu mais de 50 tickets: bugs, dúvidas, ideias. O nome dele é Travis G. Dale, e ele autorizou a gente a contar.",
    p2: "Mais de 40 mudanças no código que já estão no ar nasceram desses tickets. A Thea, nossa IA de operações, recebeu os relatos, e agentes de programação foram atrás das causas. Aqui estão os casos que valem a história, inclusive aqueles em que a gente errou.",
  },
  quote: {
    title: "O que ele diz",
    translation:
      "Em português: “Uso o unbottled.ai regularmente para testar ao limite fluxos de trabalho, casos extremos e ferramentas em várias etapas, quando preciso de respostas diretas e confiáveis, sem atrito desnecessário. [...] vários bugs reproduzíveis que apontei em tickets de suporte foram corrigidos em poucos dias. É bom ver uma equipe de IA que realmente entrega correções e ouve seus usuários mais ativos.”",
    disclosure:
      "Foi o próprio Travis que escreveu, e [...] indica um corte. A gente não pagou pela citação. Pelos bugs que relatou, ele ganhou créditos. Mais abaixo eu explico como funciona.",
  },
  queue: {
    title: "A mensagem que ficou sem resposta",
    p1: "Ele mandou uma mensagem enquanto a IA ainda respondia. O app colocou na fila, tirou da fila e perdeu. O chat continuava dizendo que estava trabalhando. Não tinha nada rodando.",
    p2: "A culpa era nossa. Em 14 de dezembro, a gente tinha criado uma checagem para não salvar a mesma mensagem duas vezes. Ela confundia as mensagens da fila com repetidas, e a resposta nem começava.",
    p3: "Outras pessoas também foram atingidas. Antes, de 4 a 13 mensagens por dia ficavam sem resposta. Depois, de 23 a 53. O relato chegou na manhã de 19 de dezembro. Uns 70 minutos depois, a correção estava no ar.",
    p4: "A fila ainda deu mais trabalho. Em 20 de dezembro, arrumamos as mensagens que iam para o modelo antigo mesmo depois da troca. Em 25 de dezembro, as que ficavam travadas em cinza. Essa última quem avisou foi outro usuário.",
  },
  selection: {
    title: "O chat que esquecia o seu modelo",
    p1: "Você escolhia um modelo para um chat novo, voltava para um antigo, e ele também tinha mudado. A mensagem seguinte ia para o modelo errado, pelo preço dele.",
    p2: "A primeira correção, de 19 de dezembro, lembrava a escolha enquanto a aba estivesse aberta. Fora isso, chutava pela última resposta. No dia seguinte, jogamos fora e fizemos direito. Agora a escolha fica salva no próprio chat.",
  },
  rules: {
    title: "Regras fixas: cinco correções até agora",
    intro:
      "Regra fixa é aquilo que você diz uma vez e espera que valha para o chat inteiro. O nome que o chat deve ter, por exemplo. Em nada mais a gente precisou mexer tantas vezes.",
    titles: {
      date: "18 dez",
      title: "Seu título fica",
      body: "O app mandava o modelo renomear o chat sempre que o assunto mudava. Os títulos que você tinha pedido sumiam. Agora ele não mexe mais neles.",
    },
    wording: {
      date: "21 dez",
      title: "Regras de nome valem",
      body: "Uma regra como “renomeie o chat a cada versão” ainda se perdia. Agora dizemos ao modelo com todas as letras que ela vale.",
    },
    pinned: {
      date: "22 dez",
      title: "Regras fixadas vão na frente",
      body: "As regras fixadas agora também abrem cada pedido ao modelo. Encurtar um chat longo não derruba mais nenhuma delas.",
    },
    summary: {
      date: "23 dez",
      title: "O resumo guarda suas regras",
      body: "Chats longos são resumidos para caber no modelo. Agora o resumo tem que levar suas regras junto. Quem levantou essa foi outro usuário.",
    },
    pin: {
      date: "26 dez",
      title: "O alfinete que caía",
      body: "Quando a IA reescrevia um arquivo fixado, ele deixava de ser fixado e a regra parava de ser enviada. Agora continua no lugar.",
    },
    callout:
      "Resolvido? Não vou dizer isso. A gente consegue garantir que a regra chegue ao modelo. Não consegue garantir que ele obedeça. O ticket continua aberto.",
  },
  runaway: {
    title: "Quando o modelo desanda no meio da resposta",
    p1: "Em 23 de dezembro, o Travis relatou uma resposta que tinha virado um monte de palavras soltas e parecidas, sem nenhuma frase. Criamos uma checagem que cortava esse tipo de resposta e guardava a parte boa.",
    p2: "Na manhã seguinte, um modelo repetiu um único caractere cerca de 12.000 vezes. A checagem nova só olhava palavras e teria deixado passar. Criamos outra.",
    p3: "Em 26 de dezembro, tiramos as duas. Nenhuma checagem separa com certeza uma resposta quebrada de uma só diferente, e cortar não cura nada. Agora estamos trabalhando nas causas. Ainda não sabemos todos os motivos que fazem um modelo desandar assim.",
  },
  small: {
    title: "As pequenas também contam",
    intro: "Nenhuma impedia alguém de trabalhar. Todas irritavam.",
    balance:
      "No celular, um saldo de créditos comprido vazava para fora do cartão.",
    toolCard:
      "Em telas estreitas, as etiquetas de status de uma ferramenta cobriam o texto.",
    picker:
      "A lista de ferramentas voltava para o topo toda vez que você ligava ou desligava uma.",
    code: "Alguns blocos de código tinham cores e números de linha, outros não.",
  },
  open: {
    title: "O que continua em aberto",
    intro:
      "Situação em 26 de dezembro. Se esta lista estivesse vazia, nem eu acreditaria.",
    overloaded:
      "Às vezes o chat diz que o modelo está sobrecarregado num pedido curto. Em 21 de dezembro, um provedor encerrava os pedidos repetidamente depois de cerca de um minuto, por mais curtos que fossem. Se o modelo também roda em outro provedor, a resposta agora continua lá. Se não, o erro ainda pode aparecer.",
    repeats:
      "Algumas respostas chegam duas vezes. A gente ainda não conseguiu reproduzir.",
    continue:
      "Quando um provedor cai no meio do trabalho, o “Continuar” nem sempre retoma direito. Uma parte está corrigida, a outra não.",
  },
  report: {
    title: "O que faz um relato ajudar",
    intro:
      "Você não precisa conhecer nosso código. Com quatro informações a gente chega mais rápido à causa:",
    steps: "O que você fez logo antes.",
    expected: "O que você esperava e o que aconteceu.",
    setup: "Qual skill e qual modelo você estava usando.",
    time: "O horário aproximado, para a gente achar o erro nos logs.",
    privacy:
      "A gente não lê seus chats para procurar bug. Se o próprio chat for importante, anexe ao ticket. Você decide.",
  },
  rewards: {
    title: "Quanto rende um relato",
    intro:
      "Quando o relato é confirmado e a correção está no ar, os créditos caem na sua conta. A quantidade depende da gravidade:",
    critical: "créditos por um bug crítico",
    bug: "créditos por um bug",
    feature: "créditos por uma ideia que a gente colocar em prática",
    small: "créditos por um ajuste pequeno",
    p1: "Um ticket, uma recompensa. Então abra um ticket para cada bug.",
  },
  cta: {
    title: "Algo quebrou? Conta para a gente.",
    subtitle:
      "Todo relato é lido, e você fica sabendo quando a correção entra no ar.",
    report: "Relatar um bug",
    chat: "Abrir um chat",
  },
};
