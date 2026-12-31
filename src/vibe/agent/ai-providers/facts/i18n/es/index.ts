import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Ubicación y contrato",
  description:
    "Anota dónde trata los datos un proveedor y si hay un contrato de encargo firmado. Son tus propias anotaciones.",
  hint: "Escribe lo que el proveedor te confirmó por escrito. Aquí no se comprueba ni se rellena nada por ti.",
  submit: "Guardar",
  saved: "Guardado.",
  provider: "Proveedor",
  providerHint:
    "Ajuste de la clave, como OPENROUTER_API_KEY, o el id de un servidor propio.",
  country: "País donde se tratan los datos",
  notEntered: "Sin indicar",
  agreement: "Contrato de encargo del tratamiento",
  agreementStates: {
    none: "Ninguno",
    requested: "Solicitado",
    signed: "Firmado",
  },
  agreementShort: {
    none: "Sin contrato de encargo",
    requested: "Contrato de encargo solicitado",
    signed: "Contrato de encargo firmado",
    signedOn: "Contrato de encargo firmado el {{date}}",
  },
  agreementDate: "Firmado el",
  agreementUrl: "Enlace al contrato",
  agreementUrlHint: "Dónde lo guarda tu organización.",
  note: "Nota",
  noteHint: "Por ejemplo, persona de contacto o fin del contrato.",
  openAgreement: "Abrir contrato",
  edit: "Ubicación y contrato",
  back: "Atrás",
  errors: {
    invalid: "Revisa lo que has escrito.",
    failed: "No se pudieron guardar los datos. Inténtalo de nuevo.",
    adminsOnly: "Solo los administradores pueden cambiar esto.",
    unknownProvider: "Este proveedor no existe aquí.",
    unsaved: "Tienes cambios sin guardar.",
  },
};
