/**
 * The AI chat tile in /tools: opens the chat itself, where most AI work
 * happens. Admin parts live in their own apps (AI usage, Models, Skills).
 */

import { DefaultFolderId } from "next-vibe/core/execution-context";
import type { CategoryDefinition } from "next-vibe/help-tool/category-types";
import { menuLabel } from "next-vibe/help-tool/menu-label";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";

import { USER_ME_ALIAS } from "@/user/private/me/constants";

export const category: CategoryDefinition = {
  key: "aiChat",
  job: "ai-media",
  space: "chat",
  label: menuLabel({
    en: "AI chat",
    de: "KI-Chat",
    pl: "Czat AI",
    fr: "Chat IA",
    it: "Chat IA",
    es: "Chat de IA",
    sk: "AI chat",
    hi: "AI चैट",
    pt: "Chat de IA",
    id: "Obrolan AI",
  }),
  description: menuLabel({
    en: "Ask, write, research and create pictures with the AI model you choose.",
    de: "Frag, schreib, recherchiere und erstelle Bilder mit dem KI-Modell deiner Wahl.",
    pl: "Pytaj, pisz, szukaj informacji i twórz obrazy z wybranym modelem AI.",
    fr: "Posez vos questions, écrivez, cherchez et créez des images avec le modèle d'IA de votre choix.",
    it: "Chiedi, scrivi, fai ricerche e crea immagini con il modello di IA che preferisci.",
    es: "Pregunta, escribe, investiga y crea imágenes con el modelo de IA que elijas.",
    sk: "Pýtajte sa, píšte, hľadajte a tvorte obrázky s AI modelom, ktorý si vyberiete.",
    hi: "अपनी पसंद के AI मॉडल से पूछें, लिखें, खोजें और तस्वीरें बनाएँ।",
    pt: "Pergunte, escreva, pesquise e crie imagens com o modelo de IA que preferir.",
    id: "Bertanya, menulis, meriset, dan membuat gambar dengan model AI pilihan Anda.",
  }),
  group: "ai",
  icon: "message-square",
  order: 1,
  launcher: { group: "ai", order: 1 },
  appLink: `/threads/${DefaultFolderId.PRIVATE}/new`,
  appLinkModule: "ai",
  defaultEntry: {
    [UserPermissionRole.ADMIN]: USER_ME_ALIAS,
    [UserPermissionRole.CUSTOMER]: USER_ME_ALIAS,
    [UserPermissionRole.PUBLIC]: USER_ME_ALIAS,
  },
};
