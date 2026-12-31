/**
 * The Skills app in /tools: the skill library, favorites and moderation. It
 * owns these tools through its menus; their definitions stay in the agent
 * modules.
 */

import type { CategoryDefinition } from "next-vibe/help-tool/category-types";
import { menuLabel } from "next-vibe/help-tool/menu-label";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";

import { USER_ME_ALIAS } from "@/user/private/me/constants";

export const category: CategoryDefinition = {
  key: "skills",
  job: "ai-media",
  space: "skills",
  label: menuLabel({
    en: "Skills",
    de: "KI-Assistenten",
    pl: "Umiejętności",
    fr: "Compétences",
    it: "Skill",
    es: "Habilidades",
    sk: "Zručnosti",
    hi: "स्किल",
    pt: "Habilidades",
    id: "Skill",
  }),
  description: menuLabel({
    en: "AI helpers set up for one task each. Use a ready one or write your own.",
    de: "KI-Helfer für je eine Aufgabe. Nimm einen fertigen oder schreib deinen eigenen.",
    pl: "Pomocnicy AI, każdy do jednego zadania. Weź gotowego albo napisz własnego.",
    fr: "Des assistants IA conçus chacun pour une tâche. Prenez-en un prêt ou écrivez le vôtre.",
    it: "Assistenti IA, ognuno per un compito. Usane uno pronto o scrivi il tuo.",
    es: "Asistentes de IA, cada uno para una tarea. Usa uno listo o escribe el tuyo.",
    sk: "AI pomocníci, každý na jednu úlohu. Použite hotového alebo si napíšte vlastného.",
    hi: "AI सहायक, हर एक किसी एक काम के लिए। तैयार वाला लें या अपना बनाएँ।",
    pt: "Assistentes de IA, cada um para uma tarefa. Use um pronto ou escreva o seu.",
    id: "Asisten AI, masing-masing untuk satu tugas. Pakai yang sudah ada atau tulis sendiri.",
  }),
  group: "ai",
  icon: "sparkles",
  order: 11,
  launcher: { group: "ai", order: 4 },
  appHome: ["skills", "favorites"],
  defaultEntry: {
    [UserPermissionRole.ADMIN]: "skills",
    [UserPermissionRole.CUSTOMER]: "favorites",
    [UserPermissionRole.PUBLIC]: USER_ME_ALIAS,
  },
  subcategories: {
    appMenuSkills: {
      icon: "sparkles",
      order: 0,
      label: menuLabel({
        en: "Skills",
        de: "KI-Assistenten",
        pl: "Umiejętności",
        fr: "Compétences",
        it: "Skill",
        es: "Habilidades",
        sk: "Zručnosti",
        hi: "स्किल",
        pt: "Habilidades",
        id: "Skill",
      }),
      items: ["skills"],
    },
    appMenuFavorites: {
      icon: "star",
      order: 1,
      label: menuLabel({
        en: "Favorites",
        de: "Favoriten",
        pl: "Ulubione",
        fr: "Favoris",
        it: "Preferiti",
        es: "Favoritos",
        sk: "Obľúbené",
        hi: "पसंदीदा",
        pt: "Favoritos",
        id: "Favorit",
      }),
      items: ["favorites"],
    },
    appMenuModeration: {
      icon: "shield",
      order: 2,
      label: menuLabel({
        en: "Moderation",
        de: "Moderation",
        pl: "Moderacja",
        fr: "Modération",
        it: "Moderazione",
        es: "Moderación",
        sk: "Moderovanie",
        hi: "मॉडरेशन",
        pt: "Moderação",
        id: "Moderasi",
      }),
      items: ["skill-moderation"],
    },
  },
};
