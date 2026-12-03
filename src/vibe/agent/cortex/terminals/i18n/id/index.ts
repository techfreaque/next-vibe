import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  widget: {
    title: "Terminal aktif",
    back: "Kembali",
    lastCommand: "Perintah terakhir",
    noTerminals: "Tidak ada terminal aktif",
    noTerminalsHint: "Pilih Jalankan perintah untuk membuka sesi terminal.",
    openExec: "Jalankan perintah",
    terminalCount: "terminal",
    machineLabel: "Mesin",
    cwdLabel: "cwd",
    statusLabel: "Status",
    openedLabel: "Dibuka",
    openTerminal: "Buka",
    manageConnections: "Koneksi",
    activeStatus: "Aktif",
  },
  get: {
    title: "Lihat daftar terminal",
    titleShort: "Terminal",
    description:
      "Lihat sesi terminal aktif beserta direktori kerja masing-masing.",
    dynamicTitle: "Terminal: {{path}}",
    status: {
      loading: "Memuat…",
      done: "Berhasil dimuat",
    },
    tags: {
      cortex: "Cortex",
    },
    fields: {
      path: {
        label: "Mesin",
        description:
          "Tampilkan hanya mesin tertentu, misalnya /ssh/local-machine. Kosongkan untuk semua mesin.",
      },
    },
    response: {
      terminals: {
        terminalId: { content: "ID terminal" },
        connectionSlug: { content: "Mesin" },
        cwd: { content: "Direktori kerja" },
        name: { content: "Nama" },
        openedAt: { content: "Dibuka" },
        lastCommandAt: { content: "Perintah terakhir" },
        status: { content: "Status" },
      },
      total: { text: "Total" },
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
        description: "Tindakan tidak diizinkan",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Terminal tidak ditemukan",
      },
      server: { title: "Kesalahan server", description: "Terjadi kesalahan" },
      unknown: { title: "Kesalahan", description: "Terjadi kesalahan" },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Simpan atau buang perubahan terlebih dahulu",
      },
      conflict: {
        title: "Konflik",
        description: "Operasi berbenturan",
      },
    },
    success: {
      title: "Daftar terminal tersedia",
      description: "Terminal aktif berhasil dimuat",
    },
  },
};
