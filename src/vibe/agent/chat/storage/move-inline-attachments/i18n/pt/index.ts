import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Mover anexos incorporados no chat",
  description:
    "Mova em pequenos lotes os arquivos incorporados às mensagens antigas para o armazenamento do chat.",
  failed: "Não foi possível analisar o lote de anexos.",
  complete: "Processamento do lote concluído.",
  dryRun: "Simulação",
  dryRunHelp: "Lê e confere cada arquivo, sem salvar nem mudar nada.",
  afterId: "Começar após este ID de mensagem",
  afterIdHelp:
    "Cole o ponto de retomada do lote anterior. Deixe em branco no primeiro lote.",
  scanLimit: "Mensagens a verificar por lote",
  scanned: "Mensagens verificadas",
  matched: "Mensagens com arquivos incorporados",
  encodedBytes: "Bytes codificados",
  moved: "Mensagens com arquivos movidos",
  files: "Arquivos que podem ser movidos",
  fileBytes: "Tamanho desses arquivos em bytes",
  undecodable: "Mantidos: ilegíveis",
  wrongType: "Mantidos: o conteúdo não corresponde ao tipo",
  changedMeanwhile: "Mensagens alteradas ou apagadas nesse meio-tempo",
  failedMessages: "Mensagens com falha",
  walBytes: "Log do banco de dados gravado, em bytes",
  stopped: "Parou antes do fim por",
  nextCursor: "Ponto de retomada",
};
