import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  publicRules: {
    heading: "Carpeta pública",
    intro: "Confirma tu edad y acepta las normas de la comunidad para entrar.",
    title: "Normas de la comunidad",
    age: "Tengo {{age}} años o más y acepto las respuestas de los modelos sin censura.",
    enter: "Entrar en la carpeta pública",
    back: "Volver al chat",
    retry: "Volver a comprobar tu elección",
    required:
      "Confirma tu edad y acepta las normas de la comunidad en {{path}}. Desde la terminal puedes leer las normas de abajo y ejecutar {{command}} tú mismo.\n\n{{rules}}",
    versionField:
      "Indica la versión vigente para confirmar que aceptas todas las normas de la comunidad pública.",
    minors:
      "No se permite ningún contenido sexual que incluya a menores, ya sea real, dibujado o generado con IA. Lo retiramos y lo denunciamos.",
    illegal:
      "No publiques nada que infrinja la ley alemana. Por ejemplo, amenazas, incitación al odio, símbolos extremistas o datos privados e imágenes íntimas de otras personas sin su consentimiento.",
    adults:
      "El contenido para adultos solo se permite si todas las personas que aparecen son mayores de edad. Si trata sobre personas reales, necesitas su consentimiento.",
    moderation:
      "El equipo de moderación retira el contenido que incumple estas normas. Si reincides, podemos bloquear tu cuenta.",
  },
  tags: {
    consent: "Consentimiento",
  },

  get: {
    title: "Consentimiento para usar modelos sin censura",
    titleShort: "Consentimiento para uso sin censura",
    description:
      "Muestra si la persona titular de la cuenta o invitada confirmó que tiene al menos 18 años y acepta respuestas sin censura. Los modelos sin censura permanecen bloqueados hasta que se confirme.",
    response: {
      consented: "Confirmado",
      consentedAt: "Fecha de confirmación",
      version: "Versión del consentimiento",
    },
    success: {
      title: "Estado del consentimiento cargado",
      description:
        "Estado actual del consentimiento para usar modelos sin censura",
    },
  },

  post: {
    title: "Desbloquear modelos sin censura",
    titleShort: "Desbloquear modelos",
    description:
      "Confirma una sola vez que tienes al menos 18 años y aceptas que los modelos sin censura puedan generar contenido ofensivo, falso, peligroso, ilegal o malicioso. Solo una persona puede dar su propio consentimiento.",
    fields: {
      confirm: {
        label: "Tengo al menos 18 años y acepto",
        description:
          "Establece el valor en true para confirmar que tienes al menos 18 años, aceptas respuestas sin censura y te haces responsable de cómo las usas.",
      },
    },
    success: {
      title: "Modelos sin censura desbloqueados",
      description: "Guardamos tu confirmación. No te la volveremos a pedir.",
    },
  },

  delete: {
    title: "Retirar el consentimiento para usar modelos sin censura",
    titleShort: "Retirar el consentimiento",
    description:
      "Retira el consentimiento para usar modelos sin censura. Los modelos quedan bloqueados hasta que vuelvas a confirmar.",
    success: {
      title: "Consentimiento retirado",
      description: "Los modelos sin censura volvieron a bloquearse.",
    },
  },

  errors: {
    validation: {
      title: "Falta la confirmación",
      description:
        "Para continuar, confirma que tienes al menos 18 años y acepta las condiciones.",
    },
    unauthorized: {
      title: "Operación no permitida",
      description: "No puedes cambiar este consentimiento.",
    },
    forbidden: {
      title: "Acceso denegado",
      description: "Esta acción no está disponible aquí.",
    },
    notFound: {
      title: "Cuenta o sesión no encontradas",
      description: "No se encontró ninguna cuenta ni sesión de invitado.",
    },
    server: {
      title: "Error del servidor",
      description: "No se pudo guardar tu elección. Inténtalo de nuevo.",
    },
    network: {
      title: "Error de red",
      description: "No hay conexión con el servidor. Revisa tu conexión.",
    },
    unknown: {
      title: "Error desconocido",
      description: "Algo salió mal. Inténtalo de nuevo.",
    },
    conflict: {
      title: "Conflicto",
      description:
        "El consentimiento cambió en otra pestaña. Recarga la página.",
    },
    unsavedChanges: {
      title: "Cambios sin guardar",
      description: "Confirma o cancela primero.",
    },
    noIdentity:
      "No hay ninguna cuenta ni sesión de invitado. Recarga la página e inténtalo de nuevo.",
    saveFailed: "No se pudo guardar tu elección. Inténtalo de nuevo.",
  },

  gate: {
    required:
      "{{model}} funciona sin censura y requiere el consentimiento de una persona mayor de edad una sola vez. En el chat, indica al usuario que pulse «Revisar el consentimiento para mayores de 18» debajo de la llamada a la herramienta y acepte en el cuadro de diálogo. Nunca le pidas que escriba una confirmación. Espera su próximo mensaje antes de volver a intentarlo. Quienes usen la CLI o MCP pueden ejecutar {{command}} por su cuenta.",
    apiRequired:
      "{{model}} es un modelo sin censura. En esta cuenta todavía falta confirmar la mayoría de edad y la aceptación de respuestas sin censura. Marca la casilla de modelos sin censura en la página de claves API y vuelve a intentarlo.",
  },

  tool: {
    body: "Para usar esta herramienta, debes dar tu consentimiento y confirmar que tienes al menos 18 años. Solo se pide una vez.",
    review: "Revisar el consentimiento para mayores de 18",
    cancel: "Cancelar",
    saved:
      "Hemos guardado tu consentimiento. Envía un mensaje para pedirle a la IA que vuelva a intentarlo.",
  },

  dialog: {
    eyebrow: "Modelos sin censura",
    title: "Solo para mayores de edad. Sin censura.",
    stance:
      "Tú decides qué leer, no una empresa. Por eso te lo pedimos una sola vez en lugar de censurar cada respuesta.",
    modelLine: "Este chat usa {{model}}.",
    pointAge: "Tengo al menos 18 años.",
    pointContent:
      "Los modelos sin censura pueden generar contenido ofensivo, falso, peligroso, ilegal o malicioso.",
    pointNoFilter: "Nada lo censura: ni el modelo ni nosotros.",
    pointResponsible: "Me hago responsable de cómo uso las respuestas.",
    agree: "Tengo al menos 18 años y acepto",
    agreeing: "Guardando…",
    pickAnother: "Elegir otro modelo",
    footnote:
      "Solo te pedimos confirmación una vez. Puedes retirarla cuando quieras en la configuración.",
    saveFailed: "No se pudo guardar. Inténtalo de nuevo.",
  },

  widget: {
    title: "Modelos sin censura",
    statusOn: "Desbloqueados",
    statusOff: "Bloqueados",
    since: "Confirmado el {{date}}",
    onBody:
      "Confirmaste que tienes al menos 18 años y aceptas respuestas sin censura. Los modelos sin censura responden sin rechazos.",
    offBody:
      "Para desbloquear los modelos sin censura, confirma que tienes al menos 18 años y aceptas las respuestas sin censura.",
    outdatedBody:
      "El texto del consentimiento cambió. Vuelve a confirmar para seguir usando los modelos sin censura.",
    withdraw: "Retirar el consentimiento",
    withdrawing: "Retirando el consentimiento…",
    unlock: "Desbloquear modelos sin censura",
    guestNote:
      "Guardamos tu elección en este navegador. Cuando te registres, la vincularemos a tu cuenta.",
    loading: "Cargando consentimiento…",
    back: "Volver",
    menuLabel: "Modelos sin censura",
    menuOn: "Activados",
    menuOff: "Desactivados",
  },
};
