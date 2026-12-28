import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Actualiser les données des visiteurs",
  description:
    "Tient à jour les chiffres du rapport d’acquisition pour qu’il s’ouvre tout de suite",
  tag: "Visiteurs",
  rebuild: "Tout recalculer",
  rebuildHint:
    "Reprend tous les visiteurs, pas seulement les nouveaux et les modifiés",
  written: "Visiteurs mis à jour",
  removed: "Visiteurs retirés",
  done: "Les données des visiteurs sont à jour",
  errors: {
    title: "Actualisation interrompue",
    admin: "Connectez-vous en tant qu’admin pour lancer cette action",
    input: "Vérifiez la valeur du recalcul complet",
    server:
      "Impossible de lire les visiteurs. Le rapport affiche toujours les bons chiffres, mais plus lentement.",
  },
};
