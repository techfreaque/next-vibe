import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Confirmar a newsletter do cadastro",
  description:
    "Confirma a newsletter de quem a marcou no cadastro e confirmou o endereço, mas nunca clicou no e-mail. Não envia nada.",
  failed:
    "A execução parou por um erro. Rode de novo: o que já foi feito continua feito.",
  otherRun: "Outra execução ainda está em andamento. Espere ela terminar.",
  complete: "Pronto.",
  dryRun: "Só prévia",
  dryRunHelp: "Conta as pessoas sem mudar nada.",
  undoRun: "Desfazer uma execução",
  undoRunHelp:
    "Cole o nome de uma execução para deixar as pessoas dela sem confirmação de novo.",
  limit: "No máximo",
  limitHelp: "Quantas pessoas esta execução confirma.",
  run: "Execução",
  found: "Pessoas encontradas",
  changed: "Pessoas alteradas",
  heldWave: "Fora: cadastros automáticos",
  heldBanned: "Fora: contas banidas",
  heldSuppressed: "Fora: descadastros, reclamações ou bloqueios",
  heldUndeliverable: "Fora: endereço sem entrega",
  heldOtherAddress: "Fora: endereço diferente do da conta",
};
