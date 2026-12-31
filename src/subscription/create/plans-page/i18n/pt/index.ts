import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Escolha quanto você vai usar",
  subtitle:
    "Todo plano tem os {{count}} modelos de chat, além de imagens, vídeo e música. Só muda a quantidade.",
  creditsMonthly: "{{credits}} créditos por mês",
  forWhom: {
    starter: "Para alguns chats por semana",
    plus: "Para conversar todo dia",
    pro: "Para chats longos, imagens e vídeo todo dia",
    ultra: "Para trabalhar com IA o dia inteiro",
  },
  usageHint:
    "Você usou {{count}} créditos nos últimos 30 dias. O {{plan}} dá conta.",
  perMonth: "por mês",
  perYear: "por ano",
  perMonthPrice: "{{price}} por mês",
  paysNow: "Hoje você paga {{price}}",
  yearly: "Por ano: {{price}} em vez de {{regular}}",
  buyMonth: "{{plan}} por {{price}} por mês",
  buyYear: "{{plan}} por {{price}} por ano",
  opening: "Abrindo a página de pagamento",
  next: "A seguir, a página de pagamento da Whop. Visa, Mastercard e outros.",
  nextGuest:
    "Primeiro você cria uma conta grátis, depois paga na página da Whop. Sua escolha fica guardada.",
  renewsMonth:
    "Renova todo mês até você cancelar. Menores de 18 anos só com autorização dos pais ou do responsável legal.",
  renewsYear:
    "Renova todo ano até você cancelar. Menores de 18 anos só com autorização dos pais ou do responsável legal.",
  crypto: "Pagar com cripto",
  upi: "Pagar com UPI ou cripto",
  login: "Entrar",
  startFree: "Começar grátis com {{credits}} créditos",
  upgradeMonth: "Mudar para {{plan}} por {{price}} por mês",
  upgradeYear: "Mudar para {{plan}} por {{price}} por ano",
  switchOn: "Mudar para {{plan}} em {{date}}",
  switchYear: "Pagar o {{plan}} por ano: {{price}}",
  switchMonth: "Pagar o {{plan}} por mês: {{price}}",
  afterPaidOnce: "Você poderá escolher outro plano quando este terminar.",
  yourPlan: "Seu plano",
  yourPlanUntil: "Seu plano até {{date}}",
  startsOn: "A partir de {{date}}",
  packNote: "Créditos extras além do seu plano. Nunca vencem.",
  packBuy: "Comprar {{credits}} créditos por {{price}}",
  packBuyShort: "Comprar por {{price}}",
  tryAgain: "Tentar de novo",
  cryptoFrom: "Com cripto, a partir de {{credits}} créditos.",
  method: "Como você quer pagar?",
  cryptoPacks: "Pagar com cripto: {{credits}} créditos por {{price}}",
  cryptoPlan: "Pagar com cripto: {{plan}} por {{price}}",
  cryptoPlanMin:
    "Com cripto dá para pagar a partir de {{price}}. Escolha um plano maior ou pague por um ano.",
  changeNeedsCard:
    "Para mudar de plano é preciso um cartão. Os pacotes de créditos também aceitam cripto.",
  member: {
    endsOn: "{{plan}} termina em {{date}}",
    keep: "Continuar com {{plan}}",
    cantKeep:
      "Este cancelamento não pode ser desfeito. Quando o {{plan}} terminar, você pode voltar a ele em Planos.",
    cantKeepHere:
      "Isso não pode ser desfeito. Quando o {{plan}} terminar, você pode voltar a ele aqui.",
    keepNote:
      "Se você mantiver, hoje não paga nada. Depois ele renova em {{date}}.",
    keepNotePrice:
      "Se você mantiver, hoje não paga nada e em {{date}} paga {{price}}.",
    kept: "Você continua com o {{plan}}. Renova em {{date}}.",
    keepFailed:
      "Não deu certo. O {{plan}} ainda termina na data indicada. Tente de novo.",
    endedOn: "{{plan}} terminou em {{date}}",
    endedNote:
      "Os créditos do plano que sobraram acabaram junto. Os créditos de pacotes e os grátis continuam valendo.",
    again: "Voltar ao {{plan}}",
    failed: "O último pagamento falhou",
    cancelTitle: "Cancelar o {{plan}}?",
    cancelBody:
      "Você fica com o {{plan}} e os créditos dele até {{date}}. Nada mais será cobrado.",
  },
  faq: {
    title: "Antes de pagar",
    unusedQ: "O que acontece com os créditos que eu não uso?",
    unusedA: "Os do plano terminam com o mês pago. Os de pacotes nunca vencem.",
    runOutQ: "E se acabar antes?",
    runOutA:
      "Compre mais {{packCredits}} créditos por {{packPrice}}, quantas vezes quiser. Para isso você precisa de um plano ativo.",
    cancelQ: "Como cancelo?",
    cancelA:
      "Na aba Visão geral: toque em “Cancelar plano” e confirme. O plano vale até o fim do mês ou ano pago.",
    addsQ: "O que o plano tem que a conta grátis não tem?",
    addsA:
      "Mais créditos, e só seus. Quem usa grátis divide um saldo comum, e ele acaba. Você também ganha chaves de API para os seus apps e pacotes que nunca vencem. Os modelos são os mesmos.",
    chatsQ: "Quem vê minhas conversas?",
    chatsA:
      "O provedor do modelo escolhido recebe o que precisa para responder, segundo os termos dele. Seu e-mail e o ID da conta não vão junto. Não treinamos IA com suas conversas e não as vendemos.",
    payCryptoA:
      "Com cripto pelo NOWPayments. O pagamento com cartão está desativado nesta conta.",
    freeQ: "O que continua grátis?",
    freeA:
      "{{freeCreditsSignedIn}} créditos por mês com uma conta, {{freeCreditsMax}} com a newsletter.",
  },
  links: {
    prices: "Preço de cada modelo",
  },
};
