"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Users,
  Plus,
  LogIn,
  Copy,
  RefreshCw,
  Trophy,
  Target,
  PiggyBank,
  ArrowUpRight,
  ArrowDownRight,
  Trash2,
  LogOut,
  Shield,
  X,
  CheckCircle2,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCurrency } from "@/lib/use-currency";

interface HouseholdListItem {
  id: string;
  role: string;
  shareStats: boolean;
  household: {
    id: string;
    name: string;
    ownerId: string;
    memberCount: number;
    inviteCode: string | null;
  };
}

interface Member {
  id: string;
  userId: string;
  role: string;
  shareStats: boolean;
  joinedAt: string;
  user: {
    id: string;
    name: string | null;
    image: string | null;
    userStats: {
      xp: number;
      level: number;
      currentStreak: number;
      healthScore: number;
    } | null;
  };
}

interface HouseholdDetail {
  household: {
    id: string;
    name: string;
    ownerId: string;
    inviteCode: string | null;
    inviteExpiresAt: string | null;
  };
  role: string;
  shareStats: boolean;
  currentUserId: string;
  members: Member[];
  budgets: Array<{
    id: string;
    amount: number;
    period: string;
    category: { id: string; name: string; color: string | null } | null;
    spent: number;
  }>;
  goals: Array<{
    id: string;
    name: string;
    targetAmount: number;
    currentAmount: number;
    status: string;
    color: string | null;
  }>;
  transactions: Array<{
    id: string;
    amount: number;
    type: string;
    description: string | null;
    date: string;
    category: { name: string; color: string | null } | null;
    user: { id: string; name: string | null };
    paidBy: { id: string; name: string | null } | null;
  }>;
  summary: {
    memberCount: number;
    sharedIncome: number;
    sharedExpenses: number;
    sharedNet: number;
  };
  activities: Array<{
    id: string;
    type: string;
    message: string;
    actorId: string | null;
    createdAt: string;
  }>;
}

interface LeaderboardRow {
  userId: string;
  name: string;
  xp: number;
  level: number;
  currentStreak: number;
  longestStreak: number;
  healthScore: number;
  totalTransactions: number;
  isCurrentUser: boolean;
}

