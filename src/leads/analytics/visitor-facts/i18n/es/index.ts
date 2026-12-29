import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Actualizar datos de visitantes",
  description:
    "Mantiene al día las cifras del informe de adquisición para que se abra al instante",
  tag: "Visitantes",
  rebuild: "Recalcular todo",
  rebuildHint:
    "Repasa todos los visitantes, no solo los nuevos y los que han cambiado",
  written: "Visitantes actualizados",
  removed: "Visitantes eliminados",
  done: "Los datos de visitantes están al día",
  errors: {
    title: "Actualización detenida",
    admin: "Inicia sesión como administrador para ejecutarlo",
    input: "Revisa el valor del recálculo completo",
    server:
      "No se han podido leer los visitantes. El informe sigue mostrando cifras correctas, solo que más lento.",
  },
};
