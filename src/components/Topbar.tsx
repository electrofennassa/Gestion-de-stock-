import React, { useEffect, useState } from 'react';
import { Menu, Moon, Sun, Bell, User, Cloud, CloudCheck, RefreshCw, CloudOff } from 'lucide-react';
import { ViewType } from '../types';
import { subscribeToSyncStatus, SyncStatusInfo } from '../utils/googleDrive';

interface TopbarProps {
  currentView: ViewType;
  onToggleSidebar: () => void;
  isDarkMode: boolean;
  onToggleTheme: () => void;
  alertCount: number;
  onShowAlerts: () => void;
  currentUser: string;
  onNavigate?: (view: ViewType) => void;
}

export const Topbar: React.FC<TopbarProps> = ({
  currentView,
  onToggleSidebar,
  isDarkMode,
  onToggleTheme,
  alertCount,
  onShowAlerts,
  currentUser,
  onNavigate,
}) => {
  const [syncStatus, setSyncStatus] = useState<SyncStatusInfo>({
    state: 'disconnected',
    lastSyncTime: null,
    errorMessage: null,
  });

  useEffect(() => {
    const unsubscribe = subscribeToSyncStatus((status) => {
      setSyncStatus(status);
    });
    return unsubscribe;
  }, []);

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
          className="md:hidden p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          title="Toggle Menu"
        >
          <Menu className="w-5 h-5" />
        </button>
        <h1 className="text-base font-bold text-slate-800 dark:text-slate-100">
          {titles[currentView] || 'Tableau de Bord'}
        </h1>
      </div>

      <div className="flex items-center gap-3 md:gap-4">
        {/* Real-time Google Drive Auto-Sync Indicator */}
        <button
          onClick={() => onNavigate && onNavigate('google-drive')}
          className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-[11px] font-semibold transition-all cursor-pointer ${
            syncStatus.state === 'synced'
              ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800/60 text-emerald-700 dark:text-emerald-300'
              : syncStatus.state === 'syncing'
              ? 'bg-blue-50 dark:bg-blue-950/40 border-blue-200 dark:border-blue-800/60 text-blue-700 dark:text-blue-300 animate-pulse'
              : syncStatus.state === 'error'
              ? 'bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800/60 text-rose-700 dark:text-rose-300'
              : 'bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 hover:bg-slate-100'
          }`}
          title={
            syncStatus.state === 'synced'
              ? `Synchronisé automatiquement avec Google Drive (${syncStatus.lastSyncTime || 'à l\'instant'})`
              : syncStatus.state === 'syncing'
              ? 'Synchronisation automatique en cours sur Google Drive...'
              : syncStatus.state === 'error'
              ? `Erreur de synchronisation Google Drive: ${syncStatus.errorMessage}`
              : 'Google Drive non connecté - Cliquez pour configurer la sauvegarde automatique'
          }
        >
          {syncStatus.state === 'synced' && (
            <>
              <Cloud className="w-3.5 h-3.5 text-emerald-500" />
              <span className="hidden sm:inline">Drive synchronisé</span>
              {syncStatus.lastSyncTime && (
                <span className="hidden lg:inline text-[10px] opacity-75 font-mono">
                  {syncStatus.lastSyncTime}
                </span>
              )}
            </>
          )}
          {syncStatus.state === 'syncing' && (
            <>
              <RefreshCw className="w-3.5 h-3.5 text-blue-500 animate-spin" />
              <span className="hidden sm:inline">Sync en cours...</span>
            </>
          )}
          {syncStatus.state === 'error' && (
            <>
              <CloudOff className="w-3.5 h-3.5 text-rose-500" />
              <span className="hidden sm:inline">Sync Erreur</span>
            </>
          )}
          {(syncStatus.state === 'disconnected' || syncStatus.state === 'idle') && (
            <>
              <Cloud className="w-3.5 h-3.5 text-slate-400" />
              <span className="hidden sm:inline">Drive Auto-Sync</span>
            </>
          )}
        </button>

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
          className="relative p-2 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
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

