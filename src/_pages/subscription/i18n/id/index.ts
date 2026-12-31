import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  plansPage: {
    other: "Metode pembayaran lain",
    benefits:
      "Dapatkan lebih banyak kredit tiap bulan, beli paket isi ulang tanpa masa berlaku, dan gunakan API. Saldo yang sama bisa dipakai untuk chat, termasuk dengan model tanpa sensor, serta fitur gambar, video, dan suara yang tersedia.",
    renews: "Diperpanjang pada {{date}} seharga {{price}}.",
    renewsOn: "Diperpanjang pada {{date}}.",
    ends: "Berakhir pada {{date}}. Tidak ada tagihan lagi.",
    chatBack: "Kembali ke chat Anda",
    chatUnsent: "Pesan yang Anda tulis masih ada. Tinggal dikirim.",
  },
  buyHeading: "Langganan dan paket kredit",
  subscription: {
    title: "Kredit & langganan",
    description: "Kelola kredit dan langganan bulanan Anda",
    billingInterval: "Periode tagihan",
    currentPeriodStart: "Awal periode saat ini",
    nextBillingDate: "Tagihan berikutnya",
    endsOn: "Langganan berakhir pada",
    canceledOn: "Dibatalkan pada",
    endedOn: "Berakhir pada",
    cancellation: {
      title: "Langganan dijadwalkan berhenti",
      description:
        "Langganan Anda berakhir pada {{date}}. Akses tetap aktif sampai tanggal itu.",
    },
    canceled: {
      title: "Langganan dibatalkan",
    },
    manage: {
      stripe: {
        button: "Kelola langganan",
      },
      nowpayments: {
        button: "Lihat detail langganan",
        info: "Langganan Anda dikelola lewat email. Cek kotak masuk Anda untuk link pembayaran dan detail langganan dari NOWPayments.",
      },
      portal: {
        error: "Portal tagihan gagal dibuka. Coba lagi.",
      },
    },
    overview: {
      howItWorks: {
        title: "Cara kerja kredit",
        description:
          "Satu saldo kredit untuk semua model. Mulai dengan kredit gratis atau pilih paket berbayar.",
        expiring: {
          title: "Langganan bulanan",
          description:
            "Langganan mulai {{minPrice}} sampai {{maxPrice}} per bulan, hingga {{maxCredits}} kredit. Berlaku untuk semua {{modelCount}} model.",
        },
        permanent: {
          title: "Paket kredit",
          description:
            "Hanya akun dengan langganan aktif yang bisa membeli paket kredit. Setiap paket seharga {{packPrice}} berisi {{packCredits}} kredit yang tidak kedaluwarsa.",
        },
        free: {
          title: "Kredit gratis",
          description:
            "Tanpa akun, kamu bisa memakai hingga {{guest}} kredit gratis per bulan. Hingga {{signedIn}} kredit gratis per bulan untuk akun terverifikasi, atau hingga {{max}} dengan bonus buletin. Kredit gratis tidak membuka akses ke kunci API atau pembelian paket kredit.",
        },
      },
      plans: {
        title: "Paket langganan",
        chooseLink: "Bandingkan dan pilih paket",
        perMonth: "{{price}} / bulan",
        creditsPerMonth: "{{credits}} kredit / bulan",
        perYear: "Tagihan tahunan: {{price}} per tahun",
      },
      costs: {
        title: "Berapa biayanya",
        features: {
          title: "Fitur",
          braveSearchLabel: "Brave Search (per pencarian)",
          mojeekSearchLabel: "Mojeek Search (per pencarian)",
          yepSearchLabel: "Yep Search (per pencarian)",
          kagiSearchLabel: "Kagi Search (per pencarian)",
          fetchUrlLabel: "Ambil situs sebagai teks (per pengambilan)",
        },
      },
    },
    tabs: {
      overview: "Ringkasan",
      buy: "Beli kredit",
      history: "Riwayat",
      plans: "Paket",
    },
    purchaseSuccess: {
      planHeadline: "Paketmu sudah aktif",
      packHeadline: "Kreditmu sudah masuk",
      plan: "Paket",
      credits: "Kredit",
      creditsMonthly: "{{credits}} kredit setiap bulan",
      creditsAdded: "Sudah di saldomu",
      creditsPending: "Masuk dalam beberapa detik",
      renewsOn: "Diperpanjang pada",
      activeUntil: "Aktif sampai",
      balance: "Saldomu",
      reminder: "Kami kirim email {{days}} hari sebelum setiap perpanjangan.",
      startChatting: "Mulai chat",
      manage: "Kelola langganan",
    },
    payment: {
      success: {
        title: "Pembayaran berhasil",
        subscription:
          "Langganan Anda sudah aktif! Kredit akan segera tersedia.",
        credits:
          "Pembelian paket kredit berhasil! Kredit akan segera tersedia.",
      },
    },
  },
  meta: {
    category: "Harga",
    imageAlt: "Harga {{appName}}: kredit untuk setiap model AI",
    keywords:
      "harga chat AI, harga AI tanpa sensor, AI bayar per pesan, kredit AI, {{appName}}",
    overview: {
      title: "Langganan & harga AI tanpa sensor | {{appName}}",
      heading: "Langganan & Harga AI Tanpa Sensor",
      description:
        "Hingga {{freeCredits}} kredit gratis per bulan, tanpa kartu. Langganan mulai {{subPrice}} ({{subCredits}} sampai {{maxCredits}} kredit) untuk {{modelCount}} model AI teratas dan tanpa sensor.",
    },
    buyCredits: {
      title: "Langganan dan paket kredit | {{appName}}",
      description:
        "Paket langganan mulai dari {{subPrice}} untuk {{subCredits}} kredit per bulan. Pembelian paket kredit memerlukan langganan aktif.",
    },
    prices: {
      title: "Harga Model AI | {{appName}}",
      description:
        "Biaya kredit setiap model dari {{modelCount}} model AI: chat, gambar, video, musik, dan suara. {{subCredits}} kredit per bulan mulai {{subPrice}}.",
    },
    history: {
      title: "Riwayat kredit | {{appName}}",
      description:
        "Setiap kredit yang masuk dan keluar: pembelian, kredit bulanan, pendapatan referral, dan biaya setiap chat. Semuanya tercatat di satu tempat.",
    },
  },
};
