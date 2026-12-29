import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Destinatarios del boletín",
  description:
    "Estas direcciones están verificadas y tienen permiso para recibir boletines.",
  search: "Buscar por correo electrónico",
  loading: "Cargando destinatarios…",
  total: "Direcciones con permiso: {{total}}",
  matches: "{{matches}} de {{total}} direcciones con permiso",
  empty: "Todavía no hay direcciones con permiso.",
  noMatches: "No hay direcciones que coincidan",
  failed: "No se pudieron cargar los destinatarios. Inténtalo de nuevo.",
};
