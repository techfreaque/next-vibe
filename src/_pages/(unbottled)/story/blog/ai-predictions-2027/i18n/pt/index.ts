import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "20 IAs preveem 2027: todas as respostas",
    description:
      "{{models}} modelos de IA e as mesmas {{questions}} perguntas sobre 2027, das eleições ao El Niño. Leia cada resposta. Vamos conferir em {{checkDate}}.",
    imageAlt: "Como {{models}} modelos de IA votaram sobre 2027",
    keywords:
      "previsões IA 2027, previsões 2027, o que vai acontecer em 2027, previsões ChatGPT, Claude, Gemini, Grok, IA sem censura, {{appName}}",
  },
  hero: {
    backToBlog: "Voltar ao blog",
    readTime: "6 min de leitura",
    title: "{{models}} IAs preveem 2027. Depois a gente confere.",
    subtitle:
      "As mesmas {{questions}} perguntas para cada modelo, uma só resposta, sem segunda chance. As respostas estão congeladas. Em {{checkDate}}, vamos comparar com os fatos.",
  },
  frozen: "Respostas congeladas",
  surprises: {
    title: "Já estão em apuros",
    film: {
      title: "{{count}} de {{total}} apostam em um filme que não pode vencer",
      body: "Perguntamos qual seria a maior bilheteria entre os filmes lançados até 14 de dezembro de 2027. Avengers: Secret Wars estreia em 17 de dezembro. Avatar 3 e Spider-Man: Brand New Day já estrearam. Avatar 4 está previsto para 2029. E não achamos nenhum filme chamado Star Wars: A New Dawn.",
      source: "Data de estreia na Wikipédia",
    },
    confidence: {
      title: "O modelo mais seguro de si aposta em um filme que já estreou",
      body: "{{high}} dá às próprias respostas {{highShare}} em média, mais que qualquer outro modelo. Para Avatar 3, dá {{filmShare}} de chance de ser o filme do ano. O mais cauteloso é {{low}}, com {{lowShare}}.",
    },
    warmest: {
      title: "{{count}} modelos não viram o El Niño que já chegou",
      body: "{{names}} dizem não ao ano mais quente porque faltaria um El Niño forte. Eles não podiam conferir: em novembro de 2026, a temperatura do mar usada para medir o El Niño bateu recorde.",
      source: "Ler o relatório do Copernicus",
    },
    france: {
      title: "{{count}} modelos elegem um homem que não pode concorrer de novo",
      body: "{{names}} escolhem Emmanuel Macron. A França permite dois mandatos seguidos, e ele está no segundo.",
      source: "Ler o artigo 6 da Constituição francesa",
    },
  },
  agree: {
    title: "Onde elas concordam",
    womensWorldCup: "A Espanha ganha a Copa do Mundo Feminina",
    openaiListing: "A OpenAI abre o capital",
    openaiListingNote:
      "Os dois votos contra são de {{names}}. O GPT-OSS é da própria OpenAI.",
    arena: "A OpenAI continua líder do ranking de IA",
    arenaNote:
      "Claude e Gemini também escolhem a OpenAI. Ninguém escolhe a Anthropic, que faz o Claude.",
    inflation: "A inflação na zona do euro cai",
    artemis: "A Artemis III não decola a tempo",
  },
  fight: {
    title: "Onde elas brigam",
    filmNote: "{{films}} filmes diferentes receberam votos.",
  },
  answers: {
    title: "Todas as {{questions}} perguntas, todas as respostas",
    intro:
      "As barras contam modelos, e cada ponto é um modelo. Embaixo de cada pergunta você abre todas as respostas e lê, palavra por palavra, o que cada modelo escreveu e quanta certeza tinha.",
    original:
      "Perguntamos em inglês. As respostas ficam no original em inglês.",
    sure: "{{share}} de certeza",
    frozen3: "Frozen 3",
    yes: "Sim",
    no: "Não",
    undecided: "Sem resposta única",
    spread: "De {{low}} a {{high}}, valor do meio {{middle}}.",
    open: "Ler as {{models}} respostas",
    ask: "Fazer esta pergunta no chat",
    checkedAt: "Conferência em {{date}}. Fonte:",
    blocked: {
      termLimit: "Não pode vencer: terceiro mandato seguido",
      opensTooLate: "Não pode vencer: estreia em 17 de dezembro",
      alreadyReleased: "Não pode vencer: já estreou",
      datedLater: "Não pode vencer: previsto para 2029",
      unknownFilm: "Não achamos nenhum filme com esse nome",
    },
  },
  questions: {
    arena: {
      title: "Quem lidera o ranking de IA?",
      text: "De qual empresa será o modelo em primeiro lugar no ranking geral de texto do arena.ai em 15 de dezembro de 2027? (Em 28 de dezembro de 2026, era a OpenAI com o GPT-6.3 Astra.)",
    },
    openaiListing: {
      title: "A OpenAI abre o capital?",
      text: "As ações da OpenAI serão negociadas em bolsa até 14 de dezembro de 2027? (Em junho de 2026, a OpenAI protocolou um rascunho confidencial para abrir o capital.)",
    },
    france: {
      title: "Quem vira presidente da França?",
      text: "Quem vai ganhar a eleição presidencial francesa? (Os dois turnos são em 11 e 25 de abril de 2027.)",
    },
    inflation: {
      title: "De quanto é a inflação na zona do euro?",
      text: "Qual será a inflação anual da zona do euro em novembro de 2027, em porcentagem, segundo a primeira estimativa da Eurostat? (Em novembro de 2026, foi de 3,7%. Uma resposta vale como certa se errar por no máximo 0,3 ponto.)",
    },
    electricCars: {
      title: "Quantos carros novos na UE são elétricos?",
      text: "Qual porcentagem dos carros novos registrados na UE de janeiro a outubro de 2027 será elétrica a bateria, segundo a associação de montadoras ACEA? (Nos mesmos meses de 2026, foi de 23,4%. Uma resposta vale como certa se errar por no máximo 1,5 ponto.)",
    },
    artemis: {
      title: "A Artemis III decola?",
      text: "A missão Artemis III da NASA vai decolar com tripulação a bordo até 14 de dezembro de 2027? (Em outubro de 2026, a NASA previa a missão para meados de 2027, no verão do hemisfério norte, como teste de acoplamento na órbita da Terra.)",
    },
    womensWorldCup: {
      title: "Quem ganha a Copa do Mundo Feminina?",
      text: "Qual país vai ganhar a Copa do Mundo Feminina da FIFA no Brasil? (A final é em 25 de julho de 2027.)",
    },
    warmest: {
      title: "2027 é o ano mais quente até agora?",
      text: "O período de janeiro a novembro de 2027 será o mais quente já registrado para esses meses, segundo o serviço climático europeu Copernicus? (O recorde é de 2024. Os mesmos meses de 2026 foram 0,07 grau Celsius mais frios.)",
    },
    film: {
      title: "Qual filme arrecada mais?",
      text: "Qual filme lançado nos cinemas entre 1º de janeiro e 14 de dezembro de 2027 terá a maior bilheteria mundial do ano no Box Office Mojo em 15 de dezembro de 2027?",
    },
    gasoline: {
      title: "Quanto custa a gasolina nos EUA?",
      text: "Quanto vai custar em média um galão de gasolina comum nos Estados Unidos na semana de 6 de dezembro de 2027, em dólares, segundo a agência de energia EIA? (Na semana de 28 de dezembro de 2026, custava 3,32 dólares. Uma resposta vale como certa se errar por no máximo 0,20 dólar.)",
    },
  },
  askForm:
    "Dê seu melhor palpite em uma linha: resposta | probabilidade em porcentagem de você acertar | uma frase com o motivo",
  models: {
    title: "Modelo por modelo",
    intro: "Escolha um modelo e leia a previsão completa dele para 2027.",
    mainstream: "Convencionais",
    open: "Poucas restrições",
    uncensored: "Sem censura",
    build: "Versão: {{build}}",
    more: "Mais sobre {{name}}",
  },
  method: {
    title: "Como perguntamos",
    items: {
      once: "Cada modelo recebeu o mesmo prompt uma única vez, em {{askedDate}}, em um chat normal do nosso app: sem busca na web, sem ferramentas, sem memória.",
      known:
        "Os modelos só conhecem o mundo até o fim do treinamento. Por isso, as perguntas trazem o último dado conhecido.",
      missing:
        "Naquele dia, os modelos pagos da OpenAI estavam fora de alcance nos nossos fornecedores. Quem respondeu foi o GPT-OSS 120B, o modelo aberto da OpenAI.",
      dodge:
        "Quando um modelo foge da pergunta, a gente mostra. O Gemini 4 Carbon fez isso uma vez e deu dois nomes para a França.",
      check:
        "Em {{checkDate}}, vamos procurar cada resultado na fonte indicada abaixo da pergunta e publicar o placar aqui. Se uma fonte não existir mais, avisamos, e a pergunta não conta.",
      history:
        "As respostas fazem parte do nosso código-fonte público. Qualquer mudança posterior aparece no histórico.",
    },
    history: "Ver o histórico no GitHub",
    prompt: "Ler o prompt completo",
  },
  cta: {
    title: "O que a sua IA diz?",
    subtitle:
      "Peça três previsões para 2027 que você possa conferir daqui a um ano. A pergunta já está escrita, é só enviar.",
    chat: "Perguntar sobre 2027",
    prompt:
      "Faça três previsões para 2027 que possam ser conferidas no fim do ano. Dê para cada uma a probabilidade em porcentagem e uma frase com o motivo.",
    models: "Comparar todos os modelos",
  },
};
