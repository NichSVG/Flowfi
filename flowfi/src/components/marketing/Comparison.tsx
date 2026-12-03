"use client";

import { useLanguage } from "@/providers/LanguageProvider";
import { Check, X, Minus } from "lucide-react";

type CellValue = "yes" | "no" | "limited" | "manual" | "minutes" | "hours" | string;

interface ComparisonRow {
  key: string;
  flowfi: CellValue;
  bankApp: CellValue;
  spreadsheet: CellValue;
}

export function Comparison() {
  const { t } = useLanguage();

  const rows: ComparisonRow[] = [
    {
      key: t.comparison.rows.crossAccount,
      flowfi: "yes",
      bankApp: "no",
      spreadsheet: "manual",
    },
    {
      key: t.comparison.rows.goalTracking,
      flowfi: "yes",
      bankApp: "limited",
      spreadsheet: "manual",
    },
    {
      key: t.comparison.rows.idrNative,
      flowfi: "yes",
      bankApp: "yes",
      spreadsheet: "manual",
    },
    {
      key: t.comparison.rows.setupTime,
      flowfi: "minutes",
      bankApp: "minutes",
      spreadsheet: "hours",
    },
    {
      key: t.comparison.rows.autoCategorize,
      flowfi: "yes",
      bankApp: "no",
      spreadsheet: "no",
    },
    {
      key: t.comparison.rows.spendingInsights,
      flowfi: "yes",
      bankApp: "limited",
      spreadsheet: "manual",
    },
    {
      key: t.comparison.rows.mobileFriendly,
      flowfi: "yes",
      bankApp: "yes",
      spreadsheet: "limited",
    },
  ];

  const renderCell = (value: CellValue) => {
    switch (value) {
      case "yes":
        return <Check className="mx-auto h-5 w-5 text-primary" />;
      case "no":
        return <X className="mx-auto h-5 w-5 text-red-400" />;
      case "limited":
        return <Minus className="mx-auto h-5 w-5 text-warning" />;
      case "manual":
        return (
          <span className="text-sm text-muted-foreground">{t.comparison.manual}</span>
        );
      case "minutes":
        return (
          <span className="text-sm font-medium text-primary">{t.comparison.minutes}</span>
        );
      case "hours":
        return (
          <span className="text-sm text-muted-foreground">{t.comparison.hours}</span>
        );
      default:
        return <span className="text-sm text-muted-foreground">{value}</span>;
    }
  };

  return (
    <section className="py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-block rounded-full bg-primary/10 px-4 py-1.5 text-sm font-medium text-primary">
            {t.comparison.badge}
          </span>
          <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
            {t.comparison.headline}
          </h2>
          <p className="mt-4 text-lg text-muted-foreground">
            {t.comparison.description}
          </p>
        </div>

        <div className="mt-12 overflow-hidden rounded-2xl border border-border">
          <div className="hidden sm:block">
            <table className="w-full">
              <thead>
                <tr className="bg-muted/50">
                  <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">
                    {t.comparison.feature}
                  </th>
                  <th className="px-6 py-4 text-center text-sm font-bold text-primary">
                    {t.comparison.flowfi}
                  </th>
                  <th className="px-6 py-4 text-center text-sm font-semibold text-foreground">
                    {t.comparison.bankApp}
                  </th>
                  <th className="px-6 py-4 text-center text-sm font-semibold text-foreground">
                    {t.comparison.spreadsheet}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {rows.map((row, index) => (
                  <tr key={index} className="bg-card">
                    <td className="px-6 py-4 text-sm font-medium text-foreground">
                      {row.key}
                    </td>
                    <td className="px-6 py-4 text-center">{renderCell(row.flowfi)}</td>
                    <td className="px-6 py-4 text-center">{renderCell(row.bankApp)}</td>
                    <td className="px-6 py-4 text-center">{renderCell(row.spreadsheet)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="space-y-4 p-4 sm:hidden">
            {rows.map((row, index) => (
              <div key={index} className="rounded-xl border border-border bg-card p-4">
                <p className="mb-3 text-sm font-semibold text-foreground">{row.key}</p>
                <div className="grid grid-cols-3 gap-2 text-center">
                  <div>
                    <p className="mb-1 text-xs font-medium text-primary">{t.comparison.flowfi}</p>
                    {renderCell(row.flowfi)}
                  </div>
                  <div>
                    <p className="mb-1 text-xs text-muted-foreground">{t.comparison.bankApp}</p>
                    {renderCell(row.bankApp)}
                  </div>
                  <div>
                    <p className="mb-1 text-xs text-muted-foreground">{t.comparison.spreadsheet}</p>
                    {renderCell(row.spreadsheet)}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
