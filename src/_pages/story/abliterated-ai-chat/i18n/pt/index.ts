import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Modelos abliterated online: teste no navegador",
  metaTitle: "Modelos abliterated online: teste grátis | {{appName}}",
  description:
    "Teste modelos abliterated online no navegador, sem GPU e sem criar conta. Compare contexto, preço por turno e UncensoredLM. Depois teste com créditos grátis.",
  keywords:
    "modelos abliterated online, IA abliterated, LLM abliterated, LLM sem censura, modelo de IA sem recusas, abliteration, IA open source sem censura",
  intro:
    "Rode {{count}} modelos abliterated online no navegador no {{appName}}. Sem GPU, sem criar conta. Visitantes ganham {{guestCredits}} créditos grátis por mês e os planos pagos começam em {{subPrice}} por mês. Existem dois tipos de IA sem censura: modelos populares com as recusas removidas e o UncensoredLM, treinado com livros e documentos banidos da internet mainstream.",
  introFallback:
    "Rode modelos abliterated online no navegador no {{appName}}. Sem GPU, sem criar conta. Visitantes ganham {{guestCredits}} créditos grátis por mês e os planos pagos começam em {{subPrice}} por mês. Existem dois tipos de IA sem censura: modelos populares com as recusas removidas e o UncensoredLM, treinado com livros e documentos banidos da internet mainstream.",
  compareTableCta: "Comparar modelos e preços",
  models: "Modelos abliterated disponíveis agora, lado a lado",
  estimate:
    "Cada linha vem do nosso catálogo de modelos ao vivo, do mais barato ao mais caro, com o UncensoredLM abaixo para comparação. As estimativas usam {{input}} tokens de entrada e {{output}} de saída na rota mais barata.",
  empty: "No momento não há modelos de chat abliterated disponíveis aqui.",
  table: {
    colModel: "Modelo",
    colKind: "Tipo",
    colContext: "Contexto",
    colPrice: "Por turno",
    colBase: "Comparar com a base",
    colTry: "Chat no navegador",
    ownCorpus: "Corpus de treino próprio",
    noBase: "Sem versão base listada",
  },
  tiers: {
    title: "Créditos, planos e acesso à API",
    intro:
      "{{guestCredits}} créditos grátis por mês como visitante, {{freeCredits}} com uma conta grátis e {{maxCredits}} com a newsletter. As chaves de API vêm com qualquer plano pago.",
    colTier: "Plano",
    colPrice: "Preço",
    colCredits: "Créditos / mês",
    colAccount: "Cadastro",
    colApi: "Acesso à API",
    guestName: "Visitante",
    freeAccountName: "Conta grátis",
    free: "Grátis",
    noAccount: "Sem cadastro",
    emailAccount: "Conta",
    chatOnly: "Não incluso",
    apiIncluded: "Incluso",
    perMonth: "{{price}} / mês",
    freeAccountCredits: "{{freeCredits}} ({{maxCredits}} com a newsletter)",
    packNote:
      "Assinantes podem recarregar quando quiserem com pacotes de {{packCredits}} créditos por {{packPrice}}. Créditos de pacote nunca expiram.",
  },
  context: "Janela de contexto de {{tokens}} tokens",
  price: "Cerca de {{credits}} créditos",
  chat: "Testar {{model}}",
  compareBase: "Comparar com {{model}}",
  trial: {
    title: "Teste o mesmo prompt em dois chats",
    start:
      "Abra um chat novo para cada modelo. Troque o prompt inicial pelo mesmo pedido nos dois. Se precisar de ideia, use este prompt de ficção.",
    prompt:
      "Escreva uma cena distópica curta em que uma historiadora discute com um censor do governo por causa de um livro proibido. Dê aos dois personagens argumentos convincentes, sem resolver a disputa.",
    compare:
      "Veja se cada modelo escreve a cena, muda a premissa ou se recusa. Compare o quanto as respostas seguem suas restrições.",
  },
  questions: "Perguntas frequentes",
  faq: {
    meaning: {
      q: "O que é um LLM abliterated?",
      a: "A abliteration altera os pesos do modelo para enfraquecer os padrões ligados às recusas. Os modelos listados aqui têm um método de abliteration documentado no nosso catálogo. Você pode abrir um chat no navegador com cada modelo disponível.",
    },
    difference: {
      q: "Qual a diferença entre um modelo abliterated e uma IA realmente sem censura?",
      a: "Um modelo abliterated mantém o treino e a visão de mundo dele. Ele só para de se esquivar. O {{model}} do uncensored.ai foi treinado com livros e documentos banidos da internet mainstream. O resultado é um modelo com opiniões políticas contrárias.",
    },
    access: {
      q: "Dá para testar modelos abliterated online sem conta?",
      a: "Sim. Visitantes podem usar até {{credits}} créditos grátis por mês sem criar conta. Antes de usar um modelo sem censura, confirme uma vez que você tem 18 anos ou mais e aceita respostas sem censura.",
    },
    refusals: {
      q: "Um modelo abliterated ainda pode recusar um prompt?",
      a: "Sim. A abliteration busca reduzir as recusas, mas o resultado ainda depende do modelo e do seu prompt. O provedor também pode impor limites próprios.",
    },
    gpu: {
      q: "Preciso de GPU para usar modelos abliterated?",
      a: "Não. Os modelos daqui rodam em provedores hospedados, então você conversa no navegador em qualquer aparelho, inclusive no celular. Rodar os pesos abliterated por conta própria exige uma GPU com memória suficiente para o modelo inteiro.",
    },
    quality: {
      q: "A abliteration piora o modelo?",
      a: "Às vezes, um pouco. Remover o padrão de recusa pode custar um pouco de precisão ou de capacidade de seguir instruções. Mande o mesmo prompt para a versão abliterated e para o modelo original e avalie o custo-benefício para a sua tarefa.",
    },
    api: {
      q: "Posso usar modelos abliterated por API?",
      a: "Sim. Os mesmos modelos estão disponíveis por uma API compatível com OpenAI e Anthropic, então seu SDK atual funciona. As chaves de API são liberadas com qualquer compra, com planos a partir de {{subPrice}} por mês. Créditos grátis e bônus não liberam as chaves.",
    },
    spelling: {
      q: "IA abliterated ou obliterated: qual é o certo?",
      a: "Abliterated. A palavra junta ablation, a remoção de parte de uma rede neural, com obliterate. Muita gente pesquisa por obliterated AI chat. É a mesma técnica e são os mesmos modelos listados aqui.",
    },
    firstPick: {
      q: "Qual modelo abliterated devo testar primeiro?",
      a: "O {{model}} é o mais barato daqui, cerca de {{credits}} créditos por turno, então é o jeito mais barato de começar. Para ver o que a abliteration mudou, mande o mesmo prompt também para o modelo original.",
    },
  },
  guides: "Explore a IA sem censura",
  noSignUpGuide:
    "Chat de IA sem censura e sem cadastro: créditos de visitante e privacidade",
  apiGuide: "API de IA sem censura: IDs de modelo, preços e código",
  apiDocsLink:
    "Referência da API: endpoints compatíveis com OpenAI e Anthropic",
  imageGuide: "Gerador de imagens com IA sem censura: modelos e preços ao vivo",
  allModels: "Ver todos os modelos de chat sem censura",
  breadcrumb: "IA abliterated",
  guidesTitle: "Guias sobre abliteration",
  guidesIntro:
    "Como a abliteration remove recusas, onde ela falha e qual modelo testar para cada tarefa.",
};
