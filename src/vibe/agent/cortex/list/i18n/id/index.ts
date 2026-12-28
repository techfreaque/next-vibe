import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  get: {
    title: "Lihat isi folder",
    titleShort: "Lihat berkas",
    description: "Lihat isi folder.",
    dynamicTitle: "Isi {{path}} ditampilkan",
    widget: {
      rootFolder: "Buka folder utama",
    },
    status: {
      loading: "Memuat isi folder…",
      done: "Daftar tersedia",
    },
    tags: {
      cortex: "Cortex",
    },
    fields: {
      path: {
        label: "Jalur",
        description:
          "Folder yang ingin dilihat. /ssh → semua mesin. /ssh/<name>/ → berkas atau titik mount. /ssh/<name>/<mount>/ → isi titik mount.",
      },
    },
    submitButton: {
      label: "Jelajahi",
      loadingText: "Memuat…",
    },
    emptyState: "Folder ini kosong",
    folderNames: {
      memories: "Memori",
      documents: "Dokumen",
      threads: "Percakapan",
      skills: "Skill",
      tasks: "Tugas",
      uploads: "Unggahan",
      searches: "Pencarian",
      gens: "Media hasil generasi",
      favorites: "Favorit",
      inbox: "Kotak masuk",
      projects: "Proyek",
      knowledge: "Pengetahuan",
      journal: "Jurnal",
      templates: "Templat",
      identity: "Identitas",
      expertise: "Keahlian",
      context: "Konteks",
    },
    response: {
      coverage: { content: "Dibaca di percakapan ini" },
      path: { content: "Jalur" },
      entries: {
        name: { content: "Nama" },
        path: { content: "Jalur" },
        nodeType: { text: "Jenis" },
        size: { text: "Ukuran" },
        updatedAt: { content: "Diperbarui" },
        lastChange: { content: "Terakhir diubah oleh" },
        pinned: { text: "Disematkan" },
        pinFits: { text: "Muat di prompt" },
      },
      total: { text: "Total" },
      complete: {
        text: "Lengkap",
        partial: "Hanya berkas terbaru yang ditampilkan",
      },
      writable: { text: "Bisa ditulis" },
    },
    errors: {
      validation: {
        title: "Masukan tidak valid",
        description: "Periksa jalur",
      },
      network: {
        title: "Tidak terhubung",
        description: "Server tidak dapat dijangkau",
      },
      unauthorized: {
        title: "Belum masuk",
        description: "Masuk terlebih dahulu",
      },
      forbidden: {
        title: "Tidak ada akses",
        description: "Folder ini tidak dapat diakses",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Folder tidak ditemukan",
      },
      server: { title: "Kesalahan server", description: "Terjadi kesalahan" },
      unknown: { title: "Kesalahan", description: "Terjadi kesalahan" },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Simpan atau buang perubahan terlebih dahulu",
      },
      conflict: { title: "Konflik", description: "Coba lagi" },
    },
    success: {
      title: "Daftar tersedia",
      description: "Isi folder berhasil dimuat",
    },
  },
};
