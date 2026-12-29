import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    category: "Modelos de IA",
    title: "Qual modelo de IA usar para cada tarefa? Guia | {{appName}}",
    description:
      "Escolha o modelo de IA certo para a sua tarefa no {{appName}}: animar uma foto, editar imagens, escrever ficção sem censura, roleplay, programar ou criar áudio, com preços em créditos em tempo real.",
    imageAlt: "Guia de modelos de IA por tarefa no {{appName}}",
    keywords:
      "qual modelo de IA usar, animar foto IA, imagem para vídeo IA, escrita sem censura IA, modelo IA programação, {{appName}}",
  },
  breadcrumb: {
    models: "Modelos",
    guide: "Qual modelo para cada tarefa",
  },
  hero: {
    title: "Qual modelo para cada tarefa",
    subtitle:
      "Comece pela tarefa que você quer concluir, não por uma lista gigante de modelos. Cada indicação abaixo vem do nosso catálogo ativo com o preço atual em créditos e link direto.",
  },
  tip: {
    title: "Como comparar modelos",
    body: "O chat hospedado e as instalações próprias que usam um provedor remoto aproveitam a memória do provedor. Teste primeiro uma tarefa típica em um modelo mais barato. Se você roda os modelos localmente, escolha versões que deixem memória para o contexto e compare a qualidade e a velocidade das respostas usando a mesma tarefa.",
  },
  roles: {
    budget: "Mais barato para testar",
    flagship: "Maior qualidade",
    uncensored: "Sem censura",
    open: "Pesos abertos",
    voice: "Voz",
  },
  actions: {
    tryModel: "Usar este modelo",
    details: "Detalhes e preço",
    browseAll: "Ver todos os {{count}} modelos",
    compareModels: "Comparar modelos lado a lado",
  },
  tasks: {
    animatePhoto: {
      title: "Animar uma foto em vídeo",
      summary:
        "Envie uma foto como primeiro quadro, descreva o movimento da câmera ou do assunto e gere um clipe curto.",
      how: "Abra o Estúdio de Vídeo, anexe sua foto como primeiro quadro e escolha um modelo imagem-para-vídeo abaixo, ou envie a foto no chat e peça ao assistente para animá-la.",
      cta: "Abrir Estúdio de Vídeo",
    },
    editImage: {
      title: "Editar ou transformar uma imagem",
      summary:
        "Altere iluminação, roupas, fundo ou estilo em uma foto existente mantendo o assunto reconhecível.",
      how: "Abra o Estúdio de Imagem no modo Edição com um modelo que aceite imagem de entrada, ou anexe a foto no chat e descreva a mudança.",
      cta: "Abrir Editor de Imagem",
    },
    uncensoredWriting: {
      title: "Ficção sem censura e temas sensíveis",
      summary:
        "Histórias, sátira, debate político e temas adultos sem os bloqueios de modelos convencionais.",
      how: "Escolha abaixo um modelo de chat sem censura ou abliterado (modelos sem censura pedem confirmação 18+ uma única vez).",
      cta: "Ver skills de escrita",
    },
    roleplay: {
      title: "Roleplay e personagens personalizados",
      summary:
        "Mantenha o personagem consistente em conversas longas com tom estável, memória e modelos sem censura opcionais.",
      how: "Comece diretamente com um modelo de roleplay abaixo ou escolha um personagem pronto na página de Skills.",
      cta: "Explorar skills de personagens",
    },
    coding: {
      title: "Programar, depurar e revisar código",
      summary:
        "Gere correções, investigue bugs, refatore módulos e entenda repositórios novos.",
      how: "Use um modelo rápido para ajustes pontuais e passe para um modelo mais forte ao depurar vários arquivos.",
      cta: "Ver todos os modelos de chat",
    },
    everydayResearch: {
      title: "Pesquisa, análise e perguntas do dia a dia",
      summary:
        "Resuma documentos, compare opções, escreva e-mails e resolva problemas em etapas.",
      how: "Use um modelo econômico para tarefas diárias e rascunhos; escolha um modelo de raciocínio quando a precisão for prioridade.",
      cta: "Ver todos os modelos de chat",
    },
    musicVoice: {
      title: "Gerar música e voz falada",
      summary:
        "Crie trilhas originais, músicas ou narrações naturais a partir de texto.",
      how: "Abra o Estúdio de Música ou o Estúdio de Voz, confira o custo em créditos por clipe e gere direto no navegador.",
      cta: "Abrir Estúdio de Música",
    },
  },
};
