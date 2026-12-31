import { useMemo, useState } from 'react';
import { ArrowDownLeft, ArrowUpRight, Plus, Trash2 } from 'lucide-react';
import { WalletTx } from '../../types/emulator';

interface Props {
  dark: boolean;
  transactions: WalletTx[];
  onChange: (txs: WalletTx[]) => void;
}

export function WalletApp({ dark, transactions, onChange }: Props) {
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [type, setType] = useState<'in' | 'out'>('out');
  const [category, setCategory] = useState<WalletTx['category']>('Food');

  const surface = dark ? 'bg-[#0F141B] text-slate-100' : 'bg-[#F8FAFC] text-slate-900';
  const card = dark ? 'bg-[#18202B] border-slate-800' : 'bg-white border-slate-200/80';
  const muted = dark ? 'text-slate-400' : 'text-slate-500';

  const summary = useMemo(() => {
    const income = transactions.filter((t) => t.type === 'in').reduce((s, t) => s + t.amount, 0);
    const expense = transactions.filter((t) => t.type === 'out').reduce((s, t) => s + t.amount, 0);
    return { income, expense, balance: income - expense };
  }, [transactions]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number(amount);
    if (!title.trim() || !Number.isFinite(num) || num <= 0) return;
    const tx: WalletTx = {
      id: `tx-${Date.now()}`,
      title: title.trim(),
      category,
      amount: Math.round(num),
      type,
      createdAt: `Today, ${new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}`,
    };
    onChange([tx, ...transactions]);
    setTitle('');
    setAmount('');
    setShowForm(false);
  };

  const fmt = (n: number) => `TZS ${n.toLocaleString('en-US')}`;

  return (
    <div className={`h-full flex flex-col p-4 overflow-y-auto phone-scroll ${surface}`}>
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-lg font-semibold">Wallet</h2>
        <button
          onClick={() => setShowForm((v) => !v)}
          className="px-3 py-1.5 rounded-xl bg-[#0F766E] text-white text-xs font-medium flex items-center gap-1"
        >
          <Plus className="w-3.5 h-3.5" />
          Add
        </button>
      </div>

      <div className="rounded-2xl bg-[#0F766E] text-white p-4 mb-3">
        <div className="text-xs text-teal-100">Current Balance</div>
        <div className="text-2xl font-mono font-semibold tabular-nums mt-0.5">{fmt(summary.balance)}</div>
        <div className="grid grid-cols-2 gap-3 mt-4 pt-3 border-t border-white/15 text-xs">
          <div>
            <div className="text-teal-100/80">Income</div>
            <div className="font-mono font-semibold tabular-nums mt-0.5">{fmt(summary.income)}</div>
          </div>
          <div>
            <div className="text-teal-100/80">Expenses</div>
            <div className="font-mono font-semibold tabular-nums mt-0.5">{fmt(summary.expense)}</div>
          </div>
        </div>
      </div>

      {showForm && (
        <form onSubmit={submit} className={`rounded-2xl border p-3 mb-3 space-y-2.5 ${card}`}>
          <div className="grid grid-cols-2 gap-1.5 p-1 rounded-lg bg-slate-200/60 dark:bg-slate-800">
            <button
              type="button"
              onClick={() => setType('out')}
              className={`py-1.5 text-xs font-medium rounded-md ${type === 'out' ? 'bg-white dark:bg-[#0F141B] text-red-600' : muted}`}
            >
              Expense
            </button>
            <button
              type="button"
              onClick={() => setType('in')}
              className={`py-1.5 text-xs font-medium rounded-md ${type === 'in' ? 'bg-white dark:bg-[#0F141B] text-emerald-600' : muted}`}
            >
              Income
            </button>
          </div>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Description (e.g. Lunch)"
            className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent outline-none"
          />
          <div className="grid grid-cols-2 gap-2">
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="Amount (TZS)"
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent outline-none font-mono"
            />
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as WalletTx['category'])}
              className="w-full px-2 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent outline-none"
            >
              <option value="Food">Food</option>
              <option value="Transport">Transport</option>
              <option value="Bills">Bills</option>
              <option value="Income">Income</option>
              <option value="Savings">Savings</option>
              <option value="Other">Other</option>
            </select>
          </div>
          <button type="submit" className="w-full py-2 rounded-lg bg-[#0F766E] text-white text-xs font-semibold">
            Save Entry
          </button>
        </form>
      )}

      <div className={`text-xs font-medium mb-2 ${muted}`}>Recent Transactions</div>
      <div className={`rounded-2xl border divide-y divide-slate-200/60 dark:divide-slate-800 ${card}`}>
        {transactions.map((t) => (
          <div key={t.id} className="flex items-center gap-2.5 px-3 py-2.5">
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                t.type === 'in' ? 'bg-emerald-500/15 text-emerald-600' : 'bg-red-500/15 text-red-600'
              }`}
            >
              {t.type === 'in' ? <ArrowDownLeft className="w-4 h-4" /> : <ArrowUpRight className="w-4 h-4" />}
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-xs font-medium truncate">{t.title}</div>
              <div className={`text-[11px] truncate ${muted}`}>
                {t.category} · {t.createdAt}
              </div>
            </div>
            <div className="text-right shrink-0">
              <div className={`text-xs font-mono font-semibold tabular-nums ${t.type === 'in' ? 'text-emerald-600' : ''}`}>
                {t.type === 'in' ? '+' : '−'}
                {t.amount.toLocaleString('en-US')}
              </div>
            </div>
            <button
              onClick={() => onChange(transactions.filter((x) => x.id !== t.id))}
              className={`p-1 rounded hover:text-red-500 ${muted}`}
              aria-label="Delete transaction"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
