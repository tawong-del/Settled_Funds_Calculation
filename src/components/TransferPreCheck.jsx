import React, { useState, useMemo } from 'react';
import { CheckCircle2, XCircle, DollarSign } from 'lucide-react';
import { SOURCE_ACCOUNT_TYPES, DEST_ACCOUNT_TYPES, evaluateConditions } from '../data/blockingConditions';
import TechnicalDetail from './TechnicalDetail';
import { TRANSFER_AMOUNT_THRESHOLD, CAD_BP_THRESHOLD } from '../utils/constants';

export default function TransferPreCheck({ accountType, startingBalance }) {
  const [transferAmount, setTransferAmount] = useState('');
  const [sourceKey, setSourceKey] = useState('CASH');
  const [destKey, setDestKey] = useState('TFSA');
  const [agentInitiated, setAgentInitiated] = useState(false);
  const [hasPendingTasks, setHasPendingTasks] = useState(false);
  const [crossUser, setCrossUser] = useState(false);
  const [overrideCadBp, setOverrideCadBp] = useState('');
  const [singleCurrencyAvailable, setSingleCurrencyAvailable] = useState('');

  const amount = parseFloat(transferAmount) || 0;
  const cadBp = overrideCadBp !== '' ? parseFloat(overrideCadBp) : startingBalance;
  const singleCurrAvail = singleCurrencyAvailable !== '' ? parseFloat(singleCurrencyAvailable) : startingBalance;

  const context = useMemo(() => ({
    transferAmount: amount,
    cashBalance: startingBalance,
    buyingPower: startingBalance,
    combinedCadBp: cadBp,
    singleCurrencyAvailable: singleCurrAvail,
    sourceAccount: SOURCE_ACCOUNT_TYPES[sourceKey],
    destAccount: DEST_ACCOUNT_TYPES[destKey],
    agentInitiated,
    hasPendingTasks,
    crossUser,
  }), [amount, startingBalance, cadBp, singleCurrAvail, sourceKey, destKey, agentInitiated, hasPendingTasks, crossUser]);

  const results = useMemo(() => evaluateConditions(context), [context]);
  const blockedCount = results.filter((r) => r.blocked).length;
  const isAutoApproved = blockedCount === 0;

  const categories = useMemo(() => {
    const map = new Map();
    results.forEach((r) => {
      if (!map.has(r.category)) map.set(r.category, []);
      map.get(r.category).push(r);
    });
    return Array.from(map.entries());
  }, [results]);

  return (
    <div className="space-y-6">
      <VerdictBanner isAutoApproved={isAutoApproved} blockedCount={blockedCount} />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <TransferForm
          transferAmount={transferAmount}
          setTransferAmount={setTransferAmount}
          amount={amount}
          sourceKey={sourceKey}
          setSourceKey={setSourceKey}
          destKey={destKey}
          setDestKey={setDestKey}
          overrideCadBp={overrideCadBp}
          setOverrideCadBp={setOverrideCadBp}
          cadBp={cadBp}
          singleCurrencyAvailable={singleCurrencyAvailable}
          setSingleCurrencyAvailable={setSingleCurrencyAvailable}
          singleCurrAvail={singleCurrAvail}
          startingBalance={startingBalance}
          agentInitiated={agentInitiated}
          setAgentInitiated={setAgentInitiated}
          hasPendingTasks={hasPendingTasks}
          setHasPendingTasks={setHasPendingTasks}
          crossUser={crossUser}
          setCrossUser={setCrossUser}
        />

        <ConditionsChecklist
          categories={categories}
          results={results}
          blockedCount={blockedCount}
        />
      </div>

      <TechnicalDetail conditionResults={results} />
    </div>
  );
}

function VerdictBanner({ isAutoApproved, blockedCount }) {
  return (
    <div
      className={`p-6 rounded-xl shadow-sm border-2 flex items-center gap-4 ${
        isAutoApproved
          ? 'bg-green-50 border-green-400 text-green-800'
          : 'bg-red-50 border-red-400 text-red-800'
      }`}
    >
      {isAutoApproved ? (
        <CheckCircle2 size={32} className="text-green-500 shrink-0" />
      ) : (
        <XCircle size={32} className="text-red-500 shrink-0" />
      )}
      <div>
        <div className="text-xl font-bold">
          {isAutoApproved ? 'Auto-Approved' : 'Manual Review Required'}
        </div>
        <div className="text-sm mt-0.5">
          {isAutoApproved
            ? 'All 16 conditions passed. This transfer would be auto-approved.'
            : `${blockedCount} blocking condition${blockedCount > 1 ? 's' : ''} triggered. This transfer requires manual review.`}
        </div>
      </div>
    </div>
  );
}

