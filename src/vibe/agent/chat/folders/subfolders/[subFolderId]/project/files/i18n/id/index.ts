import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Obrolan",
  tags: {
    folders: "Folder",
  },
  post: {
    title: "Tambahkan file referensi",
    titleShort: "Tambahkan file",
    description:
      "Tambahkan dokumen yang bisa dirujuk AI dalam setiap percakapan di folder ini",
    container: {
      title: "Tambahkan file referensi",
      description:
        "File disimpan sebagai dokumen Cortex. AI membacanya dengan cortex-read dan cortex-search.",
    },
    id: { label: "ID folder", description: "Folder tujuan file" },
    name: {
      label: "Nama file",
      description:
        "Gunakan nama singkat. Akhiran .md akan ditambahkan jika belum ada.",
      placeholder: "launch-brief",
    },
    content: {
      label: "Isi",
      description: "Tempel teks dokumen. Sebaiknya gunakan Markdown.",
    },
    response: { fileId: "ID file", path: "Lokasi di Cortex" },
    backButton: { label: "Kembali" },
    submitButton: { label: "Tambahkan file", loadingText: "Menambahkan…" },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "Data yang diberikan tidak valid",
      },
      unauthorized: {
        title: "Perlu masuk",
        description: "Masuk untuk melanjutkan",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Anda tidak punya izin untuk mengedit proyek ini",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Folder atau file tidak ditemukan",
      },
      server: {
        title: "Kesalahan server",
        description: "Terjadi kesalahan. Coba lagi.",
      },
      network: {
        title: "Kesalahan jaringan",
        description: "Gagal terhubung ke server",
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
        description: "Proyek sudah diubah dari tempat lain",
      },
      notSupported: {
        title: "Tidak didukung",
        description:
          "Proyek hanya tersedia di folder pribadi dan folder bersama",
      },
    },
    success: {
      title: "Disimpan",
      description: "Selesai",
    },
  },
};
