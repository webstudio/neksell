import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { TrendingUp, Clock, ArrowDownCircle, Wallet, Plus, Loader2, RefreshCw, Download } from "lucide-react";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");
const token = () => localStorage.getItem("token") ?? "";
const h = () => ({ "Content-Type": "application/json", Authorization: `Bearer ${token()}` });

type WalletType = { id: number; available_balance: number; pending_balance: number; total_withdrawn: number; total_earned: number; currency: string; updated_at: string };
type Txn = { id: number; type: string; amount: number; currency: string; description: string | null; status: string; reference_id: string | null; created_at: string };

const TYPE_LABEL: Record<string, string> = {
  sale: "Sale Earnings", refund: "Refund", commission: "Commission Deduction",
  withdrawal: "Withdrawal", membership_fee: "Membership Fee",
  advertising: "Advertising Payment", admin_credit: "Admin Credit",
  admin_deduction: "Admin Deduction",
};

const STATUS_COLORS: Record<string, string> = {
  completed: "bg-green-100 text-green-700", pending: "bg-amber-100 text-amber-700",
  rejected: "bg-red-100 text-red-600", failed: "bg-red-100 text-red-600",
};

export default function SellerWallet() {
  const { toast } = useToast();
  const qc = useQueryClient();
  const [withdrawOpen, setWithdrawOpen] = useState(false);
  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState("bank_transfer");
  const [accountDetails, setAccountDetails] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");

  const { data: wallet, isLoading: walletLoading } = useQuery<WalletType>({
    queryKey: ["wallet"],
    queryFn: () => fetch(`${BASE}/api/wallet`, { headers: h() }).then(r => r.json()),
  });

  const { data: txnsRaw, isLoading: txnLoading } = useQuery<Txn[]>({
    queryKey: ["wallet-transactions"],
    queryFn: () => fetch(`${BASE}/api/wallet/transactions?limit=100`, { headers: h() }).then(r => r.json()),
  });

  const withdraw = useMutation({
    mutationFn: () => fetch(`${BASE}/api/wallet/withdraw`, {
      method: "POST", headers: h(),
      body: JSON.stringify({ amount: Number(amount), method, account_details: accountDetails }),
    }).then(r => r.json()),
    onSuccess: (data) => {
      if (data.error) { toast({ title: "Error", description: data.error, variant: "destructive" }); return; }
      qc.invalidateQueries({ queryKey: ["wallet"] });
      qc.invalidateQueries({ queryKey: ["wallet-transactions"] });
      toast({ title: "Withdrawal requested!", description: "Your request is pending admin approval." });
      setWithdrawOpen(false);
      setAmount("");
      setAccountDetails("");
    },
    onError: () => toast({ title: "Error requesting withdrawal", variant: "destructive" }),
  });

  const txns = txnsRaw ?? [];
  const filtered = typeFilter === "all" ? txns : txns.filter(t => t.type === typeFilter);
  const currency = wallet?.currency ?? "USD";

  const fmt = (n: number) => `${n >= 0 ? "+" : ""}${n.toFixed(2)} ${currency}`;
  const fmtAbs = (n: number) => `${Math.abs(n).toFixed(2)} ${currency}`;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2"><Wallet className="w-6 h-6 text-orange-500" /> My Wallet</h1>
          <p className="text-sm text-gray-500 mt-0.5">Track earnings, fees, and withdrawals</p>
        </div>
        <Button onClick={() => setWithdrawOpen(true)} className="gap-2 bg-orange-500 hover:bg-orange-600" disabled={!wallet || wallet.available_balance <= 0}>
          <ArrowDownCircle className="w-4 h-4" /> Withdraw
        </Button>
      </div>

      {/* Balance cards */}
      {walletLoading ? (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
          {[1,2,3,4].map(i => <div key={i} className="h-28 bg-muted animate-pulse rounded-xl" />)}
        </div>
      ) : wallet ? (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
          <Card className="rounded-xl border-0 bg-gradient-to-br from-orange-50 to-amber-50 shadow-sm">
            <CardHeader className="pb-1 pt-4 px-4"><CardTitle className="text-xs font-medium text-orange-700 flex items-center gap-1.5"><Wallet className="h-3.5 w-3.5" /> Available</CardTitle></CardHeader>
            <CardContent className="px-4 pb-4">
              <p className="text-2xl font-extrabold text-orange-600">{fmtAbs(wallet.available_balance)}</p>
              <p className="text-xs text-orange-500 mt-0.5">Ready to withdraw</p>
            </CardContent>
          </Card>
          <Card className="rounded-xl border-0 bg-gradient-to-br from-amber-50 to-yellow-50 shadow-sm">
            <CardHeader className="pb-1 pt-4 px-4"><CardTitle className="text-xs font-medium text-amber-700 flex items-center gap-1.5"><Clock className="h-3.5 w-3.5" /> Pending</CardTitle></CardHeader>
            <CardContent className="px-4 pb-4">
              <p className="text-2xl font-extrabold text-amber-600">{fmtAbs(wallet.pending_balance)}</p>
              <p className="text-xs text-amber-500 mt-0.5">Awaiting clearance</p>
            </CardContent>
          </Card>
          <Card className="rounded-xl border-0 bg-gradient-to-br from-green-50 to-emerald-50 shadow-sm">
            <CardHeader className="pb-1 pt-4 px-4"><CardTitle className="text-xs font-medium text-green-700 flex items-center gap-1.5"><TrendingUp className="h-3.5 w-3.5" /> Total Earned</CardTitle></CardHeader>
            <CardContent className="px-4 pb-4">
              <p className="text-2xl font-extrabold text-green-600">{fmtAbs(wallet.total_earned)}</p>
              <p className="text-xs text-green-500 mt-0.5">All time</p>
            </CardContent>
          </Card>
          <Card className="rounded-xl border-0 bg-gradient-to-br from-blue-50 to-indigo-50 shadow-sm">
            <CardHeader className="pb-1 pt-4 px-4"><CardTitle className="text-xs font-medium text-blue-700 flex items-center gap-1.5"><Download className="h-3.5 w-3.5" /> Withdrawn</CardTitle></CardHeader>
            <CardContent className="px-4 pb-4">
              <p className="text-2xl font-extrabold text-blue-600">{fmtAbs(wallet.total_withdrawn)}</p>
              <p className="text-xs text-blue-500 mt-0.5">Paid out</p>
            </CardContent>
          </Card>
        </div>
      ) : null}

      {/* Transactions */}
      <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <h2 className="font-semibold text-gray-900">Transaction History</h2>
          <div className="flex items-center gap-2">
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="h-8 text-xs w-40"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="sale">Sales</SelectItem>
                <SelectItem value="withdrawal">Withdrawals</SelectItem>
                <SelectItem value="membership_fee">Membership</SelectItem>
                <SelectItem value="refund">Refunds</SelectItem>
                <SelectItem value="commission">Commission</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => qc.invalidateQueries({ queryKey: ["wallet-transactions"] })}>
              <RefreshCw className="w-3.5 h-3.5" />
            </Button>
          </div>
        </div>

        {txnLoading ? (
          <div className="space-y-2 p-4">{[1,2,3,4].map(i => <div key={i} className="h-14 bg-muted animate-pulse rounded-lg" />)}</div>
        ) : filtered.length === 0 ? (
          <div className="py-16 text-center text-gray-400">
            <Wallet className="w-10 h-10 mx-auto mb-3 opacity-30" />
            <p className="font-medium">No transactions yet</p>
            <p className="text-sm">Your earnings and fees will appear here.</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-50">
            {filtered.map((txn) => (
              <div key={txn.id} className="flex items-center justify-between px-5 py-3.5 hover:bg-gray-50 transition-colors">
                <div className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${txn.amount >= 0 ? "bg-green-100 text-green-700" : "bg-red-100 text-red-600"}`}>
                    {txn.amount >= 0 ? "+" : "−"}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-800">{txn.description ?? TYPE_LABEL[txn.type] ?? txn.type}</p>
                    <p className="text-xs text-gray-400">{new Date(txn.created_at).toLocaleString()}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className={`font-semibold text-sm ${txn.amount >= 0 ? "text-green-600" : "text-red-600"}`}>
                    {fmt(txn.amount)}
                  </p>
                  <Badge className={`text-xs border-0 ${STATUS_COLORS[txn.status] ?? "bg-gray-100 text-gray-600"}`}>{txn.status}</Badge>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Withdrawal dialog */}
      <Dialog open={withdrawOpen} onOpenChange={setWithdrawOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2"><ArrowDownCircle className="w-5 h-5 text-orange-500" /> Request Withdrawal</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-2">
            {wallet && (
              <div className="bg-orange-50 border border-orange-100 rounded-xl p-3 text-sm">
                <span className="text-gray-600">Available balance: </span>
                <span className="font-bold text-orange-600">{fmtAbs(wallet.available_balance)}</span>
              </div>
            )}
            <div className="space-y-1.5">
              <Label>Amount ({currency})</Label>
              <Input
                type="number" min="1" step="0.01"
                max={wallet?.available_balance ?? 0}
                value={amount}
                onChange={e => setAmount(e.target.value)}
                placeholder="0.00"
              />
            </div>
            <div className="space-y-1.5">
              <Label>Withdrawal Method</Label>
              <Select value={method} onValueChange={setMethod}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="bank_transfer">Bank Transfer</SelectItem>
                  <SelectItem value="paypal">PayPal</SelectItem>
                  <SelectItem value="stripe">Stripe</SelectItem>
                  <SelectItem value="crypto">Crypto</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Account Details</Label>
              <Input value={accountDetails} onChange={e => setAccountDetails(e.target.value)} placeholder="Bank account / PayPal email / wallet address" />
            </div>
            <div className="bg-gray-50 rounded-xl p-3 text-xs text-gray-500">
              Withdrawals are processed by admin within 1–3 business days. You'll be notified once approved.
            </div>
            <div className="flex gap-3">
              <Button variant="outline" className="flex-1" onClick={() => setWithdrawOpen(false)}>Cancel</Button>
              <Button
                className="flex-1 bg-orange-500 hover:bg-orange-600"
                disabled={withdraw.isPending || !amount || Number(amount) <= 0}
                onClick={() => withdraw.mutate()}
              >
                {withdraw.isPending ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Plus className="w-4 h-4 mr-1" />}
                Request Withdrawal
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
