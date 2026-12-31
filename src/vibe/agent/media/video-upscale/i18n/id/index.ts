import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Tingkatkan resolusi video",
  description:
    "Tingkatkan resolusi klip yang sudah ada. Cek biayanya sebelum mulai.",
  source: "Video sumber",
  sourceHelp:
    "Tempel jalur file tersimpan atau tautan HTTPS langsung ke video.",
  resolution: "Resolusi hasil",
  credits: "Kredit",
  maxCreditsHelp:
    "Kosongkan kolom untuk mendapatkan estimasi gratis. Masukkan jumlah kredit dari estimasi untuk memulai.",
  result: "Video beresolusi lebih tinggi",
  failed: "Resolusi video gagal ditingkatkan.",
  unavailable: "Peningkatan resolusi video belum tersedia di instans ini.",
  sourceFailed:
    "Buka video yang dapat Anda akses dengan ukuran maksimal {{limit}} MB.",
  sourceTooLarge:
    "Ukuran video {{size}} MB. Peningkatan resolusi menerima file hingga {{limit}} MB.",
  invalidClip:
    "Pilih klip MP4, MOV, atau WebM dengan durasi maksimal {{seconds}} detik.",
  quoteChanged:
    "Estimasi baru adalah {{credits}} kredit. Cek kembali biayanya.",
  preview: "Cek biaya",
  confirm: "Tingkatkan resolusi",
  running: "Sedang diproses…",
  quoted: "Perkiraan biaya: {{credits}} kredit",
  charged: "Kredit terpakai: {{credits}}",
  download: "Unduh video",
  higherResolution: "Pilih resolusi yang lebih tinggi daripada video sumber.",
  dimensions: "Ukuran hasil: {{width}} × {{height}}",
  resultUnavailable: "Tautan ke video hasil pemrosesan tidak tersedia.",
};