export default function HouseholdPage() {
  const { format } = useCurrency();
  const [households, setHouseholds] = useState<HouseholdListItem[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [detail, setDetail] = useState<HouseholdDetail | null>(null);
  const [leaderboard, setLeaderboard] = useState<LeaderboardRow[]>([]);
  const [optedIn, setOptedIn] = useState(false);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [createName, setCreateName] = useState("");
  const [joinCode, setJoinCode] = useState("");

  const fetchDetail = useCallback(async (id: string) => {
    const [detailRes, leaderboardRes] = await Promise.all([
      fetch(`/api/households/${id}`),
      fetch(`/api/households/${id}/leaderboard`),
    ]);

    if (detailRes.ok) {
      const data = await detailRes.json();
      setDetail(data);
      setOptedIn(Boolean(data.shareStats));
    } else {
      setDetail(null);
    }

    if (leaderboardRes.ok) {
      const data = await leaderboardRes.json();
      setLeaderboard(Array.isArray(data.leaderboard) ? data.leaderboard : []);
      setOptedIn(Boolean(data.optedIn));
    }
  }, []);

  const fetchHouseholds = useCallback(async () => {
    try {
      setError(null);
      const res = await fetch("/api/households");
      if (!res.ok) throw new Error("Failed to load households");
      const data = await res.json();
      const list: HouseholdListItem[] = Array.isArray(data.households)
        ? data.households
        : [];
      setHouseholds(list);

      const active = data.activeHousehold?.id || null;
      setActiveId(active);
      if (active) {
        await fetchDetail(active);
      } else {
        setDetail(null);
        setLeaderboard([]);
      }
    } catch (err) {
      console.error(err);
      setError("Could not load your household.");
    } finally {
      setLoading(false);
    }
  }, [fetchDetail]);

  useEffect(() => {
    fetchHouseholds();
  }, [fetchHouseholds]);

  async function runAction(action: () => Promise<Response>, success?: string) {
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      const res = await action();
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Something went wrong.");
        return false;
      }
      if (success) setNotice(success);
      await fetchHouseholds();
      return true;
    } catch (err) {
      console.error(err);
      setError("Something went wrong.");
      return false;
    } finally {
      setBusy(false);
    }
  }

  const handleCreate = async () => {
    if (!createName.trim()) return;
    const ok = await runAction(
      () =>
        fetch("/api/households", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name: createName }),
        }),
      "Household created."
    );
    if (ok) setCreateName("");
  };

  const handleJoin = async () => {
    if (!joinCode.trim()) return;
    const ok = await runAction(
      () =>
        fetch("/api/households/join", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ code: joinCode }),
        }),
      "Joined household."
    );
    if (ok) setJoinCode("");
  };

  const handleActivate = async (id: string | null) => {
    await runAction(
      () =>
        fetch("/api/households/active", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ householdId: id }),
        }),
      id ? "Switched household." : "Switched to personal mode."
    );
  };

  const handleRotate = async () => {
    if (!activeId) return;
    await runAction(
      () => fetch(`/api/households/${activeId}/invite`, { method: "POST" }),
      "Invite code rotated."
    );
  };

  const handleCopyCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setNotice("Invite code copied.");
    } catch {
      setError("Could not copy invite code.");
    }
  };

  const handleRename = async () => {
    if (!activeId) return;
    const name = prompt("Household name", detail?.household.name || "");
    if (!name) return;
    await runAction(
      () =>
        fetch(`/api/households/${activeId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name }),
        }),
      "Household renamed."
    );
  };

  const handleLeave = async () => {
    if (!activeId) return;
    if (!confirm("Leave this household? You will lose access to shared items.")) return;
    await runAction(
      () => fetch(`/api/households/${activeId}/leave`, { method: "POST" }),
      "You left the household."
    );
  };

  const handleDelete = async () => {
    if (!activeId) return;
    if (!confirm("Delete this household? Shared items will no longer be shared.")) return;
    await runAction(
      () => fetch(`/api/households/${activeId}`, { method: "DELETE" }),
      "Household deleted."
    );
  };

  const handleRemoveMember = async (userId: string) => {
    if (!activeId) return;
    if (!confirm("Remove this member from the household?")) return;
    await runAction(
      () => fetch(`/api/households/${activeId}/members/${userId}`, { method: "DELETE" }),
      "Member removed."
    );
  };

  const handleToggleShareStats = async () => {
    if (!activeId || !detail) return;
    await runAction(
      () =>
        fetch(`/api/households/${activeId}/members/${detail.currentUserId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ shareStats: !optedIn }),
        }),
      !optedIn ? "You joined the leaderboard." : "You left the leaderboard."
    );
  };

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center text-muted-foreground">
        Loading household...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold">
            <Users className="h-6 w-6" />
            Household
          </h1>
          <p className="text-muted-foreground">
            Share budgets, goals, and expenses with the people you budget with.
          </p>
        </div>
        {activeId && (
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={() => handleActivate(null)} disabled={busy}>
              Personal mode
            </Button>
            <Button variant="outline" onClick={handleRename} disabled={busy}>
              Rename
            </Button>
            {detail?.role === "owner" ? (
              <Button variant="destructive" onClick={handleDelete} disabled={busy}>
                <Trash2 className="mr-2 h-4 w-4" />
                Delete
              </Button>
            ) : (
              <Button variant="outline" onClick={handleLeave} disabled={busy}>
                <LogOut className="mr-2 h-4 w-4" />
                Leave
              </Button>
            )}
          </div>
        )}
      </div>

      {error && (
        <Card variant="bordered" className="border-destructive/40 bg-destructive/5">
          <CardContent className="flex items-center justify-between py-3 text-sm text-destructive">
            <span>{error}</span>
            <button onClick={() => setError(null)} aria-label="Dismiss">
              <X className="h-4 w-4" />
            </button>
          </CardContent>
        </Card>
      )}

      {notice && (
        <Card variant="bordered" className="border-success/40 bg-success/5">
          <CardContent className="flex items-center justify-between py-3 text-sm text-success">
            <span>{notice}</span>
            <button onClick={() => setNotice(null)} aria-label="Dismiss">
              <X className="h-4 w-4" />
            </button>
          </CardContent>
        </Card>
      )}

      {households.length === 0 ? (
        <div className="grid gap-6 lg:grid-cols-2">
          <Card variant="bordered">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Plus className="h-4 w-4" />
                Create a household
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground">
                Start a shared space for budgets, goals, and shared expenses.
              </p>
              <Input
                label="Household name"
                placeholder="e.g., Our Home"
                value={createName}
                onChange={(event) => setCreateName(event.target.value)}
              />
              <Button
                className="w-full"
                onClick={handleCreate}
                disabled={busy || !createName.trim()}
              >
                Create Household
              </Button>
            </CardContent>
          </Card>

          <Card variant="bordered">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <LogIn className="h-4 w-4" />
                Join with an invite code
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground">
                Ask a household admin for their invite code.
              </p>
              <Input
                label="Invite code"
                placeholder="e.g., AB12CD34EF"
                value={joinCode}
                onChange={(event) => setJoinCode(event.target.value.toUpperCase())}
              />
              <Button
                className="w-full"
                onClick={handleJoin}
                disabled={busy || !joinCode.trim()}
              >
                Join Household
              </Button>
            </CardContent>
          </Card>
        </div>
      ) : (
        <>
          {households.length > 0 && (
            <Card variant="bordered">
              <CardContent className="flex flex-wrap gap-2 py-4">
                <span className="self-center text-sm text-muted-foreground">
                  Your households:
                </span>
                {households.map((entry) => (
                  <button
                    key={entry.household.id}
                    onClick={() => handleActivate(entry.household.id)}
                    className={`rounded-full px-3 py-1.5 text-sm ${
                      activeId === entry.household.id
                        ? "bg-primary text-primary-foreground"
                        : "border border-border hover:bg-accent"
                    }`}
                  >
                    {entry.household.name}
                  </button>
                ))}
              </CardContent>
            </Card>
          )}

          {detail && (
            <>
              <div className="grid gap-4 sm:grid-cols-3">
                <Card variant="bordered">
                  <CardContent className="pt-6">
                    <p className="text-sm text-muted-foreground">Shared Income</p>
                    <p className="text-2xl font-bold text-success">
                      {format(detail.summary.sharedIncome)}
                    </p>
                  </CardContent>
                </Card>
                <Card variant="bordered">
                  <CardContent className="pt-6">
                    <p className="text-sm text-muted-foreground">Shared Expenses</p>
                    <p className="text-2xl font-bold text-destructive">
                      {format(detail.summary.sharedExpenses)}
                    </p>
                  </CardContent>
                </Card>
                <Card variant="bordered">
                  <CardContent className="pt-6">
                    <p className="text-sm text-muted-foreground">Shared Net</p>
                    <p className="text-2xl font-bold">
                      {format(detail.summary.sharedNet)}
                    </p>
                  </CardContent>
                </Card>
              </div>

              <div className="grid gap-6 lg:grid-cols-3">
                <Card variant="bordered" className="lg:col-span-2">
                  <CardHeader>
                    <CardTitle>Members</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {detail.members.map((member) => (
                      <div
                        key={member.id}
                        className="flex items-center justify-between gap-3 rounded-lg border border-border p-3"
                      >
                        <div className="flex items-center gap-3">
                          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
                            {(member.user.name || "M").charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <p className="text-sm font-medium">
                              {member.user.name || "Member"}
                              {member.userId === detail.household.ownerId ? " (owner)" : ""}
                            </p>
                            <p className="text-xs capitalize text-muted-foreground">
                              {member.role} • Lv. {member.user.userStats?.level || 1} •{" "}
                              {member.user.userStats?.xp || 0} XP
                            </p>
                          </div>
                        </div>
                        {detail.role === "owner" || detail.role === "admin" ? (
                          member.role !== "owner" && (
                            <button
                              onClick={() => handleRemoveMember(member.userId)}
                              className="rounded p-2 hover:bg-destructive/10"
                              aria-label="Remove member"
                            >
                              <Trash2 className="h-4 w-4 text-destructive" />
                            </button>
                          )
                        ) : null}
                      </div>
                    ))}
                  </CardContent>
                </Card>

                <Card variant="bordered">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-base">
                      <Shield className="h-4 w-4" />
                      Invite
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {detail.household.inviteCode ? (
                      <>
                        <div className="rounded-lg border border-border bg-muted/40 p-3 text-center">
                          <p className="font-mono text-lg tracking-widest">
                            {detail.household.inviteCode}
                          </p>
                          <p className="mt-1 text-xs text-muted-foreground">
                            {detail.household.inviteExpiresAt
                              ? `Expires ${new Date(
                                  detail.household.inviteExpiresAt
                                ).toLocaleDateString()}`
                              : "No expiry"}
                          </p>
                        </div>
                        <div className="flex gap-2">
                          <Button
                            variant="outline"
                            className="flex-1"
                            onClick={() =>
                              handleCopyCode(detail.household.inviteCode || "")
                            }
                          >
                            <Copy className="mr-2 h-4 w-4" />
                            Copy
                          </Button>
                          <Button variant="outline" onClick={handleRotate} disabled={busy}>
                            <RefreshCw className="h-4 w-4" />
                          </Button>
                        </div>
                      </>
                    ) : (
                      <p className="text-sm text-muted-foreground">
                        Only household managers can see the invite code.
                      </p>
                    )}
                  </CardContent>
                </Card>
              </div>

              <div className="grid gap-6 lg:grid-cols-2">
                <Card variant="bordered">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-base">
                      <PiggyBank className="h-4 w-4" />
                      Shared Budgets
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {detail.budgets.length === 0 ? (
                      <p className="py-6 text-center text-sm text-muted-foreground">
                        No shared budgets yet. Create one from the Budgets page and
                        choose your household.
                      </p>
                    ) : (
                      <div className="space-y-4">
                        {detail.budgets.map((budget) => {
                          const percentage =
                            budget.amount > 0
                              ? Math.min((budget.spent / budget.amount) * 100, 100)
                              : 0;
                          const over = budget.spent > budget.amount;
                          return (
                            <div key={budget.id} className="space-y-2">
                              <div className="flex items-center justify-between text-sm">
                                <span className="font-medium">
                                  {budget.category?.name || "Budget"}
                                </span>
                                <span
                                  className={
                                    over ? "text-destructive" : "text-muted-foreground"
                                  }
                                >
                                  {format(budget.spent)} / {format(budget.amount)}
                                </span>
                              </div>
                              <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                                <div
                                  className={`h-full rounded-full ${
                                    over ? "bg-destructive" : "bg-success"
                                  }`}
                                  style={{ width: `${percentage}%` }}
                                />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </CardContent>
                </Card>

                <Card variant="bordered">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-base">
                      <Target className="h-4 w-4" />
                      Shared Goals
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {detail.goals.length === 0 ? (
                      <p className="py-6 text-center text-sm text-muted-foreground">
                        No shared goals yet. Create one from the Goals page and choose
                        your household.
                      </p>
                    ) : (
                      <div className="space-y-4">
                        {detail.goals.map((goal) => {
                          const percentage =
                            goal.targetAmount > 0
                              ? Math.min(
                                  (goal.currentAmount / goal.targetAmount) * 100,
                                  100
                                )
                              : 0;
                          return (
                            <div key={goal.id} className="space-y-2">
                              <div className="flex items-center justify-between text-sm">
                                <span className="font-medium">{goal.name}</span>
                                <span className="text-muted-foreground">
                                  {format(goal.currentAmount)} /{" "}
                                  {format(goal.targetAmount)}
                                </span>
                              </div>
                              <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                                <div
                                  className="h-full rounded-full"
                                  style={{
                                    width: `${percentage}%`,
                                    backgroundColor: goal.color || "#6366f1",
                                  }}
                                />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>

              <div className="grid gap-6 lg:grid-cols-3">
                <Card variant="bordered" className="lg:col-span-2">
                  <CardHeader>
                    <CardTitle>Shared Transactions</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {detail.transactions.length === 0 ? (
                      <p className="py-6 text-center text-sm text-muted-foreground">
                        No shared transactions this month. Mark a transaction as shared
                        when adding it.
                      </p>
                    ) : (
                      <div className="space-y-3">
                        {detail.transactions.map((transaction) => (
                          <div
                            key={transaction.id}
                            className="flex items-center justify-between gap-3 rounded-lg border border-border p-3"
                          >
                            <div className="flex min-w-0 items-center gap-3">
                              <div
                                className={`rounded-full p-2 ${
                                  transaction.type === "income"
                                    ? "bg-success/10"
                                    : "bg-destructive/10"
                                }`}
                              >
                                {transaction.type === "income" ? (
                                  <ArrowUpRight className="h-4 w-4 text-success" />
                                ) : (
                                  <ArrowDownRight className="h-4 w-4 text-destructive" />
                                )}
                              </div>
                              <div className="min-w-0">
                                <p className="truncate text-sm font-medium">
                                  {transaction.description || "Transaction"}
                                </p>
                                <p className="truncate text-xs text-muted-foreground">
                                  {transaction.category?.name || "Uncategorized"} •{" "}
                                  {new Date(transaction.date).toLocaleDateString()}
                                  {transaction.paidBy?.name
                                    ? ` • paid by ${transaction.paidBy.name}`
                                    : ""}
                                </p>
                              </div>
                            </div>
                            <p
                              className={`shrink-0 text-sm font-semibold ${
                                transaction.type === "income"
                                  ? "text-success"
                                  : "text-destructive"
                              }`}
                            >
                              {transaction.type === "income" ? "+" : "-"}
                              {format(transaction.amount)}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>

                <Card variant="bordered">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-base">
                      <Trophy className="h-4 w-4" />
                      Leaderboard
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <button
                      onClick={handleToggleShareStats}
                      className="flex w-full items-center justify-between rounded-lg border border-border p-2 text-left text-xs hover:bg-accent"
                    >
                      <span>Show my stats on the leaderboard</span>
                      {optedIn ? (
                        <CheckCircle2 className="h-4 w-4 text-success" />
                      ) : (
                        <span className="text-muted-foreground">Off</span>
                      )}
                    </button>

                    {leaderboard.length === 0 ? (
                      <p className="py-4 text-center text-xs text-muted-foreground">
                        No one has opted in yet.
                      </p>
                    ) : (
                      leaderboard.map((row, index) => (
                        <div
                          key={row.userId}
                          className={`flex items-center justify-between rounded-lg p-2 ${
                            row.isCurrentUser ? "bg-primary/5" : ""
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            <span className="w-5 text-sm font-semibold text-muted-foreground">
                              {index + 1}
                            </span>
                            <div>
                              <p className="text-sm font-medium">
                                {row.name}
                                {row.isCurrentUser ? " (you)" : ""}
                              </p>
                              <p className="text-xs text-muted-foreground">
                                Lv. {row.level} • {row.currentStreak} day streak
                              </p>
                            </div>
                          </div>
                          <span className="text-sm font-semibold text-primary">
                            {row.xp} XP
                          </span>
                        </div>
                      ))
                    )}
                  </CardContent>
                </Card>
              </div>

              <Card variant="bordered">
                <CardHeader>
                  <CardTitle>Activity</CardTitle>
                </CardHeader>
                <CardContent>
                  {detail.activities.length === 0 ? (
                    <p className="py-4 text-center text-sm text-muted-foreground">
                      No activity yet.
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {detail.activities.map((activity) => (
                        <div
                          key={activity.id}
                          className="flex items-center justify-between gap-3 text-sm"
                        >
                          <span>{activity.message}</span>
                          <span className="shrink-0 text-xs text-muted-foreground">
                            {new Date(activity.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </>
          )}
        </>
      )}
    </div>
  );
}
