import React from 'react';
import { ERPData } from '../types';
import { formatDate } from '../utils/storage';
import { History } from 'lucide-react';

interface MouvementsProps {
  data: ERPData;
}

export const Mouvements: React.FC<MouvementsProps> = ({ data }) => {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <History className="w-5 h-5 text-blue-600" />
        <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100">
          📝 Journal d'Activité & Mouvements Système
        </h2>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-700 dark:text-slate-200">
            <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400 font-semibold border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="p-3">Horodatage</th>
                <th className="p-3">Type d'Action</th>
                <th className="p-3">Description du Mouvement</th>
                <th className="p-3">Utilisateur</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {data.mouvements.length === 0 ? (
                <tr>
                  <td colSpan={4} className="p-6 text-center text-slate-400 italic">
                    Aucun mouvement enregistré.
                  </td>
                </tr>
              ) : (
                data.mouvements.slice(0, 60).map((m, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40">
                    <td className="p-3 text-slate-500">{formatDate(m.date)}</td>
                    <td className="p-3">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-700 dark:bg-blue-950/50 dark:text-blue-400">
                        {m.type}
                      </span>
                    </td>
                    <td className="p-3 font-medium text-slate-800 dark:text-slate-200">{m.description}</td>
                    <td className="p-3 text-slate-500 font-semibold">{m.user || 'Nour'}</td>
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
