import React from 'react';
import {
  DollarSign,
  ArrowDownCircle,
  ArrowUpCircle,
  ShoppingCart,
  TrendingUp,
  ShieldCheck,
  AlertTriangle,
  RefreshCw,
  Play,
} from 'lucide-react';
import TechnicalDetail from './TechnicalDetail';
import useSettledFundsEngine from '../hooks/useSettledFundsEngine';
import { formatCurrency } from '../utils/formatCurrency';
import { SCENARIO_INTRADAY_SELL_AMOUNT } from '../utils/constants';

const ACTION_BUTTONS = [
  { type: 'DEPOSIT', label: 'Deposit Cash', Icon: ArrowDownCircle, className: 'bg-green-50 hover:bg-green-100 text-green-700 border-green-200' },
  { type: 'WITHDRAW', label: 'Withdraw Cash', Icon: ArrowUpCircle, className: 'bg-red-50 hover:bg-red-100 text-red-700 border-red-200' },
  { type: 'BUY', label: 'Buy Stock', Icon: ShoppingCart, className: 'bg-blue-50 hover:bg-blue-100 text-blue-700 border-blue-200' },
  { type: 'SELL', label: 'Sell Stock', Icon: TrendingUp, className: 'bg-purple-50 hover:bg-purple-100 text-purple-700 border-purple-200' },
];

function CalculationCard({ title, value, children, highlighted, variant }) {
  const borderColor = variant === 'amber'
    ? 'border-amber-400 bg-amber-50'
    : highlighted
      ? 'border-blue-500 bg-blue-50'
      : 'border-slate-200 bg-white';

  return (
    <div className={`p-6 rounded-xl border-2 transition-colors ${borderColor}`}>
      <h2 className="text-sm font-bold tracking-wider text-slate-500 uppercase mb-4">{title}</h2>
      <div className="text-3xl font-bold text-slate-900 mb-4">{formatCurrency(value)}</div>
      <div className="space-y-2 text-sm text-slate-600">{children}</div>
    </div>
  );
}

function LineItem({ label, value, color }) {
  const colorClass = color === 'green' ? 'text-green-600' : color === 'red' ? 'text-red-600' : color === 'muted' ? 'text-slate-400' : '';
  return (
    <div className={`flex justify-between ${colorClass}`}>
      <span>{label}</span>
      <span>{formatCurrency(value)}</span>
    </div>
  );
}

function LedgerInsight({ baseCalc, cashBp }) {
  if (baseCalc === cashBp) {
    return (
      <>
        <ShieldCheck className="text-green-400 shrink-0 mt-0.5" size={16} />
        <span className="text-slate-300">
          Ledgers are synced. No intraday trades are skewing the balance.
        </span>
      </>
    );
  }
  if (baseCalc < cashBp) {
    return (
      <>
        <ShieldCheck className="text-blue-400 shrink-0 mt-0.5" size={16} />
        <span className="text-slate-300">
          Base Calculation is lower. This correctly blocks the user from withdrawing
          unsettled funds from stock they sold today.
        </span>
      </>
    );
  }
  return (
    <>
      <AlertTriangle className="text-yellow-400 shrink-0 mt-0.5" size={16} />
      <span className="text-slate-300">
        Cash BP is lower. This successfully prevented a Double-Spend after the user
        bought stock today.
      </span>
    </>
  );
}

