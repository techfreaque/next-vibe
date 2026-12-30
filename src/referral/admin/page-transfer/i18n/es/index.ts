import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Referidos",
  tags: {
    referral: "referidos",
    admin: "admin",
  },
  post: {
    title: "Asignar los registros de una página a un código",
    titleShort: "Asignar registros",
    description:
      "Asigna al código de un colaborador a todas las personas que llegaron desde su página, con comisión por lo que ya pagaron. Quien ya tiene un referente se queda con él. Por defecto es una simulación.",
    fields: {
      code: {
        label: "Código de referido",
        description: "El código propio del colaborador. Lo crea en su cuenta.",
        placeholder: "PARTNER",
      },
      hosts: {
        label: "Direcciones de las páginas",
        description:
          "Nombres de host de las páginas del colaborador, separados por comas",
        placeholder: "my-ai-list.example.com",
      },
      from: {
        label: "Primera visita desde",
        description: "Solo quienes llegaron por primera vez ese día o después",
      },
      to: {
        label: "Primera visita hasta",
        description: "Solo quienes llegaron por primera vez ese día o antes",
      },
      undoMovedAt: {
        label: "Deshacer una asignación",
        description:
          "La hora que aparece tras la asignación. Deja vacías las direcciones.",
        placeholder: "2026-12-31T12:00:00.000Z",
      },
      dryRun: {
        label: "Simulación",
        description: "Muestra los totales sin cambiar nada",
      },
    },
    response: {
      dryRunApplied: "Simulación",
      undone: "Deshecha",
      transferCode: "Código de referido",
      ownerEmail: "Dueño del código",
      accounts: "Cuentas de estas páginas",
      alreadyReferred: "Ya tienen un referente",
      ownAccounts: "Cuentas propias del colaborador",
      moved: "Cuentas para el código",
      takenBack: "Cuentas retiradas",
      payers: "Clientes de pago",
      payments: "Pagos con comisión",
      paymentsLeftOut: "Pagos excluidos",
      revenueUsdCents: "Pagado",
      commissionUsdCents: "Comisión",
      keptConfirmed: "Se quedan, comisión ya confirmada",
      movedAt: "Hora de la asignación",
    },
    widget: {
      hint: "Comprueba que las páginas son del dueño del código. Haz primero una simulación y luego desactívala para asignar las cuentas.",
      submit: "Asignar registros",
      preview: "Simulación. No ha cambiado nada.",
      nothing: "No hay cuentas que asignar. No ha cambiado nada.",
      done: "Cuentas asignadas.",
      undone: "Asignación deshecha.",
      movedAt: "Hora de la asignación: {{at}}",
    },
    note: "Cuentas de {{hosts}} asignadas al código {{code}}: {{people}}. Pagos con comisión: {{payments}}. Hora: {{at}}.",
    noteUndo:
      "Asignación de {{at}} al código {{code}} deshecha. Cuentas retiradas: {{people}}. Comisiones eliminadas: {{payments}}.",
  },
  errors: {
    validation: {
      title: "Entrada inválida",
      description: "Revisa el código, las direcciones y las fechas",
    },
    unauthorized: {
      title: "Sin iniciar sesión",
      description: "Inicia sesión como administrador para asignar registros",
    },
    forbidden: {
      title: "Solo administradores",
      description:
        "Solo los administradores pueden asignar registros a un código",
    },
    notFound: {
      title: "No encontrado",
      description: "El código o la asignación no existe",
    },
    conflict: {
      title: "Conflicto",
      description:
        "Alguien ha recibido un referente entretanto. No ha cambiado nada. Inténtalo de nuevo.",
    },
    server: {
      title: "Error del servidor",
      description: "No se pudieron asignar los registros. No ha cambiado nada.",
    },
    network: {
      title: "Error de red",
      description: "La solicitud no llegó al servidor",
    },
    unknown: {
      title: "Error desconocido",
      description: "Algo inesperado falló",
    },
    unsavedChanges: {
      title: "Cambios sin guardar",
      description: "Guardar o descartar sus cambios primero",
    },
    codeNotFound: "Código de referencia {{code}} no existe",
    hostsOrUndo:
      "Indica las direcciones de las páginas o la hora de la asignación que quieres deshacer",
    transferNotFound:
      "El código {{code}} no tiene ninguna asignación a esa hora",
  },
  success: {
    title: "Listo",
    description: "Listo",
  },
};
