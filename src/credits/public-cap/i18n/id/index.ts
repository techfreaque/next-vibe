import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    publicCap: "public-cap",
    admin: "admin",
  },
  get: {
    perDayUnit: "kredit/hari",
    lead: "Pengunjung",
    ip: "Alamat IP",
    globalCap: "Batas harian tercapai",
    leadCap: "Batas pengunjung tercapai",
    ipCap: "Batas IP tercapai",
    singleRequest: "Permintaan terlalu mahal",
    taper: "Pembatasan: model lebih ringan ditawarkan",
    highDemandCap: "Batas permintaan tinggi (lama)",
    tierLimit: "Batas harian tingkat tercapai",
    slotFull: "Slot per jam penuh",
    stagePrompt: "Slot ramai: ajakan aktif",
    stageLimited: "Slot ramai: batas harian aktif",
    stageSlotFull: "Slot habis",
    slotStepFull: "Jatah tahap jam ini habis",
    slotReopenWait: "Menunggu menit pembukaannya",
    newcomersFirst: "Menunggu di belakang pengguna baru",
    planRoom: "Hari di bawah rencana: pengunjung lama menunggu",
    planNewHour: "Pengguna baru: sepersepuluh jam ini habis",
    planEvening: "Disimpan untuk malam",
    newPeopleHour:
      "Pengguna baru, 60 menit terakhir: paling banyak sepersepuluh jatah hari",
    planHint: "Pengunjung lama kini boleh memakai {{percent}}% batas hariannya",
    newcomerOnly: "Khusus pengguna baru",
    failClosed: "Diblokir, pemeriksaan batas gagal",
    poolReserved: "Kredit dicadangkan",
    threshold50: "50% batas terpakai (lama)",
    threshold80: "80% batas terpakai",
    threshold100: "Batas terpakai penuh",
    other: "Lainnya",
    changeCap: "Ubah batas",
    limits: "Batas",
    capHint: "Dibagi bersama semua pengunjung tanpa paket berbayar",
    usedOfCap: "{{used}} dari {{cap}} terpakai",
    exceededHint: "Pengunjung gratis diblokir hingga reset harian.",
    resetAt: "Reset terakhir {{time}}",
    title: "Batas paket gratis",
    titleShort: "Batas gratis",
    description: "Lihat pemakaian dan batas kredit gratis global hari ini",
    container: {
      title: "Batas harian paket gratis",
      description: "Batas pemakaian harian global untuk pengguna non-berbayar",
    },
    spendToday: {
      content: "Terpakai hari ini",
    },
    capAmount: {
      content: "Batas harian",
    },
    allFreeUse: {
      content: "Semua kredit gratis hari ini, termasuk pembeli",
    },
    freeUseSplit: "Orang tanpa paket {{people}}, pembeli {{buyers}}",
    poolReduced:
      "Pembeli memakai begitu banyak sehingga yang lain mendapat {{pool}}, bukan {{cap}}, hari ini",
    remainingToday: {
      content: "Sisa hari ini",
    },
    percentUsed: {
      content: "Terpakai",
    },
    lastResetAt: {
      content: "Reset terakhir",
    },
    capExceeded: {
      content: "Batas terlampaui",
    },
    perLeadCap: { content: "Per pengunjung" },
    perIpCap: { content: "Per alamat IP" },
    stage: { content: "Tahap jam ini" },
    slotHourUtc: { content: "Jam slot (UTC)" },
    slotBudget: { content: "Anggaran per jam" },
    slotCarryOver: { content: "Sisa terbawa" },
    slotAvailable: { content: "Tersedia jam ini" },
    slotSpend: { content: "Terpakai jam ini" },
    slotPressurePercent: { content: "Beban slot" },
    nextSlotAt: { content: "Slot berikutnya" },
    slotReleased: { content: "Sudah dibuka" },
    slotReleaseStep: { content: "Tahap pembukaan" },
    nextReleaseAt: { content: "Tahap berikutnya" },
    stageSwitchedAt: { content: "Tahap sejak" },
    stageThresholds: { content: "Ambang tahap" },
    tierDailyLimits: { content: "Batas harian per tingkat" },
    funnel: { content: "Konversi per tahap" },
    stages: {
      normal: "Normal",
      prompt: "Ramai: ajakan",
      limited: "Ramai: batas harian",
      slotFull: "Slot penuh",
      exhausted: "Jatah hari ini habis",
    },
    slotTitle: "Slot {{from}} sampai {{to}}",
    slotUsed: "{{spend}} dari {{available}} ({{percent}}%)",
    slotSplit: "Anggaran {{budget}} + sisa terbawa {{carry}}",
    slotRelease:
      "Tahap {{step}} dari {{steps}}: {{released}} dibuka, berikutnya pukul {{time}}",
    stageHint:
      "Ajakan di {{prompt}}%, batas harian di {{limited}}%, jeda di {{full}}%",
    phaseSwitchedAt: "Tahap sejak {{time}}",
    tierLimitsHint:
      "Batas harian saat ramai: tamu {{guest}}, akun {{account}}, newsletter {{newsletter}}",
    newcomersFirstHint:
      "Pengguna baru didahulukan dari {{from}} sampai {{until}}: saat jam penuh, yang hari ini sudah memakai {{credits}} kredit atau lebih menunggu",
    funnelCols: {
      stage: "Tahap",
      visitors: "Pengunjung",
      clicked: "Diklik",
      dismissed: "Ditutup",
      notify: "Minta email (terkirim)",
      signups: "Pendaftaran",
      newsletter: "Newsletter",
      checkouts: "Checkout",
    },
    funnelHint:
      "Pengunjung yang melihat ajakan atau kartu di tahap itu. Konversi dihitung jika langkahnya terjadi setelah ajakan pertama.",
    topSpenders: { content: "Pemakai kredit gratis terbanyak hari ini" },
    recentEvents: { content: "Aktivitas batas terbaru" },
    noData: "Belum ada data hari ini.",
    success: {
      title: "Status batas dimuat",
      description: "Status batas kredit gratis publik berhasil diambil",
    },
    errors: {
      validation: {
        title: "Periksa formulir",
        description: "Parameter permintaan tidak valid",
      },
      network: {
        title: "Gangguan jaringan",
        description: "Koneksi jaringan gagal",
      },
      unauthorized: {
        title: "Perlu masuk",
        description: "Autentikasi diperlukan",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Diperlukan akses admin",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Konfigurasi batas tidak ditemukan",
      },
      server: {
        title: "Kesalahan server",
        description: "Gagal mengambil status batas",
      },
      unknown: {
        title: "Kesalahan tak terduga",
        description: "Terjadi kesalahan yang tidak terduga",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Ada perubahan yang belum disimpan",
      },
      conflict: {
        title: "Konflik",
        description: "Terjadi konflik data",
      },
    },
  },
  settings: {
    rule: "Siapa yang dilayani",
    ruleHint:
      "Pengguna baru didahulukan: jawaban pertama selama hari ini masih punya kredit, yang lain sesuai sisanya. Per jam: aturan sampai Januari 2027.",
    rules: {
      plan: "Pengguna baru didahulukan",
      hours: "Per jam (aturan lama)",
    },
    visitorLimits: "Batas per pengunjung dan IP",
    pacing: "Pembagian anggaran",
    alerts: "Peringatan email",
    hourlyWeights: "Bobot per jam (UTC)",
    promptPercent: "Tampilkan ajakan pada (%)",
    limitedPercent: "Terapkan batas tingkat pada (%)",
    slotFullPercent: "Jeda penggunaan gratis pada (%)",
    guestDailyLimit: "Tamu (kredit/hari)",
    accountDailyLimit: "Akun (kredit/hari)",
    newsletterDailyLimit: "Newsletter (kredit/hari)",
    exhaustedPercent: "Habis jika tersisa (%)",
    taperStartPercent: "Mulai pembatasan saat pemakaian harian mencapai (%)",
    taperRequestPercent: "Per permintaan saat dibatasi (% dari sisa)",
    taperMinCredits: "Batas minimum per permintaan (kredit)",
    newcomersFirst: "Pengguna baru didahulukan",
    newcomersFirstNote:
      "Saat jam penuh, yang hari ini sudah memakai kredit gratis sebanyak ini menunggu. Pembeli tidak pernah menunggu. Kosongkan kedua tanggal untuk mematikannya.",
    newcomersFirstFrom: "Mulai",
    newcomersFirstUntil: "Selesai",
    newcomersFirstCredits: "Pengguna baru jika di bawah (kredit hari ini)",
    newcomersFirstError:
      "Isi waktu mulai dan selesai. Selesai harus setelah mulai.",
    hourlyAlertEnabled: "Kirim email saat anggaran per jam habis",
    hourlyDigestHours: "Jeda antarringkasan (jam)",
    pool: "Kuota bersama dan pembatasan",
    weightsHint:
      "Bobot disesuaikan ke 100%. Setiap jam menampilkan porsi efektif dan kredit sebelum ditambah sisa jam sebelumnya.",
    weightsError: "Setidaknya satu bobot harus lebih dari nol.",
    weightRange: "Masukkan 24 bobot dari 0 sampai 100.",
    stageError:
      "Ambang ajakan harus lebih rendah dari ambang batas tingkat, yang tidak boleh melebihi ambang jeda.",
    hourPreview: "{{percent}}% · {{credits}} kredit",
    reset: "Kembalikan ke bawaan",
    resetHint: "Simpan untuk menerapkan nilai bawaan.",
    saved: "Pengaturan tingkat gratis disimpan",
  },
  post: {
    perDayUnit: "kredit per hari",
    back: "Kembali",
    decrease: "Kurangi 100",
    increase: "Tambah 100",
    title: "Ubah batas paket gratis",
    titleShort: "Ubah batas",
    description:
      "Perbarui batas pemakaian kredit harian global untuk pengguna non-berbayar",
    capAmount: {
      label: "Batas harian (kredit)",
      description:
        "Maksimum kredit yang dapat dipakai bersama oleh pengguna non-berbayar per hari",
      placeholder: "mis. 500",
    },
    perLeadCap: {
      label: "Per pengunjung per hari (kredit)",
      description:
        "Maksimum kredit gratis yang bisa dipakai satu tamu/prospek per hari",
      placeholder: "mis. 20",
    },
    perIpCap: {
      label: "Per alamat IP per hari (kredit)",
      description: "Maksimum kredit gratis yang bisa dipakai satu IP per hari",
      placeholder: "mis. 40",
    },
    message: {
      content: "Hasil",
    },
    success: {
      title: "Batas diperbarui",
      description: "Batas harian berhasil diperbarui",
    },
    errors: {
      validation: {
        title: "Periksa formulir",
        description:
          "Atur setiap batas di atas 0 dan di bawah 10 miliar kredit.",
      },
      network: {
        title: "Gangguan jaringan",
        description: "Koneksi jaringan gagal",
      },
      unauthorized: {
        title: "Perlu masuk",
        description: "Autentikasi diperlukan",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Diperlukan akses admin",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Konfigurasi batas tidak ditemukan",
      },
      server: {
        title: "Kesalahan server",
        description: "Gagal memperbarui batas",
      },
      unknown: {
        title: "Kesalahan tak terduga",
        description: "Terjadi kesalahan yang tidak terduga",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Ada perubahan yang belum disimpan",
      },
      conflict: {
        title: "Konflik",
        description: "Terjadi konflik data",
      },
    },
  },
  repository: {
    capAmountOverflow:
      "Salah satu batas terlalu tinggi untuk disimpan. Masukkan angka yang lebih kecil.",
    capUpdated: "Batas harian diatur ke {{capAmount}} kredit",
    heldByRunningReply:
      "Kredit Anda masih dicadangkan untuk permintaan yang sedang berjalan. Tunggu hingga selesai, lalu kirim lagi.",
    capUnavailable:
      "Kredit gratis sedang tidak tersedia untuk sementara. Coba lagi nanti.",
    getCapFailed: "Gagal mengambil konfigurasi batas paket gratis",
    updateCapFailed: "Gagal memperbarui batas paket gratis",
    incrementFailed: "Gagal mencatat pemakaian paket gratis",
  },
};