function TransferForm({
  transferAmount, setTransferAmount, amount,
  sourceKey, setSourceKey, destKey, setDestKey,
  overrideCadBp, setOverrideCadBp, cadBp,
  singleCurrencyAvailable, setSingleCurrencyAvailable, singleCurrAvail,
  startingBalance,
  agentInitiated, setAgentInitiated,
  hasPendingTasks, setHasPendingTasks,
  crossUser, setCrossUser,
}) {
  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
      <h3 className="text-lg font-bold text-slate-800 mb-4">Transfer Setup</h3>
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-slate-600 mb-1">Transfer Amount</label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <DollarSign className="h-4 w-4 text-slate-400" />
            </div>
            <input
              type="number"
              value={transferAmount}
              onChange={(e) => setTransferAmount(e.target.value)}
              className="block w-full pl-9 pr-3 py-2 border border-slate-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 text-sm"
              placeholder="0.00"
            />
          </div>
          {amount > TRANSFER_AMOUNT_THRESHOLD && (
            <p className="text-xs text-red-600 mt-1">
              Exceeds ${TRANSFER_AMOUNT_THRESHOLD.toLocaleString()} threshold
            </p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-600 mb-1">Source Account</label>
          <select
            value={sourceKey}
            onChange={(e) => setSourceKey(e.target.value)}
            className="block w-full py-2 px-3 border border-slate-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 text-sm"
          >
            {Object.entries(SOURCE_ACCOUNT_TYPES).map(([key, acct]) => (
              <option key={key} value={key}>{acct.label}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-600 mb-1">Destination Account</label>
          <select
            value={destKey}
            onChange={(e) => setDestKey(e.target.value)}
            className="block w-full py-2 px-3 border border-slate-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 text-sm"
          >
            {Object.entries(DEST_ACCOUNT_TYPES).map(([key, acct]) => (
              <option key={key} value={key}>{acct.label}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-600 mb-1">
            Combined CAD Buying Power
            <span className="ml-1 text-slate-400 font-normal">(override)</span>
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <DollarSign className="h-4 w-4 text-slate-400" />
            </div>
            <input
              type="number"
              value={overrideCadBp}
              onChange={(e) => setOverrideCadBp(e.target.value)}
              className="block w-full pl-9 pr-3 py-2 border border-slate-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 text-sm"
              placeholder={`${startingBalance} (from starting balance)`}
            />
          </div>
          {cadBp < CAD_BP_THRESHOLD && (
            <p className="text-xs text-red-600 mt-1">
              Below ${CAD_BP_THRESHOLD} CAD threshold
            </p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-600 mb-1">
            Single Currency Available Funds
            <span className="ml-1 text-slate-400 font-normal">(in transfer currency)</span>
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <DollarSign className="h-4 w-4 text-slate-400" />
            </div>
            <input
              type="number"
              value={singleCurrencyAvailable}
              onChange={(e) => setSingleCurrencyAvailable(e.target.value)}
              className="block w-full pl-9 pr-3 py-2 border border-slate-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 text-sm"
              placeholder={`${startingBalance} (from starting balance)`}
            />
          </div>
          {amount > 0 && amount > singleCurrAvail && (
            <p className="text-xs text-red-600 mt-1">
              Transfer exceeds single currency available funds
            </p>
          )}
        </div>

        <div className="space-y-3 pt-2 border-t border-slate-100">
          <ToggleField label="Agent-initiated (not self-service)" checked={agentInitiated} onChange={setAgentInitiated} />
          <ToggleField label="Account has pending tasks" checked={hasPendingTasks} onChange={setHasPendingTasks} />
          <ToggleField label="Cross-user transfer" checked={crossUser} onChange={setCrossUser} />
        </div>
      </div>
    </div>
  );
}

function ToggleField({ label, checked, onChange }) {
  return (
    <label className="flex items-center gap-2 cursor-pointer">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
      />
      <span className="text-sm text-slate-700">{label}</span>
    </label>
  );
}

function ConditionsChecklist({ categories, results, blockedCount }) {
  return (
    <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-sm border border-slate-200">
      <h3 className="text-lg font-bold text-slate-800 mb-4">
        Auto-Approval Conditions
        <span className="ml-2 text-sm font-normal text-slate-500">
          ({results.length - blockedCount}/{results.length} passed)
        </span>
      </h3>

      <div className="space-y-5">
        {categories.map(([category, conditions]) => {
          const catBlocked = conditions.some((c) => c.blocked);
          return (
            <div key={category}>
              <h4
                className={`text-xs font-bold tracking-wider uppercase mb-2 ${
                  catBlocked ? 'text-red-600' : 'text-slate-400'
                }`}
              >
                {category}
              </h4>
              <div className="space-y-1.5">
                {conditions.map((c) => (
                  <div
                    key={c.id}
                    className={`flex items-start gap-2.5 p-2.5 rounded-lg text-sm transition-colors ${
                      c.blocked ? 'bg-red-50 text-red-800' : 'bg-slate-50 text-slate-600'
                    }`}
                  >
                    {c.blocked ? (
                      <XCircle size={16} className="text-red-500 shrink-0 mt-0.5" />
                    ) : (
                      <CheckCircle2 size={16} className="text-green-500 shrink-0 mt-0.5" />
                    )}
                    <span>{c.label}</span>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
