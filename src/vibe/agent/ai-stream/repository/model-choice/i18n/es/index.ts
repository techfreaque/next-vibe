import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  contentRefused:
    "El proveedor de {{model}} rechazó esta solicitud por su política de contenido. Elige otro modelo para continuar.",
  contentRefusedFree:
    "El proveedor de {{model}} rechazó esta solicitud por su política de contenido. No se te cobraron créditos por este turno. Elige otro modelo para continuar.",
};
