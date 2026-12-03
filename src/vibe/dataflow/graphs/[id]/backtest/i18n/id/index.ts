import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Vibe Sense",
  enums: {
    resolution: {
      "1m": "1 menit",
      "3m": "3 menit",
      "5m": "5 menit",
      "15m": "15 menit",
      "30m": "30 menit",
      "1h": "1 jam",
      "4h": "4 jam",
      "1d": "1 hari",
      "1w": "1 minggu",
      "1M": "1 bulan",
    },
  },
  tags: { vibeSense: "vibe-sense" },
  post: {
    title: "Jalankan uji historis",
    titleShort: "Uji historis",
    description:
      "Jalankan uji pada rentang data historis dengan menyimulasikan tindakan",
    fields: {
      id: { label: "ID graf", description: "UUID graf" },
      rangeFrom: { label: "Dari", description: "Awal rentang uji historis" },
      rangeTo: { label: "Hingga", description: "Akhir rentang uji historis" },
      resolution: {
        label: "Resolusi",
        description: "Interval waktu evaluasi",
      },
    },
    response: {
      runId: "ID eksekusi",
      eligible: "Memenuhi syarat",
      ineligibleNodes: "Node yang tidak memenuhi syarat",
    },
    widget: {
      eligible: "Memenuhi syarat",
      notEligible: "Tidak memenuhi syarat",
      runLabel: "Eksekusi:",
      ineligibleNodesLabel: "Node yang tidak memenuhi syarat:",
      ineligibleNodesHint:
        "Node ini tidak bisa diuji pada data historis karena datanya belum tersimpan, resolusinya tidak kompatibel, atau logikanya hanya tersedia dalam skrip.",
    },
    success: {
      title: "Uji historis selesai",
      description: "Uji historis berhasil dijalankan",
    },
    errors: {
      unauthorized: {
        title: "Autentikasi diperlukan",
        description: "Autentikasi diperlukan",
      },
      forbidden: { title: "Akses ditolak", description: "Perlu akses admin" },
      server: {
        title: "Kesalahan server",
        description: "Uji historis gagal",
      },
      unknown: {
        title: "Kesalahan tidak diketahui",
        description: "Terjadi kesalahan tak terduga",
      },
      validation: {
        title: "Validasi gagal",
        description: "Parameter tidak valid",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Graf tidak ditemukan",
      },
      conflict: { title: "Konflik", description: "Konflik sumber daya" },
      network: {
        title: "Kesalahan jaringan",
        description: "Permintaan melalui jaringan gagal",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Simpan perubahan terlebih dahulu",
      },
    },
  },
};
