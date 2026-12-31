import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Corrigir marcas nas mensagens",
  description:
    "A memória ignora as mensagens escritas por uma execução automática. Isto remove a marca das mensagens escritas por uma pessoa, num período em que ela foi posta por engano.",
  failed: "Não foi possível verificar as marcas.",
  complete: "Marcas verificadas.",
  dryRun: "Só contar",
  dryRunHelp: "Conta e não altera nada.",
  from: "De",
  fromHelp: "Início do período, por exemplo 2026-01-01T00:00:00Z.",
  to: "Até",
  toHelp:
    "Fim do período. Escolha o momento em que as marcas voltaram a estar certas.",
  marked: "Mensagens marcadas",
  typed: "Escritas por uma pessoa",
  people: "Pessoas",
  byRun: "Escritas por uma execução, a marca fica",
  unclear: "Incertas, a marca fica",
  cleared: "Marcas removidas",
};
