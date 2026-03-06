import React, { useState } from 'react';
import { 
  DollarSign, 
  ArrowDownCircle, 
  ArrowUpCircle, 
  ShoppingCart, 
  TrendingUp,
  ShieldCheck,
  AlertTriangle,
  RefreshCw,
  Play
} from 'lucide-react';

const formatCurrency = (value) => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(value);
};

export default function App() {
  const [sodTdBalance, setSodTdBalance] = useState(50000);
  const [deposits, setDeposits] = useState(0);
  const [withdrawals, setWithdrawals] = useState(0);
  const [buys, setBuys] = useState(0);
  const [sells, setSells] = useState(0);
  const [amountInput, setAmountInput] = useState('');

  const baseCalc = sodTdBalance + deposits - withdrawals;
  const cashBp = sodTdBalance + deposits - withdrawals - buys + sells;
  const availableToWithdraw = Math.min(baseCalc, cashBp);

  const handleAction = (type) => {
    const val = parseFloat(amountInput);
    if (isNaN(val) || val <= 0) return;

    if (type === 'DEPOSIT') setDeposits(prev => prev + val);
    if (type === 'WITHDRAW') {
      if (val > availableToWithdraw) {
        alert("Insufficient Available Funds for this withdrawal.");
        return;
      }
      setWithdrawals(prev => prev + val);
    }
    if (type === 'BUY') {
        if (val > cashBp) {
            alert("Insufficient Buying Power for this trade.");
            return;
        }
        setBuys(prev => prev + val);
    }
    if (type === 'SELL') setSells(prev => prev + val);
    
    setAmountInput('');
  };

  const resetSimulation = () => {
    setSodTdBalance(50000);
    setDeposits(0);
    setWithdrawals(0);
    setBuys(0);
    setSells(0);
    setAmountInput('');
  };

  const loadScenarioDoubleSpend = () => {
    resetSimulation();
    setTimeout(() => {
      setBuys(50000);
    }, 100);
  };

  const loadScenarioIntradaySell = () => {
    resetSimulation();
    setTimeout(() => {
      setSells(20000);
    }, 100);
  };

  return (
    <div className="min-h-screen bg-slate-50 p-6 font-sans text-slate-800">
      <div className="max-w-6xl mx-auto space-y-6">
        
        {/* Header */}
        <div className="flex justify-between items-center bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
              <ShieldCheck className="text-blue-600" />
              Real-Time Settled Cash (CAW) Engine
            </h1>
            <p className="text-slate-500 mt-1">
              Simulating the <code>MIN(Base Formula, Cash Buying Power)</code> risk logic.
            </p>
          </div>
          <button 
            onClick={resetSimulation}
            className="flex items-center gap-2 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition-colors font-medium"
          >
            <RefreshCw size={16} /> Reset
          </button>
        </div>

        {/* Top Widgets: The Math Visualizer */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Bucket 1: Base Calc */}
          <div className={`p-6 rounded-xl border-2 transition-colors ${baseCalc === availableToWithdraw ? 'border-blue-500 bg-blue-50' : 'border-slate-200 bg-white'}`}>
            <h2 className="text-sm font-bold tracking-wider text-slate-500 uppercase mb-4">1. Base Calculation</h2>
            <div className="text-3xl font-bold text-slate-900 mb-4">{formatCurrency(baseCalc)}</div>
            <div className="space-y-2 text-sm text-slate-600">
              <div className="flex justify-between"><span>BPS SOD T/D:</span> <span>{formatCurrency(sodTdBalance)}</span></div>
              <div className="flex justify-between text-green-600"><span>+ Deposits:</span> <span>{formatCurrency(deposits)}</span></div>
              <div className="flex justify-between text-red-600 border-b border-slate-200 pb-2"><span>- Withdrawals:</span> <span>{formatCurrency(withdrawals)}</span></div>
              <div className="pt-2 text-xs italic text-slate-500">
                Ignores today&apos;s trading activity. Pure cash movement.
              </div>
            </div>
          </div>

          {/* Bucket 2: Buying Power */}
          <div className={`p-6 rounded-xl border-2 transition-colors ${cashBp === availableToWithdraw ? 'border-blue-500 bg-blue-50' : 'border-slate-200 bg-white'}`}>
            <h2 className="text-sm font-bold tracking-wider text-slate-500 uppercase mb-4">2. Real-Time Cash BP</h2>
            <div className="text-3xl font-bold text-slate-900 mb-4">{formatCurrency(cashBp)}</div>
            <div className="space-y-2 text-sm text-slate-600">
              <div className="flex justify-between"><span>Base Calc:</span> <span>{formatCurrency(baseCalc)}</span></div>
              <div className="flex justify-between text-red-600"><span>- Stock Buys:</span> <span>{formatCurrency(buys)}</span></div>
              <div className="flex justify-between text-green-600 border-b border-slate-200 pb-2"><span>+ Stock Sells:</span> <span>{formatCurrency(sells)}</span></div>
              <div className="pt-2 text-xs italic text-slate-500">
                Maintained by the trading system. Updates on execution.
              </div>
            </div>
          </div>

          {/* Result: The MIN Logic */}
          <div className="p-6 rounded-xl bg-slate-900 text-white shadow-lg flex flex-col justify-center relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-10">
              <DollarSign size={120} />
            </div>
            <h2 className="text-sm font-bold tracking-wider text-slate-400 uppercase mb-2 relative z-10">Available to Withdraw</h2>
            <div className="text-4xl font-bold text-white mb-2 relative z-10">{formatCurrency(availableToWithdraw)}</div>
            <div className="text-sm text-blue-300 font-mono bg-slate-800/50 p-2 rounded relative z-10 mb-4">
              MIN(Base Calc, Cash BP)
            </div>
            
            <div className="relative z-10 text-sm bg-slate-800 p-3 rounded border border-slate-700 flex items-start gap-2">
              {baseCalc === cashBp ? (
                <><ShieldCheck className="text-green-400 shrink-0 mt-0.5" size={16} /> <span className="text-slate-300">Ledgers are synced. No intraday trades are skewing the balance.</span></>
              ) : baseCalc < cashBp ? (
                <><ShieldCheck className="text-blue-400 shrink-0 mt-0.5" size={16} /> <span className="text-slate-300">Base Calculation is lower. This correctly blocks the user from withdrawing unsettled funds from stock they sold today.</span></>
              ) : (
                <><AlertTriangle className="text-yellow-400 shrink-0 mt-0.5" size={16} /> <span className="text-slate-300">Cash BP is lower. This successfully prevented a Double-Spend after the user bought stock today.</span></>
              )}
            </div>
          </div>

        </div>

        {/* Bottom Section: Controls & Scenarios */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          {/* Form Actions */}
          <div className="md:col-span-2 bg-white p-6 rounded-xl shadow-sm border border-slate-200">
            <h3 className="text-lg font-bold text-slate-800 mb-4">Simulate Account Activity</h3>
            
            <div className="flex gap-4 mb-6">
              <div className="relative flex-1">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <DollarSign className="h-5 w-5 text-slate-400" />
                </div>
                <input
                  type="number"
                  value={amountInput}
                  onChange={(e) => setAmountInput(e.target.value)}
                  className="block w-full pl-10 pr-3 py-3 border border-slate-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 text-lg"
                  placeholder="Enter amount..."
                />
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <button onClick={() => handleAction('DEPOSIT')} className="flex flex-col items-center justify-center p-3 bg-green-50 hover:bg-green-100 text-green-700 rounded-lg border border-green-200 transition-colors">
                <ArrowDownCircle className="mb-1" size={20} />
                <span className="text-sm font-medium">Deposit Cash</span>
              </button>
              <button onClick={() => handleAction('WITHDRAW')} className="flex flex-col items-center justify-center p-3 bg-red-50 hover:bg-red-100 text-red-700 rounded-lg border border-red-200 transition-colors">
                <ArrowUpCircle className="mb-1" size={20} />
                <span className="text-sm font-medium">Withdraw Cash</span>
              </button>
              <button onClick={() => handleAction('BUY')} className="flex flex-col items-center justify-center p-3 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-lg border border-blue-200 transition-colors">
                <ShoppingCart className="mb-1" size={20} />
                <span className="text-sm font-medium">Buy Stock</span>
              </button>
              <button onClick={() => handleAction('SELL')} className="flex flex-col items-center justify-center p-3 bg-purple-50 hover:bg-purple-100 text-purple-700 rounded-lg border border-purple-200 transition-colors">
                <TrendingUp className="mb-1" size={20} />
                <span className="text-sm font-medium">Sell Stock</span>
              </button>
            </div>
          </div>

          {/* Preset Scenarios */}
          <div className="bg-slate-800 text-white p-6 rounded-xl shadow-sm border border-slate-700">
            <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
              <Play size={18} className="text-blue-400" /> Test Scenarios
            </h3>
            <div className="space-y-3">
              <button 
                onClick={loadScenarioDoubleSpend}
                className="w-full text-left p-3 rounded-lg bg-slate-700 hover:bg-slate-600 transition-colors border border-slate-600 group"
              >
                <div className="font-semibold text-blue-300 group-hover:text-blue-200">The &quot;Double-Spend&quot;</div>
                <div className="text-xs text-slate-400 mt-1">Client buys $50k of stock, then tries to withdraw $50k.</div>
              </button>

              <button 
                onClick={loadScenarioIntradaySell}
                className="w-full text-left p-3 rounded-lg bg-slate-700 hover:bg-slate-600 transition-colors border border-slate-600 group"
              >
                <div className="font-semibold text-purple-300 group-hover:text-purple-200">The &quot;Unsettled Sell&quot;</div>
                <div className="text-xs text-slate-400 mt-1">Client sells $20k of stock and tries to withdraw the cash instantly.</div>
              </button>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
