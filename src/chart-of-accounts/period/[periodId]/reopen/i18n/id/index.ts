import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Buka kembali periode",
  titleShort: "Buka kembali periode",
  description:
    "Lepas kunci internal agar jurnal bisa dicatat kembali. Periksa dulu status penutupan resmi tahun buku.",
  tag: "Periode akuntansi",
  periodId: {
    label: "Periode akuntansi",
    description: "Pilih periode akuntansi yang sudah ditutup.",
    placeholder: "Pilih periode",
  },
  closedAt: "Waktu penguncian",
  reason: {
    label: "Alasan membuka kembali",
    description: "Jelaskan mengapa periode ini perlu dibuka kembali.",
  },
  confirm: {
    label:
      "Saya telah memastikan bahwa ini kunci internal dan semua tahun buku yang terkait masih boleh diubah.",
    description:
      "Periksa bukti persetujuan dan penyampaian laporan sebelum mengonfirmasi.",
  },
  success: {
    title: "Periode dibuka kembali",
    description:
      "Jurnal dapat dicatat kembali. Alasan tersimpan dalam riwayat periode.",
  },
  widget: {
    back: "Kembali",
    loading: "Memeriksa periode…",
  },
  history: {
    title: "Riwayat pembukaan kembali",
    event: "{{reopenedAt}} UTC · Pengguna {{actor}}",
  },
  errors: {
    unauthorized: {
      title: "Perlu masuk",
      description: "Masuk untuk membuka kembali periode.",
    },
    validation: {
      title: "Konfirmasi belum lengkap",
      description: "Isi alasan dan pastikan periode ini boleh dibuka kembali.",
    },
    forbidden: {
      title: "Akses ditolak",
      description:
        "Hanya admin atau pemilik perusahaan yang dapat membuka kembali periode ini.",
    },
    server: {
      title: "Periode gagal dibuka kembali",
      description: "Coba lagi atau hubungi tim dukungan.",
    },
    unknown: {
      title: "Terjadi kesalahan",
      description: "Coba buka kembali periode ini.",
    },
    conflict: {
      title: "Periode tidak dapat dibuka kembali",
      description:
        "Kunci telah berubah, ada bukti penutupan resmi, atau kunci internal tidak dapat dipastikan. Muat ulang periode.",
    },
    network: {
      title: "Koneksi terputus",
      description: "Periksa koneksi, lalu coba lagi.",
    },
    notFound: {
      title: "Periode tidak tersedia",
      description: "Periode akuntansi tidak dapat dimuat.",
    },
    unsavedChanges: {
      title: "Perubahan belum disimpan",
      description: "Alasan Anda belum disimpan.",
    },
  },
};
