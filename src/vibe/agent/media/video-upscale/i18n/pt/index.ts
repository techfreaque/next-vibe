import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Aumentar a resolução do vídeo",
  description:
    "Melhore a resolução de um clipe existente. Veja o preço antes de começar.",
  source: "Vídeo original",
  sourceHelp:
    "Cole o caminho de um arquivo salvo ou um link HTTPS direto para o vídeo.",
  resolution: "Resolução de saída",
  credits: "Créditos",
  maxCreditsHelp:
    "Deixe o campo vazio para consultar o preço grátis. Para iniciar, informe a quantidade de créditos indicada.",
  result: "Vídeo com resolução maior",
  failed: "Não foi possível aumentar a resolução do vídeo.",
  unavailable: "Esta instância não oferece aumento de resolução de vídeo.",
  sourceFailed:
    "Abra um vídeo que você possa acessar e que tenha até {{limit}} MB.",
  sourceTooLarge:
    "O vídeo tem {{size}} MB. O aumento de resolução aceita arquivos de até {{limit}} MB.",
  invalidClip: "Escolha um clipe MP4, MOV ou WebM de até {{seconds}} segundos.",
  quoteChanged:
    "O preço estimado agora é de {{credits}} créditos. Consulte o valor novamente.",
  preview: "Consultar preço",
  confirm: "Aumentar resolução",
  running: "Processando…",
  quoted: "Custo estimado: {{credits}} créditos",
  charged: "Créditos cobrados: {{credits}}",
  download: "Baixar vídeo",
  higherResolution: "Escolha uma resolução maior que a do vídeo original.",
  dimensions: "Dimensões: {{width}} × {{height}}",
  resultUnavailable: "O link para o vídeo pronto está indisponível.",
};
