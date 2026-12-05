import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  related: "Guias e comparações sobre o tema",
  topics: {
    home: {
      title: "Chat de IA sem censura: escolha o modelo | {{appName}}",
      description:
        "Comece um chat de IA sem censura no navegador com créditos grátis de visitante. Escolha um modelo e mantenha o histórico do modo anônimo neste dispositivo.",
      heading: "Como começo um chat sem censura?",
      answer:
        "Abra um chat em modo anônimo e escolha um modelo sem censura. Confirme uma vez que você tem pelo menos 18 anos. Dá para usar os créditos grátis de visitante antes de criar uma conta.",
      link: "Abrir o chat de IA sem censura",
    },
    guest: {
      title: "Chat de IA sem censura e sem conta",
      description:
        "Teste a IA sem censura sem informar e-mail nem cartão. Veja como os créditos de visitante funcionam, onde o histórico fica salvo e quando criar uma conta.",
      heading: "O que faço se os créditos de visitante acabarem?",
      answer:
        "Os créditos de visitante são renovados todo mês. Você pode esperar pela renovação ou criar uma conta grátis para receber mais créditos. O histórico do modo anônimo fica neste navegador.",
      link: "Conversar sem se cadastrar",
    },
    api: {
      title: "API de LLM sem censura com SDKs da OpenAI e Anthropic",
      description:
        "Use modelos sem censura com os SDKs da OpenAI ou da Anthropic. Veja os IDs, os preços por token, um exemplo de requisição e como liberar a chave.",
      heading: "Como faço a primeira chamada à API?",
      answer:
        "Uma compra libera o acesso à API. Crie uma chave, configure a URL abaixo no seu SDK e use um ID da tabela. Para chamar um modelo sem censura, confirme uma vez que você tem pelo menos 18 anos.",
      link: "Usar a API de LLM sem censura",
    },
    platforms: {
      title: "Compare IA sem censura: chat, API e preços",
      description:
        "Compare plataformas de IA sem censura para conversar como visitante, interpretar personagens ou usar a API. Veja preços, modelos e dados que elas guardam.",
      heading: "Por qual plataforma vale a pena começar?",
      answer:
        "Para testar no navegador, procure uma opção com acesso de visitante. Para desenvolver um app, confira os IDs, a cobrança e o acesso à API. Para rodar localmente, busque modelos com pesos para baixar.",
      link: "Comparar plataformas de IA sem censura",
    },
    gpt5: {
      title: "OpenAI GPT-5: ficha técnica e modelo sucessor",
      description:
        "Confira as especificações do GPT-5 original da OpenAI e veja seu sucessor no {{appName}}. Compare o contexto, as entradas aceitas e os preços.",
      heading: "Ainda posso escolher o GPT-5 original?",
      answer:
        "Não. O GPT-5 foi aposentado no {{appName}}: chats e chamadas de API que pedem esse modelo passam para o sucessor indicado acima. A ficha original fica aqui para consulta. Para conversar sem censura, escolha um modelo sem censura na lista.",
      link: "Ver a ficha do GPT-5 e do sucessor",
    },
    lustify: {
      title: "Lustify v8: imagens sem censura e preço por imagem",
      description:
        "Crie imagens sem censura a partir de texto com Lustify v8. Confira o preço por imagem, as entradas aceitas e como fazer um retrato no navegador.",
      heading: "Que tipo de entrada o Lustify v8 aceita?",
      answer:
        "Descreva em texto a pessoa ou o objeto, a luz e o enquadramento. O Lustify v8 cria uma imagem por pedido. Se você já tem uma foto, use um modelo de edição de imagem.",
      link: "Ver o modelo Lustify v8 e seu preço",
    },
    venice: {
      title: "Venice Uncensored 1.2: chat, ID da API e preço",
      description:
        "Teste Venice Uncensored 1.2 no chat. Confira preço, contexto e ID para a API e veja quando vale a pena trocar pela versão Role Play.",
      heading: "Qual versão do Venice devo escolher?",
      answer:
        "Use Venice Uncensored 1.2 para conversar e escrever rascunhos. Para diálogos longos no papel de um personagem, escolha a versão Role Play. Ao usar a API, copie o ID da ficha técnica.",
      link: "Ver a ficha do Venice Uncensored 1.2",
    },
    deepseek: {
      title: "DeepSeek R1 ou V4 Pro? Compare preço e contexto",
      description:
        "Compare DeepSeek R1 e V4 Pro em preço, contexto e raciocínio. Veja o que substituiu o R1 no {{appName}} e onde encontrar DeepSeek sem censura.",
      heading: "Ainda dá para usar o DeepSeek R1?",
      answer:
        "O R1 foi aposentado no {{appName}}: chats e chamadas de API que pedem o R1 agora rodam no DeepSeek V4.1 Flash. Para raciocínios longos, escolha o V4 Pro, com 1 milhão de tokens de contexto contra 164 mil do R1. Para respostas sem censura, use o DeepSeek V4.1 Flash Uncensored.",
      link: "Comparar DeepSeek R1 e V4 Pro",
    },
  },
};
