import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Corregir marcas en los mensajes",
  description:
    "La memoria omite los mensajes que escribió una ejecución automática. Esto quita la marca de los mensajes que escribió una persona, en un periodo en el que se puso por error.",
  failed: "No se pudieron revisar las marcas.",
  complete: "Marcas revisadas.",
  dryRun: "Solo contar",
  dryRunHelp: "Cuenta y no cambia nada.",
  from: "Desde",
  fromHelp: "Inicio del periodo, por ejemplo 2026-01-01T00:00:00Z.",
  to: "Hasta",
  toHelp:
    "Fin del periodo. Elige el momento en que las marcas volvieron a ser correctas.",
  marked: "Mensajes marcados",
  typed: "Escritos por una persona",
  people: "Personas",
  byRun: "Escritos por una ejecución, la marca se queda",
  unclear: "Sin aclarar, la marca se queda",
  cleared: "Marcas quitadas",
};
