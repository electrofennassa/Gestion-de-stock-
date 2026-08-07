import React from 'react';
import { ERPData } from '../types';
import { formatMoney, formatDate } from '../utils/storage';
import { Coins, DollarSign, Wallet, TrendingUp } from 'lucide-react';

interface CapitalProps {
  data: ERPData;
}

export const CapitalComponent: React.FC<CapitalProps> = ({ data }) => {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <Coins className="w-5 h-5 text-amber-500" />
        <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100">
          💰 Capital & Trésorerie
        </h2>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Capital Actuel
            </span>
            <div className="text-xl font-bold text-emerald-600 dark:text-emerald-400 mt-1">
              {formatMoney(data.capital.actuel, data.parametres.devise)}
            </div>
          </div>
          <div className="w-10 h-10 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
            <DollarSign className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Capital Initial
            </span>
            <div className="text-xl font-bold text-blue-600 dark:text-blue-400 mt-1">
              {formatMoney(data.capital.initial, data.parametres.devise)}
            </div>
          </div>
          <div className="w-10 h-10 rounded-lg bg-blue-50 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-800/50 text-blue-600 dark:text-blue-400 flex items-center justify-center">
            <Wallet className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Capital Investi (Achats Stock)
            </span>
            <div className="text-xl font-bold text-cyan-600 dark:text-cyan-400 mt-1">
              {formatMoney(data.capital.investi, data.parametres.devise)}
            </div>
          </div>
          <div className="w-10 h-10 rounded-lg bg-cyan-50 dark:bg-cyan-950/50 border border-cyan-200 dark:border-cyan-800/50 text-cyan-600 dark:text-cyan-400 flex items-center justify-center">
            <TrendingUp className="w-5 h-5" />
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-200 dark:border-slate-800">
          <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">
            Historique des Opérations sur Capital
          </h3>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-700 dark:text-slate-200">
            <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400 font-semibold border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="p-3">Date</th>
                <th className="p-3">Type</th>
                <th className="p-3">Montant Impact</th>
                <th className="p-3">Description</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {data.capital.historique.length === 0 ? (
                <tr>
                  <td colSpan={4} className="p-6 text-center text-slate-400 italic">
                    Aucune transaction enregistrée.
                  </td>
                </tr>
              ) : (
                [...data.capital.historique]
                  .reverse()
                  .slice(0, 30)
                  .map((h, idx) => (
                    <tr key={idx} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40">
                      <td className="p-3 text-slate-500">{formatDate(h.date)}</td>
                      <td className="p-3 font-semibold">{h.type}</td>
                      <td
                        className={`p-3 font-bold ${
                          h.montant >= 0
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-rose-600 dark:text-rose-400'
                        }`}
                      >
                        {h.montant >= 0 ? '+' : ''}
                        {formatMoney(h.montant, data.parametres.devise)}
                      </td>
                      <td className="p-3 text-slate-600 dark:text-slate-400">{h.desc || '-'}</td>
                    </tr>
                  ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
