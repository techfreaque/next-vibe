import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Langganan",
  tags: {
    subscription: "langganan",
    admin: "admin",
  },
  post: {
    title: "Paket tahunan: kredit bulanan",
    titleShort: "Kredit tahunan",
    description:
      "Berikan kredit bulan ini ke setiap paket tahunan. Berjalan harian; setiap bulan hanya diberikan sekali dan berakhir saat bulan berganti.",
    response: {
      scanned: "Paket tahunan diperiksa",
      granted: "Bulan diberikan sekarang",
      credits: "Kredit diberikan",
    },
    widget: {
      hint: "Berjalan otomatis setiap hari. Aman dijalankan manual: satu bulan tidak pernah diberikan dua kali.",
      submit: "Berikan bulan ini",
      summary:
        "{{scanned}} paket tahunan diperiksa, {{granted}} bulan diberikan, {{credits}} kredit",
    },
  },
  task: {
    description: "Memberikan kredit bulanan ke paket tahunan",
    periodStartDescription:
      "Memulai paket pindahan tepat waktu: memberikan kreditnya saat periode lanjutan dimulai",
  },
  backfill: {
    title: "Paket tahunan: isi ulang bulan terlewat",
    titleShort: "Isi ulang tahunan",
    description:
      "Bulan pada periode tahunan berjalan yang terlewat tanpa kredit bulanan. Uji coba menampilkan daftarnya; matikan untuk memberikannya sekaligus sebagai satu paket yang berlaku hingga akhir periode.",
    fields: {
      dryRun: {
        label: "Uji coba",
        description: "Tampilkan apa yang akan diberikan tanpa memprosesnya",
      },
    },
    response: {
      dryRun: "Uji coba",
      subscriptions: "Langganan",
      months: "Bulan terlewat",
      credits: "Kredit",
      rows: "Langganan",
      subscriptionId: "Langganan",
      userEmail: "Pengguna",
      plan: "Paket",
      periodStart: "Awal periode",
      periodEnd: "Akhir periode",
      currentMonth: "Bulan berjalan",
      missedMonths: "Bulan terlewat",
      status: "Status",
    },
    widget: {
      hint: "Periksa uji coba terlebih dahulu. Pemberian berjalan sekali per langganan dan periode; mengulangnya tidak menambah apa pun.",
      submit: "Jalankan isi ulang",
      preview:
        "Uji coba: {{subscriptions}} langganan, {{months}} bulan terlewat, {{credits}} kredit akan diberikan.",
      done: "Diberikan: {{subscriptions}} langganan, {{months}} bulan, {{credits}} kredit.",
    },
  },
  errors: {
    validation: {
      title: "Input tidak valid",
      description: "Periksa kembali permintaan Anda",
    },
    unauthorized: {
      title: "Belum masuk",
      description: "Masuk sebagai admin",
    },
    forbidden: {
      title: "Khusus admin",
      description: "Hanya admin yang dapat memberikan kredit paket",
    },
    notFound: {
      title: "Tidak ditemukan",
      description: "Sumber daya tidak ditemukan",
    },
    conflict: {
      title: "Konflik",
      description: "Data sempat berubah, jalankan ulang",
    },
    server: {
      title: "Kesalahan server",
      description: "Gagal memberikan kredit tahunan",
      detail: "Kredit tahunan gagal: {{error}}",
    },
    network: {
      title: "Gangguan jaringan",
      description: "Permintaan tidak sampai ke server",
    },
    unknown: {
      title: "Kesalahan tak dikenal",
      description: "Terjadi kegagalan yang tidak terduga",
    },
    unsavedChanges: {
      title: "Perubahan belum disimpan",
      description: "Simpan atau batalkan perubahan Anda terlebih dahulu",
    },
  },
  success: {
    title: "Selesai",
    description: "Kredit tahunan sudah diproses",
  },
};
