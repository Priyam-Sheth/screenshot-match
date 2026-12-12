import type { LandingLocale } from "./copy";

type FeatureLine = readonly [lead: string, continuation: string];
type Feature = {
  title: readonly [string, string];
  lines: readonly FeatureLine[];
};
type FeatureCopy = Record<"hero" | "problem" | "plan" | "spend" | "grow" | "trust", Feature>;

export const features = {
  en: {
    hero: {
      title: ["One payday.", "One approval."],
      lines: [
        ["Your month, sorted.", "Your salary lands. We plan rent, family, savings and investing."],
        ["You approve once.", "One Face ID. Nothing moves without you."],
        ["Every fee in dirhams.", "Shown before you pay, always."],
      ],
    },
    problem: {
      title: ["Monthly salary.", "Lumpy life."],
      lines: [
        ["188.8 billion dirhams", "sent abroad through UAE exchange businesses in 2025."],
        ["49% of regular savers surveyed", "in the UAE hold savings in cash."],
        ["Rent in a few big cheques.", "School fees every term. Payday comes once a month."],
      ],
    },
    plan: {
      title: ["Plan your", "payday."],
      lines: [
        ["One plan for the whole month.", "Bills, family, safety, investing and spending."],
        [
          "Rent cheques and school fees, covered.",
          "A little set aside every payday, so the big day is calm.",
        ],
        ["Salary lower than expected?", "Nothing runs. Your plan waits for you."],
      ],
    },
    spend: {
      title: ["Send home.", "Spend anywhere."],
      lines: [
        [
          "Money home at a clear rate.",
          "The fee in dirhams and what they receive, before you send.",
        ],
        [
          "Pay anyone in the UAE in seconds.",
          "Use Aani, the Central Bank’s instant payment service. Just a phone number.",
        ],
        ["A metal card that feels like it.", "Black, Desert Gold or Pearl. Freeze it in one tap."],
      ],
    },
    grow: {
      title: ["Grow from", "100 dirhams."],
      lines: [
        ["Stocks and funds, fees shown first.", "Start small, add a little every payday."],
        [
          "Not sure what to pick?",
          "Build your Money Profile to see why a mix fits. See the bad year first.",
        ],
        ["Dubai gold from 10 dirhams.", "24 karat, at the Dubai rate. Investing involves risk."],
      ],
    },
    trust: {
      title: ["Built here.", "For here."],
      lines: [
        ["Sign up with UAE PASS.", "Your national digital ID. No forms, no branch."],
        ["Full Arabic, right to left.", "And the new dirham sign everywhere."],
        [
          "Your salary, seen the moment it lands.",
          "AlTareq is the UAE’s Open Finance network. It only connects with your consent.",
        ],
        [
          "Eid, school terms and rent cheques.",
          "Plan for the holiday after Ramadan, alongside your other bills.",
        ],
        ["An optional Halal mode.", "Sharia-screened investing, when you want it."],
      ],
    },
  },
  ar: {
    hero: {
      title: ["يوم راتب واحد.", "موافقة واحدة."],
      lines: [
        ["شهرٌ مرتّب.", "يصل راتبك. فنخطّط للإيجار والعائلة والادخار والاستثمار."],
        ["توافق مرة واحدة.", "بصمة وجه واحدة. لا يتحرّك مالك دون موافقتك."],
        ["كل الرسوم بالدرهم.", "تراها دائمًا قبل أن تدفع."],
      ],
    },
    problem: {
      title: ["راتب شهري.", "ومصاريف متفرّقة."],
      lines: [
        ["188.8 مليار درهم", "أُرسلت إلى الخارج عبر شركات الصرافة الإماراتية في 2025."],
        ["49% من المدّخرين بانتظام في الاستطلاع", "يحتفظون بمدّخرات نقدية في الإمارات."],
        ["الإيجار في بضعة شيكات كبيرة.", "رسوم الدراسة كل فصل. والراتب مرة في الشهر."],
      ],
    },
    plan: {
      title: ["خطّط ليوم", "راتبك."],
      lines: [
        ["خطة واحدة للشهر كله.", "للفواتير والعائلة والطوارئ والاستثمار والإنفاق."],
        ["شيكات الإيجار ورسوم الدراسة مغطّاة.", "تدّخر قليلًا مع كل راتب، وترتاح حين يحين الدفع."],
        ["راتبك أقل من المتوقّع؟", "لا تُنفّذ الخطة. القرار لك."],
      ],
    },
    spend: {
      title: ["أرسل لعائلتك.", "وأنفق أينما كنت."],
      lines: [
        ["أرسل المال بسعر صرف واضح.", "ترى الرسم بالدرهم وما يصل لعائلتك قبل التحويل."],
        [
          "ادفع لأي شخص في الإمارات خلال ثوانٍ.",
          "عبر آني، خدمة الدفع الفوري للمصرف المركزي. يكفي رقم هاتف.",
        ],
        ["بطاقة معدنية تحسّ بملمسها.", "بالأسود أو الذهبي الصحراوي أو اللؤلؤي. جمّدها بلمسة."],
      ],
    },
    grow: {
      title: ["نمِّ مالك من", "100 درهم."],
      lines: [
        ["أسهم وصناديق، ورسوم تعرفها أولًا.", "ابدأ بمبلغ صغير وأضف إليه مع كل راتب."],
        [
          "لا تعرف ماذا تختار؟",
          "أنشئ ملفك المالي لتعرف سبب اقتراح المزيج. تظهر السنة السيئة أولًا.",
        ],
        ["ذهب دبي من 10 دراهم.", "عيار 24 بسعر دبي. الاستثمار ينطوي على مخاطر."],
      ],
    },
    trust: {
      title: ["صُمّم هنا.", "لأهل الإمارات."],
      lines: [
        [
          "سجّل بالهوية الرقمية UAE PASS.",
          "هويتك الرقمية الوطنية في الإمارات. دون استمارات أو زيارة فرع.",
        ],
        ["عربية بالكامل، من اليمين إلى اليسار.", "ورمز الدرهم الجديد في كل مكان."],
        [
          "يرى التطبيق راتبك فور وصوله.",
          "شبكة الطريق هي شبكة التمويل المفتوح في الإمارات. الربط بموافقتك فقط.",
        ],
        ["العيد، وفصول الدراسة، وشيكات الإيجار.", "خطّط لعيد الفطر بعد رمضان مع بقية فواتيرك."],
        ["خيار للاستثمار الحلال.", "استثمارات تُفحص وفق الشريعة، إذا اخترت ذلك."],
      ],
    },
  },
} as const satisfies Record<LandingLocale, FeatureCopy>;

