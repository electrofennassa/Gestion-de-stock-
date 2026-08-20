/**
 * ELECTRO_FENNASSA ERP PRO V3
 * Main Application Component
 */

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { ViewType, ERPData } from './types';
import { loadData, saveData, logMovement } from './utils/storage';
import { LoginScreen } from './components/LoginScreen';
import { Sidebar } from './components/Sidebar';
import { Topbar } from './components/Topbar';
import { Dashboard } from './components/Dashboard';
import { Stock } from './components/Stock';
import { Achats } from './components/Achats';
import { Ventes } from './components/Ventes';
import { Credits } from './components/Credits';
import { Cheques } from './components/Cheques';
import { ChequesFournisseurs } from './components/ChequesFournisseurs';
import { Fournisseurs } from './components/Fournisseurs';
import { Factures } from './components/Factures';
import { DevisComponent } from './components/Devis';
import { Inventaire } from './components/Inventaire';
import { Benefices } from './components/Benefices';
import { CapitalComponent } from './components/Capital';
import { Mouvements } from './components/Mouvements';
import { Parametres } from './components/Parametres';
import { GoogleDriveBackup } from './components/GoogleDriveBackup';
import { NotificationsModal } from './components/NotificationsModal';
import { AlertTriangle } from 'lucide-react';

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [currentView, setCurrentView] = useState<ViewType>('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(() => {
    return localStorage.getItem('theme') === 'dark';
  });

  const [data, setData] = useState<ERPData>(() => loadData());

  useEffect(() => {
    const root = document.documentElement;
    const body = document.body;
    if (isDarkMode) {
      root.classList.add('dark');
      body.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      root.classList.remove('dark');
      body.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [isDarkMode]);

  const handleDataChange = useCallback(() => {
    const updated = loadData();
    setData(updated);
  }, []);

  const handleLoginSuccess = () => {
    setIsLoggedIn(true);
    logMovement(data, 'Connexion', 'Connexion de Nour à la session');
    handleDataChange();
  };

  const handleLogout = () => {
    setShowLogoutModal(true);
  };

  const confirmLogout = () => {
    setIsLoggedIn(false);
    setShowLogoutModal(false);
  };

  // Compute live system alert notifications
  const alerts = useMemo(() => {
    const list: Array<{
      type: 'danger' | 'warning' | 'orange' | 'info';
      msg: string;
      icon: 'triangle' | 'x' | 'clock' | 'calendar' | 'building';
    }> = [];

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // 1. Stock alerts
    data.produits.forEach((p) => {
      const total = (p.qP || 0) + (p.qM || 0) + (p.qL || 0);
      if (total === 0) {
        list.push({
          type: 'danger',
          msg: `❌ Rupture de Stock: ${p.reference} - ${p.categorie} (${p.marque})`,
          icon: 'x',
        });
      } else if (total <= 2) {
        list.push({
          type: 'danger',
          msg: `⚠️ Stock Faible: ${p.reference} (${total} pièce(s) restante(s))`,
          icon: 'triangle',
        });
      }
    });

    // 2. Inactive credits (>30 days)
    const thirtyDaysAgo = new Date(today);
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    data.credits.forEach((c) => {
      const reste = (c.totalCredit || 0) - (c.avances || 0);
      if (reste > 0) {
        let lastPaymentDate: Date | null = null;
        if (c.paiements?.length) {
          lastPaymentDate = new Date(c.paiements[c.paiements.length - 1].date);
        }
        if (!lastPaymentDate || lastPaymentDate < thirtyDaysAgo) {
          list.push({
            type: 'warning',
            msg: `💳 Crédit Client Inactif (>30 jours): ${c.clientNom} - Reste: ${c.totalCredit - c.avances} ${data.parametres.devise}`,
            icon: 'clock',
          });
        }
      }
    });

    // 3. Client checks due soon or overdue
    const twoDaysLater = new Date(today);
    twoDaysLater.setDate(twoDaysLater.getDate() + 2);

    data.cheques.forEach((c) => {
      if (c.etat === 'en_attente' && c.dateEcheance) {
        const ech = new Date(c.dateEcheance);
        if (ech < today) {
          list.push({
            type: 'danger',
            msg: `❌ Chèque Client en Retard: ${c.nom} (${c.montant} ${data.parametres.devise})`,
            icon: 'calendar',
          });
        } else if (ech <= twoDaysLater) {
          list.push({
            type: 'orange',
            msg: `📝 Chèque Client Échéance Proche: ${c.nom} (${c.montant} ${data.parametres.devise})`,
            icon: 'calendar',
          });
        }
      }
    });

    // 4. Supplier checks due soon or overdue
    const sevenDaysLater = new Date(today);
    sevenDaysLater.setDate(sevenDaysLater.getDate() + 7);

    data.chequesFournisseurs.forEach((c) => {
      if (c.etat === 'en_attente' && c.dateEcheance) {
        const ech = new Date(c.dateEcheance);
        if (ech < today) {
          list.push({
            type: 'danger',
            msg: `❌ Chèque Fournisseur en Retard: ${c.fournisseur} (${c.montant} ${data.parametres.devise})`,
            icon: 'building',
          });
        } else if (ech <= sevenDaysLater) {
          list.push({
            type: 'info',
            msg: `🏦 Chèque Fournisseur à Payer Prochainement: ${c.fournisseur} (${c.montant} ${data.parametres.devise})`,
            icon: 'building',
          });
        }
      }
    });

    return list;
  }, [data]);

  const showAlertsPopup = () => {
    setIsNotificationsOpen(true);
  };

  if (!isLoggedIn) {
    return <LoginScreen onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <div className="h-screen w-screen overflow-hidden flex bg-slate-100 dark:bg-slate-950 font-sans text-slate-900 dark:text-slate-100 antialiased selection:bg-blue-500 selection:text-white">
      <NotificationsModal
        isOpen={isNotificationsOpen}
        onClose={() => setIsNotificationsOpen(false)}
        alerts={alerts}
        onNavigate={(view) => {
          setCurrentView(view);
          setIsSidebarOpen(false);
        }}
      />

      <Sidebar
        currentView={currentView}
        onNavigate={(view) => {
          setCurrentView(view);
          setIsSidebarOpen(false);
        }}
        isOpen={isSidebarOpen}
        onLogout={handleLogout}
      />

      <div className="flex-1 flex flex-col h-full overflow-hidden min-w-0">
        <Topbar
          currentView={currentView}
          onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
          isDarkMode={isDarkMode}
          onToggleTheme={() => setIsDarkMode(!isDarkMode)}
          alertCount={alerts.length}
          onShowAlerts={showAlertsPopup}
          currentUser="Nour"
          onNavigate={(view) => setCurrentView(view)}
        />

        <main className="flex-1 overflow-y-auto p-4 md:p-6">
          {currentView === 'dashboard' && <Dashboard data={data} alerts={alerts} />}
          {currentView === 'stock' && <Stock data={data} onDataChange={handleDataChange} />}
          {currentView === 'achats' && <Achats data={data} onDataChange={handleDataChange} />}
          {currentView === 'ventes' && <Ventes data={data} onDataChange={handleDataChange} />}
          {currentView === 'credits' && <Credits data={data} onDataChange={handleDataChange} />}
          {currentView === 'cheques' && <Cheques data={data} onDataChange={handleDataChange} />}
          {currentView === 'cheques-fournisseurs' && (
            <ChequesFournisseurs data={data} onDataChange={handleDataChange} />
          )}
          {currentView === 'fournisseurs' && (
            <Fournisseurs data={data} onDataChange={handleDataChange} />
          )}
          {currentView === 'factures' && <Factures data={data} onDataChange={handleDataChange} />}
          {currentView === 'devis' && <DevisComponent data={data} onDataChange={handleDataChange} />}
          {currentView === 'inventaire' && (
            <Inventaire data={data} onDataChange={handleDataChange} />
          )}
          {currentView === 'benefices' && <Benefices data={data} />}
          {currentView === 'capital' && <CapitalComponent data={data} />}
          {currentView === 'mouvements' && <Mouvements data={data} />}
          {currentView === 'google-drive' && (
            <GoogleDriveBackup data={data} onDataChange={handleDataChange} />
          )}
          {currentView === 'parametres' && (
            <Parametres
              data={data}
              onDataChange={handleDataChange}
              isDarkMode={isDarkMode}
              onToggleTheme={() => setIsDarkMode(!isDarkMode)}
            />
          )}
        </main>
      </div>

      {/* LOGOUT CONFIRMATION MODAL */}
      {showLogoutModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 w-full max-w-sm p-5 shadow-2xl space-y-4">
            <div className="flex items-center gap-3 text-amber-600 dark:text-amber-400">
              <div className="p-2.5 bg-amber-100 dark:bg-amber-950/60 rounded-xl">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 dark:text-slate-100 text-sm">
                  Déconnexion
                </h3>
              </div>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              Voulez-vous vraiment vous déconnecter de votre session ?
            </p>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setShowLogoutModal(false)}
                className="px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-xl font-semibold text-xs hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={confirmLogout}
                className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-xl font-semibold text-xs transition-colors shadow-sm"
              >
                Déconnexion
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
