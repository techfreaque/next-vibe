import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  displayValue: "{{label}} · {{value}}",
  title: "Estado de las particiones de errores",
  description:
    "Muestra el número de grupos de registros sin resolver por partición y los commits listos para desplegar según los registros.",
  error: "No se pudo consultar el estado de las particiones de errores.",
  infra: "Infraestructura",
  ai: "IA, proveedores y facturación",
  client: "Cliente",
  rest: "Otros",
  open: "Grupos abiertos",
  recent: "Detectados en la última hora",
  partitions: "Particiones",
  registers: "Commits listos para desplegar",
  unavailable: "Registros no disponibles",
  empty: "No se encontraron commits listos para desplegar en los registros.",
  baseline: "Último despliegue registrado",
  declared: "Entradas marcadas como READY en los registros",
};
