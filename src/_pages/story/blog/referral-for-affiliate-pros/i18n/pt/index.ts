import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Marketing de afiliados com assinaturas de IA: o que muda",
    description:
      "Para afiliados experientes: por que indicar assinaturas de IA rende mais no longo prazo do que a maioria dos programas de afiliados que você já rodou.",
    category: "Programa de afiliados",
    imageAlt: "Um gráfico mostrando a receita recorrente crescendo com o tempo",
    keywords:
      "marketing de afiliados IA, comissão recorrente, programa de afiliados SaaS, indicação unbottled ai",
  },
  hero: {
    backToBlog: "Voltar ao blog",
    category: "Para afiliados experientes",
    readTime: "6 min de leitura",
    title: "Sou afiliado. O que muda com assinaturas de IA?",
    subtitle:
      "Você sabe como programas de afiliados funcionam. Veja por que este merece sua atenção.",
  },
  recurringMath: {
    title: "A conta da receita recorrente",
    p1: "A maioria dos programas de afiliados paga uma vez. E-commerce: uma comissão por venda. Software com teste grátis: valor fixo no upgrade. O {{appName}} paga {{directPct}} de cada pagamento de assinatura, todo mês, para sempre. Isso muda bastante a conta.",
    p2: "A base é o plano Starter de {{planPrice}}/mês. Com {{directPct}}, dá {{planEarn}}/mês por indicação. Mas veja o que mexe nesse número:",
    powerUserTitle: "O multiplicador do usuário intenso",
    powerUserBody:
      "Desenvolvedores e quem usa muito IA rodam agentes, a API e geração de imagem ou vídeo além do plano, e compram pacotes de créditos conforme precisam. Um usuário intenso que gasta {{powerSpend}}/mês rende {{powerEarn}}/mês recorrentes para você. São {{powerVsPlan}} indicações de plano numa só.",
    floorTitle: "A receita por usuário cresce com a plataforma",
    floorBody:
      "Toda vez que o {{appName}} adiciona modelos, recursos ou tipos de geração, os assinantes atuais gastam mais. Indicações que você fez seis meses atrás valem mais hoje do que quando foram feitas, sem nenhum trabalho extra seu.",
    tableHeaderProfile: "Perfil do usuário",
    tableHeaderSpend: "Gasto mensal",
    tableHeaderYouEarn: "Você ganha/mês",
    row1Profile: "Assinante Starter",
    row1Spend: "{{planPrice}}",
    row1Earn: "{{planEarn}}",
    row2Profile: "Starter + 1 pacote de créditos",
    row2Spend: "{{plusPackSpend}}",
    row2Earn: "{{plusPackEarn}}",
    row3Profile: "Usuário frequente: Starter + {{heavyPacks}} pacotes",
    row3Spend: "{{heavySpend}}",
    row3Earn: "{{heavyEarn}}",
    row4Profile: "Usuário intenso: Starter + {{powerPacks}} pacotes",
    row4Spend: "{{powerSpend}}",
    row4Earn: "{{powerEarn}}",
  },
  structure: {
    title: "A estrutura completa de comissões",
    p1: "Indicação direta: {{directPct}} de cada pagamento de quem você indica diretamente. Isso é seu sempre, para a vida toda, aconteça o que acontecer.",
    p2: "Bônus de skill: se alguém cria conta pelo link de outro membro para uma skill que você publicou, você ganha {{skillBonusPct}} sobre os pagamentos dessa pessoa, além dos {{directPct}} que o membro ganha. Skills são presets de IA compartilháveis que qualquer pessoa pode criar e publicar. Detalhe importante para afiliados experientes: você ganha os {{skillBonusPct}} como autor da skill mesmo quando outra pessoa compartilha o link dela. Um usuário descobre sua skill no diretório e compartilha. Você continua recebendo o crédito. A autoria da skill é registrada pela plataforma, não por quem distribuiu o link. Isso gera uma atribuição passiva que você não precisa gerenciar.",
    p3: "Cadeia multinível: um fundo adicional de {{uplinePct}} é distribuído por até 5 níveis da sua cadeia de indicações, com queda geométrica: cada nível ganha metade do nível acima. As indicações dos seus indicados rendem ~{{skillBonusPct}} para você, as indicações deles ~{{level3Pct}}, e assim por diante. Pagamento total máximo somando todos os beneficiários: ~{{totalPct}} de qualquer pagamento.",
    p4: "Sendo honesto: os bônus da cadeia encolhem rápido. Os {{directPct}} diretos + {{skillBonusPct}} de skill são onde está a renda de verdade. Não monte a estratégia em cima da profundidade multinível. Monte em cima de boas indicações diretas e skills publicáveis.",
  },
  audience: {
    title: "Quem converte nesta plataforma",
    intro:
      "A proposta central do {{appName}}: IA sem censura com {{modelCount}} modelos, filtro de conteúdo controlado pelo usuário, código aberto, privacidade em primeiro lugar. Isso conversa especialmente com:",
    group1Title: "Desenvolvedores e usuários técnicos",
    group1Body:
      "Já pagam várias ferramentas de IA. Querem menos restrições. Receita alta por usuário, alta retenção, indicam outros nas suas comunidades. O melhor público.",
    group2Title: "Quem se preocupa com privacidade",
    group2Body:
      "Usuários de Signal, assinantes de VPN e quem hospeda os próprios serviços. Código aberto e histórico anônimo que fica no navegador atraem esse grupo. Eles desconfiam de plataformas fechadas.",
    group3Title: "Criadores de conteúdo",
    group3Body:
      "Escritores, YouTubers e blogueiros que usam IA para rascunhos, pesquisa e roteiros. Ganham com modelos sem censura para ficção, casos-limite ou temas polêmicos.",
    group4Title: "Curiosos de IA sem perfil técnico",
    group4Body:
      "Gente que acompanha a onda da IA, mas se perde nas opções. Uma única plataforma com todos os grandes modelos e alternativas sem censura. Conteúdo de tutorial converte bem aqui.",
  },
  promotion: {
    title: "Ângulos que convertem",
    angle1Title: '"Comparei 10 ferramentas de IA: esta é a que eu mantive"',
    angle1Body:
      "Conteúdo comparativo é o que mais gera resultado de afiliado nesta categoria. Abra com a variedade de modelos, os preços e o posicionamento de liberdade de expressão frente às ferramentas de um modelo só.",
    angle2Title: "Comunidades de desenvolvedores",
    angle2Body:
      "READMEs no GitHub, Discords de devs, r/LocalLLaMA, Hacker News. Usuários técnicos gastam mais e indicam outros nas suas comunidades naturalmente. Publique uma skill lá também: você ganha quando outros a compartilham.",
    angle3Title: "Comunidades de privacidade e hospedagem própria",
    angle3Body:
      "r/selfhosted, fóruns de privacidade, Mastodon. O código aberto e a opção de hospedar por conta própria caem bem. Esse público odeia plataformas fechadas.",
    angle4Title: "Tutoriais usando a ferramenta",
    angle4Body:
      '"Como usar IA para X" com o {{appName}} como a ferramenta. Assistente de código, escrita, pesquisa: casos de uso específicos convertem melhor do que reviews genéricas de IA.',
  },
  payouts: {
    title: "Como funcionam os saques",
    p1: "Saque mínimo: {{minPayout}}. Isso equivale a {{payoutPlanMonths}} meses de assinante no Starter, ou cerca de {{payoutPowerMonths}} meses de um usuário intenso.",
    p2: "Opções: BTC, USDC (processados em até 48 horas após a aprovação) ou créditos na plataforma (na hora). Não precisa de conta bancária.",
    p3: "Acompanhamento: painel em tempo real com visitantes, cadastros, receita e ganhos por código. Crie vários códigos para campanhas diferentes.",
  },
  close: {
    title: "Vale entrar no seu portfólio",
    p1: "Não é o programa que mais paga entre os que você vai rodar. Mas são comissões recorrentes numa categoria que cresce rápido, com um segmento de usuários intensos que já gasta muito e tende a gastar mais. É um tipo de ativo diferente de comissões únicas.",
    p2: "Se o seu público tem a ver com algum dos grupos acima, vale um código e um post.",
    createCode: "Criar seu código de indicação",
    joinDiscord: "Entrar no Discord",
  },
};
