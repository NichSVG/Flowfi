"use client";

import Link from "next/link";
import { ArrowRight, Play, Target, TrendingDown } from "lucide-react";
import { useLanguage } from "@/providers/LanguageProvider";

export function Hero() {
  const { t } = useLanguage();

  const categories = [
    { label: t.demo.categoriesList.food, amount: "Rp 1.800.000", width: "75%", color: "bg-primary" },
    { label: t.demo.categoriesList.transport, amount: "Rp 850.000", width: "45%", color: "bg-indigo-400" },
    { label: t.demo.categoriesList.shopping, amount: "Rp 650.000", width: "35%", color: "bg-warning" },
  ];

  return (
    <section className="relative overflow-hidden pb-20 pt-32 sm:pb-28 sm:pt-40">
      <div className="absolute inset-0 -z-10">
        <div className="absolute left-1/3 top-0 h-[520px] w-[520px] -translate-x-1/2 rounded-full bg-primary/10 blur-3xl" />
        <div className="absolute right-0 top-1/4 h-[380px] w-[380px] rounded-full bg-violet-500/5 blur-3xl" />
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-14 lg:grid-cols-[0.88fr_1.12fr] lg:gap-16">
          <div className="text-center lg:text-left">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-4 py-1.5 text-sm font-medium text-primary">
              <span className="h-2 w-2 animate-pulse rounded-full bg-primary" />
              {t.hero.badge}
            </div>

            <h1 className="max-w-2xl text-4xl font-extrabold leading-[1.05] tracking-tight text-foreground sm:text-5xl lg:text-6xl">
              {t.hero.headline}{" "}
              <span className="bg-gradient-to-r from-primary to-violet-400 bg-clip-text text-transparent">
                {t.hero.headlineHighlight}
              </span>
            </h1>

            <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground sm:text-xl">
              {t.hero.subheadline}
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center lg:justify-start">
              <Link
                href="/register"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-7 py-3.5 text-base font-bold text-primary-foreground shadow-lg shadow-primary/20 transition-all hover:bg-primary/90 hover:shadow-xl hover:shadow-primary/25"
              >
                {t.hero.cta}
                <ArrowRight className="h-5 w-5" />
              </Link>
              <a
                href="#how-it-works"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-border px-7 py-3.5 text-base font-semibold text-foreground transition-colors hover:bg-muted"
              >
                <Play className="h-5 w-5" />
                {t.hero.ctaSecondary}
              </a>
            </div>

            <div className="mt-8 flex flex-wrap justify-center gap-2 lg:justify-start">
              {[t.hero.trust.beta, t.hero.trust.idr, t.hero.trust.noCard].map((item) => (
                <span
                  key={item}
                  className="rounded-full border border-border bg-card/70 px-3 py-1.5 text-xs font-medium text-muted-foreground"
                >
                  {item}
                </span>
              ))}
            </div>
          </div>

          <div className="relative lg:pl-4">
            <div className="relative overflow-hidden rounded-3xl border border-border bg-card p-5 shadow-2xl shadow-primary/10 sm:p-7">
              <div className="absolute right-0 top-0 h-32 w-32 rounded-full bg-primary/10 blur-3xl" />

              <div className="relative mb-5 flex items-start justify-between">
                <div>
                  <p className="text-xs font-medium uppercase tracking-[0.16em] text-muted-foreground">
                    FlowFi overview
                  </p>
                  <p className="mt-2 text-3xl font-bold text-foreground">Rp 18.450.000</p>
                  <p className="mt-1 text-sm text-muted-foreground">Total net worth</p>
                </div>
                <div className="flex items-center gap-1.5 rounded-full bg-success/10 px-3 py-1.5 text-sm font-semibold text-success">
                  <TrendingDown className="h-4 w-4" />
                  12%
                </div>
              </div>

              <div className="relative grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl border border-border bg-muted/40 p-4">
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-muted-foreground">{t.demo.spending}</p>
                    <span className="rounded-full bg-destructive/10 px-2 py-1 text-xs font-medium text-destructive">
                      Rp 4.2jt
                    </span>
                  </div>
                  <div className="mt-4 space-y-3">
                    {categories.map((item) => (
                      <div key={item.label}>
                        <div className="flex justify-between text-xs">
                          <span className="text-muted-foreground">{item.label}</span>
                          <span className="font-medium text-foreground">{item.amount}</span>
                        </div>
                        <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-border">
                          <div className={`h-full rounded-full ${item.color}`} style={{ width: item.width }} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-2xl border border-border bg-muted/40 p-4">
                  <div className="flex items-center gap-2">
                    <div className="rounded-xl bg-primary/10 p-2 text-primary">
                      <Target className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-foreground">{t.demo.savings}</p>
                      <p className="text-xs text-muted-foreground">Emergency fund</p>
                    </div>
                  </div>
                  <p className="mt-7 text-2xl font-bold text-foreground">60%</p>
                  <div className="mt-2 h-2 overflow-hidden rounded-full bg-border">
                    <div className="h-full w-3/5 rounded-full bg-primary" />
                  </div>
                  <p className="mt-2 text-xs text-muted-foreground">Rp 15jt of Rp 25jt</p>
                </div>
              </div>

              <div className="relative mt-3 rounded-2xl border border-border bg-muted/40 p-4">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-semibold text-foreground">A calmer money routine</p>
                    <p className="mt-1 text-xs text-muted-foreground">Budgets, goals, and insights in one place.</p>
                  </div>
                  <div className="shrink-0 rounded-full bg-success/10 px-3 py-1 text-xs font-semibold text-success">
                    On track
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
