import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  switchModel:
    "Sua mensagem, com espaço para a resposta, precisa de cerca de {{needed}} tokens. O {{model}} lê no máximo {{window}}, por isso ela não foi enviada e você não foi cobrado. {{models}} consegue ler tudo: troque o modelo e envie de novo, ou encurte a mensagem.",
  splitText:
    "Esta mensagem tem cerca de {{needed}} tokens. O maior modelo que você pode usar lê {{maxWindow}}, por isso ela não foi enviada e você não foi cobrado. Divida o texto em partes menores e envie uma de cada vez.",
  removeAttachment:
    "A mensagem e os anexos somam cerca de {{needed}} tokens. O maior modelo que você pode usar lê {{maxWindow}}, por isso nada foi enviado e você não foi cobrado. Remova o anexo ou envie só o trecho de que precisa.",
  switchModelFile:
    "Só o arquivo {{file}} tem cerca de {{fileTokens}} tokens ({{fileChars}} caracteres). {{model}} lê no máximo {{window}}, por isso sua mensagem não foi enviada e você não foi cobrado. {{models}} lê tudo: troque para um deles e envie de novo, ou anexe só a parte de que precisa.",
  removeAttachmentFile:
    "Só o arquivo {{file}} tem cerca de {{fileTokens}} tokens ({{fileChars}} caracteres). O maior modelo que você pode usar lê {{maxWindow}}, por isso sua mensagem não foi enviada e você não foi cobrado. Anexe só a parte de que precisa, por exemplo um capítulo, uma planilha ou um intervalo de linhas.",
};
