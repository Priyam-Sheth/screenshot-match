import type { LandingLocale } from "./copy";
import "./money-profile-section.css";

const copy = {
  en: {
    title: "Your situation first. Then the plan.",
    steps: [
      ["We read", "Salary, rent and money you send home, with your consent."],
      [
        "We ask",
        "What you’re saving for, how you handle ups and downs, and what you understand about investing.",
      ],
      ["You decide", "Every number has a reason. You can change any of them."],
    ],
    preview:
      "The app’s outcome picker shows three mixes: Steady, Balanced and Growth. Each compares the amount paid in, a bad year and a typical outcome.",
    note: "Built around the three checks regulated brokers use: can you afford a loss, are you comfortable with one, do you understand what you buy.",
  },
  ar: {
    title: "وضعك أولاً. ثم خطتك.",
    steps: [
      ["نطّلع", "بموافقتك، نطّلع على الراتب والإيجار والحوالات التي ترسلها إلى بلدك."],
      ["نسأل", "نسألك عمّا تدّخر من أجله وكيف تتعامل مع التقلّبات وما تعرفه عن الاستثمار."],
      ["أنت تقرّر", "لكل مبلغ سبب، ويمكنك تعديل أي مبلغ."],
    ],
    preview:
      "تظهر في التطبيق ثلاثة خيارات: مستقر ومتوازن ونمو. يقارن كل منها بين مجموع المساهمات والقيمة في سنة سيئة والنتيجة المعتادة.",
    note: "تعتمد الخطة على ثلاثة أسئلة يطرحها الوسطاء الخاضعون للرقابة: هل يمكنك تحمّل الخسارة؟ هل تتقبّلها؟ هل تفهم ما تشتريه؟",
  },
} as const;

export function MoneyProfileSection({ locale }: { locale: LandingLocale }) {
  const text = copy[locale];
  return (
    <section
      id="made-for-the-uae"
      className="landing-money-profile"
      data-landing-theme
      data-theme="light"
      aria-labelledby="landing-money-profile-title"
    >
      <div className="landing-wrap">
        <h2 id="landing-money-profile-title">{text.title}</h2>
        <ul className="landing-money-profile-steps">
          {text.steps.map(([title, detail]) => (
            <li key={title}>
              <h3>{title}</h3>
              <p>{detail}</p>
            </li>
          ))}
        </ul>
        <figure>
          <div className="landing-launch-device landing-money-profile-device">
            <img
              src={`/money-profile/outcomes-${locale}.webp`}
              width={390}
              height={844}
              alt={text.preview}
              loading="lazy"
              decoding="async"
            />
          </div>
          <figcaption>{text.note}</figcaption>
        </figure>
      </div>
    </section>
  );
}
