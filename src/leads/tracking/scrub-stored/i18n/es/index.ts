import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Limpiar registros guardados",
  description:
    "Quita textos escritos, tokens y credenciales de las filas de error y los enlaces de leads guardados antes de que el filtro los reconociera. Solo muestra recuentos.",
  failed: "No se pudieron limpiar las filas guardadas.",
  complete: "Lote terminado.",
  part: "Qué limpiar",
  errorRows: "Filas de error",
  leadLinks: "Enlaces de leads",
  dryRun: "Simulación",
  dryRunHelp: "Cuenta lo que cambiaría, sin cambiar nada.",
  cursor: "Continuar en",
  cursorHelp:
    "Pega el punto de reanudación del último lote. Déjalo en blanco en el primero.",
  scanLimit: "Filas por lote",
  checked: "Filas revisadas",
  typedValues: "Filas con texto citado por un error",
  links: "Filas con un enlace privado o credenciales",
  changed: "Filas limpiadas",
  changedMeanwhile: "Filas modificadas o borradas entretanto",
  failedRows: "Filas con error",
  stopped: "Detenido antes de tiempo por",
  nextCursor: "Punto de reanudación",
};
