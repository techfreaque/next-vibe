import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Você criou algo com IA. Agora ganhe ao compartilhar.",
    description:
      "Para devs: seus READMEs, posts e tutoriais já têm potencial de indicação. Veja a conta e o bônus de skill quando outros compartilham a sua.",
    category: "Programa de afiliados",
    imageAlt:
      "O terminal de um desenvolvedor com estatísticas de ganhos ao lado do código",
    keywords:
      "programa de indicação para desenvolvedores, afiliado de IA, renda passiva para desenvolvedores, monetização de código aberto",
  },
  hero: {
    backToBlog: "Voltar ao blog",
    category: "Para desenvolvedores",
    readTime: "5 min de leitura",
    title: "Você criou algo com IA. Agora ganhe ao compartilhar.",
    subtitle:
      "Você já entrega projetos com IA. Seu link de indicação é uma fonte de receita que você ainda não ligou.",
  },
  useCase: {
    title: "Onde desenvolvedores já indicam ferramentas",
    p1: "Você já cria conteúdo que leva pessoas a ferramentas. Um post sobre o seu fluxo de trabalho. Um README que cita a IA que você usou. Um tutorial no YouTube. Uma resposta no Discord recomendando uma plataforma. Tudo isso tem potencial de indicação que a maioria dos devs deixa parado.",
    p2: "Onde você naturalmente citaria o {{appName}}, coloque seu link de indicação. Quem clica e assina rende {{directPct}} de cada pagamento para você: todo mês, para sempre. Você não muda o que está dizendo. Só adiciona o link.",
    examples: [
      'README no GitHub: "Fiz isto com a API do {{appName}}. Teste: [seu link]"',
      'Rodapé de post: "Ferramentas que eu uso: ...{{appName}} para acesso a IA [link de indicação]"',
      'Discord/Slack: "Ando usando o {{appName}}. Se quiser entrar, aqui está meu link de indicação"',
      'Descrição no YouTube: "Ferramentas de IA usadas neste vídeo: {{appName}} [link de indicação]"',
    ],
  },
  skillAngle: {
    title: "Publique uma skill: ganhe quando outros a compartilham",
    p1: "Cada skill que você publica tem um link compartilhável. Se você mesmo compartilha, ganha os {{directPct}} diretos de sempre. Quando outro membro compartilha com o link dele, você ainda ganha {{skillBonusPct}} de cada pagamento desses usuários, para sempre.",
    p2: "O que a maioria não percebe: você ganha os {{skillBonusPct}} como criador da skill mesmo quando outra pessoa compartilha sua skill. Um usuário encontra sua skill no diretório e manda o link para um amigo: o amigo cria conta, você ganha {{skillBonusPct}} dos pagamentos dele. Automaticamente. A plataforma registra quem é o autor da skill, não quem compartilhou o link. Sua skill trabalha por você mesmo quando não é você quem divulga.",
    p3: "Coloque o link da sua skill num README do GitHub. Poste num Discord de devs. Cada pessoa que cria conta por ele paga {{directPct}} para você. Cada pessoa que outro alguém traz para a sua skill paga {{skillBonusPct}}. Mesma skill, duas fontes de renda.",
  },
  math: {
    title: "A conta (números reais)",
    subtitle:
      "Seu link ({{directPct}}) x sua skill compartilhada por outros ({{skillBonusPct}})",
    tableHeaderProfile: "Perfil do usuário",
    tableHeaderSpend: "Gasto mensal",
    tableHeaderDirect: "Só direto ({{directPct}})",
    tableHeaderSkill: "Outros compartilham sua skill ({{skillBonusPct}})",
    rows: [
      {
        profile: "Assinante Starter",
        spend: "{{planPrice}}/mês",
        direct: "{{planEarn}}/mês",
        skill: "{{planSkillEarn}}/mês",
      },
      {
        profile: "Starter + 1 pacote de créditos",
        spend: "{{plusPackSpend}}/mês",
        direct: "{{plusPackEarn}}/mês",
        skill: "{{plusPackSkillEarn}}/mês",
      },
      {
        profile: "Usuário frequente: Starter + {{heavyPacks}} pacotes",
        spend: "{{heavySpend}}/mês",
        direct: "{{heavyEarn}}/mês",
        skill: "{{heavySkillEarn}}/mês",
      },
      {
        profile: "Usuário intenso: Starter + {{powerPacks}} pacotes",
        spend: "{{powerSpend}}/mês",
        direct: "{{powerEarn}}/mês",
        skill: "{{powerSkillEarn}}/mês",
      },
    ],
    note: "Um usuário intenso vindo do seu link rende {{powerEarn}}/mês para você. São {{powerVsPlan}} assinantes de plano num só. Desenvolvedores já pagam por ferramentas de IA. Convertem rápido e raramente cancelam.",
    growthNote:
      "Conforme o {{appName}} adiciona modelos e recursos, a receita por usuário tende a subir. Indicações que você faz hoje rendem mais no ano que vem, sem trabalho extra.",
  },
  chain: {
    title: "A cadeia: o que acontece quando seus indicados indicam outros",
    p1: "Quando as pessoas que você indicou indicam outras, você também ganha uma parte desses pagamentos. Veja a divisão exata:",
    level0:
      "Você → indicação direta: {{directPct}} de cada pagamento, para sempre",
    level1:
      "As indicações deles (nível 2): ~{{skillBonusPct}} de cada pagamento (metade do fundo da cadeia, que soma {{directPct}})",
    level2: "Nível 3: ~{{level3Pct}} de cada pagamento",
    level3: "Nível 4: ~{{level4Pct}} de cada pagamento",
    level4: "Nível 5: ~{{level5Pct}} de cada pagamento",
    total:
      "Pagamento total máximo somando todos os beneficiários: ~{{totalPct}} de qualquer pagamento",
    p2: "Sendo honesto: os bônus da cadeia encolhem rápido. Os {{directPct}} diretos + {{skillBonusPct}} de skill são onde está a renda de verdade. Se você constrói em público e seus indicados também são devs, a cadeia soma, mas não otimize pela profundidade. Otimize por boas indicações diretas.",
  },
  crypto: {
    title: "Saque em cripto: sem conta bancária",
    p1: "Os ganhos são pagos em BTC ou USDC. Processados em até 48 horas após a aprovação. O saque mínimo é {{minPayout}}: cerca de {{payoutPowerMonths}} meses de um usuário intenso, ou {{payoutPlanMonths}} meses de assinante no Starter.",
    p2: "Ou converta os ganhos na hora em créditos na plataforma. Se você mesmo usa o {{appName}}, a renda das indicações cobre seus próprios custos de uso.",
  },
  close: {
    title: "Ligue essa fonte de renda",
    p1: "Você já constrói, escreve e fala de ferramentas de IA. Adicionar um link de indicação não custa nada e leva cinco minutos. Publique uma skill também, e você ganha ainda quando outras pessoas a compartilham.",
    p2: "Comissões recorrentes, receita por usuário em alta e indicações entre desenvolvedores se acumulam enquanto você constrói em público.",
    createCode: "Criar seu código de indicação",
    joinDiscord: "Entrar no Discord",
  },
};
