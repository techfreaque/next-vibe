import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Risiko pembayaran terdahulu",
    titleShort: "Risiko pembayaran",
    description:
      "Nilai risiko pembayaran kartu terdahulu lewat Whop berdasarkan aturan saat ini.",
    tag: "Pembayaran",
    submit: "Nilai satu kelompok",
    fields: {
      limit: {
        label: "Ukuran kelompok",
        description: "Jumlah maksimum pembayaran per proses",
      },
    },
    response: {
      rulesVersion: "Versi aturan",
      scored: "Dinilai kali ini",
      remaining: "Tersisa",
      low: "Rendah",
      highUnclear: "Pemeriksaan identitas",
      clear: "Risiko jelas",
    },
    errors: {
      unauthorized: {
        title: "Perlu masuk",
        description: "Masuk dengan akun admin.",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Tindakan ini memerlukan akses admin.",
      },
      server: {
        title: "Penilaian gagal",
        description: "Penilaian risiko pembayaran tidak dapat diselesaikan.",
      },
      unknown: {
        title: "Terjadi kesalahan",
        description: "Jalankan kembali penilaian kelompok ini.",
      },
      validation: {
        title: "Masukan tidak valid",
        description: "Periksa ukuran kelompok.",
      },
    },
    success: {
      title: "Kelompok selesai",
      description: "Hasil penilaian risiko pembayaran terdahulu siap ditinjau.",
    },
  },
  task: {
    name: "Risiko pembayaran terdahulu",
    description:
      "Nilai risiko pembayaran kartu terdahulu lewat Whop berdasarkan aturan saat ini.",
  },
};
