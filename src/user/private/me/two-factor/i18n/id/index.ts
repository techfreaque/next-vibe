import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Profil pengguna",
  title: "Autentikasi dua faktor",
  titleShort: "Dua faktor",
  description:
    "Lindungi akun dengan kode sekali pakai dari aplikasi autentikator. Atur, nonaktifkan, atau buat ulang kode pemulihan.",
  tag: "two-factor",
  enums: {
    action: {
      status: "Status",
      setup: "Mulai pengaturan",
      enable: "Konfirmasi dan aktifkan",
      disable: "Nonaktifkan",
      regenerate: "Buat ulang kode pemulihan",
    },
  },
  fields: {
    action: {
      label: "Tindakan",
      description:
        "status, setup, enable, disable, atau regenerate. setup memberikan kunci rahasia, lalu enable mengonfirmasinya dengan kode.",
    },
    code: {
      label: "Kode autentikasi",
      description:
        "Kode 6 digit dari aplikasi autentikator atau kode pemulihan.",
      placeholder: "123456",
    },
    password: {
      label: "Kata sandi",
      description: "Kata sandi akun untuk menonaktifkan fitur tanpa kode.",
      placeholder: "Kata sandi Anda",
    },
  },
  response: {
    enabled: "Autentikasi dua faktor aktif",
    message: "Status",
    recoveryCodesRemaining: "Sisa kode pemulihan",
    otpauthUri: "URI autentikator",
    secret: "Kunci rahasia",
    qrDataUri: "Kode QR",
    recoveryCodes: "Kode pemulihan",
  },
  widget: {
    back: "Kembali",
    statusOn: "Aktif",
    statusOff: "Nonaktif",
    offIntro:
      "Tambahkan satu langkah saat masuk. Kata sandi saja tidak cukup untuk masuk tanpa kode dari ponsel Anda.",
    startSetup: "Atur autentikasi dua faktor",
    setupStep1:
      "1. Pindai kode QR ini dengan aplikasi autentikator (Google Authenticator, Aegis, 1Password, Authy).",
    setupStep2: "Tidak bisa memindai? Masukkan kunci ini secara manual.",
    setupStep3: "2. Masukkan kode 6 digit dari aplikasi untuk mengonfirmasi.",
    confirm: "Konfirmasi dan aktifkan",
    confirming: "Mengonfirmasi…",
    cancelSetup: "Batal",
    onIntro:
      "Saat masuk, Anda akan diminta memasukkan kode dari aplikasi autentikator. Sisa kode pemulihan: {{count}}.",
    recoveryTitle: "Simpan kode pemulihan",
    recoveryHint:
      "Jika ponsel hilang, gunakan salah satu kode ini. Tiap kode hanya bisa dipakai sekali dan hanya ditampilkan sekarang. Simpan di tempat aman.",
    recoveryCopy: "Salin kode",
    recoveryCopied: "Tersalin",
    recoveryDone: "Sudah saya simpan",
    manageTitle: "Kelola",
    manageHint:
      "Masukkan kode autentikator yang masih berlaku atau kode pemulihan untuk mengubah pengaturan.",
    regenerate: "Buat ulang kode pemulihan",
    disable: "Nonaktifkan autentikasi dua faktor",
    disablePasswordHint: "Anda juga bisa mengonfirmasi dengan kata sandi.",
    working: "Memproses…",
  },
  errors: {
    notConfigured:
      "Autentikasi dua faktor memerlukan kunci server (JWT_SECRET_KEY) yang belum diatur.",
    alreadyEnabled:
      "Autentikasi dua faktor sudah aktif. Nonaktifkan terlebih dahulu untuk menyiapkannya ulang.",
    notEnabled: "Autentikasi dua faktor belum aktif.",
    noPendingSetup:
      "Tidak ada pengaturan yang sedang berjalan. Mulai pengaturan terlebih dahulu.",
    codeRequired: "Masukkan kode 6 digit.",
    invalidCode:
      "Kode tidak valid. Periksa pengaturan waktu di ponsel, lalu coba lagi.",
    credentialRequired:
      "Masukkan kode yang masih berlaku, kode pemulihan, atau kata sandi.",
    invalidPassword: "Kata sandi salah.",
    tooManyAttempts:
      "Terlalu banyak percobaan yang salah. Tunggu beberapa menit, lalu coba lagi.",
    userNotFound: "Akun tidak ditemukan.",
    failed: "Gagal memperbarui pengaturan autentikasi dua faktor.",
    validation: {
      title: "Data tidak valid",
      description: "Periksa isian, lalu coba lagi",
    },
    unauthorized: {
      title: "Akses tidak sah",
      description: "Masuk untuk mengelola autentikasi dua faktor",
    },
    server: {
      title: "Kesalahan server",
      description: "Autentikasi dua faktor gagal diperbarui",
    },
    unknown: {
      title: "Kesalahan tidak dikenal",
      description: "Terjadi kesalahan tak terduga",
    },
    network: {
      title: "Gangguan jaringan",
      description: "Koneksi jaringan gagal",
    },
    forbidden: {
      title: "Akses ditolak",
      description: "Anda tidak punya izin untuk melakukan tindakan ini",
    },
    notFound: {
      title: "Tidak ditemukan",
      description: "Akun tidak ditemukan",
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
  success: {
    title: "Autentikasi dua faktor diperbarui",
    description: "Pengaturan autentikasi dua faktor tersimpan",
    status: "Status autentikasi dua faktor berhasil dimuat.",
    setupStarted:
      "Pindai kode QR, lalu masukkan kode konfirmasi untuk mengaktifkan fitur.",
    enabled:
      "Autentikasi dua faktor sudah aktif. Simpan kode pemulihan sekarang karena hanya ditampilkan sekali.",
    disabled: "Autentikasi dua faktor sudah nonaktif.",
    regenerated: "Kode pemulihan baru siap. Kode lama tidak berlaku lagi.",
  },
};
