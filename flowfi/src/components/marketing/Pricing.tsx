"use client";

import Link from "next/link";
import { useLanguage } from "@/providers/LanguageProvider";
import { Check, ArrowRight } from "lucide-react";

export function Pricing() {
  const { t } = useLanguage();

  return (
    <section id="pricing" className="bg-muted/50 py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-block rounded-full bg-primary/10 px-4 py-1.5 text-sm font-medium text-primary">
            {t.pricing.badge}
          </span>
          <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
            {t.pricing.headline}
          </h2>
          <p className="mt-4 text-lg text-muted-foreground">
            {t.pricing.description}
          </p>
        </div>

        <div className="mx-auto mt-12 max-w-md">
          <div className="relative overflow-hidden rounded-2xl border-2 border-primary bg-card p-8 shadow-xl shadow-primary/10">
            <div className="absolute right-0 top-0 rounded-bl-xl bg-primary px-4 py-1.5 text-sm font-bold text-primary-foreground">
              Beta
            </div>

            <div className="mb-6">
              <h3 className="text-xl font-bold text-foreground">{t.pricing.free.title}</h3>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-5xl font-extrabold text-foreground">
                  {t.pricing.free.price}
                </span>
              </div>
              <p className="mt-1 text-sm text-muted-foreground">{t.pricing.free.period}</p>
            </div>

            <ul className="mb-8 space-y-3">
              {t.pricing.free.features.map((feature, index) => (
                <li key={index} className="flex items-start gap-3">
                  <Check className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
                  <span className="text-foreground">{feature}</span>
                </li>
              ))}
            </ul>

            <Link
              href="/register"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-6 py-4 text-base font-bold text-primary-foreground transition-all hover:bg-primary/90"
            >
              {t.pricing.free.cta}
              <ArrowRight className="h-5 w-5" />
            </Link>
          </div>

          <p className="mt-6 text-center text-sm text-muted-foreground">
            {t.pricing.note}
          </p>
        </div>
      </div>
    </section>
  );
}
