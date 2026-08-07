import React, { useMemo, useState } from 'react';
import { ERPData } from '../types';
import { formatMoney } from '../utils/storage';
import {
  AlertTriangle,
  XCircle,
  Clock,
  Calendar,
  Building,
  DollarSign,
  Package,
  HandCoins,
  ShoppingBag,
  ShoppingCart,
  TrendingUp,
  BarChart3,
  Sparkles,
  ArrowUpRight,
  Receipt,
  Percent,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';

interface AlertItem {
  type: 'danger' | 'warning' | 'orange' | 'info';
  msg: string;
  icon: 'triangle' | 'x' | 'clock' | 'calendar' | 'building';
}

interface DashboardProps {
  data: ERPData;
  alerts: AlertItem[];
}

export const Dashboard: React.FC<DashboardProps> = ({ data, alerts }) => {
  const [chartType, setChartType] = useState<'area' | 'bar'>('area');
  const [metricView, setMetricView] = useState<'all' | 'ventes' | 'achats' | 'benefice'>('all');

  const renderAlertIcon = (icon: AlertItem['icon']) => {
    switch (icon) {
      case 'triangle':
        return <AlertTriangle className="w-4 h-4 text-rose-500 shrink-0" />;
      case 'x':
        return <XCircle className="w-4 h-4 text-rose-600 shrink-0" />;
      case 'clock':
        return <Clock className="w-4 h-4 text-amber-500 shrink-0" />;
      case 'calendar':
        return <Calendar className="w-4 h-4 text-orange-500 shrink-0" />;
      case 'building':
        return <Building className="w-4 h-4 text-cyan-500 shrink-0" />;
      default:
        return <AlertTriangle className="w-4 h-4 text-rose-500 shrink-0" />;
    }
  };

  const getAlertBg = (type: AlertItem['type']) => {
    switch (type) {
      case 'danger':
        return 'bg-rose-50 border-rose-200 text-rose-800 dark:bg-rose-950/30 dark:border-rose-900/50 dark:text-rose-300';
      case 'warning':
        return 'bg-amber-50 border-amber-200 text-amber-800 dark:bg-amber-950/30 dark:border-amber-900/50 dark:text-amber-300';
      case 'orange':
        return 'bg-orange-50 border-orange-200 text-orange-800 dark:bg-orange-950/30 dark:border-orange-900/50 dark:text-orange-300';
      case 'info':
        return 'bg-cyan-50 border-cyan-200 text-cyan-800 dark:bg-cyan-950/30 dark:border-cyan-900/50 dark:text-cyan-300';
    }
  };

  // Compute aggregated monthly sales, purchases, and profit data
  const monthlyDataMap = useMemo(() => {
    const monthNames = [
      'Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin',
      'Juil', 'Août', 'Sep', 'Oct', 'Nov', 'Déc'
    ];

    const map = new Map<
      string,
      {
        key: string;
        label: string;
        ventes: number;
        achats: number;
        benefice: number;
        qte: number;
        countVentes: number;
        countAchats: number;
      }
    >();

    // Process all sales
    (data.ventes || []).forEach((vente) => {
      if (!vente.date) return;
      const d = new Date(vente.date);
      if (isNaN(d.getTime())) return;

      const year = d.getFullYear();
      const monthIdx = d.getMonth();
      const key = `${year}-${String(monthIdx + 1).padStart(2, '0')}`;
      const label = `${monthNames[monthIdx]} ${year}`;

      const existing = map.get(key) || {
        key,
        label,
        ventes: 0,
        achats: 0,
        benefice: 0,
        qte: 0,
        countVentes: 0,
        countAchats: 0,
      };

      existing.ventes += Number(vente.total) || 0;
      existing.benefice += Number(vente.benefice) || 0;
      existing.qte += Number(vente.qte) || 0;
      existing.countVentes += 1;

      map.set(key, existing);
    });

    // Process all purchases
    (data.achats || []).forEach((achat) => {
      if (!achat.date) return;
      const d = new Date(achat.date);
      if (isNaN(d.getTime())) return;

      const year = d.getFullYear();
      const monthIdx = d.getMonth();
      const key = `${year}-${String(monthIdx + 1).padStart(2, '0')}`;
      const label = `${monthNames[monthIdx]} ${year}`;

      const existing = map.get(key) || {
        key,
        label,
        ventes: 0,
        achats: 0,
        benefice: 0,
        qte: 0,
        countVentes: 0,
        countAchats: 0,
      };

      existing.achats += Number(achat.total) || 0;
      existing.countAchats += 1;

      map.set(key, existing);
    });

    // Sort chronologically
    const sorted = Array.from(map.values()).sort((a, b) => a.key.localeCompare(b.key));

    // If no records exist, populate 6 trailing months
    if (sorted.length === 0) {
      const now = new Date();
      const result = [];
      for (let i = 5; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const year = d.getFullYear();
        const monthIdx = d.getMonth();
        const key = `${year}-${String(monthIdx + 1).padStart(2, '0')}`;
        const label = `${monthNames[monthIdx]} ${year}`;
        result.push({
          key,
          label,
          ventes: 0,
          achats: 0,
          benefice: 0,
          qte: 0,
          countVentes: 0,
          countAchats: 0,
        });
      }
      return result;
    }

    return sorted;
  }, [data.ventes, data.achats]);

  // Current Month Stats
  const currentMonthKey = useMemo(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  }, []);

  const currentMonthData = useMemo(() => {
    return (
      monthlyDataMap.find((m) => m.key === currentMonthKey) || {
        ventes: 0,
        achats: 0,
        benefice: 0,
        countVentes: 0,
        countAchats: 0,
      }
    );
  }, [monthlyDataMap, currentMonthKey]);

  // Statistics totals
  const totalRevenue = monthlyDataMap.reduce((acc, curr) => acc + curr.ventes, 0);
  const totalPurchases = monthlyDataMap.reduce((acc, curr) => acc + curr.achats, 0);
  const totalProfit = monthlyDataMap.reduce((acc, curr) => acc + curr.benefice, 0);
  const bestSalesMonth = useMemo(() => {
    if (monthlyDataMap.length === 0) return null;
    return [...monthlyDataMap].sort((a, b) => b.ventes - a.ventes)[0];
  }, [monthlyDataMap]);

  const currency = data.parametres?.devise || 'DH';

  return (
    <div className="space-y-6">
      {/* 1. QUICK OVERVIEW STAT CARDS (CURRENT MONTH & GENERAL OVERVIEW) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Capital Actuel */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Capital Actuel</span>
            <div className="text-xl font-bold text-emerald-600 dark:text-emerald-400 mt-1">
              {formatMoney(data.capital.actuel, currency)}
            </div>
            <div className="text-[10px] text-slate-400 mt-0.5">Disponibilité caisse/banque</div>
          </div>
          <div className="w-11 h-11 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
            <DollarSign className="w-5 h-5" />
          </div>
        </div>

        {/* Ventes Mois en Cours */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Ventes (Mois en cours)</span>
            <div className="text-xl font-bold text-blue-600 dark:text-blue-400 mt-1">
              {formatMoney(currentMonthData.ventes, currency)}
            </div>
            <div className="text-[10px] text-slate-400 mt-0.5">
              {currentMonthData.countVentes} transaction{currentMonthData.countVentes > 1 ? 's' : ''} ce mois
            </div>
          </div>
          <div className="w-11 h-11 rounded-xl bg-blue-50 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-800/50 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
            <ShoppingBag className="w-5 h-5" />
          </div>
        </div>

        {/* Achats Mois en Cours */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Achats (Mois en cours)</span>
            <div className="text-xl font-bold text-amber-600 dark:text-amber-400 mt-1">
              {formatMoney(currentMonthData.achats, currency)}
            </div>
            <div className="text-[10px] text-slate-400 mt-0.5">
              {currentMonthData.countAchats} réapprovisionnement{currentMonthData.countAchats > 1 ? 's' : ''}
            </div>
          </div>
          <div className="w-11 h-11 rounded-xl bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800/50 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
            <ShoppingCart className="w-5 h-5" />
          </div>
        </div>

        {/* Bénéfices Mois en Cours */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Bénéfices (Mois en cours)</span>
            <div className={`text-xl font-bold mt-1 ${currentMonthData.benefice >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
              {formatMoney(currentMonthData.benefice, currency)}
            </div>
            <div className="text-[10px] text-slate-400 mt-0.5">
              Marge: {currentMonthData.ventes > 0 ? ((currentMonthData.benefice / currentMonthData.ventes) * 100).toFixed(1) : 0}%
            </div>
          </div>
          <div className="w-11 h-11 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
            <TrendingUp className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* SECONDARY ROW: STOCK, CREDITS, CHEQUES SUMMARY */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-slate-50 dark:bg-slate-800/50 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800/80 flex items-center justify-between">
          <div>
            <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">Produits en Stock</span>
            <div className="text-base font-bold text-slate-900 dark:text-slate-100 mt-0.5">
              {data.produits.length}
            </div>
          </div>
          <Package className="w-4 h-4 text-slate-400" />
        </div>

        <div className="bg-slate-50 dark:bg-slate-800/50 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800/80 flex items-center justify-between">
          <div>
            <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">Dossiers Crédits</span>
            <div className="text-base font-bold text-amber-600 dark:text-amber-400 mt-0.5">
              {data.credits.length}
            </div>
          </div>
          <HandCoins className="w-4 h-4 text-amber-500" />
        </div>

        <div className="bg-slate-50 dark:bg-slate-800/50 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800/80 flex items-center justify-between">
          <div>
            <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">Chèques Client</span>
            <div className="text-base font-bold text-cyan-600 dark:text-cyan-400 mt-0.5">
              {data.cheques.length}
            </div>
          </div>
          <Receipt className="w-4 h-4 text-cyan-500" />
        </div>

        <div className="bg-slate-50 dark:bg-slate-800/50 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800/80 flex items-center justify-between">
          <div>
            <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">Chèques Fournisseur</span>
            <div className="text-base font-bold text-rose-600 dark:text-rose-400 mt-0.5">
              {data.chequesFournisseurs.length}
            </div>
          </div>
          <Building className="w-4 h-4 text-rose-500" />
        </div>
      </div>

      {/* 2. RECAPITULATIF MENSUEL (CHART & TABLEAU DE BORD) */}
      <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
          <div>
            <div className="flex items-center gap-2">
              <div className="p-2 bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 rounded-xl">
                <BarChart3 className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                Tableau Récapitulatif & Graphique Mensuel
              </h3>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Comparatif direct des Ventes (C.A.), des Achats et des Bénéfices réalisés mois par mois.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* View Selector */}
            <div className="bg-slate-100 dark:bg-slate-800 p-1 rounded-xl flex items-center text-xs font-medium">
              <button
                onClick={() => setMetricView('all')}
                className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                  metricView === 'all'
                    ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 font-bold shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                }`}
              >
                Vue Globale
              </button>
              <button
                onClick={() => setMetricView('ventes')}
                className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                  metricView === 'ventes'
                    ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-400 font-bold shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                }`}
              >
                Ventes (C.A.)
              </button>
              <button
                onClick={() => setMetricView('achats')}
                className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                  metricView === 'achats'
                    ? 'bg-white dark:bg-slate-700 text-amber-600 dark:text-amber-400 font-bold shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                }`}
              >
                Achats
              </button>
              <button
                onClick={() => setMetricView('benefice')}
                className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                  metricView === 'benefice'
                    ? 'bg-white dark:bg-slate-700 text-emerald-600 dark:text-emerald-400 font-bold shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                }`}
              >
                Bénéfices
              </button>
            </div>

            {/* Chart type switch */}
            <div className="bg-slate-100 dark:bg-slate-800 p-1 rounded-xl flex items-center text-xs font-medium">
              <button
                onClick={() => setChartType('area')}
                className={`px-2.5 py-1.5 rounded-lg transition-all cursor-pointer ${
                  chartType === 'area'
                    ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 font-bold shadow-xs'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
                title="Graphique en courbe"
              >
                Courbe
              </button>
              <button
                onClick={() => setChartType('bar')}
                className={`px-2.5 py-1.5 rounded-lg transition-all cursor-pointer ${
                  chartType === 'bar'
                    ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 font-bold shadow-xs'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
                title="Graphique en barres"
              >
                Barres
              </button>
            </div>
          </div>
        </div>

        {/* CUMULATIVE STATS CARDS */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-100 dark:border-slate-800">
            <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Total Ventes Cumulées
            </span>
            <div className="text-lg font-bold text-blue-600 dark:text-blue-400 mt-1">
              {formatMoney(totalRevenue, currency)}
            </div>
          </div>

          <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-100 dark:border-slate-800">
            <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Total Achats Cumulés
            </span>
            <div className="text-lg font-bold text-amber-600 dark:text-amber-400 mt-1">
              {formatMoney(totalPurchases, currency)}
            </div>
          </div>

          <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-100 dark:border-slate-800">
            <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Total Bénéfices Cumulés
            </span>
            <div className="text-lg font-bold text-emerald-600 dark:text-emerald-400 mt-1">
              {formatMoney(totalProfit, currency)}
            </div>
          </div>

          <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-100 dark:border-slate-800">
            <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider flex items-center gap-1">
              Meilleur Mois Ventes <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            </span>
            <div className="text-lg font-bold text-slate-900 dark:text-slate-100 mt-1">
              {bestSalesMonth ? `${bestSalesMonth.label} (${formatMoney(bestSalesMonth.ventes, currency)})` : 'N/A'}
            </div>
          </div>
        </div>

        {/* RECHARTS CANVAS */}
        <div className="h-72 w-full pt-2">
          <ResponsiveContainer width="100%" height="100%">
            {chartType === 'area' ? (
              <AreaChart data={monthlyDataMap} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorVentes" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563eb" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#2563eb" stopOpacity={0.0} />
                  </linearGradient>
                  <linearGradient id="colorAchats" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#d97706" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#d97706" stopOpacity={0.0} />
                  </linearGradient>
                  <linearGradient id="colorBenefice" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" opacity={0.5} />
                <XAxis
                  dataKey="label"
                  tickLine={false}
                  axisLine={{ stroke: '#cbd5e1' }}
                  tick={{ fontSize: 11, fill: '#64748b' }}
                />
                <YAxis
                  tickLine={false}
                  axisLine={false}
                  tick={{ fontSize: 11, fill: '#64748b' }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'rgba(15, 23, 42, 0.9)',
                    borderColor: '#334155',
                    borderRadius: '12px',
                    color: '#f8fafc',
                    fontSize: '12px',
                    boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.3)',
                  }}
                  formatter={(value: any, name: any) => {
                    if (name === 'ventes') return [formatMoney(value, currency), "Ventes (C.A.)"];
                    if (name === 'achats') return [formatMoney(value, currency), "Achats (Coût)"];
                    if (name === 'benefice') return [formatMoney(value, currency), 'Bénéfice Net'];
                    return [value, name];
                  }}
                  labelStyle={{ fontWeight: 'bold', color: '#93c5fd' }}
                />
                <Legend
                  verticalAlign="top"
                  height={36}
                  formatter={(value) => {
                    if (value === 'ventes') return "Ventes (C.A.)";
                    if (value === 'achats') return 'Achats';
                    if (value === 'benefice') return 'Bénéfice Net';
                    return value;
                  }}
                />

                {(metricView === 'all' || metricView === 'ventes') && (
                  <Area
                    type="monotone"
                    dataKey="ventes"
                    stroke="#2563eb"
                    strokeWidth={3}
                    fillOpacity={1}
                    fill="url(#colorVentes)"
                  />
                )}
                {(metricView === 'all' || metricView === 'achats') && (
                  <Area
                    type="monotone"
                    dataKey="achats"
                    stroke="#d97706"
                    strokeWidth={3}
                    fillOpacity={1}
                    fill="url(#colorAchats)"
                  />
                )}
                {(metricView === 'all' || metricView === 'benefice') && (
                  <Area
                    type="monotone"
                    dataKey="benefice"
                    stroke="#10b981"
                    strokeWidth={3}
                    fillOpacity={1}
                    fill="url(#colorBenefice)"
                  />
                )}
              </AreaChart>
            ) : (
              <BarChart data={monthlyDataMap} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" opacity={0.5} />
                <XAxis
                  dataKey="label"
                  tickLine={false}
                  axisLine={{ stroke: '#cbd5e1' }}
                  tick={{ fontSize: 11, fill: '#64748b' }}
                />
                <YAxis
                  tickLine={false}
                  axisLine={false}
                  tick={{ fontSize: 11, fill: '#64748b' }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'rgba(15, 23, 42, 0.9)',
                    borderColor: '#334155',
                    borderRadius: '12px',
                    color: '#f8fafc',
                    fontSize: '12px',
                  }}
                  formatter={(value: any, name: any) => {
                    if (name === 'ventes') return [formatMoney(value, currency), "Ventes (C.A.)"];
                    if (name === 'achats') return [formatMoney(value, currency), "Achats (Coût)"];
                    if (name === 'benefice') return [formatMoney(value, currency), 'Bénéfice Net'];
                    return [value, name];
                  }}
                  labelStyle={{ fontWeight: 'bold', color: '#93c5fd' }}
                />
                <Legend
                  verticalAlign="top"
                  height={36}
                  formatter={(value) => {
                    if (value === 'ventes') return "Ventes (C.A.)";
                    if (value === 'achats') return 'Achats';
                    if (value === 'benefice') return 'Bénéfice Net';
                    return value;
                  }}
                />

                {(metricView === 'all' || metricView === 'ventes') && (
                  <Bar dataKey="ventes" fill="#2563eb" radius={[6, 6, 0, 0]} />
                )}
                {(metricView === 'all' || metricView === 'achats') && (
                  <Bar dataKey="achats" fill="#d97706" radius={[6, 6, 0, 0]} />
                )}
                {(metricView === 'all' || metricView === 'benefice') && (
                  <Bar dataKey="benefice" fill="#10b981" radius={[6, 6, 0, 0]} />
                )}
              </BarChart>
            )}
          </ResponsiveContainer>
        </div>

        {/* MONTHLY SUMMARY DATA TABLE */}
        <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden shadow-xs">
          <div className="bg-slate-50 dark:bg-slate-800/80 px-4 py-3 border-b border-slate-200 dark:border-slate-800 font-bold text-xs text-slate-800 dark:text-slate-200 flex items-center justify-between">
            <span>📋 Tableau détaillé des Totaux Mensuels</span>
            <span className="text-[11px] font-normal text-slate-500">{monthlyDataMap.length} mois enregistrés</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-700 dark:text-slate-200">
              <thead className="bg-slate-100/70 dark:bg-slate-800/40 text-slate-500 uppercase tracking-wider text-[10px] font-semibold border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="p-3">Mois</th>
                  <th className="p-3 text-right">Ventes (C.A.)</th>
                  <th className="p-3 text-right">Achats</th>
                  <th className="p-3 text-right">Bénéfice Net</th>
                  <th className="p-3 text-center">Marge (%)</th>
                  <th className="p-3 text-center">Nb Ventes</th>
                  <th className="p-3 text-center">Nb Achats</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {monthlyDataMap.map((row) => {
                  const marginPct = row.ventes > 0 ? (row.benefice / row.ventes) * 100 : 0;
                  return (
                    <tr key={row.key} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40">
                      <td className="p-3 font-bold text-slate-900 dark:text-slate-100">{row.label}</td>
                      <td className="p-3 text-right font-semibold text-blue-600 dark:text-blue-400">
                        {formatMoney(row.ventes, currency)}
                      </td>
                      <td className="p-3 text-right font-semibold text-amber-600 dark:text-amber-400">
                        {formatMoney(row.achats, currency)}
                      </td>
                      <td
                        className={`p-3 text-right font-bold ${
                          row.benefice >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
                        }`}
                      >
                        {formatMoney(row.benefice, currency)}
                      </td>
                      <td className="p-3 text-center">
                        <span
                          className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            marginPct >= 20
                              ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                              : marginPct > 0
                              ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                              : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                          }`}
                        >
                          {marginPct.toFixed(1)}%
                        </span>
                      </td>
                      <td className="p-3 text-center font-medium">{row.countVentes}</td>
                      <td className="p-3 text-center font-medium">{row.countAchats}</td>
                    </tr>
                  );
                })}
              </tbody>
              <tfoot className="bg-slate-100/80 dark:bg-slate-800/90 font-bold text-slate-900 dark:text-slate-100 border-t border-slate-200 dark:border-slate-700">
                <tr>
                  <td className="p-3">TOTAL CUMULÉ</td>
                  <td className="p-3 text-right text-blue-600 dark:text-blue-400">{formatMoney(totalRevenue, currency)}</td>
                  <td className="p-3 text-right text-amber-600 dark:text-amber-400">{formatMoney(totalPurchases, currency)}</td>
                  <td className="p-3 text-right text-emerald-600 dark:text-emerald-400">{formatMoney(totalProfit, currency)}</td>
                  <td className="p-3 text-center">
                    {totalRevenue > 0 ? ((totalProfit / totalRevenue) * 100).toFixed(1) : 0}%
                  </td>
                  <td className="p-3 text-center">{monthlyDataMap.reduce((acc, c) => acc + c.countVentes, 0)}</td>
                  <td className="p-3 text-center">{monthlyDataMap.reduce((acc, c) => acc + c.countAchats, 0)}</td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      </div>

      {/* 3. ALERTES ET NOTIFICATIONS SYSTÈME */}
      <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2 mb-4">
          <AlertTriangle className="w-4 h-4 text-amber-500" />
          <span>Alertes et Notifications Système ({alerts.length})</span>
        </h3>

        {alerts.length === 0 ? (
          <div className="text-xs text-slate-500 dark:text-slate-400 italic py-4 text-center bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-200 dark:border-slate-800">
            ✅ Aucune alerte active pour le moment. Tout fonctionne parfaitement !
          </div>
        ) : (
          <div className="space-y-2.5 max-h-96 overflow-y-auto pr-1">
            {alerts.map((alert, idx) => (
              <div
                key={idx}
                className={`p-3 rounded-xl border text-xs font-medium flex items-center gap-3 transition-colors ${getAlertBg(
                  alert.type
                )}`}
              >
                {renderAlertIcon(alert.icon)}
                <span>{alert.msg}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
