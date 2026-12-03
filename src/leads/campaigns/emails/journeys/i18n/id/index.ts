import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  emailJourneys: {
    components: {
      defaults: {
        signatureName: "Sesama pengguna unbottled.ai",
        previewLeadId: "preview-lead-id",
        previewEmail: "preview@example.com",
        previewBusinessName: "Acme Corp",
        previewContactName: "Pengguna pratinjau",
        previewPhone: "+1234567890",
        previewCampaignId: "preview-campaign-id",
      },
      footer: {
        unsubscribeText:
          "Anda menerima email ini karena telah memilih untuk menerimanya.",
        unsubscribeLink: "Berhenti berlangganan",
      },
      journeyInfo: {
        uncensoredConvert: {
          name: "Beralih ke AI tanpa sensor",
          description:
            "Pengguna yang antusias berbagi pengalamannya menemukan unbottled.ai",
          longDescription:
            "Persona pengguna yang antusias berbagi pengalaman nyata dan terbuka soal afiliasi",
          characteristics: {
            tone: "Santai, seperti berbagi rahasia",
            story: "Kisah pribadi yang nyata",
            transparency: "Terbuka soal afiliasi",
            angle: "Sudut pandang anti-sensor",
            energy: "Antusias",
          },
        },
        sideHustle: {
          name: "Penghasilan sampingan",
          description:
            "Mitra afiliasi yang terbuka berbagi contoh penggunaan nyata",
          longDescription:
            "Pemasar afiliasi yang terbuka dan berbagi contoh penggunaan nyata setiap minggu",
          characteristics: {
            disclosure: "Hubungan afiliasi dijelaskan sejak awal",
            updates: "Contoh penggunaan baru setiap minggu",
            income: "Kisah penghasilan pasif",
            proof: "Bukti dari penggunaan sehari-hari",
            energy: "Semangat cari penghasilan tambahan secara jujur",
          },
        },
        quietRecommendation: {
          name: "Rekomendasi tanpa gembar-gembor",
          description:
            "Seorang profesional berbagi alat yang sudah ia coba, dengan gaya bersahaja",
          longDescription:
            "Seorang profesional berbagi alat yang sudah ia coba selama berminggu-minggu, dengan gaya bersahaja",
          characteristics: {
            signal: "Singkat dan langsung ke inti",
            specifics: "Fokus pada detail konkret",
            testing: "Cerita di balik uji coba 3 minggu",
            comparison: "Perbandingan jujur dengan ChatGPT",
            affiliate: "Afiliasi disebut sepintas",
          },
        },
        signupNurture: {
          name: "Sambutan setelah pendaftaran",
          description: "Rangkaian email pengenalan untuk pengguna baru",
          longDescription:
            "Email sambutan dan panduan awal untuk membantu pengguna baru mulai memakai platform",
        },
        retention: {
          name: "Retensi pelanggan",
          description: "Ajak pelanggan yang ada kembali menggunakan layanan",
          longDescription:
            "Email berisi kiat praktis agar pelanggan aktif terus mencoba berbagai fitur",
        },
        winback: {
          name: "Ajak pengguna kembali",
          description:
            "Undang kembali pengguna yang tidak aktif atau sudah berhenti",
          longDescription:
            "Kampanye untuk mengajak kembali pengguna yang sudah lama tidak aktif atau membatalkan langganan",
        },
        newsletterMay2026: {
          name: "Buletin Mei 2026",
          description:
            "Buletin sekali kirim tentang Cortex, Dreamer, Autopilot, serta pembuatan media",
          longDescription:
            "Kabar produk Mei 2026 untuk semua pengguna terdaftar, berisi fitur pilihan dan penjelasan terbuka soal bug",
        },
        newsletterNov2026: {
          name: "Buletin November 2026",
          description:
            "Buletin sekali kirim untuk mengajak pengguna kembali, dengan tema AI yang berpihak pada Anda, pilihan tingkat penyaringan, dan model bawaan yang lebih murah.",
          longDescription:
            "Buletin November 2026 untuk mengajak pembaca yang telah setuju menerima buletin mulai berlangganan. Fokusnya AI yang berpihak pada pengguna dan model bawaan yang lebih murah.",
        },
      },
    },
  },
};
