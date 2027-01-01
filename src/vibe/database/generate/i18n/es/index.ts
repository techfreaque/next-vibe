import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Operaciones de base de datos",
  tag: "migration",
  post: {
    title: "Generar migraciones",
    titleShort: "Generar migraciones",
    description:
      "Generar archivos de migración de Drizzle desde cambios de esquema",
    form: {
      title: "Generar configuración",
      description: "Configurar las opciones de generación de migración",
    },
    errors: {
      validation: {
        title: "Error de validación",
        description: "Parámetros inválidos",
      },
      network: {
        title: "Generation Failed",
        description: "drizzle-kit generar fallido",
        detail: "drizzle-kit generar fallido: {{error}}",
        exitCode: "drizzle-kit generan salida con código {{code}}",
        unanswered:
          'drizzle-kit se detuvo en una pregunta (¿columna nueva o renombrada?) y no escribió nada. Ejecuta vibe dgen en una terminal y respóndela. Una columna renombrada conserva su nombre en la base de datos: text("old_name").',
      },
      unauthorized: {
        title: "Se requiere autenticación",
        description: "Inicia sesión para continuar",
      },
      forbidden: {
        title: "Acceso denegado",
        description: "Autorizaciones insuficientes",
      },
      notFound: {
        title: "No encontrado",
        description: "Recursos no encontrados",
      },
      server: {
        title: "Error del servidor",
        description: "Error del servidor interno",
      },
      unknown: {
        title: "Error desconocido",
        description: "Ocurrió un error desconocido",
      },
      conflict: {
        title: "Conflicto",
        description: "Conflicto detectado",
        versionBefore:
          "La migración está escrita, pero la versión anterior no funciona con ella:\n{{problems}}\nDurante un despliegue y tras una vuelta atrás, las dos versiones comparten la base de datos. Conserva las columnas y claves antiguas y da un valor por defecto a las nuevas columnas obligatorias. Elimina algo solo cuando ningún servidor ni imagen guardada lo use, y dilo en el archivo: -- contract: <motivo>",
      },
    },
    success: {
      title: "Generación exitosa",
      description: "Archivos de migración generados con éxito",
    },
  },
  fields: {
    success: { title: "Situación de éxito" },
    output: { title: "Producto" },
    duration: { title: "Duración ms)" },
  },
};
