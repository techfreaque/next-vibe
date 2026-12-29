import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Kunci API",
  metaTitle: "Kunci API: {{appName}}",
  description:
    "Satu kunci, {{modelCount}} model chat. Format OpenAI dan Anthropic, ditagih dari kredit Anda.",
  unauthenticated: {
    title: "Masuk untuk mengelola kunci API Anda",
    subtitle:
      "Kunci terikat ke akun Anda. Masuk, pilih paket apa pun mulai {{subPrice}} per bulan, dan buat kunci pertama dalam hitungan detik.",
    point1:
      "{{modelCount}} model chat di balik satu endpoint yang kompatibel dengan OpenAI",
    point2:
      "Jalan di Claude Code, Codex, OpenCode, Cline, dan SDK OpenAI mana pun",
    point3: "Harga sama dengan chat. Tanpa tagihan API terpisah.",
    logIn: "Masuk",
    signUp: "Buat akun",
    docs: "Baca dokumentasi API dulu",
  },
};
