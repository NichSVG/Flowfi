"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Plus,
  X,
  Wallet as WalletIcon,
  CreditCard,
  Banknote,
  Smartphone,
  TrendingUp,
  ArrowLeftRight,
  Pencil,
  Archive,
  Trash2,
  ArrowUpRight,
  ArrowDownRight,
} from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCurrency } from "@/lib/use-currency";

interface WalletBalance {
  id: string;
  name: string;
  type: string;
  currency: string;
  isLiability: boolean;
  isArchived: boolean;
  color: string | null;
  icon: string | null;
  initialBalance: number;
  income: number;
  expenses: number;
  transfersIn: number;
  transfersOut: number;
  balance: number;
}

interface NetWorthPoint {
  month: string;
  netWorth: number;
  change: number;
}

interface TransferRow {
  id: string;
  amount: number;
  date: string;
  notes: string | null;
  fromWallet: { id: string; name: string };
  toWallet: { id: string; name: string };
}

const WALLET_TYPES = [
  { value: "bank", label: "Bank Account" },
  { value: "cash", label: "Cash" },
  { value: "ewallet", label: "E-Wallet" },
  { value: "credit", label: "Credit Card" },
  { value: "investment", label: "Investment" },
  { value: "other", label: "Other" },
];

const TYPE_ICONS: Record<string, React.ElementType> = {
  bank: Banknote,
  cash: WalletIcon,
  ewallet: Smartphone,
  credit: CreditCard,
  investment: TrendingUp,
  other: WalletIcon,
};

const WALLET_COLORS = ["#6366f1", "#10b981", "#f59e0b", "#ef4444", "#0ea5e9", "#8b5cf6"];

function typeIcon(type: string) {
  return TYPE_ICONS[type] || WalletIcon;
}

