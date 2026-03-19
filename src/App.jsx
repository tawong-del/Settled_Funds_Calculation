import { useState } from 'react';
import { ShieldCheck, ArrowLeftRight, DollarSign, Info } from 'lucide-react';
import SettledFundsEngine from './components/SettledFundsEngine';
import TransferPreCheck from './components/TransferPreCheck';

const TABS = [
  { id: 'engine', label: 'Settled Funds Engine', icon: ShieldCheck },
  { id: 'precheck', label: 'Transfer Pre-Check', icon: ArrowLeftRight },
];

const ACCOUNT_TYPES = [
  { value: 'CASH', label: 'Cash' },
  { value: 'MARGIN', label: 'Margin' },
  { value: 'TFSA', label: 'TFSA' },
];

const KNOWN_SIMPLIFICATIONS = [
  {
    title: 'FX spread not modeled',
    detail: 'Real available balance would be slightly lower on cross-currency conversions (brokerages charge 1\u20132.5%).',
  },
  {
    title: 'FX settlement lag not modeled',
    detail: 'Auto-FX conversion adds its own T+1 settlement dependency on top of trade settlement.',
  },
  {
    title: 'Combined currency view uses 1:1 placeholder rate',
    detail: 'No live CAD/USD exchange rate is applied. TFSA & Cash accounts use combined thresholds per spec.',
  },
];

export default function App() {
  const [activeTab, setActiveTab] = useState('engine');
  const [accountType, setAccountType] = useState('CASH');
  const [startingBalance, setStartingBalance] = useState(50000);
  const [balanceInput, setBalanceInput] = useState('50000');

  const handleBalanceChange = (e) => {
    setBalanceInput(e.target.value);
    const val = parseFloat(e.target.value);
    if (!isNaN(val) && val >= 0) setStartingBalance(val);
  };

  return (
    <div className="min-h-screen bg-slate-50 p-6 font-sans text-slate-800">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header + Account Config */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
                <ShieldCheck className="text-blue-600" />
                Real-Time Settled Cash (CAW) Engine
              </h1>
              <p className="text-slate-500 mt-1">
                Dual-audience POC: interactive outcomes for stakeholders, technical detail for engineers.
              </p>
            </div>

            <div className="flex items-center gap-3 bg-slate-50 p-3 rounded-lg border border-slate-200">
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-0.5">Account Type</label>
                <select
                  value={accountType}
                  onChange={(e) => setAccountType(e.target.value)}
                  className="py-1.5 px-2 border border-slate-300 rounded-md text-sm focus:ring-blue-500 focus:border-blue-500"
                >
                  {ACCOUNT_TYPES.map((t) => (
                    <option key={t.value} value={t.value}>{t.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-0.5">Starting Balance</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-2 flex items-center pointer-events-none">
                    <DollarSign className="h-3.5 w-3.5 text-slate-400" />
                  </div>
                  <input
                    type="number"
                    value={balanceInput}
                    onChange={handleBalanceChange}
                    className="w-32 pl-7 pr-2 py-1.5 border border-slate-300 rounded-md text-sm focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="flex gap-1 mt-5 border-t border-slate-100 pt-4">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  <Icon size={16} />
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {activeTab === 'engine' && (
          <SettledFundsEngine accountType={accountType} startingBalance={startingBalance} />
        )}
        {activeTab === 'precheck' && (
          <TransferPreCheck accountType={accountType} startingBalance={startingBalance} />
        )}

        {/* Known Simplifications Footer */}
        <div className="bg-slate-100 border border-slate-200 rounded-xl p-4">
          <div className="flex items-start gap-2">
            <Info size={16} className="text-slate-400 shrink-0 mt-0.5" />
            <div>
              <h4 className="text-xs font-bold tracking-wider text-slate-500 uppercase mb-1.5">
                Known Simplifications (POC)
              </h4>
              <ul className="text-xs text-slate-500 space-y-1">
                {KNOWN_SIMPLIFICATIONS.map((item) => (
                  <li key={item.title}>
                    <strong>{item.title}</strong> &mdash; {item.detail}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
