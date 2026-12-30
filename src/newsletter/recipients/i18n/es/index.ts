import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  savePreference: "Guardar la elección del lector",
  email: "Dirección de correo",
  consent: "Esta persona aceptó recibir tus boletines",
  preferenceHelp:
    "Marca la casilla solo si tienes permiso. Déjala vacía para que esta dirección deje de recibir boletines.",
  preferenceSaved: "Se guardó la elección de {{email}}.",
  companyRequired: "Selecciona primero una empresa.",
  companyReadersUnavailable:
    "Podrás guardar las preferencias de los suscriptores de tu empresa cuando termine la actualización del boletín.",
  companyDescription:
    "Estas personas aceptaron recibir el boletín de tu empresa.",
  title: "Destinatarios del boletín",
  description: "Comprueba quién aceptó recibir el boletín.",
  search: "Buscar por correo electrónico",
  loading: "Cargando destinatarios…",
  total: "Direcciones con permiso: {{total}}",
  matches: "{{matches}} de {{total}} direcciones con permiso",
  empty: "Todavía no hay direcciones con permiso.",
  noMatches: "No hay direcciones que coincidan",
  failed: "No se pudieron cargar los destinatarios. Inténtalo de nuevo.",
};