export default function AccountsPage() {
  const { format } = useCurrency();
  const [wallets, setWallets] = useState<WalletBalance[]>([]);
  const [summary, setSummary] = useState({ assets: 0, liabilities: 0, netWorth: 0 });
  const [history, setHistory] = useState<NetWorthPoint[]>([]);
  const [transfers, setTransfers] = useState<TransferRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showWalletModal, setShowWalletModal] = useState(false);
  const [editingWallet, setEditingWallet] = useState<WalletBalance | null>(null);
  const [showTransferModal, setShowTransferModal] = useState(false);

  const [walletForm, setWalletForm] = useState({
    name: "",
    type: "bank",
    initialBalance: "",
    color: WALLET_COLORS[0],
  });

  const [transferForm, setTransferForm] = useState({
    fromWalletId: "",
    toWalletId: "",
    amount: "",
    date: new Date().toISOString().split("T")[0],
    notes: "",
  });

  const fetchData = useCallback(async () => {
    try {
      setError(null);
      const [walletsRes, netWorthRes, transfersRes] = await Promise.all([
        fetch("/api/wallets"),
        fetch("/api/net-worth?months=12"),
        fetch("/api/transfers"),
      ]);

      if (walletsRes.ok) {
        const data = await walletsRes.json();
        setWallets(Array.isArray(data.wallets) ? data.wallets : []);
        setSummary(
          data.summary || { assets: 0, liabilities: 0, netWorth: 0 }
        );
      }

      if (netWorthRes.ok) {
        const data = await netWorthRes.json();
        setHistory(Array.isArray(data.history) ? data.history : []);
      }

      if (transfersRes.ok) {
        const data = await transfersRes.json();
        setTransfers(Array.isArray(data.transfers) ? data.transfers : []);
      }
    } catch (err) {
      console.error("Failed to fetch accounts:", err);
      setError("Could not load your accounts.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const activeWallets = useMemo(
    () => wallets.filter((wallet) => !wallet.isArchived),
    [wallets]
  );
  const archivedWallets = useMemo(
    () => wallets.filter((wallet) => wallet.isArchived),
    [wallets]
  );

  const resetWalletForm = () => {
    setWalletForm({
      name: "",
      type: "bank",
      initialBalance: "",
      color: WALLET_COLORS[0],
    });
    setEditingWallet(null);
  };

  const openAddWallet = () => {
    resetWalletForm();
    setShowWalletModal(true);
  };

  const openEditWallet = (wallet: WalletBalance) => {
    setEditingWallet(wallet);
    setWalletForm({
      name: wallet.name,
      type: wallet.type,
      initialBalance: wallet.initialBalance.toString(),
      color: wallet.color || WALLET_COLORS[0],
    });
    setShowWalletModal(true);
  };

  const handleSaveWallet = async () => {
    if (!walletForm.name.trim()) return;

    const payload = {
      name: walletForm.name,
      type: walletForm.type,
      initialBalance: parseFloat(walletForm.initialBalance || "0"),
      isLiability: walletForm.type === "credit",
      color: walletForm.color,
    };

    try {
      const res = await fetch(
        editingWallet ? `/api/wallets/${editingWallet.id}` : "/api/wallets",
        {
          method: editingWallet ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );

      if (res.ok) {
        setShowWalletModal(false);
        resetWalletForm();
        fetchData();
      } else {
        const data = await res.json().catch(() => ({}));
        setError(data.error || "Could not save wallet.");
      }
    } catch (err) {
      console.error("Failed to save wallet:", err);
      setError("Could not save wallet.");
    }
  };

  const handleArchiveWallet = async (wallet: WalletBalance) => {
    try {
      const res = await fetch(`/api/wallets/${wallet.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isArchived: !wallet.isArchived }),
      });
      if (res.ok) fetchData();
    } catch (err) {
      console.error("Failed to archive wallet:", err);
    }
  };

  const handleDeleteWallet = async (wallet: WalletBalance) => {
    if (!confirm(`Delete ${wallet.name}?`)) return;
    try {
      const res = await fetch(`/api/wallets/${wallet.id}`, { method: "DELETE" });
      if (res.ok) {
        fetchData();
      } else {
        const data = await res.json().catch(() => ({}));
        setError(data.error || "Could not delete wallet.");
      }
    } catch (err) {
      console.error("Failed to delete wallet:", err);
    }
  };

  const openTransfer = () => {
    setTransferForm({
      fromWalletId: activeWallets[0]?.id || "",
      toWalletId: activeWallets[1]?.id || "",
      amount: "",
      date: new Date().toISOString().split("T")[0],
      notes: "",
    });
    setShowTransferModal(true);
  };

  const handleCreateTransfer = async () => {
    try {
      const res = await fetch("/api/transfers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...transferForm,
          amount: parseFloat(transferForm.amount),
        }),
      });

      if (res.ok) {
        setShowTransferModal(false);
        fetchData();
      } else {
        const data = await res.json().catch(() => ({}));
        setError(data.error || "Could not record transfer.");
      }
    } catch (err) {
      console.error("Failed to create transfer:", err);
      setError("Could not record transfer.");
    }
  };

  const handleDeleteTransfer = async (id: string) => {
    if (!confirm("Delete this transfer?")) return;
    try {
      const res = await fetch(`/api/transfers/${id}`, { method: "DELETE" });
      if (res.ok) fetchData();
    } catch (err) {
      console.error("Failed to delete transfer:", err);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-muted-foreground">Loading accounts...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold">Accounts</h1>
          <p className="text-muted-foreground">
            Track wallet balances, transfers, and your net worth
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={openTransfer} disabled={activeWallets.length < 2}>
            <ArrowLeftRight className="mr-2 h-4 w-4" />
            Transfer
          </Button>
          <Button onClick={openAddWallet}>
            <Plus className="mr-2 h-4 w-4" />
            Add Account
          </Button>
        </div>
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

      <div className="grid gap-4 sm:grid-cols-3">
        <Card variant="bordered">
          <CardContent className="pt-6">
            <p className="text-sm text-muted-foreground">Total Assets</p>
            <p className="text-2xl font-bold text-success">{format(summary.assets)}</p>
          </CardContent>
        </Card>
        <Card variant="bordered">
          <CardContent className="pt-6">
            <p className="text-sm text-muted-foreground">Total Liabilities</p>
            <p className="text-2xl font-bold text-destructive">
              {format(summary.liabilities)}
            </p>
          </CardContent>
        </Card>
        <Card variant="bordered">
          <CardContent className="pt-6">
            <p className="text-sm text-muted-foreground">Net Worth</p>
            <p className="text-2xl font-bold">{format(summary.netWorth)}</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card variant="bordered" className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Net Worth Trend</CardTitle>
          </CardHeader>
          <CardContent>
            {history.length === 0 ? (
              <div className="flex h-[280px] items-center justify-center text-muted-foreground">
                Add transactions to see your net worth trend.
              </div>
            ) : (
              <div className="h-[280px]">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={history}>
                    <defs>
                      <linearGradient id="netWorthFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                    <XAxis dataKey="month" className="text-xs" />
                    <YAxis className="text-xs" />
                    <Tooltip formatter={(value: number) => format(value)} />
                    <Area
                      type="monotone"
                      dataKey="netWorth"
                      stroke="#6366f1"
                      strokeWidth={2}
                      fill="url(#netWorthFill)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>

        <Card variant="bordered">
          <CardHeader>
            <CardTitle>Recent Transfers</CardTitle>
          </CardHeader>
          <CardContent>
            {transfers.length === 0 ? (
              <div className="py-8 text-center text-sm text-muted-foreground">
                No transfers yet. Move money between accounts without affecting
                your spending totals.
              </div>
            ) : (
              <div className="space-y-3">
                {transfers.slice(0, 6).map((transfer) => (
                  <div
                    key={transfer.id}
                    className="flex items-center justify-between gap-3 rounded-lg border border-border p-3"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">
                        {transfer.fromWallet.name} → {transfer.toWallet.name}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(transfer.date).toLocaleDateString()}
                        {transfer.notes ? ` • ${transfer.notes}` : ""}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <span className="text-sm font-semibold">
                        {format(transfer.amount)}
                      </span>
                      <button
                        onClick={() => handleDeleteTransfer(transfer.id)}
                        aria-label="Delete transfer"
                        className="rounded p-1.5 hover:bg-destructive/10"
                      >
                        <Trash2 className="h-3.5 w-3.5 text-destructive" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <div>
        <h2 className="mb-3 text-lg font-semibold">Your Accounts</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {activeWallets.map((wallet) => {
            const Icon = typeIcon(wallet.type);
            const isNegative = wallet.balance < 0;
            return (
              <Card key={wallet.id} variant="bordered">
                <CardContent className="pt-6">
                  <div className="mb-4 flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div
                        className="rounded-lg p-2"
                        style={{ backgroundColor: `${wallet.color || "#6366f1"}20` }}
                      >
                        <Icon
                          className="h-5 w-5"
                          style={{ color: wallet.color || "#6366f1" }}
                        />
                      </div>
                      <div>
                        <h3 className="font-medium">{wallet.name}</h3>
                        <p className="text-xs capitalize text-muted-foreground">
                          {wallet.type} {wallet.isLiability ? "• Liability" : ""}
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-1">
                      <button
                        onClick={() => openEditWallet(wallet)}
                        aria-label="Edit wallet"
                        className="rounded p-1.5 hover:bg-accent"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => handleArchiveWallet(wallet)}
                        aria-label="Archive wallet"
                        className="rounded p-1.5 hover:bg-accent"
                      >
                        <Archive className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  <p
                    className={`text-2xl font-bold ${
                      isNegative ? "text-destructive" : ""
                    }`}
                  >
                    {format(Math.abs(wallet.balance))}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {wallet.isLiability
                      ? wallet.balance > 0
                        ? "Amount owed"
                        : "Credit balance"
                      : "Available balance"}
                  </p>

                  <div className="mt-4 flex items-center justify-between border-t border-border pt-3 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <ArrowUpRight className="h-3 w-3 text-success" />
                      {format(wallet.income)}
                    </span>
                    <span className="flex items-center gap-1">
                      <ArrowDownRight className="h-3 w-3 text-destructive" />
                      {format(wallet.expenses)}
                    </span>
                    <span>{wallet.currency}</span>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>

      {archivedWallets.length > 0 && (
        <div>
          <h2 className="mb-3 text-sm font-semibold text-muted-foreground">
            Archived
          </h2>
          <div className="flex flex-wrap gap-2">
            {archivedWallets.map((wallet) => (
              <div
                key={wallet.id}
                className="flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm"
              >
                <span className="text-muted-foreground">{wallet.name}</span>
                <button
                  onClick={() => handleArchiveWallet(wallet)}
                  className="text-xs text-primary hover:underline"
                >
                  Restore
                </button>
                <button
                  onClick={() => handleDeleteWallet(wallet)}
                  className="text-xs text-destructive hover:underline"
                >
                  Delete
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {showWalletModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-xl bg-card p-4 shadow-lg sm:p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold">
                {editingWallet ? "Edit Account" : "Add Account"}
              </h2>
              <button
                onClick={() => {
                  setShowWalletModal(false);
                  resetWalletForm();
                }}
                aria-label="Close"
                className="rounded p-2 hover:bg-accent"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-4">
              <Input
                label="Account Name"
                placeholder="e.g., BCA Savings"
                value={walletForm.name}
                onChange={(e) => setWalletForm({ ...walletForm, name: e.target.value })}
              />

              <div>
                <label className="mb-2 block text-sm font-medium">Type</label>
                <select
                  value={walletForm.type}
                  onChange={(e) =>
                    setWalletForm({ ...walletForm, type: e.target.value })
                  }
                  className="w-full rounded-lg border border-border bg-background px-4 py-2.5 text-sm focus:border-primary focus:outline-none"
                >
                  {WALLET_TYPES.map((type) => (
                    <option key={type.value} value={type.value}>
                      {type.label}
                    </option>
                  ))}
                </select>
              </div>

              <Input
                label={walletForm.type === "credit" ? "Current Amount Owed" : "Opening Balance"}
                type="number"
                step="0.01"
                placeholder="0.00"
                value={walletForm.initialBalance}
                onChange={(e) =>
                  setWalletForm({ ...walletForm, initialBalance: e.target.value })
                }
              />

              <div>
                <label className="mb-2 block text-sm font-medium">Color</label>
                <div className="flex gap-2">
                  {WALLET_COLORS.map((color) => (
                    <button
                      key={color}
                      onClick={() => setWalletForm({ ...walletForm, color })}
                      aria-label={`Use ${color}`}
                      className={`h-8 w-8 rounded-full border-2 ${
                        walletForm.color === color
                          ? "border-foreground"
                          : "border-transparent"
                      }`}
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={() => {
                    setShowWalletModal(false);
                    resetWalletForm();
                  }}
                >
                  Cancel
                </Button>
                <Button
                  className="flex-1"
                  onClick={handleSaveWallet}
                  disabled={!walletForm.name.trim()}
                >
                  {editingWallet ? "Save Changes" : "Add Account"}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {showTransferModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-xl bg-card p-4 shadow-lg sm:p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold">Transfer Money</h2>
              <button
                onClick={() => setShowTransferModal(false)}
                aria-label="Close"
                className="rounded p-2 hover:bg-accent"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="mb-2 block text-sm font-medium">From</label>
                <select
                  value={transferForm.fromWalletId}
                  onChange={(e) =>
                    setTransferForm({ ...transferForm, fromWalletId: e.target.value })
                  }
                  className="w-full rounded-lg border border-border bg-background px-4 py-2.5 text-sm focus:border-primary focus:outline-none"
                >
                  {activeWallets.map((wallet) => (
                    <option key={wallet.id} value={wallet.id}>
                      {wallet.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium">To</label>
                <select
                  value={transferForm.toWalletId}
                  onChange={(e) =>
                    setTransferForm({ ...transferForm, toWalletId: e.target.value })
                  }
                  className="w-full rounded-lg border border-border bg-background px-4 py-2.5 text-sm focus:border-primary focus:outline-none"
                >
                  {activeWallets.map((wallet) => (
                    <option key={wallet.id} value={wallet.id}>
                      {wallet.name}
                    </option>
                  ))}
                </select>
              </div>

              <Input
                label="Amount"
                type="number"
                step="0.01"
                placeholder="0.00"
                value={transferForm.amount}
                onChange={(e) =>
                  setTransferForm({ ...transferForm, amount: e.target.value })
                }
              />

              <Input
                label="Date"
                type="date"
                value={transferForm.date}
                onChange={(e) =>
                  setTransferForm({ ...transferForm, date: e.target.value })
                }
              />

              <Input
                label="Notes (optional)"
                placeholder="e.g., Monthly savings"
                value={transferForm.notes}
                onChange={(e) =>
                  setTransferForm({ ...transferForm, notes: e.target.value })
                }
              />

              <div className="flex gap-3 pt-2">
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={() => setShowTransferModal(false)}
                >
                  Cancel
                </Button>
                <Button
                  className="flex-1"
                  onClick={handleCreateTransfer}
                  disabled={
                    !transferForm.amount ||
                    !transferForm.fromWalletId ||
                    !transferForm.toWalletId ||
                    transferForm.fromWalletId === transferForm.toWalletId
                  }
                >
                  Transfer
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
