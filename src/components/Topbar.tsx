import React from 'react';
import { Menu, Moon, Sun, Bell, User } from 'lucide-react';
import { ViewType } from '../types';

interface TopbarProps {
  currentView: ViewType;
  onToggleSidebar: () => void;
  isDarkMode: boolean;
  onToggleTheme: () => void;
  alertCount: number;
  onShowAlerts: () => void;
  currentUser: string;
}

export const Topbar: React.FC<TopbarProps> = ({
  currentView,
  onToggleSidebar,
  isDarkMode,
  onToggleTheme,
  alertCount,
  onShowAlerts,
  currentUser,
}) => {
  const titles: Record<ViewType, string> = {
    dashboard: 'Tableau de Bord',
    stock: 'Stock & Produits',
    achats: 'Achats',
    ventes: 'Ventes',
    credits: 'Crédits Clients',
    cheques: 'Chèques Clients',
    'cheques-fournisseurs': 'Chèques Fournisseurs',
    fournisseurs: 'Fournisseurs',
    factures: 'Factures',
    devis: 'Devis',
    inventaire: 'Inventaire',
    benefices: 'Bénéfices',
    capital: 'Capital',
    mouvements: 'Mouvements',
    'google-drive': 'Google Drive Sync & Cloud',
    parametres: 'Paramètres',
  };

  return (
    <header className="h-14 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-5 flex items-center justify-between flex-shrink-0 transition-colors">
      <div className="flex items-center gap-3">
        <button
          onClick={onToggleSidebar}
          className="md:hidden p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          title="Toggle Menu"
        >
          <Menu className="w-5 h-5" />
        </button>
        <h1 className="text-base font-bold text-slate-800 dark:text-slate-100">
          {titles[currentView] || 'Tableau de Bord'}
        </h1>
      </div>

      <div className="flex items-center gap-4">
        {/* Theme Switcher Toggle Pill */}
        <button
          onClick={onToggleTheme}
          type="button"
          className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/80 hover:bg-slate-100 dark:hover:bg-slate-700/80 transition-all text-xs font-semibold text-slate-700 dark:text-slate-200 shadow-xs cursor-pointer"
          title={isDarkMode ? 'Passer en Mode Clair' : 'Passer en Mode Sombre'}
        >
          {isDarkMode ? (
            <>
              <Sun className="w-4 h-4 text-amber-400" />
              <span className="hidden sm:inline">Mode Sombre</span>
            </>
          ) : (
            <>
              <Moon className="w-4 h-4 text-slate-600" />
              <span className="hidden sm:inline">Mode Clair</span>
            </>
          )}
        </button>

        <button
          onClick={onShowAlerts}
          className="relative p-2 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          title="Alertes Système"
        >
          <Bell className="w-4 h-4" />
          {alertCount > 0 && (
            <span className="absolute -top-1 -right-1 bg-rose-500 text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center animate-pulse">
              {alertCount}
            </span>
          )}
        </button>

        <div className="flex items-center gap-2 pl-2 border-l border-slate-200 dark:border-slate-800">
          <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold text-xs border border-blue-200 dark:border-blue-800">
            <User className="w-4 h-4" />
          </div>
          <span className="text-xs font-semibold text-slate-700 dark:text-slate-200 hidden sm:inline">
            {currentUser}
          </span>
        </div>
      </div>
    </header>
  );
};
