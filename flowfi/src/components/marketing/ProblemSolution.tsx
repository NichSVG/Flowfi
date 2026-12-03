"use client";

import { useLanguage } from "@/providers/LanguageProvider";
import { Wallet, Smartphone, FileSpreadsheet } from "lucide-react";

export function ProblemSolution() {
  const { t } = useLanguage();

  const pains = [
    {
      icon: Wallet,
      title: t.problem.pain1.title,
      description: t.problem.pain1.description,
    },
    {
      icon: Smartphone,
      title: t.problem.pain2.title,
      description: t.problem.pain2.description,
    },
    {
      icon: FileSpreadsheet,
      title: t.problem.pain3.title,
      description: t.problem.pain3.description,
    },
  ];

  return (
    <section className="py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-block rounded-full bg-red-500/10 px-4 py-1.5 text-sm font-medium text-red-500">
            {t.problem.badge}
          </span>
          <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
            {t.problem.headline}
          </h2>
          <p className="mt-4 text-lg text-muted-foreground">
            {t.problem.description}
          </p>
        </div>

        <div className="mt-16 grid gap-8 sm:grid-cols-3">
          {pains.map((pain) => (
            <div
              key={pain.title}
              className="group rounded-2xl border border-border bg-card p-6 transition-all hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5"
            >
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-red-500/10 text-red-500 transition-colors group-hover:bg-primary/10 group-hover:text-primary">
                <pain.icon className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-bold text-foreground">{pain.title}</h3>
              <p className="mt-2 text-muted-foreground leading-relaxed">
                {pain.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
