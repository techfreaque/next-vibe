import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "NOWPayments CLI",
    titleShort: "NOWPayments",
    description: "Inicia un túnel ngrok para reenviar webhooks de NOWPayments",
    category: "Pago",
    tags: {
      nowpayments: "NOWPayments",
      cli: "CLI",
      webhook: "Webhook",
    },
    form: {
      title: "Túnel NOWPayments",
      description:
        "Inicia un túnel ngrok para recibir webhooks de NOWPayments en local",
      fields: {
        port: {
          label: "Puerto",
          description: "Puerto local para el túnel (por defecto: 3000)",
          placeholder: "3000",
        },
      },
    },
    errors: {
      notInstalled: {
        instructions:
          "Para instalar ngrok:\n\n1. Visita https://ngrok.com/download\n2. Descarga ngrok para tu plataforma\n3. Descomprímelo y muévelo a tu PATH\n4. Ejecuta: ngrok authtoken YOUR_AUTH_TOKEN (obtén tu token en https://dashboard.ngrok.com/get-started/your-authtoken)\n\nO instálalo con un gestor de paquetes:\n- macOS: brew install ngrok/ngrok/ngrok\n- Linux: snap install ngrok\n- Windows: choco install ngrok",
        title: "ngrok no instalado",
        description:
          "Se necesita ngrok para iniciar el túnel. Instálalo y vuelve a intentarlo.",
      },
      validationFailed: {
        title: "Error de validación",
        description: "Parámetros no válidos",
      },
      networkError: {
        title: "Error de red",
        description: "La conexión de red falló",
      },
      unauthorized: {
        title: "Se requiere autenticación",
        description: "Inicia sesión para continuar",
      },
      forbidden: {
        title: "Acceso denegado",
        description: "Acceso denegado",
      },
      notFound: {
        title: "No encontrado",
        description: "No se encontró el recurso",
      },
      serverError: {
        noTunnelUrl: "No se pudo leer la URL del túnel ngrok",
        title: "Error del servidor",
        description: "No se pudo iniciar el túnel",
      },
      unknownError: {
        title: "Error desconocido",
        description: "Ocurrió un error desconocido",
      },
      unsavedChanges: {
        title: "Cambios sin guardar",
        description: "Hay cambios sin guardar",
      },
      conflict: {
        title: "Conflicto",
        description: "Conflicto de recursos",
      },
    },
    success: {
      title: "Túnel iniciado",
      description: "El túnel ngrok está activo.",
    },
  },
};
