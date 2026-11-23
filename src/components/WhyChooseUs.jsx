import { CheckCheck, Headset, ShieldCheck, UserRound } from "lucide-react";
import { features } from "../data/content";

const icons = {
  shield: ShieldCheck,
  user: UserRound,
  check: CheckCheck,
  headset: Headset,
};

export default function WhyChooseUs() {
  return (
    <section id="service" className="section bg-white">
      <div className="shell">
        <div className="mb-9 flex flex-col items-start gap-5 md:flex-row md:items-end md:justify-between">
          <div>
            <span className="eyebrow">Cara kerja kami</span>
            <h2 className="mt-3.5 max-w-[24ch] text-[clamp(1.7rem,2.9vw,2.4rem)]">
              Hal yang biasanya bikin orang mundur — dan cara kami menanganinya
            </h2>
          </div>
          <p className="max-w-[30ch] text-[0.94rem] text-ink-soft">
            Disusun dari pertanyaan yang paling sering masuk ke WhatsApp kami.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((feature, index) => {
            const Icon = icons[feature.icon];
            return (
              <article
                key={feature.id}
                className="card card-hover group relative flex h-full flex-col p-6"
              >
                <div className="mb-5 flex items-start justify-between">
                  <span className="grid h-11 w-11 place-items-center rounded-xl bg-brand-50 text-brand-600 transition-colors group-hover:bg-brand-600 group-hover:text-white">
                    <Icon className="h-5 w-5" strokeWidth={1.8} aria-hidden="true" />
                  </span>
                  <span className="font-display text-[0.85rem] font-extrabold text-ink-muted/40">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                </div>

                <h3 className="mb-2 text-[1rem]">{feature.title}</h3>
                <p className="text-[0.88rem] leading-[1.7] text-ink-soft">
                  {feature.description}
                </p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
