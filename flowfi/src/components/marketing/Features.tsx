"use client";

import { BarChart3, PieChart, Target, TrendingUp } from "lucide-react";
import { useLanguage } from "@/providers/LanguageProvider";

export function Features() {
  const { t } = useLanguage();

  const features = [
    {
      icon: BarChart3,
      number: "01",
      title: t.features.tracking.title,
      description: t.features.tracking.description,
    },
    {
      icon: PieChart,
      number: "02",
      title: t.features.budget.title,
      description: t.features.budget.description,
    },
    {
      icon: Target,
      number: "03",
      title: t.features.goals.title,
      description: t.features.goals.description,
    },
    {
      icon: TrendingUp,
      number: "04",
      title: t.features.insights.title,
      description: t.features.insights.description,
    },
  ];

  return (
    <section id="features" className="py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:items-end">
          <div>
            <span className="inline-block rounded-full bg-primary/10 px-4 py-1.5 text-sm font-medium text-primary">
              {t.features.badge}
            </span>
            <h2 className="mt-4 max-w-xl text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
              {t.features.headline}
            </h2>
          </div>
          <p className="max-w-xl text-lg leading-relaxed text-muted-foreground lg:justify-self-end">
            {t.features.description}
          </p>
        </div>

        <div className="mt-12 grid gap-4 sm:grid-cols-2">
          {features.map((feature) => (
            <article
              key={feature.number}
              className="group rounded-2xl border border-border bg-card p-6 transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-xl hover:shadow-primary/5"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <feature.icon className="h-5 w-5" />
                </div>
                <span className="text-xs font-bold tracking-[0.2em] text-muted-foreground/60">
                  {feature.number}
                </span>
              </div>
              <h3 className="mt-7 text-xl font-bold text-foreground">{feature.title}</h3>
              <p className="mt-2 max-w-md leading-relaxed text-muted-foreground">
                {feature.description}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
