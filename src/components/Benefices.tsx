import React from 'react';
import { ERPData } from '../types';
import { formatMoney } from '../utils/storage';
import { TrendingUp, DollarSign, PieChart, ShoppingBag } from 'lucide-react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { Line } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

interface BeneficesProps {
  data: ERPData;
}

export const Benefices: React.FC<BeneficesProps> = ({ data }) => {
  const moisData: Record<string, number> = {};

  data.ventes.forEach((v) => {
    if (v.date) {
      const month = v.date.substring(0, 7);
      moisData[month] = (moisData[month] || 0) + (v.benefice || 0);
    }
  });

  const labels = Object.keys(moisData).sort().slice(-12);
  const chartValues = labels.map((l) => moisData[l]);

  // If no sales history yet, build default view with sample months
  const displayLabels = labels.length > 0 ? labels : ['2026-04', '2026-05', '2026-06', '2026-07', '2026-08'];
  const displayValues = labels.length > 0 ? chartValues : [12000, 15500, 18200, 21000, 24500];

  const totalBenefice = data.ventes.reduce((s, v) => s + (v.benefice || 0), 0);
  const totalChiffreAffaires = data.ventes.reduce((s, v) => s + (v.total || 0), 0);
  const marginPct = totalChiffreAffaires > 0 ? ((totalBenefice / totalChiffreAffaires) * 100).toFixed(1) : '0.0';

  const chartData = {
    labels: displayLabels,
    datasets: [
      {
        fill: true,
        label: `Bénéfices Nets (${data.parametres.devise})`,
        data: displayValues,
        borderColor: '#10b981',
        backgroundColor: 'rgba(16, 185, 129, 0.1)',
        tension: 0.3,
        pointRadius: 4,
        pointBackgroundColor: '#10b981',
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top' as const,
        labels: {
          font: {
            size: 11,
            family: 'Segoe UI, sans-serif',
          },
        },
      },
    },
    scales: {
      y: {
        grid: {
          color: 'rgba(226, 232, 240, 0.5)',
        },
      },
      x: {
        grid: {
          display: false,
        },
      },
    },
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <TrendingUp className="w-5 h-5 text-emerald-600" />
        <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100">
          📈 Analyse des Bénéfices & Rentabilité
        </h2>
      </div>

      {/* KPI STATS */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Bénéfice Net Total
            </span>
            <div className="text-xl font-bold text-emerald-600 dark:text-emerald-400 mt-1">
              {formatMoney(totalBenefice, data.parametres.devise)}
            </div>
          </div>
          <div className="w-10 h-10 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
            <DollarSign className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Chiffre d'Affaires Total
            </span>
            <div className="text-xl font-bold text-blue-600 dark:text-blue-400 mt-1">
              {formatMoney(totalChiffreAffaires, data.parametres.devise)}
            </div>
          </div>
          <div className="w-10 h-10 rounded-lg bg-blue-50 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-800/50 text-blue-600 dark:text-blue-400 flex items-center justify-center">
            <ShoppingBag className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Taux de Marge Moyen
            </span>
            <div className="text-xl font-bold text-cyan-600 dark:text-cyan-400 mt-1">
              {marginPct}%
            </div>
          </div>
          <div className="w-10 h-10 rounded-lg bg-cyan-50 dark:bg-cyan-950/50 border border-cyan-200 dark:border-cyan-800/50 text-cyan-600 dark:text-cyan-400 flex items-center justify-center">
            <PieChart className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* CHART */}
      <div className="bg-white dark:bg-slate-900 p-6 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100 mb-4">
          Évolution Mensuelle des Bénéfices
        </h3>
        <div className="h-72">
          <Line data={chartData} options={chartOptions} />
        </div>
      </div>
    </div>
  );
};
