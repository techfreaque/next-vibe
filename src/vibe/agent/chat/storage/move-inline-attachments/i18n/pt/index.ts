import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Mover anexos incorporados no chat",
  description: "Mova em pequenos lotes os arquivos incorporados às mensagens antigas para o armazenamento do chat.",
  failed: "Não foi possível analisar o lote de anexos.",
  complete: "Processamento do lote concluído.",
  dryRun: "Simulação",
  dryRunHelp: "Conte as mensagens afetadas e os bytes codificados sem ler nem mover os arquivos.",
  afterId: "Começar após este ID de mensagem",
  afterIdHelp: "Cole o ponto de retomada do lote anterior. Deixe em branco no primeiro lote.",
  scanLimit: "Mensagens a verificar por lote",
  scanned: "Mensagens verificadas",
  matched: "Mensagens com arquivos incorporados",
  encodedBytes: "Bytes codificados",
  moved: "Mensagens com arquivos movidos",
  skipped: "Mensagens ignoradas",
  nextCursor: "Ponto de retomada",
};
