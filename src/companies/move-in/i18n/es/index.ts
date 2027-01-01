import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Mudanza: importa tus datos",
  titleShort: "Mudanza",
  description:
    "Trae clientes, proveedores y productos de lexoffice, sevdesk o una lista de Excel. Ves cada fila antes de guardar nada.",
  company: "Empresa",
  kind: "¿Qué hay en el archivo?",
  file: "Elegir archivo",
  fileHint:
    "CSV o Excel, hasta 2 MB. La primera fila lleva los nombres de columna.",
  check: "Revisar archivo",
  apply: "Guardar ahora",
  saved: "{{count}} guardados",
  found: "Filas listas para guardar: {{count}}",
  summary: "Ya existían: {{exists}}. Con errores: {{errors}}.",
  ignored: "No se importa: {{columns}}",
  history: "Importaciones anteriores",
  historyDescription: "Cada importación y cómo deshacerla.",
  noHistory: "Aún no has importado nada.",
  undo: "Deshacer",
  undoDescription:
    "Borra lo que creó esta importación. Lo que ya está en un documento se archiva.",
  undone: "Deshecho",
  undoResult: "Borrados: {{removed}}. Archivados por estar en uso: {{kept}}.",
  removed: "Borrados",
  kept: "Archivados",
  kinds: {
    customers: "Clientes",
    suppliers: "Proveedores",
    products: "Productos",
  },
  statuses: {
    ready: "lista",
    created: "guardada",
    exists: "ya existe",
    error: "error",
  },
  rows: {
    noName: "Esta fila no tiene nombre.",
    country: "País desconocido «{{value}}». Usa el código, por ejemplo DE.",
    price: "«{{value}}» no es un precio.",
    taxRate: "«{{value}}» no es un tipo de impuesto.",
    tooLong: "El nombre tiene más de 255 caracteres.",
  },
  errors: {
    file: "No se puede leer el archivo. Elige un CSV o Excel de hasta 2 MB con nombres de columna en la primera fila, como Firma o Name.",
    rows: "El archivo debe tener entre 1 y {{max}} filas.",
    forbidden: "No puedes importar para esta empresa.",
    notFound: "Esta importación ya no existe.",
    conflict: "Esta importación ya se deshizo.",
    server: "La importación falló. No se guardó nada más.",
  },
};
