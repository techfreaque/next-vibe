import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Oleadas de registros automáticos",
  titleShort: "Oleadas de registros",
  description:
    "Las cuentas de una oleada de registros automáticos comparten un único saldo gratuito mensual. Los créditos comprados siguen en cada cuenta y no se bloquea a nadie.",
  submit: "Ejecutar",
  fields: {
    dryRun: {
      label: "Solo vista previa",
      description: "Muestra lo que cambiaría sin cambiar nada",
    },
    lookbackDays: {
      label: "Días hacia atrás",
      description: "Las oleadas anteriores se quedan como están",
    },
    undo: {
      label: "Deshacer una oleada",
      description:
        "ID de la oleada. Sus cuentas recuperan su propio saldo gratuito y la regla no vuelve a tocar esta oleada",
    },
  },
  result: {
    wave: "Oleada",
    accounts: "Cuentas",
    inUse: "Con uso real",
    alreadyShared: "Ya comparten",
    toPool: "Por agrupar",
    none: "No hay oleadas de registros automáticos en este periodo.",
    preview: "Vista previa, sin cambios",
    pooled: "Cuentas agrupadas",
    released: "Cuentas liberadas",
    undone: "Cuentas restituidas",
  },
  success: {
    title: "Listo",
    description:
      "Las cuentas de una oleada de registros automáticos comparten un único saldo gratuito mensual. Los créditos comprados siguen en cada cuenta y no se bloquea a nadie.",
  },
  mail: {
    subject: "{{count}} registros automáticos: {{wave}}",
    summary:
      "{{count}} cuentas de una misma oleada automática hasta ahora. Este es el único correo sobre ella; las siguientes aparecen en la herramienta y en el informe diario.",
    effect:
      "Comparten una sola asignación gratuita al mes. Reciben su código de registro y ningún otro correo: ni bienvenida, ni boletín, ni un aviso por cada registro. Una cuenta que paga o se usa dos días sale de la oleada.",
    action:
      "Comprueba que no haya ninguna persona real. Si la hay, deshaz la oleada ahí.",
  },
  errors: {
    validation: {
      title: "Datos no válidos",
      description: "Revisa el número de días y el ID de la oleada.",
    },
    access: {
      title: "Solo administradores",
      description: "Inicia sesión con una cuenta de administrador.",
    },
    notFound: {
      title: "No hay ninguna oleada agrupada con este ID",
      description: "La vista previa muestra los ID de las oleadas.",
    },
    server: {
      title: "No se pudieron procesar las oleadas de registros",
      description: "El registro del servidor indica la causa.",
    },
  },
};
