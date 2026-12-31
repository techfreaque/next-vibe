import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Akun",
  get: {
    title: "Ekspor data saya",
    titleShort: "Ekspor data",
    description:
      "Unduh semua data yang kami simpan tentang Anda, termasuk profil, obrolan, memori, skill, kredit, rujukan, buletin, dan alamat. Anda akan mendapat file JSON serta ringkasan yang mudah dibaca.",
    tags: { export: "Ekspor data" },
    response: {
      json: { title: "Data lengkap (JSON)" },
      jsonFilename: { title: "Nama file JSON" },
      jsonUrl: { title: "Tautan ke file JSON" },
      markdown: { title: "Ringkasan (Markdown)" },
      markdownFilename: { title: "Nama file ringkasan" },
      markdownUrl: { title: "Tautan ke file ringkasan" },
    },
    success: {
      title: "Hasil ekspor siap",
      description: "Arsip data Anda sudah dibuat",
    },
    md: {
      heading: "Hasil ekspor data Anda",
      generated: "Dibuat",
      account: "Akun",
      email: "Email",
      name: "Nama",
      memberSince: "Anggota sejak",
      contents: "Daftar isi",
      records: "rekaman",
      note: "Detail lengkap ada di file JSON. Hasil ekspor ini hanya memuat data yang terkait dengan akun Anda.",
      files: "File",
      filesNone: "Tidak ada file tersimpan.",
      filesCount: "{{count}} file (unggahan dan media yang dibuat).",
      filesLinks:
        "Tautan unduhan terbuka selama Anda masuk ke akun ini. Tautan tidak kedaluwarsa dan tidak dapat dibagikan karena server memeriksa login Anda setiap kali ada unduhan.",
      filesTruncated:
        "Daftar hanya memuat {{max}} file terbaru. Hubungi tim dukungan untuk meminta arsip lengkap.",
      filesIncomplete:
        "Sebagian data di penyimpanan gagal dibaca, jadi mungkin ada file yang belum tercantum. Coba ekspor lagi nanti.",
      filesMore: "Ada {{count}} file lain yang tercantum dalam file JSON.",
    },
    widget: {
      intro:
        "Unduh salinan data Anda. Hasilnya berupa file JSON lengkap dan ringkasan Markdown. Hanya data Anda sendiri yang disertakan.",
      downloadJson: "Unduh JSON",
      downloadMarkdown: "Unduh ringkasan",
      generate: "Siapkan ekspor",
      preparing: "Menyiapkan...",
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "Permintaan tidak valid",
      },
      unauthorized: {
        title: "Akses ditolak",
        description: "Masuk untuk mengekspor data Anda",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Anda tidak dapat mengekspor data ini",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Akun tidak ditemukan",
      },
      network: {
        title: "Kesalahan jaringan",
        description: "Terjadi kesalahan jaringan",
      },
      server: {
        title: "Ekspor gagal",
        description: "Kami gagal membuat hasil ekspor. Coba lagi nanti.",
      },
      unknown: {
        title: "Kesalahan tidak dikenal",
        description: "Terjadi kesalahan tak terduga",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Ada perubahan yang belum disimpan",
      },
      conflict: {
        title: "Konflik",
        description: "Terjadi konflik",
      },
    },
  },
};
