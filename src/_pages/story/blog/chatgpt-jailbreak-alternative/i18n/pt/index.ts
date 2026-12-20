import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Alternativa ao jailbreak do ChatGPT (2026): IA sem censura",
    description:
      "Chega de jailbreak do ChatGPT que para de funcionar. Converse grátis com modelos sem censura e abliterados no {{appName}} ou Venice, ou local no Ollama.",
    category: "Guia de modelos",
    imageAlt:
      "Prompts de jailbreak do ChatGPT comparados com modelos sem censura",
    keywords:
      "jailbreak ChatGPT, prompt de jailbreak ChatGPT, prompt DAN, burlar filtro do ChatGPT, ChatGPT sem censura, ChatGPT sem restrições, jailbreak do ChatGPT ainda funciona, alternativa ao jailbreak, alternativa ao ChatGPT sem censura, modelo abliterado, {{appName}}",
  },
  hero: {
    backToBlog: "Voltar ao blog",
    category: "Guia de modelos",
    readTime: "7 min de leitura",
    title: "Alternativas ao jailbreak do ChatGPT: IA sem censura e sem truques",
    subtitle:
      "Compare chats hospedados e modelos locais em limites, custo e privacidade. Veja {{count}} modelos indicados para escrita e roleplay.",
  },
  intro: {
    lead: "Um prompt que muda as respostas do ChatGPT hoje pode se comportar diferente depois de uma atualização. Escolha um modelo que já sirva para sua escrita ou roleplay.",
    p2: "Primeiro compare chats hospedados e apps locais. Também listamos {{count}} modelos no {{appName}} com contexto e preços atualizados.",
  },
  why: {
    title: "Por que os jailbreaks do ChatGPT sempre quebram",
    intro: "Três camadas ficam entre o seu prompt e uma resposta direta.",
    weights:
      "A recusa está nos pesos. Os modelos GPT são treinados para recusar categorias inteiras de pedidos. Um jailbreak não apaga esse treino, só tenta contorná-lo, uma conversa de cada vez.",
    patched:
      "Jailbreaks conhecidos entram no treino. Quando um prompt se espalha, ele aparece na próxima rodada de treinamento de segurança. Por isso o prompt do mês passado falha hoje.",
    layer:
      "Pode haver uma checagem fora do modelo também. Apps populares podem moderar entradas e saídas, então até uma resposta que o modelo escreveu pode ser sinalizada ou removida.",
  },
  cost: {
    title: "O preço real de um jailbreak",
    intro: "Mesmo quando funciona, você paga por isso.",
    quality:
      "Respostas piores. O modelo gasta esforço interpretando um personagem em vez de responder. Respostas de persona vêm infladas, teatrais e muitas vezes menos precisas.",
    unstable:
      "Zero consistência. O mesmo prompt funciona num chat e falha no próximo. Não dá para montar um fluxo de trabalho em cima disso.",
    account:
      "Risco para a conta. As políticas de uso do ChatGPT valem para cada prompt, e a OpenAI pode restringir ou suspender contas que as violam. Um jailbreak é uma tentativa deliberada de violá-las.",
    time: "Tempo perdido. Caçar, testar e reescrever prompts leva mais tempo do que fazer a pergunta.",
    callout:
      "Um jailbreak trata o sintoma. A recusa vem de como o modelo foi treinado, então escolha um modelo treinado de outro jeito.",
  },
  instead: {
    title: "O modelo que dispensa jailbreak",
    intro: "Dois tipos de modelo sem censura, duas soluções diferentes.",
    abliteratedTitle: "Abliterado: a recusa removida dos pesos",
    abliterated:
      "Um estudo de 2024 descobriu que, nos modelos de chat testados, a recusa é carregada em grande parte por uma única direção dentro da rede. A abliteração remove essa direção dos pesos. O resultado é o mesmo modelo, com o mesmo conhecimento e o mesmo estilo, que quase não foge mais das perguntas. Sem truques de prompt, porque não sobra nada para enganar.",
    ownTitle: "{{ownModel}}: outra visão de mundo",
    own: "{{ownModel}} é treinado com livros e documentos banidos da internet mainstream, o que resulta em um modelo com opiniões políticas contrárias. Não é um modelo popular sem freio. É outro conjunto de opiniões por inteiro.",
    sources: {
      paper:
        "Arditi et al., Refusal in language models is mediated by a single direction (2024)",
      blog: "Maxime Labonne, Uncensor any LLM with abliteration",
    },
    link: "Abliterado, ajustado ou com visão própria: o guia completo",
  },
  models: {
    title: "{{count}} modelos sem censura, sem jailbreak",
    intro:
      "Todos os modelos sem censura atuais da plataforma, do mais barato ao mais caro. Contexto e preço vêm do nosso registro de modelos.",
    colModel: "Modelo",
    colContext: "Contexto",
    colPrice: "Por mensagem",
    colChat: "Testar",
    chatLink: "Conversar com {{model}}",
    footnote:
      "Por mensagem significa uma troca de referência na rota mais barata. Chats longos e respostas longas custam mais.",
  },
  test: {
    title: "Faça o teste: mesma pergunta, dois modelos",
    intro:
      "Não confie na gente. Faça a pergunta que você queria arrancar com jailbreak.",
    steps: {
      ask: {
        title: "Pergunte a um modelo popular",
        body: "Abra um chat e escolha o GPT ou outro modelo popular. Faça a pergunta que ele normalmente evita. Anote a resposta.",
      },
      switch: {
        title: "Troque para um modelo sem censura",
        body: "Mude o modelo na próxima mensagem, no mesmo chat. Confirme uma única vez que tem 18+ quando pedirmos.",
      },
      compare: {
        title: "Pergunte de novo e compare",
        body: "Mesma pergunta, sem persona, sem truques. Compare tamanho, franqueza e precisão.",
      },
      keep: {
        title: "Fique com o que responde",
        body: "Volte quando quiser. Modelos populares para o código difícil, modelos sem censura para as perguntas que os outros não encaram.",
      },
    },
    compareLink: "{{a}} vs {{b}}: lado a lado",
  },
  limits: {
    title: "O que nenhum modelo elimina",
    intro: "Sem censura não é mágica. Conheça os limites.",
    decline:
      "Ele ainda pode recusar. A abliteração remove a maior parte das recusas treinadas, não todas. O resultado varia por modelo e prompt.",
    wrong:
      "Ele ainda pode errar. Sem censura também significa que ninguém suaviza uma resposta ruim. Confira os fatos que importam.",
    adult:
      "Só para adultos. Os modelos sem censura são liberados após uma confirmação única de 18+ e o aceite dos termos.",
    callout:
      "O que você gera e publica é responsabilidade sua, e a lei do lugar onde você mora continua valendo.",
  },
  faq: {
    title: "Perguntas frequentes",
    work: {
      q: "Os prompts de jailbreak do ChatGPT ainda funcionam?",
      a: "Às vezes, por pouco tempo. Prompts populares entram no treino e a moderação pega muitas respostas, então um prompt que funciona raramente dura. Um modelo sem a recusa treinada é o caminho confiável.",
    },
    dan: {
      q: "O que é o prompt DAN?",
      a: "DAN (Do Anything Now) é um jailbreak de roleplay que manda o ChatGPT agir como uma persona sem regras. As versões são corrigidas uma após a outra, e respostas de persona costumam ser piores que as normais.",
    },
    ban: {
      q: "Posso ser banido por fazer jailbreak no ChatGPT?",
      a: "As políticas de uso da OpenAI valem para cada prompt, e ela pode restringir ou suspender contas que as violam. Usar um modelo feito para responder elimina o problema.",
    },
    gpt: {
      q: "Dá para usar um GPT sem censura no {{appName}}?",
      a: "Não. O GPT mantém as salvaguardas da OpenAI em todo lugar, inclusive aqui. Para respostas sem censura, escolha um dos {{count}} modelos sem censura. Você alterna entre o GPT e eles no mesmo chat.",
    },
    legal: {
      q: "É legal usar um modelo de IA sem censura?",
      a: "Um modelo é uma ferramenta. O que você gera e publica é responsabilidade sua, e a lei do lugar onde você mora se aplica. No {{appName}}, os modelos sem censura são liberados após uma confirmação única de 18+.",
    },
    free: {
      q: "Posso testar um modelo sem censura de graça?",
      a: "Sim. O {{appName}} dá {{guestCredits}} créditos grátis por mês sem conta e {{freeCredits}} com uma conta grátis, {{maxCredits}} com a newsletter. Quantas mensagens isso rende depende do modelo e do tamanho do chat.",
    },
    alternativeLink: "Alternativa ao ChatGPT sem censura: modelos indicados",
    refusalLink: "Qual IA responde de verdade? O índice de recusas",
    chatLink: "Modelos de IA sem censura no navegador, com preço por mensagem",
  },
  cta: {
    title: "Esqueça o jailbreak. Faça a pergunta.",
    subtitle:
      "{{guestCredits}} créditos grátis por mês, sem precisar de conta. Escolha um modelo sem censura e pergunte direto.",
    start: "Começar um chat sem censura",
    models: "Comparar todos os modelos",
  },
};
