import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Atualizar dados de visitantes",
  description:
    "Mantém em dia os números do relatório de aquisição para ele abrir na hora",
  tag: "Visitantes",
  rebuild: "Recalcular tudo",
  rebuildHint:
    "Passa de novo por todos os visitantes, não só pelos novos e alterados",
  written: "Visitantes atualizados",
  removed: "Visitantes removidos",
  done: "Os dados de visitantes estão em dia",
  errors: {
    title: "Atualização interrompida",
    admin: "Entre como admin para executar",
    input: "Confira o valor do recálculo completo",
    server:
      "Não foi possível ler os visitantes. O relatório continua mostrando os números certos, só que mais devagar.",
  },
};
