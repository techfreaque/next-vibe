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
 * Fixed assignment for the apps we ship, ordered so neighbouring launcher
 * tiles never share a colour. Apps added later fall back to a stable hash.
 */
const assigned: Partial<Record<string, number>> = {
  leads: 4,
  contacts: 1,
  usersDirectory: 0,
  companies: 9,
  credits: 3,
  payments: 6,
  subscriptions: 10,
  referral: 8,
  businessDocuments: 11,
  sales: 1,
  accounting: 2,
  assets: 13,
  finance: 5,
  purchasing: 9,
  products: 7,
  pos: 12,
  inventory: 3,
  crm: 6,
  hr: 10,
  expenses: 7,
  projects: 8,
  tax: 0,
  notifications: 4,
  messenger: 11,
  publishing: 6,
  newsletter: 9,
  analytics: 2,
  outreachCRM: 12,
  modelCatalog: 5,
  ai: 8,
  cortex: 2,
  ssh: 13,
  account: 0,
  accountSettings: 6,
  serviceHealth: 4,
  automation: 10,
  instances: 7,
  database: 1,
  devTools: 13,
};

function toneIndex(appKey: string): number {
  const fixed = assigned[appKey];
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
