import React, { useState } from 'react';
import { ChevronDown, ChevronRight, Eye, EyeOff, Code2 } from 'lucide-react';
import { formatCurrency } from '../utils/formatCurrency';
import { DATA_POINTS } from '../data/dataPoints';

export default function TechnicalDetail({ accountType, values, conditionResults }) {
  const [open, setOpen] = useState(false);

  const showDataPoints = values !== undefined;
  const showConditions = conditionResults !== undefined;

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between p-4 hover:bg-slate-50 transition-colors"
      >
        <div className="flex items-center gap-2 text-sm font-bold tracking-wider text-slate-500 uppercase">
          <Code2 size={16} />
          Technical Detail (Engineer View)
        </div>
        {open
          ? <ChevronDown size={18} className="text-slate-400" />
          : <ChevronRight size={18} className="text-slate-400" />}
      </button>

      {open && (
        <div className="border-t border-slate-200 p-6 space-y-6">
          {showDataPoints && (
            <DataPointsTable accountType={accountType} values={values} />
          )}
          {showConditions && (
            <ConditionsTable conditionResults={conditionResults} />
          )}
        </div>
      )}
    </div>
  );
}

function DataPointsTable({ accountType, values }) {
  const filteredPoints = DATA_POINTS.filter((dp) => dp.accountTypes.includes(accountType));

  return (
    <div>
      <h4 className="text-sm font-semibold text-slate-700 mb-3">Data Points</h4>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-200 text-left">
              <th className="pb-2 pr-4 text-slate-500 font-medium">Field</th>
              <th className="pb-2 pr-4 text-slate-500 font-medium">Value</th>
              <th className="pb-2 pr-4 text-slate-500 font-medium">Visibility</th>
              <th className="pb-2 pr-4 text-slate-500 font-medium">Formula</th>
              <th className="pb-2 text-slate-500 font-medium">Applies To</th>
            </tr>
          </thead>
          <tbody>
            {filteredPoints.map((dp) => (
              <tr key={dp.key} className="border-b border-slate-100">
                <td className="py-2.5 pr-4 font-medium text-slate-800">{dp.label}</td>
                <td className="py-2.5 pr-4 font-mono text-slate-900">
                  {formatCurrency(values[dp.key] ?? 0)}
                </td>
                <td className="py-2.5 pr-4">
                  {dp.visible ? (
                    <span className="inline-flex items-center gap-1 text-green-700 bg-green-50 px-2 py-0.5 rounded text-xs font-medium">
                      <Eye size={12} /> Visible
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-slate-500 bg-slate-100 px-2 py-0.5 rounded text-xs font-medium">
                      <EyeOff size={12} /> Hidden
                    </span>
                  )}
                </td>
                <td className="py-2.5 pr-4 text-xs text-slate-500 font-mono">{dp.formula}</td>
                <td className="py-2.5 text-xs text-slate-500">{dp.visibleTo}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function ConditionsTable({ conditionResults }) {
  return (
    <div>
      <h4 className="text-sm font-semibold text-slate-700 mb-3">Condition Evaluation Detail</h4>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-200 text-left">
              <th className="pb-2 pr-4 text-slate-500 font-medium">Status</th>
              <th className="pb-2 pr-4 text-slate-500 font-medium">Condition</th>
              <th className="pb-2 pr-4 text-slate-500 font-medium">Category</th>
              <th className="pb-2 text-slate-500 font-medium">Implementation</th>
            </tr>
          </thead>
          <tbody>
            {conditionResults.map((c) => (
              <tr key={c.id} className="border-b border-slate-100">
                <td className="py-2.5 pr-4">
                  <span
                    className={`inline-block w-2.5 h-2.5 rounded-full ${c.blocked ? 'bg-red-500' : 'bg-green-500'}`}
                    title={c.blocked ? 'Blocked' : 'Passed'}
                  />
                </td>
                <td className="py-2.5 pr-4 text-slate-800">{c.label}</td>
                <td className="py-2.5 pr-4 text-xs text-slate-500">{c.category}</td>
                <td className="py-2.5 text-xs text-slate-500 font-mono">{c.engineerNote}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
