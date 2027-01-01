/**
 * One colour per app, like Odoo's launcher: the tile and the app name in the
 * top bar share it, so an app is recognisable at a glance. Classes are
 * spelled out because Tailwind only sees literal class names.
 */
const tones = [
  "bg-blue-600 text-white",
  "bg-emerald-600 text-white",
  "bg-violet-600 text-white",
  "bg-amber-500 text-white",
  "bg-rose-600 text-white",
  "bg-cyan-600 text-white",
  "bg-indigo-600 text-white",
  "bg-lime-600 text-white",
  "bg-fuchsia-600 text-white",
  "bg-orange-600 text-white",
  "bg-teal-600 text-white",
  "bg-sky-600 text-white",
  "bg-pink-600 text-white",
  "bg-slate-600 text-white",
] as const;

/** Glyph colours matching `tones`, for the icon next to the app name. */
const glyphs = [
  "text-blue-600 dark:text-blue-400",
  "text-emerald-600 dark:text-emerald-400",
  "text-violet-600 dark:text-violet-400",
  "text-amber-600 dark:text-amber-400",
  "text-rose-600 dark:text-rose-400",
  "text-cyan-600 dark:text-cyan-400",
  "text-indigo-600 dark:text-indigo-400",
  "text-lime-600 dark:text-lime-400",
  "text-fuchsia-600 dark:text-fuchsia-400",
  "text-orange-600 dark:text-orange-400",
  "text-teal-600 dark:text-teal-400",
  "text-sky-600 dark:text-sky-400",
  "text-pink-600 dark:text-pink-400",
  "text-slate-600 dark:text-slate-400",
] as const;

/**
 * Fixed assignment for the apps we ship. In the launcher of a company, which
 * shows them without sections too, a colour comes back after eight others. Apps added later fall back to a stable hash.
 */
const assignedTones: Partial<Record<string, number>> = {
  // Money
  businessDocuments: 11,
  bills: 4,
  bank: 1,
  accounting: 2,
  tax: 13,
  expenses: 7,
  payments: 3,
  // Customers and sales
  sales: 0,
  crm: 6,
  contacts: 10,
  pos: 12,
  messenger: 5,
  usersDirectory: 1,
  subscriptions: 8,
  credits: 3,
  referral: 7,
  support: 9,
  // Marketing and website
  leads: 9,
  newsletter: 11,
  publishing: 10,
  // Operations
  purchasing: 4,
  contracts: 1,
  inventory: 3,
  products: 6,
  projects: 8,
  documents: 0,
  // Team
  hr: 5,
  payroll: 9,
  // AI
  aiChat: 2,
  ai: 8,
  skills: 3,
  // System
  analytics: 2,
  serviceHealth: 4,
  accountSettings: 13,
};

function toneIndex(appKey: string): number {
  const fixed = assignedTones[appKey];
  if (fixed !== undefined) {
    return fixed;
  }
  let hash = 0;
  for (const char of appKey) {
    hash = (hash * 31 + char.charCodeAt(0)) % tones.length;
  }
  return hash;
}

/** Tile background + glyph colour for the launcher. */
export function appTileTone(appKey: string): string {
  return tones[toneIndex(appKey)] ?? tones[0];
}

/** The app's colour as a glyph colour (top bar icon). */
export function appGlyphTone(appKey: string): string {
  return glyphs[toneIndex(appKey)] ?? glyphs[0];
}
