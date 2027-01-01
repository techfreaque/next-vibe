import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Compartilhar como imagem",
  hint: "Toque em uma mensagem para tirá-la ou colocá-la de volta. A imagem é criada no seu aparelho, nada é enviado.",
  preview: "Prévia da imagem",
  above: "Mais acima",
  below: "Mais abaixo",
  loading: "Carregando…",
  you: "Você",
  onlyAttachment: "Anexo",
  quick: {
    answer: "Esta resposta",
    screen: "O que vejo",
    all: "Tudo o que foi carregado ({{count}})",
  },
  none: "Escolha pelo menos uma mensagem.",
  making: "Criando a imagem…",
  one: "Pronta. Tudo o que você escolheu está na imagem.",
  several:
    "É longo demais para uma imagem só, então serão {{count}}. O corte fica entre as mensagens, nunca no meio. Só dá para copiar uma imagem.",
  small:
    "Uma mensagem é mais longa do que uma imagem pode ser. Ela está inteira, mas com letra menor.",
  long: "Pronta. Os apps de conversa reduzem imagens tão longas. Envie como arquivo e ela continua nítida.",
  dark: "Imagem escura",
  attachments: "Mostrar a imagem que você anexou",
  referral: "Mostrar seu link de indicação",
  thread: "Mostrar o link desta conversa",
  share: "Compartilhar",
  save: "Salvar",
  copy: "Copiar",
  copied: "Copiada",
  retry: "Tentar de novo",
  failed: {
    make: "Não foi possível criar a imagem.",
    copy: "O navegador não permitiu copiar. Salve a imagem.",
    share: "O menu de compartilhamento não abriu. Salve a imagem.",
  },
};
