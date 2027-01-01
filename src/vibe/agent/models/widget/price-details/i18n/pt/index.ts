import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  unit: {
    answer: "Créditos por resposta",
    picture: "Créditos por imagem",
    clip: "Créditos por faixa",
    video: "Créditos por vídeo",
    voice: "Créditos para ler em voz alta",
    sound: "Créditos para transcrever",
  },
  example: {
    chat: "Sua próxima mensagem aqui",
    short: "Uma pergunta curta",
    long: "Uma resposta em um chat longo",
    tools: "Uma tarefa com busca na web ou arquivos",
    fixed: "Qualquer resposta, curta ou longa",
    fixedTools: "Uma resposta com uma busca na web",
    picture: "Uma imagem",
    pictures: "Dez imagens",
    clip: "Uma faixa",
    clips: "Cinco faixas",
    seconds: "{{count}} segundos de vídeo",
    message: "Uma mensagem curta",
    minuteSpeech: "Um minuto de fala",
    minuteSound: "Um minuto de áudio",
    minutesSound: "Dez minutos de áudio",
  },
  note: {
    answerCached:
      "Chats longos custam mais: o modelo lê tudo de novo a cada resposta. O que ele já leu custa {{percent}} menos.",
    answer:
      "Chats longos custam mais: o modelo lê tudo de novo a cada resposta.",
    fixed:
      "O tamanho não importa. Cada busca na web ou arquivo é mais uma etapa e custa o mesmo de novo.",
    picture: "Você paga por imagem. O tamanho do texto não importa.",
    clip: "Você paga por faixa. O tamanho do texto não importa.",
    video: "Você paga por segundo. Uma resolução maior pode custar mais.",
    voice: "Você paga por caractere lido em voz alta.",
    sound: "Você paga por segundo de áudio.",
    soundVaries:
      "O preço final pode variar um pouco: cobramos o que o provedor informa.",
    free: "Este modelo é grátis. Não gasta créditos.",
    unknown: "Não sabemos o preço deste modelo.",
  },
  rates: {
    title: "Por 1 milhão de tokens (750.000 palavras)",
    reads: "Ler",
    cached: "Ler de novo",
    stores: "Guardar para ler de novo",
    writes: "Escrever",
    draws: "Desenhar",
    characters: "1.000 caracteres",
  },
  unknown: "Preço desconhecido",
};
