import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Siapkan {{appName}}",
    description:
      "Siapkan instans yang Anda kelola sendiri. Buat akun admin, hubungkan penyedia AI, lalu atur email, pembayaran, atau penyimpanan file bila perlu.",
  },
  stepOf: "Langkah {{current}} dari {{total}}",
  back: "Kembali",
  continue: "Lanjut",
  getKey: "Dapatkan kunci",
  restart: {
    title: "Menerapkan pengaturan",
    reload: "Muat ulang halaman",
  },
  welcome: {
    title: "Instans Anda sudah berjalan",
    body: "Amankan instans dengan akun admin sendiri, lalu hubungkan AI untuk mulai chat. Cukup dua menit.",
    inProgress:
      "Penyiapan instans ini sudah dimulai. Masuk sebagai admin untuk menyelesaikannya.",
    failed:
      "Akun admin bawaan gagal digunakan. Jika sudah menggantinya, masuk dengan akun Anda sendiri.",
    start: "Mulai penyiapan",
    starting: "Memulai",
    signIn: "Masuk sebagai admin",
  },
  readOnly: {
    title: "Pengaturan di sini hanya bisa dilihat",
    body: "Instans ini memuat pengaturan dari lingkungan deployment. Ubah pengaturan di sana, lalu mulai ulang instans.",
  },
  admin: {
    confirm: "Ulangi kata sandi",
    save: "Simpan dan lanjut",
    errors: {
      email: "Masukkan alamat email yang valid.",
      passwordShort: "Gunakan minimal 8 karakter.",
      passwordDefault:
        "Buat kata sandi sendiri untuk mengganti kata sandi bawaan.",
      mismatch: "Kedua kata sandi tidak sama.",
    },
  },
  extras: {
    skipFinish: "Lewati dan selesaikan",
    finish: "Selesaikan penyiapan",
    errors: {
      s3Incomplete:
        "Penyimpanan S3 memerlukan endpoint, wilayah, bucket, dan kedua kunci.",
    },
  },
  done: {
    title: "Semua siap",
    body: "Instans sudah siap dan bisa Anda kelola sendiri.",
    admin: "Akun admin: {{email}}",
    aiUnbottled: "AI: akun unbottled.ai Anda",
    aiKeys: "AI: kunci penyedia Anda sendiri",
    aiClaude: "AI: Claude Code di mesin ini",
    aiNone:
      "Belum ada AI yang terhubung. Untuk mulai chat, tambahkan satu penyedia kapan saja lewat pengaturan admin.",
    start: "Mulai chat",
    later: "Semua pengaturan ini bisa diubah nanti lewat pengaturan admin.",
  },
};
