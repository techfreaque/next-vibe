import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  initial: {
    subject: "Por onde começar no unbottled.ai",
    previewText: "Sua conta está pronta. Faça o primeiro teste.",
    greeting: "Oi!",
    welcome:
      "Sua conta no unbottled.ai está pronta. Já dá para trabalhar com IA sem censura.",
    firstSteps:
      "Comece por uma tarefa que você deixou de lado porque outras IAs sempre recusavam. Peça o que precisa e vá direto ao resultado, sem sermão.",
    modelChoice:
      "Você tem acesso a {{modelCount}} modelos de chat. Na dúvida, experimente o modelo padrão. Você pode trocar quando quiser.",
    signature: "Equipe unbottled.ai",
  },
  followup1: {
    subject: "3 coisas para testar no unbottled.ai",
    previewText: "Dicas rápidas de quem mais usa a plataforma",
    greeting: "Oi!",
    checkIn:
      "Já deu para explorar um pouco? Aqui vão 3 coisas que nossos usuários mais ativos fazem na primeira semana:",
    exploreModels:
      "Troque de modelo conforme a tarefa. Alguns respondem mais rápido, outros escrevem melhor textos longos e outros se saem melhor com código. Experimente as opções do seletor de modelos.",
    tip: "Se a resposta ficou longe do que você queria, acrescente “vá direto ao ponto” ou “dispense as ressalvas” ao pedido. A diferença aparece na resposta.",
    signature: "Equipe unbottled.ai",
  },
  followup2: {
    subject: "Ajuste os filtros de censura",
    previewText: "Você decide com quais assuntos a IA pode lidar",
    greeting: "Oi!",
    preferences:
      "Você pode ajustar os controles de censura. É você quem decide quais conteúdos a IA pode abordar.",
    filterControl:
      "Em Configurações → Filtros, escolha as categorias de conteúdo que você quer permitir ou restringir.",
    signature: "Equipe unbottled.ai",
  },
  followup3: {
    subject: "O que você achou até agora?",
    previewText: "Queremos saber como foi usar a plataforma",
    greeting: "Oi!",
    community:
      "O que funcionou para você? O que faltou? É só responder a este e-mail.",
    upgrade:
      "Se você está batendo no limite do plano grátis, os planos pagos oferecem limites de uso maiores e acesso prioritário a modelos.",
    signature: "Equipe unbottled.ai",
  },
  nurture: {
    subject: "Tem modelos novos para testar",
    previewText: "Veja o que chegou desde que você criou a conta",
    greeting: "Oi!",
    newModels:
      "Desde que você criou a conta, adicionamos vários modelos. Alguns se destacam em textos longos e tarefas de programação.",
    advancedTip:
      "Use a comparação de modelos para enviar o mesmo pedido a dois modelos e conferir as respostas lado a lado.",
    signature: "Equipe unbottled.ai",
  },
  reactivation: {
    subject: "Quando precisar, estamos por aqui",
    previewText: "Veja o que mudou desde sua última visita",
    greeting: "Oi!",
    stillHere:
      "Faz um tempo que você não passa pelo unbottled.ai. Quando precisar de IA sem censura, estamos por aqui.",
    whatChanged:
      "Desde a sua última visita, as respostas ficaram mais rápidas, chegaram novos modelos e a qualidade dos textos longos melhorou. Vale testar de novo.",
    signature: "Equipe unbottled.ai",
  },
};
