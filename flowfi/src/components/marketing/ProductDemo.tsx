"use client";

import { useState } from "react";
import { useLanguage } from "@/providers/LanguageProvider";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";

const COLORS = ["#6366f1", "#8b5cf6", "#22c55e", "#f59e0b", "#0ea5e9", "#ec4899"];

const monthlyData = {
  month1: [
    { name: "food", value: 1800000 },
    { name: "transport", value: 850000 },
    { name: "shopping", value: 650000 },
    { name: "entertainment", value: 400000 },
    { name: "bills", value: 950000 },
    { name: "savings", value: 1500000 },
  ],
  month2: [
    { name: "food", value: 1650000 },
    { name: "transport", value: 920000 },
    { name: "shopping", value: 480000 },
    { name: "entertainment", value: 550000 },
    { name: "bills", value: 950000 },
    { name: "savings", value: 1800000 },
  ],
  month3: [
    { name: "food", value: 1900000 },
    { name: "transport", value: 780000 },
    { name: "shopping", value: 720000 },
    { name: "entertainment", value: 350000 },
    { name: "bills", value: 950000 },
    { name: "savings", value: 2100000 },
  ],
};

type MonthKey = keyof typeof monthlyData;

export function ProductDemo() {
  const { t } = useLanguage();
  const [activeMonth, setActiveMonth] = useState<MonthKey>("month1");

  const data = monthlyData[activeMonth];
  const total = data.reduce((sum, item) => sum + item.value, 0);

  const formatIDR = (value: number) => {
    return `Rp ${(value / 1000000).toFixed(1)}jt`;
  };

  const months: { key: MonthKey; label: string }[] = [
    { key: "month1", label: t.demo.month1 },
    { key: "month2", label: t.demo.month2 },
    { key: "month3", label: t.demo.month3 },
  ];

  return (
    <section className="py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
            {t.demo.headline}
          </h2>
          <p className="mt-4 text-lg text-muted-foreground">
            {t.demo.description}
          </p>
        </div>

        <div className="mt-12 rounded-2xl border border-border bg-card p-6 shadow-xl sm:p-8">
          <div className="mb-6 flex flex-wrap gap-2">
            {months.map((month) => (
              <button
                key={month.key}
                onClick={() => setActiveMonth(month.key)}
                className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
                  activeMonth === month.key
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground hover:bg-muted/80"
                }`}
              >
                {month.label}
              </button>
            ))}
          </div>

          <div className="grid gap-8 lg:grid-cols-2">
            <div>
              <h3 className="mb-4 text-lg font-bold text-foreground">
                {t.demo.categories}
              </h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={data}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={90}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {data.map((_, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(value) => formatIDR(Number(value))}
                      contentStyle={{
                        backgroundColor: "var(--card)",
                        border: "1px solid var(--border)",
                        borderRadius: "8px",
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-2">
                {data.map((item, index) => (
                  <div key={item.name} className="flex items-center gap-2 text-sm">
                    <div
                      className="h-3 w-3 rounded-full"
                      style={{ backgroundColor: COLORS[index % COLORS.length] }}
                    />
                    <span className="text-muted-foreground">
                      {t.demo.categoriesList[item.name as keyof typeof t.demo.categoriesList]}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h3 className="mb-4 text-lg font-bold text-foreground">
                {t.demo.spending}
              </h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                    <XAxis
                      dataKey="name"
                      tickFormatter={(name) =>
                        t.demo.categoriesList[name as keyof typeof t.demo.categoriesList] || name
                      }
                      stroke="var(--muted-foreground)"
                      fontSize={12}
                    />
                    <YAxis
                      tickFormatter={formatIDR}
                      stroke="var(--muted-foreground)"
                      fontSize={12}
                    />
                    <Tooltip
                      formatter={(value) => formatIDR(Number(value))}
                      contentStyle={{
                        backgroundColor: "var(--card)",
                        border: "1px solid var(--border)",
                        borderRadius: "8px",
                      }}
                    />
                    <Bar dataKey="value" fill="var(--primary)" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-4 rounded-xl bg-muted/50 p-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Total</span>
                  <span className="text-lg font-bold text-foreground">
                    Rp {total.toLocaleString("id-ID")}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
