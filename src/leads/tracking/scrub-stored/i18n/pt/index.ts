import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Limpar logs salvos",
  description:
    "Remove textos digitados, tokens e credenciais das linhas de erro e dos links de leads salvos antes de o filtro os reconhecer. Mostra só contagens.",
  failed: "Não foi possível limpar as linhas salvas.",
  complete: "Lote concluído.",
  part: "O que limpar",
  errorRows: "Linhas de erro",
  leadLinks: "Links de leads",
  dryRun: "Simulação",
  dryRunHelp: "Conta o que mudaria, sem mudar nada.",
  cursor: "Continuar em",
  cursorHelp:
    "Cole o ponto de retomada do último lote. Deixe em branco no primeiro.",
  scanLimit: "Linhas por lote",
  checked: "Linhas verificadas",
  typedValues: "Linhas com texto citado por um erro",
  links: "Linhas com link privado ou credenciais",
  changed: "Linhas limpas",
  changedMeanwhile: "Linhas alteradas ou apagadas nesse meio-tempo",
  failedRows: "Linhas com falha",
  stopped: "Parou antes do fim por",
  nextCursor: "Ponto de retomada",
};
