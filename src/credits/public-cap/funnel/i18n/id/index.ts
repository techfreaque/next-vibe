import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    credits: "kredit",
    freeTier: "akses gratis",
  },
  get: {
    title: "Pemberitahuan akses gratis",
    titleShort: "Pemberitahuan gratis",
    description:
      "Status akses gratis Anda saat ini: tahap jam ini, level Anda, batas hariannya, dan langkah berikutnya untuk menambah kredit.",
    stage: "Tahap jam ini",
    nextSlotAt: "Slot jam berikutnya",
    tier: "Level gratis Anda",
    prompt: "Langkah berikutnya",
    promptReason: "Kenapa sekarang",
    freeAllowance: "Kredit gratis per bulan",
    freeLeft: "Sisa kredit gratis",
    dailyLimit: "Batas harian saat ramai",
    nextDailyLimit: "Batas harian setelah langkah berikutnya",
    notifyAvailable: "Email saat kapasitas kembali",
    success: {
      title: "Status akses gratis dimuat",
      description: "Status akses gratis Anda sudah terbaru.",
    },
  },
  post: {
    title: "Peristiwa pemberitahuan gratis",
    titleShort: "Peristiwa",
    description:
      "Mencatat pemberitahuan akses gratis yang ditampilkan, dipakai, atau ditutup, atau menjadwalkan email saat slot jam berikutnya dibuka.",
    metric: {
      label: "Peristiwa",
      description: "ditampilkan, diklik, ditutup, atau notifikasi",
    },
    stage: {
      label: "Tahap",
      description: "Tahap per jam saat pemberitahuan ditampilkan",
    },
    prompt: {
      label: "Pemberitahuan",
      description: "signup, newsletter, plan, atau slotFull",
    },
    clientEventId: "ID peristiwa",
    recorded: "Tercatat",
    notifyAt: "Email dikirim pukul",
    success: {
      title: "Tercatat",
      description: "Peristiwa sudah tercatat.",
    },
  },
  errors: {
    notifyUnavailable:
      "Notifikasi email butuh akun dengan alamat yang bisa kami kirimi.",
    validation: {
      title: "Permintaan tidak valid",
      description: "Periksa nilai peristiwa, tahap, dan pemberitahuan.",
    },
    network: {
      title: "Kesalahan jaringan",
      description: "Koneksi terputus. Coba lagi.",
    },
    unauthorized: {
      title: "Belum masuk",
      description: "Masuk untuk memakai fitur ini.",
    },
    forbidden: {
      title: "Tidak diizinkan",
      description: "Akun Anda tidak bisa memakai fitur ini.",
    },
    notFound: {
      title: "Tidak ditemukan",
      description: "Tidak ada hasil untuk permintaan ini.",
    },
    server: {
      title: "Kesalahan server",
      description:
        "Status akses gratis Anda tidak bisa dimuat atau disimpan. Coba lagi sebentar lagi.",
    },
  },
  prompt: {
    dismiss: "Tutup",
    used: "Bulan ini Anda sudah memakai {{used}} dari {{allowance}} kredit gratis.",
    busy: "Jam ramai untuk akses gratis.",
    signup: {
      title: "Daftar gratis: +{{bonus}} kredit tiap bulan, chat tersimpan",
      benefit:
        "Dengan akun, Anda dapat tambahan {{bonus}} kredit tiap bulan dan chat tersimpan di semua perangkat.",
      limited:
        "Jam ramai: tamu bisa memakai {{limit}} kredit gratis per hari. Dengan akun gratis, jadi {{next}}.",
      cta: "Daftar gratis",
    },
    newsletter: {
      title: "Konfirmasi buletin: +{{bonus}} kredit tiap bulan",
      benefit: "Buletin menambah {{bonus}} kredit ke akun Anda setiap bulan.",
      limited:
        "Jam ramai: akun bisa memakai {{limit}} kredit gratis per hari. Dengan buletin, jadi {{next}}.",
      consent:
        "Mendaftarkan {{email}}. Satu klik di email untuk konfirmasi, satu klik untuk berhenti langganan.",
      cta: "Ambil +{{bonus}} kredit",
      claiming: "Mendaftarkan...",
      pending: "Sedikit lagi: klik tautan yang kami kirim ke {{email}}.",
    },
    plan: {
      title: "Starter: {{credits}} kredit per bulan seharga {{price}}",
      benefit: "Kredit berbayar tidak pernah menunggu batas akses gratis.",
      limited:
        "Jam ramai: pemakaian gratis dibatasi {{limit}} kredit per hari. Kredit berbayar tidak.",
      cta: "Ambil Starter",
    },
  },
  widget: {
    stage: {
      normal: "Normal",
      prompt: "Ramai",
      limited: "Batas harian aktif",
      slotFull: "Jam ini sudah penuh",
      exhausted: "Jatah hari ini habis",
    },
    tier: {
      guest: "Tamu",
      account: "Akun",
      accountNewsletter: "Akun + buletin",
    },
    nextSlot: "Slot berikutnya {{time}}",
    none: "Belum ada yang bisa ditambah.",
  },
};
