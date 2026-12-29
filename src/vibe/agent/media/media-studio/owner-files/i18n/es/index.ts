import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    support: "Soporte",
  },
  fields: {
    owner: {
      label: "Propietario",
      description: "ID del usuario o lead al que pertenece el archivo.",
    },
    file: {
      label: "Archivo",
      description: "Referencia del archivo en la lista: carpeta/nombre.",
    },
  },
  get: {
    title: "Buscar los archivos generados de un usuario",
    titleShort: "Archivos del usuario",
    description:
      "Muestra las imágenes, vídeos y audios guardados de un usuario o invitado: hora, modelo, tamaño y coste. Sin prompts ni vista previa. Para quien pagó y no puede acceder a su archivo.",
    fields: {
      owner: {
        label: "Usuario, invitado o cargo",
        description:
          "ID de usuario, correo, ID de lead, ID de generación o ID del cargo.",
      },
      page: "Página",
      lookup: "Encontrado por",
      userId: "ID de usuario",
      leadId: "ID de lead",
      sharedLeads: "Navegadores compartidos",
      createdAt: "Creado",
      kind: "Tipo",
      size: "Tamaño",
      model: "Modelo",
      credits: "Créditos",
      hidden: "No mostrados",
    },
    success: {
      title: "Archivos encontrados",
      description: "Abajo están los archivos guardados del propietario.",
    },
  },
  post: {
    title: "Crear un enlace al archivo de un usuario",
    titleShort: "Enlace al archivo",
    description:
      "Crea un enlace de descarga a un archivo guardado, válido 7 días, para enviárselo a su propietario. Cada enlace queda registrado con administrador, propietario y archivo.",
    fields: {
      url: "Enlace de descarga",
      expiresAt: "Válido hasta",
    },
    success: {
      title: "Enlace creado",
      description:
        "Envíalo solo al propietario. Cualquiera con el enlace puede abrir el archivo.",
    },
  },
  widget: {
    search: "Buscar archivos",
    previous: "Anterior",
    next: "Siguiente",
    pageOf: "Página {{page}} de {{count}}",
    empty: {
      title: "Sin archivos generados",
      message:
        "No hay nada guardado para este propietario o cargo. Los archivos antiguos pueden no aparecer por cargo: busca por ID de usuario o de lead.",
    },
    sharedHint:
      "Varias cuentas iniciaron sesión en estos navegadores, por eso sus archivos no aparecen aquí. Busca el ID de lead o el propio cargo:",
    hidden:
      "Archivos subidos o eliminados que no se muestran en esta página: {{count}}.",
    createLink: "Crear enlace de 7 días",
    copy: "Copiar enlace",
    copied: "Copiado",
    copyFailed: "No se pudo copiar. Selecciona el enlace y cópialo a mano.",
    validUntil: "Válido hasta el {{date}}",
    byTime: "asociado por hora",
    credits: "{{credits}} créditos",
    unknownModel: "Modelo desconocido",
    privacy: "Solo metadatos. Lo que crean los usuarios es privado.",
    allFiles: "Todos los archivos de este propietario",
    lookup: {
      user: "Usuario",
      lead: "Invitado o navegador",
      generation: "Generación",
      charge: "Cargo",
    },
    kind: {
      image: "Imagen",
      video: "Vídeo",
      audio: "Audio",
      other: "Otro",
    },
  },
  errors: {
    unauthorized: {
      title: "Inicia sesión",
      description: "Entra con una cuenta de administrador.",
    },
    forbidden: {
      title: "Solo administradores",
      description:
        "Solo los administradores pueden buscar archivos y crear enlaces.",
    },
    server: {
      title: "La búsqueda falló",
      description: "Revisa los logs del servidor para ver la causa.",
    },
    unknown: {
      title: "Algo salió mal",
      description: "Revisa los logs del servidor para ver la causa.",
    },
    validation: {
      title: "Revisa los datos",
      description:
        "Escribe un ID de usuario, lead, generación o cargo, o un correo.",
    },
    notFound: {
      title: "Propietario no encontrado",
      description: "Ningún usuario, lead, generación o cargo coincide.",
    },
    conflict: {
      title: "El archivo cambió",
      description: "Busca de nuevo para ver los archivos actuales.",
    },
    network: {
      title: "Error de red",
      description: "La solicitud no llegó al servidor. Inténtalo de nuevo.",
    },
    unsaved: {
      title: "Cambios sin guardar",
      description: "Envía o descarta el formulario primero.",
    },
    fileNotFound:
      "Este archivo generado no está en el almacenamiento. Puede que se haya eliminado.",
    ownerMismatch:
      "Este archivo no pertenece a este propietario. No se creó ningún enlace.",
  },
};
