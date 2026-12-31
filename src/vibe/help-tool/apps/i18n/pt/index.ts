import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Aplicativos",
  description: "Adicione os aplicativos de que precisa e remova os outros.",
  search: "Um aplicativo ou o seu trabalho, por exemplo: padaria",
  noMatch: "Nada combina com essas palavras. Aqui está tudo:",
  setsTitle: "Conjuntos prontos",
  setsHelp:
    "Um conjunto marca os aplicativos que servem ao seu trabalho. Você decide sobre cada um antes de qualquer mudança.",
  firstDayLabel: "No primeiro dia:",
  onlyYou:
    "Remover um aplicativo só o esconde para você. Os dados ficam, e você pode adicioná-lo de novo quando quiser.",
  forEveryone:
    "Para tirá-lo de todo mundo, abra o cartão do aplicativo e desative-o.",
  open: "Abrir",
  add: "Adicionar",
  remove: "Remover para mim",
  more: "Mais sobre {{app}}",
  hidden: "Oculta para você",
  off: "Desativado para todos",
  contains: "O que tem nele",
  installation: "Para toda a instalação",
  switchOff: "Desativar para todos",
  switchOffHelp:
    "Ninguém aqui poderá abri-lo. Os dados ficam e voltam assim que você o ativar de novo.",
  switchOffAlso: "Também serão desativados: {{names}}",
  switchOnHelp:
    "Ao adicionar, você o ativa para todos aqui. Os dados antigos voltam na hora.",
  switchOnAlso: "Também será ativado para todos: {{names}}",
  belongs:
    "Este aplicativo faz parte de toda instalação. Você pode escondê-lo para você.",
  locked: "Neste servidor ninguém pode desativar aplicativos para todos.",
  marked: "Marcados ({{count}}): {{names}}",
  markedNone: "Nada marcado ainda.",
  yours: "Já adicionado",
  haveAll: "Você já tem todos os aplicativos escolhidos.",
  adds: "Adiciona {{count}} aplicativos: {{names}}",
  addsOne: "Adiciona 1 aplicativo: {{name}}",
  addCount: "Adicionar {{count}} aplicativos",
  addOne: "Adicionar 1 aplicativo",
  clear: "Desmarcar tudo",
  cancel: "Cancelar",
  save: "Salvar meus aplicativos",
  error: "Não foi possível salvar. Tente de novo.",
  unavailable: "Não foi possível carregar os aplicativos.",
  retry: "Tentar de novo",
  step: {
    title: "O que você quer administrar?",
    body: "Escolha o conjunto que mais combina, ou vários, e marque ou desmarque qualquer aplicativo. Depois você muda tudo em Configurações, Aplicativos.",
    next: "Continuar",
    skip: "Pular por enquanto",
  },
  sets: {
    shop: {
      name: "Loja ou café",
      sentence: "Você vende no balcão.",
      firstDay: "Adicione um produto, abra o caixa e venda.",
      words:
        "loja, padaria, café, cafeteria, restaurante, bar, quiosque, caixa, balcão, estoque, cabeleireiro",
    },
    freelancer: {
      name: "Autônomo",
      sentence: "Você trabalha para clientes e cuida da papelada.",
      firstDay: "Escreva sua primeira fatura.",
      words:
        "autônomo, freelancer, fatura, faturas, clientes, designer, fotógrafo, redator, coach, tradutor, mei",
    },
    trades: {
      name: "Serviços e reparos",
      sentence: "Você faz o orçamento, trabalha no local e manda a cobrança.",
      firstDay: "Faça o primeiro orçamento.",
      words:
        "encanador, eletricista, marceneiro, pintor, pedreiro, oficina, mecânico, conserto, reparo, obra, construção, jardineiro",
    },
    agency: {
      name: "Agência",
      sentence: "Uma equipe trabalha em projetos e cobra as horas.",
      firstDay: "Crie um projeto e lance as primeiras horas.",
      words:
        "agência, marketing, design, estúdio, web, consultoria, consultores, projetos, horas, equipe, arquitetos, engenheiros, publicidade",
    },
    wholesale: {
      name: "Atacado e venda online",
      sentence: "Você compra mercadoria, guarda em estoque e envia pedidos.",
      firstDay: "Lance o primeiro pedido.",
      words:
        "atacado, distribuidor, comércio, armazém, envio, loja virtual, importação, exportação, fornecedor, pedidos, logística",
    },
    practice: {
      name: "Consultório ou escritório",
      sentence:
        "Você atende pacientes ou clientes, guarda os documentos e cobra o trabalho.",
      firstDay: "Cadastre o primeiro paciente ou cliente.",
      words:
        "médico, dentista, consultório, terapeuta, fisioterapia, psicólogo, veterinário, advogado, cartório, pacientes, clínica",
    },
    townHall: {
      name: "Prefeitura",
      sentence: "Os cidadãos pedem, o órgão responde e arquiva cada caso.",
      firstDay: "Responda ao primeiro pedido.",
      words:
        "prefeitura, cidade, município, cidadãos, órgão público, administração, prefeito, secretaria, escola",
    },
    club: {
      name: "Clube ou associação",
      sentence:
        "Você cuida dos associados, recebe as mensalidades e manda notícias.",
      firstDay: "Cadastre o primeiro associado.",
      words:
        "clube, associação, ong, associados, sócios, mensalidade, doações, esporte, igreja, fundação, voluntários",
    },
    creator: {
      name: "Criador de conteúdo",
      sentence: "Você publica, forma um público e ganha com isso.",
      firstDay: "Veja quem lê você e escreva para eles.",
      words:
        "criador, blogueiro, youtube, podcast, influenciador, autor, newsletter, vídeo, streamer, artista, músico, conteúdo",
    },
    privateAi: {
      name: "IA privada",
      sentence:
        "Um chat de IA para você e sua equipe que conhece seus arquivos.",
      firstDay: "Faça perguntas sobre seus próprios arquivos.",
      words: "chat, chatgpt, assistente, equipe, arquivos, privada, ia",
    },
    developer: {
      name: "Desenvolvedor",
      sentence: "Você cria seu próprio aplicativo e só precisa da IA.",
      firstDay: "Peça uma ferramenta: ela vira página, comando e API.",
      words:
        "desenvolvedor, código, programar, app, api, software, criar, framework",
    },
    wholeCompany: {
      name: "Empresa inteira",
      sentence:
        "Vendas, compras, estoque, projetos, pessoal e contabilidade em um só lugar.",
      firstDay: "Escreva uma fatura e encontre-a na contabilidade.",
      words:
        "empresa, negócio, erp, tudo, contabilidade, pessoal, funcionários, estoque",
    },
  },
};
