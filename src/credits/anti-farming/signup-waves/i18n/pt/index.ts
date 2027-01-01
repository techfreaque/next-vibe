import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Ondas de cadastros automáticos",
  titleShort: "Ondas de cadastros",
  description:
    "As contas de uma onda de cadastros automáticos dividem uma única cota gratuita mensal. Os créditos comprados continuam em cada conta e ninguém é bloqueado.",
  submit: "Executar",
  fields: {
    dryRun: {
      label: "Só prévia",
      description: "Mostra o que mudaria sem mudar nada",
    },
    lookbackDays: {
      label: "Dias para trás",
      description: "Ondas mais antigas ficam como estão",
    },
    undo: {
      label: "Desfazer uma onda",
      description:
        "ID da onda. As contas voltam a ter a própria cota gratuita e a regra não mexe mais nessa onda",
    },
  },
  result: {
    wave: "Onda",
    accounts: "Contas",
    inUse: "Em uso real",
    alreadyShared: "Já dividem",
    toPool: "Para agrupar",
    none: "Nenhuma onda de cadastros automáticos neste período.",
    preview: "Prévia, nada mudou",
    pooled: "Contas agrupadas",
    released: "Contas liberadas",
    undone: "Contas restauradas",
  },
  success: {
    title: "Pronto",
    description:
      "As contas de uma onda de cadastros automáticos dividem uma única cota gratuita mensal. Os créditos comprados continuam em cada conta e ninguém é bloqueado.",
  },
  errors: {
    validation: {
      title: "Dados inválidos",
      description: "Confira o número de dias e o ID da onda.",
    },
    access: {
      title: "Só para administradores",
      description: "Entre com uma conta de administrador.",
    },
    notFound: {
      title: "Nenhuma onda agrupada com este ID",
      description: "A prévia mostra os IDs das ondas.",
    },
    server: {
      title: "Não foi possível processar as ondas de cadastros",
      description: "O log do servidor mostra a causa.",
    },
  },
};
