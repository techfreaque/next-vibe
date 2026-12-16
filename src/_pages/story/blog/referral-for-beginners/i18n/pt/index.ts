import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Duas formas de ganhar. Você não precisa escolher.",
    description:
      "O programa de indicação do {{appName}} sem complicação. Compartilhe um link e ganhe {{directPct}}. Crie uma skill e ganhe {{skillBonusPct}} mesmo quando outros a divulgam.",
    category: "Programa de afiliados",
    imageAlt:
      "Uma pessoa compartilhando um link e ganhando dinheiro de forma passiva",
    keywords:
      "programa de indicação, marketing de afiliados para iniciantes, renda passiva com IA, renda com skills",
  },
  hero: {
    backToBlog: "Voltar ao blog",
    category: "Para iniciantes",
    readTime: "5 min de leitura",
    title: "Duas formas de ganhar. Você não precisa escolher.",
    subtitle:
      "Compartilhe um link. Ou crie uma skill. Ou as duas coisas. Veja exatamente como funciona.",
    quote:
      '"Eu também não sabia o que era um programa de indicação. Veja como eu explicaria para a minha mãe."',
  },
  intro: {
    title: "Vamos começar do zero",
    p1: "Existem duas formas de ganhar no {{appName}}. Você pode usar uma ou as duas. Nenhuma exige experiência.",
    p2: "A primeira: compartilhar um link. Quando alguém assina por ele, você ganha {{directPct}} de cada pagamento que essa pessoa fizer. Não só no primeiro mês: todo mês, para sempre, enquanto ela continuar assinando. A segunda: criar uma skill. Uma skill é uma configuração de IA personalizada que você monta e publica. Quando alguém cria conta pelo link da sua skill, você ganha {{skillBonusPct}} a mais sobre os pagamentos dessa pessoa, para sempre. Melhor ainda: esses {{skillBonusPct}} são seus como autor da skill, mesmo quando outra pessoa compartilha sua skill. Você cria uma vez e ela continua trabalhando.",
  },
  different: {
    title: "Pagamento único ou recorrente: por que isso importa",
    p1: "A maioria dos programas de indicação paga uma vez. O do {{appName}} paga para sempre. Na prática, fica assim:",
    tableHeaderType: "Tipo",
    tableHeaderYouEarn: "Você ganha",
    tableHeaderWhen: "Quando",
    row1Type: "Bônus único (ex.: vale-refeição)",
    row1Earn: "Recompensa fixa",
    row1When: "Uma vez",
    row2Type: "Afiliado por venda (ex.: Amazon)",
    row2Earn: "~3–10% da venda",
    row2When: "Uma vez por compra",
    row3Type: "Indicação no {{appName}}",
    row3Earn: "{{directPct}} da assinatura",
    row3When: "Todo mês, para sempre",
    p2: "Indique alguém em janeiro. Se a pessoa ainda estiver assinando em dezembro, você ganhou com ela 12 vezes. O trabalho foi feito uma vez.",
  },
  skillAngle: {
    title: "O caminho da skill: renda passiva que você cria uma vez",
    p1: "Uma skill é uma persona de IA personalizada que você configura: dê um nome, uma personalidade, um system prompt. Depois publique. Qualquer pessoa pode encontrar e usar, e quando alguém cria conta pelo link de outro membro para a sua skill, você ganha {{skillBonusPct}} dos pagamentos dessa pessoa, para sempre. O link da sua própria skill paga os {{directPct}} diretos inteiros.",
    p2: "Esses {{skillBonusPct}} acompanham o autor. Se alguém encontra sua skill no diretório, passa o link para um amigo e o amigo cria conta, o crédito continua sendo seu. Sua skill continua rendendo mesmo quando você não está divulgando.",
    p3: "Criar skills é grátis. Não precisa de plano pago. Comece com algo simples: uma skill para o seu hobby, o seu trabalho, a sua língua. Publique. Coloque o link da skill onde você já fala de IA. Cada cadastro pelo seu próprio link paga {{directPct}} para você, para sempre. Cada cadastro que outra pessoa leva até a sua skill paga {{skillBonusPct}}.",
  },
  multilevel: {
    title: "Também existe uma cadeia: veja como funciona",
    p1: "Esta é a parte que parece complicada, mas não é. Quando as pessoas que você indicou indicam outras, você também ganha uma pequena parte desses pagamentos. Veja a divisão exata:",
    explanation:
      "Você indica a Alice. Quando ela assina, você ganha {{directPct}} dos pagamentos dela enquanto ela pagar. Quando a Alice indica o Bob e ele assina, você ganha cerca de {{skillBonusPct}} dos pagamentos dele, metade da taxa da Alice. Se o Bob indica a Carol, você ganha cerca de {{level3Pct}} quando ela paga. Cada nível ganha metade da taxa do nível acima, até cinco níveis.",
    p2: "Na prática: os {{directPct}} diretos de quem você mesmo indica são de onde vem quase toda a sua renda. Os bônus da cadeia existem, mas são pequenos. Não conte com eles: trate como bônus.",
    p3: "Você não precisa pensar na cadeia para começar. Crie um link, compartilhe e ganhe {{directPct}} de quem criar conta.",
  },
  expectations: {
    title: "Expectativas realistas, sem exagero",
    p1: "A conta honesta:",
    scenario1Label: "Assinante Starter",
    scenario1Spend: "plano de {{planPrice}}/mês",
    scenario1Earn: "= {{planEarn}}/mês por indicação",
    scenario2Label: "Usuário intenso (agentes, API, imagem e vídeo)",
    scenario2Spend:
      "plano de {{planPrice}} + {{powerPacks}} pacotes de créditos a {{packPrice}} = {{powerSpend}}/mês",
    scenario2Earn: "= {{powerEarn}}/mês por indicação",
    note: "Um usuário intenso paga a você o mesmo que {{powerVsPlan}} assinantes de plano. Desenvolvedores que rodam agentes e a API gastam créditos rápido e raramente cancelam. Esse é o público que mais vale.",
    example:
      "Indique 10 assinantes Starter: {{tenPlanEarn}}/mês para você. Não muda sua vida. Mas é dinheiro ganho falando de algo que você falaria de qualquer jeito.",
  },
  firststeps: {
    title: "Seus primeiros passos (5 minutos)",
    step1Title: "Crie uma conta grátis",
    step1Body:
      "Não precisa de plano pago. O programa de indicação é aberto para todo mundo.",
    step2Title: "Vá até o seu painel de indicações",
    step2Link: "Abra a página de indicações.",
    step2Suffix: " Crie um código: qualquer coisa fácil de lembrar serve.",
    step3Title: "Compartilhe seu link ou publique uma skill",
    step3Body:
      "Link de indicação: poste onde você naturalmente falaria de ferramentas de IA. Link de skill: crie uma skill simples primeiro, depois compartilhe o link dela. Os dois funcionam. Os dois rendem.",
    step4Title: "Acompanhe seu painel",
    step4Body:
      "Visitantes, cadastros e ganhos atualizam em tempo real. Nenhum gasto mínimo para começar a acompanhar.",
  },
  close: {
    title: "É basicamente isso",
    p1: "Você não precisa de blog. Não precisa de seguidores. Não precisa entender a matemática multinível. Só precisa contar para as pessoas sobre algo que você realmente usa e, se quiser, criar uma skill simples que rende sozinha.",
    p2: "Entre no nosso Discord para entender melhor a estrutura de comissões, achar jeitos melhores de divulgar seus links ou perguntar como os outros fazem.",
    createCode: "Pegar seu código de indicação",
    joinDiscord: "Entrar no Discord",
  },
};
