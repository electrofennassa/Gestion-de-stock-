import React, { useState } from 'react';
import { ERPData } from '../types';
import { saveData, logMovement } from '../utils/storage';
import { ClipboardCheck, CheckCircle } from 'lucide-react';

interface InventaireProps {
  data: ERPData;
  onDataChange: () => void;
}

export const Inventaire: React.FC<InventaireProps> = ({ data, onDataChange }) => {
  const [actualStockMap, setActualStockMap] = useState<Record<number, number>>(() => {
    const map: Record<number, number> = {};
    data.produits.forEach((p) => {
      map[p.id] = (p.qP || 0) + (p.qM || 0) + (p.qL || 0);
    });
    return map;
  });

  const handleQtyChange = (productId: number, newQty: number) => {
    setActualStockMap((prev) => ({
      ...prev,
      [productId]: newQty,
    }));
  };

  const handleValidateInventory = () => {
    let adjustedCount = 0;

    data.produits.forEach((p) => {
      const currentTheoretical = (p.qP || 0) + (p.qM || 0) + (p.qL || 0);
      const actualCount = actualStockMap[p.id] ?? currentTheoretical;

      if (actualCount !== currentTheoretical) {
        const diff = actualCount - currentTheoretical;
        p.qP = Math.max(0, (p.qP || 0) + diff);
        adjustedCount++;
      }
    });

    logMovement(
      data,
      'Inventaire',
      `Validation de l'inventaire physique (${adjustedCount} ajustement(s))`
    );
    saveData(data);
    onDataChange();
    alert(`✅ Inventaire physique validé ! ${adjustedCount} produit(s) ajusté(s).`);
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-2">
          <ClipboardCheck className="w-5 h-5 text-blue-600" />
          <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100">
            📊 Controle d'Inventaire Physique ({data.produits.length} références)
          </h2>
        </div>

        <button
          onClick={handleValidateInventory}
          className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-sm"
        >
          <CheckCircle className="w-4 h-4" />
          <span>Valider l'Inventaire</span>
        </button>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-700 dark:text-slate-200">
            <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400 font-semibold border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="p-3">Référence</th>
                <th className="p-3">Catégorie</th>
                <th className="p-3">Marque</th>
                <th className="p-3">Stock Théorique (Système)</th>
                <th className="p-3">Stock Réel Physique (Compté)</th>
                <th className="p-3 text-right">Écart</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {data.produits.map((p, idx) => {
                const theoretical = (p.qP || 0) + (p.qM || 0) + (p.qL || 0);
                const actual = actualStockMap[p.id] ?? theoretical;
                const ecart = actual - theoretical;

                return (
                  <tr key={`${p.id}-${idx}`} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40">
                    <td className="p-3 font-bold text-slate-900 dark:text-slate-100">{p.reference}</td>
                    <td className="p-3">{p.categorie}</td>
                    <td className="p-3">{p.marque}</td>
                    <td className="p-3 font-semibold text-slate-600 dark:text-slate-300">
                      {theoretical} p.
                    </td>
                    <td className="p-3">
                      <input
                        type="number"
                        min="0"
                        value={actual}
                        onChange={(e) => handleQtyChange(p.id, parseInt(e.target.value) || 0)}
                        className="w-24 px-2 py-1 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded text-center font-bold text-slate-900 dark:text-slate-100"
                      />
                    </td>
                    <td className="p-3 text-right">
                      <span
                        className={`font-bold px-2 py-0.5 rounded text-[11px] ${
                          ecart === 0
                            ? 'text-slate-400'
                            : ecart > 0
                            ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-400'
                            : 'bg-rose-100 text-rose-700 dark:bg-rose-950/50 dark:text-rose-400'
                        }`}
                      >
                        {ecart > 0 ? `+${ecart}` : ecart}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
