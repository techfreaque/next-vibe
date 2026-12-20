import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Chat",
  tags: {
    messages: "Mensajes",
  },
  threadVote: {
    cast: "Votar en el hilo",
    read: "Consultar los votos del hilo",
    up: "Votar a favor del hilo",
    down: "Votar en contra del hilo",
    score: "Votos del hilo",
    combinedScore: "Votos del hilo + votos de los mensajes",
    signIn: "Inicia sesión para votar en los hilos",
    notFound: "No se encontró el hilo",
  },
  post: {
    threadId: {
      label: "ID del hilo",
    },
    vote: {
      label: "Votación",
      description: "Su voto: sube, sube o retire",
      options: {
        upvote: "Subtítulos",
        downvote: "Voto negativo",
        remove: "Eliminar el voto",
      },
    },
    response: {
      upvotes: {
        content: "Votos positivos",
      },
      downvotes: {
        content: "Votos negativos",
      },
      userVote: {
        content: "Tu voto",
      },
    },
    errors: {
      validation: {
        title: "Error de validación",
        description: "Datos de voto inválidos proporcionados",
      },
      network: {
        title: "Error de red",
        description: "No se pudo conectar con el servidor",
      },
      unauthorized: {
        title: "Se requiere autenticación",
      },
      forbidden: {
        title: "Acceso denegado",
        incognitoNotAllowed:
          "Los hilos de incógnito no se pueden acceder en el servidor",
      },
      notFound: {
        title: "No encontrado",
      },
      server: {
        title: "Error del servidor",
      },
      unknown: {
        title: "Error desconocido",
        description: "Ocurrió un error inesperado",
      },
      unsavedChanges: {
        title: "Cambios sin guardar",
        description: "Tienes cambios sin guardar",
      },
      conflict: {
        title: "Conflicto",
        description: "Conflicto de votos",
      },
    },
    success: {
      title: "Voto grabado",
      description: "Su voto se ha registrado con éxito",
    },
  },
};