export default function SettledFundsEngine({ accountType, startingBalance }) {
  const {
    values,
    amountInput,
    setAmountInput,
    validationError,
    clearError,
    handleAction,
    resetSimulation,
    loadScenarioDoubleSpend,
    loadScenarioIntradaySell,
  } = useSettledFundsEngine(startingBalance, accountType);

  const {
    sodTdBalance, deposits, withdrawals, buys, sells,
    baseCalc, cashBp, availableToWithdraw,
    settledCash, unsettledCash, availWithoutInterest, isMargin,
    availableToTransferToday, cashBalance,
  } = values;

  const gridClass = isMargin
    ? 'grid grid-cols-1 lg:grid-cols-4 gap-6'
    : 'grid grid-cols-1 lg:grid-cols-3 gap-6';

  return (
    <div className="space-y-6">
      {/* Calculation Cards */}
      <div className={gridClass}>
        <CalculationCard
          title="1. Base Calculation"
          value={baseCalc}
          highlighted={baseCalc === availableToWithdraw}
        >
          <LineItem label="BPS SOD T/D:" value={sodTdBalance} />
          <LineItem label="+ Deposits:" value={deposits} color="green" />
          <div className="border-b border-slate-200 pb-2">
            <LineItem label="- Withdrawals:" value={withdrawals} color="red" />
          </div>
          <div className="pt-2 text-xs italic text-slate-500">
            Ignores today&apos;s trading activity. Pure cash movement.
          </div>
        </CalculationCard>

        <CalculationCard
          title="2. Real-Time Cash BP"
          value={cashBp}
          highlighted={cashBp === availableToWithdraw}
        >
          <LineItem label="Base Calc:" value={baseCalc} />
          <LineItem label="- Stock Buys:" value={buys} color="red" />
          <div className="border-b border-slate-200 pb-2">
            <LineItem label="+ Stock Sells:" value={sells} color="green" />
          </div>
          <div className="pt-2 text-xs italic text-slate-500">
            Maintained by the trading system. Updates on execution.
          </div>
        </CalculationCard>

        {isMargin && (
          <CalculationCard title="3. Avail. without Interest" value={availWithoutInterest} variant="amber">
            <LineItem label="Settled Cash:" value={settledCash} />
            <div className="border-b border-slate-200 pb-2">
              <LineItem label="Unsettled (excluded):" value={unsettledCash} color="muted" />
            </div>
            <div className="pt-2 text-xs italic text-slate-500">
              Margin only. Fully settled cash that can transfer without interest charges.
            </div>
          </CalculationCard>
        )}

        {/* Available to Transfer */}
        <div className="p-6 rounded-xl bg-slate-900 text-white shadow-lg flex flex-col justify-center relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-10">
            <DollarSign size={120} />
          </div>
          <h2 className="text-sm font-bold tracking-wider text-slate-400 uppercase mb-2 relative z-10">
            Available to Transfer
          </h2>
          <div className="text-4xl font-bold text-white mb-2 relative z-10">
            {formatCurrency(availableToWithdraw)}
          </div>
          <div className="text-sm text-blue-300 font-mono bg-slate-800/50 p-2 rounded relative z-10 mb-4">
            MIN(Base Calc, Cash BP)
          </div>
          <div className="relative z-10 text-sm bg-slate-800 p-3 rounded border border-slate-700 flex items-start gap-2">
            <LedgerInsight baseCalc={baseCalc} cashBp={cashBp} />
          </div>
        </div>
      </div>

      {/* Controls & Scenarios */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <h3 className="text-lg font-bold text-slate-800 mb-4">Simulate Account Activity</h3>

          <div className="flex gap-4 mb-2">
            <div className="relative flex-1">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <DollarSign className="h-5 w-5 text-slate-400" />
              </div>
              <input
                type="number"
                value={amountInput}
                onChange={(e) => { setAmountInput(e.target.value); clearError(); }}
                className="block w-full pl-10 pr-3 py-3 border border-slate-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 text-lg"
                placeholder="Enter amount..."
              />
            </div>
          </div>

          {validationError && (
            <p className="text-sm text-red-600 mb-4 flex items-center gap-1.5">
              <AlertTriangle size={14} className="shrink-0" />
              {validationError}
            </p>
          )}

          <div className={`grid grid-cols-2 md:grid-cols-4 gap-3 ${!validationError ? 'mt-4' : ''}`}>
            {ACTION_BUTTONS.map(({ type, label, Icon, className }) => (
              <button
                key={type}
                onClick={() => handleAction(type)}
                className={`flex flex-col items-center justify-center p-3 rounded-lg border transition-colors ${className}`}
              >
                <Icon className="mb-1" size={20} />
                <span className="text-sm font-medium">{label}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="bg-slate-800 text-white p-6 rounded-xl shadow-sm border border-slate-700">
          <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
            <Play size={18} className="text-blue-400" /> Test Scenarios
          </h3>
          <div className="space-y-3">
            <button
              onClick={loadScenarioDoubleSpend}
              className="w-full text-left p-3 rounded-lg bg-slate-700 hover:bg-slate-600 transition-colors border border-slate-600 group"
            >
              <div className="font-semibold text-blue-300 group-hover:text-blue-200">
                The &quot;Double-Spend&quot;
              </div>
              <div className="text-xs text-slate-400 mt-1">
                Client buys ${startingBalance.toLocaleString()} of stock, then tries to withdraw.
              </div>
            </button>
            <button
              onClick={loadScenarioIntradaySell}
              className="w-full text-left p-3 rounded-lg bg-slate-700 hover:bg-slate-600 transition-colors border border-slate-600 group"
            >
              <div className="font-semibold text-purple-300 group-hover:text-purple-200">
                The &quot;Unsettled Sell&quot;
              </div>
              <div className="text-xs text-slate-400 mt-1">
                Client sells ${SCENARIO_INTRADAY_SELL_AMOUNT.toLocaleString()} of stock and tries to withdraw the cash instantly.
              </div>
            </button>
            <button
              onClick={resetSimulation}
              className="w-full text-left p-3 rounded-lg bg-slate-600 hover:bg-slate-500 transition-colors border border-slate-500 group"
            >
              <div className="font-semibold text-slate-200 flex items-center gap-2">
                <RefreshCw size={14} /> Reset Simulation
              </div>
            </button>
          </div>
        </div>
      </div>

      <TechnicalDetail
        accountType={accountType}
        values={{
          availableToTransfer: availableToWithdraw,
          availableToTransferToday,
          availWithoutInterest,
          cashBalance,
          unsettledCash,
        }}
      />
    </div>
  );
}
