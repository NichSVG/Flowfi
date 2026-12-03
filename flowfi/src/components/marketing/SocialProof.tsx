"use client";

import { useLanguage } from "@/providers/LanguageProvider";
import { Shield, Eye, BadgeCheck } from "lucide-react";

export function SocialProof() {
  const { t } = useLanguage();

  const trusts = [
    {
      icon: Shield,
      title: t.socialProof.trust1.title,
      description: t.socialProof.trust1.description,
    },
    {
      icon: Eye,
      title: t.socialProof.trust2.title,
      description: t.socialProof.trust2.description,
    },
    {
      icon: BadgeCheck,
      title: t.socialProof.trust3.title,
      description: t.socialProof.trust3.description,
    },
  ];

  return (
    <section className="bg-muted/50 py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-block rounded-full bg-primary/10 px-4 py-1.5 text-sm font-medium text-primary">
            {t.socialProof.badge}
          </span>
          <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
            {t.socialProof.headline}
          </h2>
          <p className="mt-4 text-lg text-muted-foreground">
            {t.socialProof.description}
          </p>
        </div>

        <div className="mt-16 grid gap-8 sm:grid-cols-3">
          {trusts.map((trust) => (
            <div
              key={trust.title}
              className="rounded-2xl border border-border bg-card p-6 text-center"
            >
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                <trust.icon className="h-7 w-7" />
              </div>
              <h3 className="text-lg font-bold text-foreground">{trust.title}</h3>
              <p className="mt-2 text-muted-foreground leading-relaxed">
                {trust.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
