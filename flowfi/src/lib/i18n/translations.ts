export type Locale = "id" | "en";

type DeepStringify<T> = {
  [K in keyof T]: T[K] extends object ? DeepStringify<T[K]> : string;
};

export type Translations = DeepStringify<typeof translations.id>;

export const translations = {
  id: {
    nav: {
      features: "Fitur",
      howItWorks: "Cara Kerja",
      pricing: "Harga",
      faq: "FAQ",
      cta: "Mulai Gratis",
      signIn: "Masuk",
    },
    hero: {
      headline: "Tahu Kemana Perginya Uangmu,",
      headlineHighlight: "Setiap Rupiah.",
      subheadline:
        "FlowFi membantumu melacak pengeluaran, menetapkan target tabungan, dan akhirnya merasa tenang soal keuangan — tanpa spreadsheet rumit atau dashboard bank yang membingungkan.",
      badge: "Gratis selama beta — tanpa kartu kredit",
      cta: "Mulai Beta Gratis",
      ctaSecondary: "Lihat Cara Kerjanya",
      stats: {
        users: "Selama beta",
        rating: "IDR-native",
        tracking: "Kartu kredit",
      },
      trust: {
        beta: "Gratis selama beta",
        idr: "Dibuat untuk IDR",
        noCard: "Tanpa kartu kredit",
      },
    },
    problem: {
      badge: "Masalahnya",
      headline: "Pernah bertanya-tanya kemana perginya gajimu?",
      description:
        "Kamu bukan sendiri. Jutaan profesional muda Indonesia mengalami hal yang sama setiap bulan.",
      pain1: {
        title: "Uang habis tanpa jejak",
        description:
          "Akhir bulan datang dan kamu bertanya-tanya... kemana semua uang itu? Tidak ada catatan, tidak ada jawaban.",
      },
      pain2: {
        title: "Terlalu banyak aplikasi, terlalu sedikit kejelasan",
        description:
          "GoPay, OVO, Dana, BCA, Mandiri — uangmu tersebar di mana-mana dan tidak ada satu tempat pun yang menunjukkan gambaran utuh.",
      },
      pain3: {
        title: "Spreadsheet yang ditinggalkan",
        description:
          "Kamu pernah coba catat manual. Semangat di minggu pertama, lalu lupa di minggu kedua. Siapa yang punya waktu?",
      },
    },
    features: {
      badge: "Fitur",
      headline: "Semua yang kamu butuhkan, tanpa yang tidak perlu.",
      description:
        "Dirancang untuk cara orang Indonesia mengelola uang — bukan cara aplikasi luar negeri mengira kamu mengelola uang.",
      tracking: {
        title: "Pelacakan Otomatis",
        description:
          "Kategorikan pengeluaran secara otomatis. Makanan, transportasi, hiburan — semua tercatat tanpa usaha.",
      },
      goals: {
        title: "Target Tabungan",
        description:
          "Tetapkan target — dana darurat, DP rumah, liburan — dan lihat progresmu tumbuh setiap hari.",
      },
      budget: {
        title: "Perencanaan Anggaran",
        description:
          "Buat batas pengeluaran per kategori dan dapatkan notifikasi sebelum kamu kebablasan.",
      },
      insights: {
        title: "Insight Visual",
        description:
          "Grafik dan chart yang jelas menunjukkan pola pengeluaranmu, sehingga kamu tahu persis dimana harus berhemat.",
      },
      multiAccount: {
        title: "Multi-Akun",
        description:
          "Hubungkan bank, e-wallet, dan akun lainnya dalam satu dashboard terpadu. Satu tempat untuk semua.",
      },
      idrNative: {
        title: "IDR-Native",
        description:
          "Dibangun dari awal untuk Rupiah. Format yang benar, kalkulasi yang tepat, tanpa konversi aneh.",
      },
    },
    howItWorks: {
      badge: "Cara Kerja",
      headline: "Mulai dalam 3 langkah mudah.",
      description:
        "Tidak perlu setup rumit. Tidak perlu keahlian keuangan. Cukup mulai.",
      step1: {
        title: "Daftar Gratis",
        description:
          "Buat akun dalam hitungan detik. Cukup email dan kamu siap mulai.",
      },
      step2: {
        title: "Tambah Akun & Pengeluaran",
        description:
          "Hubungkan akun bank/e-wallet atau masukkan pengeluaran manual. Pilih cara yang paling nyaman untukmu.",
      },
      step3: {
        title: "Lihat Insight & Capai Target",
        description:
          "Dashboard interaktif menunjukkan kemana uangmu pergi. Tetapkan target tabungan dan capai lebih cepat.",
      },
      cta: "Mulai Sekarang — Gratis",
    },
    demo: {
      headline: "Lihat FlowFi Beraksi",
      description:
        "Dashboard interaktif yang menunjukkan pengeluaran, tabungan, dan insight — semua dalam satu tempat.",
      spending: "Pengeluaran Bulan Ini",
      savings: "Target Tabungan",
      categories: "Per Kategori",
      month1: "Januari",
      month2: "Februari",
      month3: "Maret",
      categoriesList: {
        food: "Makanan",
        transport: "Transportasi",
        shopping: "Belanja",
        entertainment: "Hiburan",
        bills: "Tagihan",
        savings: "Tabungan",
      },
    },
    socialProof: {
      badge: "Dipercaya",
      headline: "Dibangun untuk Indonesia, oleh orang yang paham Indonesia.",
      description:
        "FlowFi dirancang oleh tim yang mengerti kebiasaan keuangan lokal — dari THR hingga arisan, dari GoPay hingga BCA.",
      trust1: {
        title: "Keamanan Data",
        description:
          "Enkripsi bank-grade. Datamu tidak pernah dijual atau dibagikan ke pihak ketiga.",
      },
      trust2: {
        title: "Privasi Pertama",
        description:
          "Kami tidak melacak transaksi individumu. Data aggregated untuk insight, bukan untuk iklan.",
      },
      trust3: {
        title: "Transparan",
        description:
          "Tidak ada biaya tersembunyi, tidak ada kejutan. Yang kamu lihat adalah yang kamu dapatkan.",
      },
    },
    comparison: {
      badge: "Perbandingan",
      headline: "Kenapa tidak pakai aplikasi bank atau spreadsheet saja?",
      description: "Pertanyaan bagus. Ini jawabannya.",
      feature: "Fitur",
      flowfi: "FlowFi",
      bankApp: "Aplikasi Bank",
      spreadsheet: "Spreadsheet",
      rows: {
        crossAccount: "Tampilan lintas akun",
        goalTracking: "Pelacakan target",
        idrNative: "IDR-native",
        setupTime: "Waktu setup",
        autoCategorize: "Kategorisasi otomatis",
        spendingInsights: "Insight pengeluaran",
        mobileFriendly: "Mobile-friendly",
      },
      yes: "Ya",
      no: "Tidak",
      limited: "Terbatas",
      manual: "Manual",
      minutes: "< 2 menit",
      hours: "Berjam-jam",
    },
    pricing: {
      badge: "Harga",
      headline: "Gratis selama beta.",
      description:
        "Daftar sekarang dan nikmati semua fitur gratis selama masa beta. Setelah beta, member baru mendapat uji coba gratis 14 hari, lalu paket bulanan.",
      free: {
        title: "Akses Beta",
        price: "Gratis",
        period: "selama masa beta",
        features: [
          "Semua fitur inti",
          "Pelacakan pengeluaran unlimited",
          "Target tabungan unlimited",
          "Insight & chart visual",
          "Dukungan multi-akun",
          "Akses prioritas ke fitur baru",
        ],
        cta: "Buat Akun Gratis",
      },
      note: "Setelah beta: uji coba gratis 14 hari, lalu paket bulanan. Harga akan diumumkan sebelum peluncuran.",
    },
    faq: {
      badge: "FAQ",
      headline: "Pertanyaan yang Sering Ditanyakan",
      description:
        "Belum menemukan jawaban? Hubungi kami di hello@flowfi.id",
      items: [
        {
          question: "Apakah data saya aman?",
          answer:
            "Keamanan adalah prioritas utama kami. Kami menggunakan enkripsi bank-grade (AES-256) dan tidak pernah menyimpan kredensial bank kamu secara langsung. Semua data terenkripsi baik saat transit maupun saat disimpan.",
        },
        {
          question: "Bank dan e-wallet apa saja yang didukung?",
          answer:
            "Saat peluncuran, kami mendukung BCA, Mandiri, BNI, BRI, serta GoPay, OVO, Dana, dan ShopeePay. Dukungan untuk bank dan e-wallet lainnya akan ditambahkan secara berkala.",
        },
        {
          question: "Berapa biaya setelah masa beta?",
          answer:
            "Setelah masa beta, member baru mendapat uji coba gratis 14 hari, lalu paket bulanan. Harga final akan diumumkan sebelum peluncuran.",
        },
        {
          question: "Apakah tersedia di mobile?",
          answer:
            "Saat ini FlowFi tersedia sebagai web app yang responsif dan bekerja baik di mobile. Aplikasi native iOS dan Android sedang dalam pengembangan dan akan dirilis setelah peluncuran web.",
        },
        {
          question: "Kapan saya bisa mulai menggunakan FlowFi?",
          answer:
            "Kamu bisa mulai sekarang. FlowFi sedang dalam masa beta dan gratis untuk semua member baru.",
        },
        {
          question: "Apakah FlowFi terdaftar di OJK?",
          answer:
            "FlowFi adalah aplikasi pencatatan dan perencanaan keuangan, bukan lembaga keuangan. Kami mematuhi semua regulasi yang berlaku terkait perlindungan data pribadi di Indonesia.",
        },
      ],
    },
    finalCta: {
      headline: "Berhenti bertanya-tanya kemana uangmu pergi.",
      subheadline:
        "Mulai ambil kendali atas keuanganmu hari ini. Daftar gratis, tanpa risiko.",
      cta: "Buat Akun Gratis",
      signIn: "Masuk",
      note: "Gratis selama beta. Tanpa kartu kredit.",
    },
    signup: {
      emailPlaceholder: "Email kamu",
      namePlaceholder: "Nama (opsional)",
      rolePlaceholder: "Saya adalah...",
      roles: {
        freelancer: "Freelancer",
        employee: "Karyawan",
        business: "Pemilik Bisnis",
        student: "Mahasiswa",
      },
      submit: "Gabung Waitlist",
      success: "Kamu sudah masuk daftar! Cek email untuk konfirmasi.",
      error: "Terjadi kesalahan. Silakan coba lagi.",
      invalidEmail: "Format email tidak valid.",
    },
    footer: {
      description:
        "Aplikasi keuangan pribadi untuk profesional muda Indonesia. Tahu kemana uangmu pergi, setiap rupiah.",
      product: "Produk",
      company: "Perusahaan",
      about: "Tentang Kami",
      blog: "Blog",
      careers: "Karir",
      contact: "Kontak",
      legal: "Legal",
      privacy: "Kebijakan Privasi",
      terms: "Syarat & Ketentuan",
      copyright: "Hak cipta dilindungi.",
    },
  },
  en: {
    nav: {
      features: "Features",
      howItWorks: "How It Works",
      pricing: "Pricing",
      faq: "FAQ",
      cta: "Start Free",
      signIn: "Sign in",
    },
    hero: {
      headline: "Know Where Your Money Goes,",
      headlineHighlight: "Every Rupiah.",
      subheadline:
        "FlowFi helps you track spending, set savings goals, and finally feel at peace about your finances — without complicated spreadsheets or confusing bank dashboards.",
      badge: "Free during beta — no credit card required",
      cta: "Start Free Beta",
      ctaSecondary: "See How It Works",
      stats: {
        users: "During beta",
        rating: "IDR-native",
        tracking: "Credit card",
      },
      trust: {
        beta: "Free during beta",
        idr: "Built for IDR",
        noCard: "No credit card",
      },
    },
    problem: {
      badge: "The Problem",
      headline: "Ever wonder where your salary went?",
      description:
        "You're not alone. Millions of young Indonesian professionals feel the same way every month.",
      pain1: {
        title: "Money vanishes without a trace",
        description:
          "Month ends and you're left wondering... where did it all go? No records, no answers.",
      },
      pain2: {
        title: "Too many apps, too little clarity",
        description:
          "GoPay, OVO, Dana, BCA, Mandiri — your money is scattered everywhere and nowhere shows the full picture.",
      },
      pain3: {
        title: "Abandoned spreadsheets",
        description:
          "You tried tracking manually. Enthusiastic week one, forgotten by week two. Who has the time?",
      },
    },
    features: {
      badge: "Features",
      headline: "Everything you need, nothing you don't.",
      description:
        "Designed for how Indonesians actually manage money — not how foreign apps assume you do.",
      tracking: {
        title: "Automatic Tracking",
        description:
          "Auto-categorize your expenses. Food, transport, entertainment — all recorded without effort.",
      },
      goals: {
        title: "Savings Goals",
        description:
          "Set targets — emergency fund, house down payment, vacation — and watch your progress grow daily.",
      },
      budget: {
        title: "Budget Planning",
        description:
          "Set spending limits per category and get notified before you overspend.",
      },
      insights: {
        title: "Visual Insights",
        description:
          "Clear charts and graphs show your spending patterns, so you know exactly where to cut back.",
      },
      multiAccount: {
        title: "Multi-Account",
        description:
          "Connect banks, e-wallets, and other accounts in one unified dashboard. One place for everything.",
      },
      idrNative: {
        title: "IDR-Native",
        description:
          "Built from the ground up for Rupiah. Correct formatting, accurate calculations, no weird conversions.",
      },
    },
    howItWorks: {
      badge: "How It Works",
      headline: "Get started in 3 easy steps.",
      description:
        "No complicated setup. No financial expertise needed. Just start.",
      step1: {
        title: "Sign Up Free",
        description:
          "Create an account in seconds. Just your email and you're ready to go.",
      },
      step2: {
        title: "Add Accounts & Expenses",
        description:
          "Connect your bank/e-wallet or enter expenses manually. Choose whatever works best for you.",
      },
      step3: {
        title: "See Insights & Hit Goals",
        description:
          "Interactive dashboard shows where your money goes. Set savings goals and reach them faster.",
      },
      cta: "Start Now — It's Free",
    },
    demo: {
      headline: "See FlowFi in Action",
      description:
        "An interactive dashboard showing spending, savings, and insights — all in one place.",
      spending: "This Month's Spending",
      savings: "Savings Goal",
      categories: "By Category",
      month1: "January",
      month2: "February",
      month3: "March",
      categoriesList: {
        food: "Food",
        transport: "Transport",
        shopping: "Shopping",
        entertainment: "Entertainment",
        bills: "Bills",
        savings: "Savings",
      },
    },
    socialProof: {
      badge: "Trusted",
      headline: "Built for Indonesia, by people who get Indonesia.",
      description:
        "FlowFi is designed by a team that understands local financial habits — from THR to arisan, from GoPay to BCA.",
      trust1: {
        title: "Data Security",
        description:
          "Bank-grade encryption. Your data is never sold or shared with third parties.",
      },
      trust2: {
        title: "Privacy First",
        description:
          "We don't track your individual transactions. Data is aggregated for insights, not for ads.",
      },
      trust3: {
        title: "Transparent",
        description:
          "No hidden fees, no surprises. What you see is what you get.",
      },
    },
    comparison: {
      badge: "Comparison",
      headline: "Why not just use your bank app or a spreadsheet?",
      description: "Good question. Here's the answer.",
      feature: "Feature",
      flowfi: "FlowFi",
      bankApp: "Bank App",
      spreadsheet: "Spreadsheet",
      rows: {
        crossAccount: "Cross-account view",
        goalTracking: "Goal tracking",
        idrNative: "IDR-native",
        setupTime: "Setup time",
        autoCategorize: "Auto-categorization",
        spendingInsights: "Spending insights",
        mobileFriendly: "Mobile-friendly",
      },
      yes: "Yes",
      no: "No",
      limited: "Limited",
      manual: "Manual",
      minutes: "< 2 min",
      hours: "Hours",
    },
    pricing: {
      badge: "Pricing",
      headline: "Free during beta.",
      description:
        "Sign up now and use every feature free during beta. After beta, new members get a 14-day free trial, then a monthly plan.",
      free: {
        title: "Beta Access",
        price: "Free",
        period: "during the beta period",
        features: [
          "All core features",
          "Unlimited expense tracking",
          "Unlimited savings goals",
          "Visual insights & charts",
          "Multi-account support",
          "Priority access to new features",
        ],
        cta: "Create Free Account",
      },
      note: "After beta: 14-day free trial, then a monthly plan. Pricing will be announced before launch.",
    },
    faq: {
      badge: "FAQ",
      headline: "Frequently Asked Questions",
      description: "Can't find what you're looking for? Reach us at hello@flowfi.id",
      items: [
        {
          question: "Is my data safe?",
          answer:
            "Security is our top priority. We use bank-grade encryption (AES-256) and never store your bank credentials directly. All data is encrypted both in transit and at rest.",
        },
        {
          question: "Which banks and e-wallets are supported?",
          answer:
            "At launch, we support BCA, Mandiri, BNI, BRI, as well as GoPay, OVO, Dana, and ShopeePay. Support for additional banks and e-wallets will be added regularly.",
        },
        {
          question: "How much will it cost after beta?",
          answer:
            "After beta, new members get a 14-day free trial, then a monthly plan. Final pricing will be announced before launch.",
        },
        {
          question: "Is it available on mobile?",
          answer:
            "FlowFi is currently available as a responsive web app that works great on mobile. Native iOS and Android apps are in development and will be released after the web launch.",
        },
        {
          question: "When can I start using FlowFi?",
          answer:
            "You can start now. FlowFi is in beta and free for all new members.",
        },
        {
          question: "Is FlowFi registered with OJK?",
          answer:
            "FlowFi is a financial tracking and planning app, not a financial institution. We comply with all applicable regulations regarding personal data protection in Indonesia.",
        },
      ],
    },
    finalCta: {
      headline: "Stop wondering where your money went.",
      subheadline:
        "Start taking control of your finances today. Sign up free, no risk.",
      cta: "Create Free Account",
      signIn: "Sign in",
      note: "Free during beta. No credit card required.",
    },
    signup: {
      emailPlaceholder: "Your email",
      namePlaceholder: "Name (optional)",
      rolePlaceholder: "I am a...",
      roles: {
        freelancer: "Freelancer",
        employee: "Employee",
        business: "Business Owner",
        student: "Student",
      },
      submit: "Join Waitlist",
      success: "You're on the list! Check your email for confirmation.",
      error: "Something went wrong. Please try again.",
      invalidEmail: "Invalid email format.",
    },
    footer: {
      description:
        "Personal finance app for young Indonesian professionals. Know where your money goes, every rupiah.",
      product: "Product",
      company: "Company",
      about: "About Us",
      blog: "Blog",
      careers: "Careers",
      contact: "Contact",
      legal: "Legal",
      privacy: "Privacy Policy",
      terms: "Terms & Conditions",
      copyright: "All rights reserved.",
    },
  },
} as const;
