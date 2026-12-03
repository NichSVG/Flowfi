function formatAmount(value: number, currency: string): string {
  try {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency,
      maximumFractionDigits: currency === "IDR" ? 0 : 2,
    }).format(value);
  } catch {
    return `${currency} ${Math.round(value).toLocaleString()}`;
  }
}

export function buildFallbackReply(contextJson: string): string {
  try {
    const context = JSON.parse(contextJson);
    const personal = context.personal || {};
    const currency = context.currency || "IDR";
    const lines: string[] = [];

    lines.push(
      `This month you earned ${formatAmount(personal.monthlyIncome || 0, currency)} and spent ${formatAmount(
        personal.monthlyExpenses || 0,
        currency
      )}.`
    );
    lines.push(
      `Your savings rate is ${Number(personal.savingsRatePercent || 0).toFixed(1)}% and your net worth is ${formatAmount(
        personal.netWorth?.netWorth || 0,
        currency
      )}.`
    );

    if (personal.topCategory) {
      lines.push(
        `Your biggest spending category is ${personal.topCategory} at ${formatAmount(
          personal.topCategoryAmount || 0,
          currency
        )}.`
      );
    }

    const budgets = Array.isArray(personal.budgets) ? personal.budgets : [];
    const overBudget = budgets.filter(
      (budget: { limit: number; spent: number }) => budget.limit > 0 && budget.spent > budget.limit
    );
    if (overBudget.length > 0) {
      lines.push(
        `You are over budget in: ${overBudget
          .map((budget: { category: string }) => budget.category)
          .join(", ")}.`
      );
    }

    const goals = Array.isArray(personal.goals) ? personal.goals : [];
    if (goals.length > 0) {
      const goal = goals[0];
      const progress = goal.target > 0 ? Math.round((goal.current / goal.target) * 100) : 0;
      lines.push(`Your top goal "${goal.name}" is ${progress}% complete.`);
    }

    if (context.household) {
      lines.push(
        `Your household "${context.household.name}" has ${context.household.memberCount} member(s) and spent ${formatAmount(
          context.household.sharedExpensesThisMonth || 0,
          currency
        )} on shared expenses this month.`
      );
    }

    lines.push(
      "The AI assistant is not configured yet, so this is a deterministic summary of your data."
    );

    return lines.join("\n\n");
  } catch {
    return "I could not read your financial data right now. Please try again later.";
  }
}
