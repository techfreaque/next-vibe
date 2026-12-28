import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Akun",
  tags: {
    remoteConnection: "Koneksi jarak jauh",
  },
  widget: {
    signInDescription: "Masuk untuk menghubungkan akun jarak jauh.",
    adminOnlyDescription:
      "Hanya admin yang bisa membuat koneksi keluar. Jika instans jarak jauh sudah terhubung ke instans ini, koneksinya terlihat di atas.",
    benefit1:
      "Memori tersinkron otomatis. Apa pun yang Anda ajarkan kepada AI di sini ikut terbawa",
    benefit2: "Akses model dan alat AI di cloud dari instans lokal",
    benefit3: "Lanjutkan di perangkat lain dengan konteks yang sama",
    adminBenefit1: "Memori tersinkron otomatis dua arah",
    adminBenefit2:
      "AI di cloud menemukan dan menjalankan alat lokal Anda (SSH, berkas, eksekusi kode)",
    adminBenefit3:
      "Teruskan tugas dari cloud ke mesin ini. Claude Code menjalankannya secara lokal",
    adminBenefit4:
      "Daftar kemampuan dikirim setiap sinkronisasi agar Thea selalu tahu apa yang bisa dilakukan instans ini",
  },
  post: {
    title: "Hubungkan akun jarak jauh",
    titleShort: "Hubungkan akun jarak jauh",
    description:
      "Hubungkan akun Anda ke instans jarak jauh untuk menyinkronkan memori dan memakai alat AI dari mana saja",
    remoteUrl: {
      label: "URL jarak jauh",
      description:
        "Alamat web akun jarak jauh Anda (misalnya https://unbottled.ai)",
      placeholder: "https://unbottled.ai",
      validation: {
        required: "Masukkan URL jarak jauh",
        invalid: "Masukkan URL yang valid (misalnya https://unbottled.ai)",
      },
    },
    email: {
      label: "Email",
      description: "Alamat email Anda di instans jarak jauh",
      placeholder: "you@example.com",
      validation: {
        required: "Masukkan alamat email Anda",
        invalid: "Masukkan alamat email yang valid",
      },
    },
    password: {
      label: "Kata sandi",
      description: "Kata sandi Anda di instans jarak jauh",
      placeholder: "••••••••",
      validation: {
        required: "Masukkan kata sandi Anda",
      },
    },
    token: {
      label: "Token",
      description: "Token JWT dari instans jarak jauh (diatur otomatis)",
      validation: {
        required: "Masuk ke instans jarak jauh terlebih dahulu",
      },
    },
    leadId: {
      label: "ID prospek",
      description: "ID prospek dari instans jarak jauh (diatur otomatis)",
    },
    isInferenceProvider: {
      label: "Gunakan sebagai penyedia inferensi",
      description:
        "Izinkan koneksi ini menjalankan stream AI. Instans jarak jauh menangani loop AI melalui kanal WS balik.",
    },
    syncScope: {
      label: "Cakupan sinkronisasi",
      description: "Data yang disinkronkan lewat koneksi ini.",
    },
    credentialWarning:
      "Kredensial Anda dikirim langsung dari browser ke server jarak jauh. Namun, token yang disimpan di sini memberi operator server ini akses penuh ke akun jarak jauh Anda. Dengan token itu, operator bisa melakukan apa pun yang bisa Anda lakukan di akun tersebut. Hubungkan akun hanya dari server yang sepenuhnya Anda percayai.",
    actions: {
      submit: "Hubungkan",
      submitting: "Menghubungkan...",
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "Periksa data yang Anda masukkan, lalu coba lagi",
      },
      network: {
        title: "Koneksi gagal",
        description:
          "Server jarak jauh tidak bisa dihubungi. Periksa URL dan coba lagi",
      },
      unauthorized: {
        title: "Gagal masuk",
        description: "Email atau kata sandi akun jarak jauh salah",
      },
      forbidden: {
        title: "Server jarak jauh tidak menerima koneksi",
        description:
          "Server jarak jauh belum dikonfigurasi untuk menerima koneksi masuk. Pastikan Anda menghubungkan instans cloud, misalnya unbottled.ai. Instalasi lokal lain tidak bisa menerima koneksi ini.",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Server jarak jauh tidak ditemukan di URL itu",
      },
      server: {
        title: "Kesalahan server jarak jauh",
        description: "Terjadi kesalahan di server jarak jauh",
      },
      unknown: {
        title: "Kesalahan tidak dikenal",
        description: "Terjadi kesalahan yang tidak terduga",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Ada perubahan yang belum disimpan",
      },
      conflict: {
        title: "Sudah terhubung",
        description:
          "Anda sudah terhubung ke instans jarak jauh dengan ID instans ini",
      },
      instanceIdConflict: {
        title: "ID instans sudah terdaftar",
        description:
          "Server lain sudah memakai nama ini. Di server ini, buka Koneksi Jarak Jauh, ubah Nama instans Anda, lalu coba sambungkan lagi.",
      },
      noLeadId: {
        title: "Kesalahan koneksi",
        description: "Gagal membuat sesi dengan server jarak jauh",
      },
      invalidUrl: {
        title: "URL jarak jauh tidak valid",
        description:
          "URL jarak jauh harus mengarah ke server publik. Alamat lokal atau privat tidak bisa digunakan.",
      },
    },
    success: {
      title: "Berhasil terhubung",
      description: "Akun Anda kini terhubung ke instans jarak jauh",
    },
  },
};
