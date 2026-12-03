import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Google Sheets",
  titleShort: "Google Sheets",
  description:
    "Tambahkan setiap prospek baru secara otomatis sebagai baris di Google Sheet Anda. Hubungkan akun Google Anda, tanpa kunci API.",
  connect: {
    label: "Hubungkan akun Google",
    description: "Masuk dengan Google untuk memberi akses ke spreadsheet Anda",
  },
  connected: {
    label: "Terhubung",
    description: "Akun Google Anda sudah terhubung",
  },
  spreadsheetId: {
    label: "Spreadsheet",
    description: "Pilih spreadsheet tempat prospek akan ditambahkan",
    placeholder: "Pilih spreadsheet…",
  },
  sheetTab: {
    label: "Tab sheet (opsional)",
    description:
      "Nama tab di dalam spreadsheet. Biarkan kosong untuk memakai tab pertama.",
    placeholder: "mis. Prospek",
  },
  saveTag: "lead-magnet-google-sheets",
  saveTitle: "Simpan pengaturan Google Sheets",
  saveDescription: "Hubungkan Google Sheet Anda untuk menyimpan prospek",
  saveSuccess: {
    title: "Terhubung",
    description: "Prospek baru akan masuk sebagai baris di sheet Anda.",
  },
  oauthStart: {
    title: "Hubungkan Google Sheets",
    description: "Mulai alur Google OAuth untuk memberi akses spreadsheet",
  },
  oauthCallback: {
    title: "Callback OAuth Google Sheets",
    description:
      "Menangani pertukaran kode OAuth setelah pengalihan dari Google",
  },
  sheetsList: {
    title: "Daftar spreadsheet",
    titleShort: "Spreadsheet",
    description:
      "Menampilkan daftar spreadsheet yang dapat diakses oleh akun Google yang terhubung",
  },
  errors: {
    validation: {
      title: "Kesalahan validasi",
      description: "Periksa kembali data yang dimasukkan",
    },
    unauthorized: {
      title: "Perlu masuk",
      description: "Masuk untuk melanjutkan",
    },
    forbidden: { title: "Akses ditolak", description: "Akses ditolak" },
    notFound: {
      title: "Tidak ditemukan",
      description: "Sumber daya tidak ditemukan",
    },
    conflict: { title: "Konflik", description: "Terjadi konflik data" },
    network: {
      title: "Gangguan jaringan",
      description: "Terjadi gangguan jaringan",
    },
    unsavedChanges: {
      title: "Perubahan belum disimpan",
      description: "Masih ada perubahan yang belum disimpan",
    },
    internal: {
      title: "Kesalahan server",
      description: "Terjadi kesalahan internal",
    },
    unknown: {
      title: "Kesalahan tak dikenal",
      description: "Terjadi kesalahan yang tidak diketahui",
    },
    oauthFailed: "Otorisasi Google gagal. Coba lagi.",
    noRefreshToken:
      "Google tidak mengembalikan refresh token. Putuskan sambungan lalu hubungkan kembali akun Anda.",
    sheetsApiFailed: "Gagal memuat spreadsheet. Periksa koneksi Google Anda.",
    appendFailed:
      "Gagal menulis ke Google Sheet. Token mungkin sudah kedaluwarsa.",
  },
  response: {
    provider: "Penyedia",
    isActive: "Aktif",
    spreadsheetId: "ID spreadsheet",
    sheetTab: "Tab sheet",
    sheets: "Spreadsheet",
    connected: "Terhubung",
  },
  widget: {
    connectTitle: "Hubungkan Google Sheets",
    connectDescription:
      "Masuk dengan Google agar setiap prospek baru otomatis masuk sebagai baris di spreadsheet Anda.",
    redirectNote:
      "Anda akan diarahkan ke Google untuk memberikan akses spreadsheet.",
    reconnect: "Hubungkan ulang",
    loading: "Memuat spreadsheet…",
    noSheets: "Tidak ada spreadsheet ditemukan",
    refresh: "Muat ulang daftar",
    selectRequired: "Pilih satu spreadsheet terlebih dahulu",
    saveFailed: "Gagal menyimpan. Coba lagi.",
    saving: "Menyimpan…",
  },
};
