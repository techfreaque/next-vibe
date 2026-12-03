import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  emailPlaceholder: "Masukkan email Anda",
  page: {
    eyebrow: "Newsletter {{appName}}",
    title: "Satu email sebulan. Hanya yang berubah.",
    description:
      "Satu email bulanan dari {{appName}}: model AI tanpa sensor dan mainstream yang baru, update platform, dan prompt yang benar-benar berhasil. Tanpa spam.",
    subtitle: "Model baru, fitur baru, prompt yang berhasil.",
    heroDescription:
      "Model baru di hari rilisnya, fitur yang layak diketahui, setelan yang benar-benar memberi hasil. Sebulan sekali. Berhenti berlangganan dengan satu klik.",
    invalidEmail: {
      title: "Email tidak valid",
      description: "Alamat itu sepertinya salah. Periksa lalu coba lagi.",
    },
    emailProvided: {
      title: "Kelola langganan Anda",
      description:
        "Ubah pengaturan newsletter atau berhenti berlangganan kapan saja.",
    },
    unsubscribeText: "Mau berhenti?",
    unsubscribeLink: "Berhenti berlangganan di sini",
    privacyNote: "Tanpa spam. Alamat Anda tidak pernah kami bagikan.",
    cta: {
      title: "Dapatkan edisi berikutnya.",
      description: "Satu email sebulan. Tanpa basa-basi.",
      subscribeButton: "Berlangganan",
    },
    benefits: {
      title: "Isi kotak masuk Anda",
      subtitle: "Empat hal. Tidak lebih.",
      benefit1: {
        title: "Model baru, paling awal",
        description:
          "Setiap model yang kami tambahkan: unggul di mana, berapa biayanya, kapan sebaiknya dipilih.",
      },
      benefit2: {
        title: "Fitur yang sudah rilis",
        description:
          "Apa yang berubah, kenapa penting, cara memakainya hari ini.",
      },
      benefit3: {
        title: "Prompt yang berhasil",
        description:
          "Setelan dan skill nyata yang memberi hasil: salin, sesuaikan, pakai.",
      },
      benefit4: {
        title: "Penawaran khusus pelanggan",
        description: "Diskon dan akses awal sebelum yang lain.",
      },
    },
    frequency: {
      title: "Bulanan. Itu saja.",
      description:
        "Satu email per bulan. Berhenti berlangganan kapan saja: satu klik, tanpa pertanyaan.",
    },
  },
  subscription: {
    unsubscribe: {
      title: "Berhenti berlangganan",
      confirmButton: "Konfirmasi berhenti berlangganan",
      success: "Anda sudah berhenti berlangganan",
      error: "Gagal berhenti berlangganan",
    },
  },
  unsubscribe: {
    page: {
      title: "Berhenti berlangganan newsletter",
      description: "Sayang sekali Anda pergi",
      subtitle: "Kelola langganan newsletter Anda",
      emailProvided: {
        title: "Konfirmasi berhenti berlangganan",
        description: "Yakin ingin berhenti berlangganan newsletter kami?",
      },
      unsubscribeButton: "Berhenti berlangganan",
      subscribeText: "Berubah pikiran?",
      subscribeLink: "Berlangganan lagi",
      info: {
        title: "Selanjutnya",
        description: "Yang perlu Anda ketahui tentang berhenti berlangganan:",
        immediate: {
          title: "Langsung berlaku",
          description: "Anda langsung berhenti menerima email newsletter kami.",
        },
        resubscribe: {
          title: "Mudah berlangganan lagi",
          description:
            "Anda selalu bisa berlangganan lagi kalau berubah pikiran.",
        },
      },
      alternatives: {
        title: "Sebelum pergi",
        description: "Pertimbangkan alternatif ini:",
        subscribe: "Ubah frekuensi email saja",
        contact: "Kirim masukan kepada kami",
      },
    },
  },
};
