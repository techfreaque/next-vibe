import type { CategoryDefinition } from "next-vibe/help-tool/category-types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";

import { USER_ME_ALIAS } from "@/user/private/me/constants";

export const category: CategoryDefinition = {
  key: "assets",
  mergeInto: "accounting",
  job: "close-month",
  space: "assets",
  group: "business",
  icon: "briefcase",
  order: 31,
  label: {
    "en-US": "Fixed assets",
    "en-GLOBAL": "Fixed assets",
    "de-DE": "Anlagen",
    "pl-PL": "Środki trwałe",
    "es-ES": "Activos fijos",
    "fr-FR": "Immobilisations",
    "it-IT": "Cespiti",
    "sk-SK": "Dlhodobý majetok",
    "hi-IN": "स्थायी परिसंपत्तियाँ",
    "pt-BR": "Ativo imobilizado",
    "id-ID": "Aset tetap",
  },
  landing: {
    destinations: ["assets-list"],
    actions: ["assets-create"],
  },
  defaultEntry: {
    [UserPermissionRole.ADMIN]: "assets-list",
    [UserPermissionRole.CUSTOMER]: "assets-list",
    [UserPermissionRole.PUBLIC]: USER_ME_ALIAS,
  },
};
