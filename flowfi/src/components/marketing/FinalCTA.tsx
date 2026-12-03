"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useLanguage } from "@/providers/LanguageProvider";

export function FinalCTA() {
  const { t } = useLanguage();

  return (
    <section id="signup" className="relative overflow-hidden py-20 sm:py-28">
      <div className="absolute inset-0 -z-10">
        <div className="absolute left-1/2 top-1/2 -z-10 h-[500px] w-[500px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/10 blur-3xl" />
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl lg:text-5xl">
            {t.finalCta.headline}
          </h2>
          <p className="mt-4 text-lg text-muted-foreground">
            {t.finalCta.subheadline}
          </p>

          <div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              href="/register"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-8 py-4 text-base font-bold text-primary-foreground shadow-lg shadow-primary/25 transition-all hover:bg-primary/90"
            >
              {t.finalCta.cta}
              <ArrowRight className="h-5 w-5" />
            </Link>
            <Link
              href="/login"
              className="inline-flex items-center justify-center rounded-xl border border-border px-8 py-4 text-base font-semibold text-foreground transition-colors hover:bg-muted"
            >
              {t.finalCta.signIn}
            </Link>
          </div>

          <p className="mt-4 text-sm text-muted-foreground">
            {t.finalCta.note}
          </p>
        </div>
      </div>
    </section>
  );
}