export const featureDetails = {
  en: {
    see: "See your month",
    home: "Saving for your own flat? The target for property slices is 2027.",
    licence: "CMA licence required for launch",
    custody: "Investments would be held in your name by a regulated custodian",
    limits: "Face ID and limits you set",
    salary: "Salary received",
    rent: "Rent cheque",
    covered: "Fully covered",
    fee: "Fee",
    gram: "24 karat per gram",
    dates: ["12 paydays", "4 rent cheques", "3 school terms", "Eid"],
    sources: [
      "Central Bank of the UAE, Financial Stability Report 2025",
      "BlackRock, Read on Retirement GCC 2026",
    ],
    photo: {
      hero: "A person holding a phone with the payday plan on screen",
      problem: "A quiet old Dubai street at dusk",
      plan: "A hand holding a phone beside coffee",
      spend: "Pearl, Black and Desert Gold cards on travertine",
      grow: "Hands holding a phone near a window",
      trust: "A person holding a phone with the account overview on screen",
    },
  },
  ar: {
    see: "شاهد خطة شهرك",
    home: "تدّخر لشراء شقّتك؟ الموعد المستهدف للحصص العقارية هو 2027.",
    licence: "ترخيص هيئة سوق المال مطلوب للإطلاق",
    custody: "الحفظ المقترح للاستثمارات باسمك لدى أمين حفظ مرخّص",
    limits: "بصمة الوجه وحدود تضبطها بنفسك",
    salary: "وصل راتبك",
    rent: "شيك الإيجار",
    covered: "المبلغ مغطّى بالكامل",
    fee: "الرسم",
    gram: "عيار 24 للغرام",
    dates: ["12 يوم راتب", "4 شيكات إيجار", "3 فصول دراسية", "العيد"],
    sources: [
      "مصرف الإمارات المركزي، تقرير الاستقرار المالي 2025",
      "بلاك روك، دراسة التقاعد في الخليج 2026",
    ],
    photo: {
      hero: "شخص يحمل هاتفًا تظهر على شاشته خطة يوم الراتب",
      problem: "شارع هادئ في دبي القديمة عند الغروب",
      plan: "يد تمسك هاتفًا إلى جانب القهوة",
      spend: "بطاقات لؤلؤية وسوداء وذهبية صحراوية على حجر الترافرتين",
      grow: "يدان تمسكان بهاتف قرب نافذة",
      trust: "شخص يحمل هاتفًا تظهر على شاشته نظرة عامة على الحساب",
    },
  },
} as const;
