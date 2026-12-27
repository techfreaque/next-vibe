import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    viewType: {
      calendar: "Kalender",
      grid: "Kisi",
      kanban: "Kanban",
      list: "Daftar",
      wiki: "Wiki",
    },
  },
  post: {
    title: "Folder baru",
    titleShort: "Folder baru",
    description: "Buat folder.",
    dynamicTitle: "{{path}} dibuat",
    plannedTitle: "Buat {{path}}",
    status: {
      loading: "Membuat…",
      done: "Dibuat",
    },
    tags: {
      cortex: "Cortex",
    },
    fields: {
      path: {
        label: "Lokasi",
        description:
          "Path folder. Gunakan direktori utama sesuai bahasa (mis. /dokumente/ untuk DE, /dokumenty/ untuk PL). Contoh: /documents/projects/my-app",
      },
      viewType: {
        label: "Tampilan",
        description: "Cara menampilkan folder (daftar, kanban, kalender, kisi)",
      },
      createParents: {
        label: "Buat folder",
        description: "Buat juga folder induk yang belum ada",
      },
    },
    submitButton: {
      label: "Buat",
      loadingText: "Membuat…",
    },
    response: {
      path: { content: "Lokasi" },
      created: { text: "Dibuat" },
      alreadyExists: { text: "Sudah ada" },
    },
    errors: {
      validation: {
        title: "Masukan tidak valid",
        description: "Periksa lokasi folder",
      },
      network: { title: "Luring", description: "Gagal menghubungi server" },
      unauthorized: {
        title: "Belum masuk",
        description: "Masuk terlebih dahulu",
      },
      forbidden: {
        title: "Tidak ada akses",
        description: "Tidak bisa membuat folder di sini",
      },
      notFound: {
        title: "Folder induk tidak ditemukan",
        description: "Folder induk belum ada",
      },
      server: { title: "Kesalahan server", description: "Terjadi gangguan" },
      unknown: { title: "Kesalahan", description: "Terjadi kesalahan" },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Simpan atau buang perubahan terlebih dahulu",
      },
      conflict: {
        title: "Sudah ada",
        description: "Folder sudah ada",
      },
    },
    success: {
      title: "Dibuat",
      description: "Folder siap dipakai",
    },
  },
};
