import React from 'react';
import { ViewType } from '../types';
import {
  LayoutDashboard,
  Boxes,
  ShoppingCart,
  Banknote,
  HandCoins,
  Receipt,
  FileCheck,
  Truck,
  FileText,
  FileSpreadsheet,
  ClipboardCheck,
  TrendingUp,
  Coins,
  History,
  Settings,
  LogOut,
  Zap,
  Cloud,
} from 'lucide-react';

interface SidebarProps {
  currentView: ViewType;
  onNavigate: (view: ViewType) => void;
  isOpen: boolean;
  onLogout: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentView,
  onNavigate,
  isOpen,
  onLogout,
}) => {
  const menuItems: { id: ViewType; label: string; icon: React.ReactNode }[] = [
    { id: 'dashboard', label: 'Tableau de Bord', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'stock', label: 'Stock & Produits', icon: <Boxes className="w-4 h-4" /> },
    { id: 'achats', label: 'Achats', icon: <ShoppingCart className="w-4 h-4" /> },
    { id: 'ventes', label: 'Ventes', icon: <Banknote className="w-4 h-4" /> },
    { id: 'credits', label: 'Crédits Clients', icon: <HandCoins className="w-4 h-4" /> },
    { id: 'cheques', label: 'Chèques Clients', icon: <Receipt className="w-4 h-4" /> },
    { id: 'cheques-fournisseurs', label: 'Chèques Fournisseurs', icon: <FileCheck className="w-4 h-4" /> },
    { id: 'fournisseurs', label: 'Fournisseurs', icon: <Truck className="w-4 h-4" /> },
    { id: 'factures', label: 'Factures', icon: <FileText className="w-4 h-4" /> },
    { id: 'devis', label: 'Devis', icon: <FileSpreadsheet className="w-4 h-4" /> },
    { id: 'inventaire', label: 'Inventaire', icon: <ClipboardCheck className="w-4 h-4" /> },
    { id: 'benefices', label: 'Bénéfices', icon: <TrendingUp className="w-4 h-4" /> },
    { id: 'capital', label: 'Capital', icon: <Coins className="w-4 h-4" /> },
    { id: 'mouvements', label: 'Mouvements', icon: <History className="w-4 h-4" /> },
    { id: 'google-drive', label: 'Google Drive Sync', icon: <Cloud className="w-4 h-4 text-blue-400" /> },
    { id: 'parametres', label: 'Paramètres', icon: <Settings className="w-4 h-4" /> },
  ];

  return (
    <aside
      id="sidebar"
      className={`fixed md:static inset-y-0 left-0 z-40 w-64 bg-slate-900 text-white flex flex-col transition-all duration-300 transform ${
        isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
      } flex-shrink-0 shadow-xl border-r border-slate-800`}
    >
      <div className="p-4 border-b border-slate-800 bg-slate-950/60">
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl shadow-md text-white">
            <Zap className="w-5 h-5 fill-white" />
          </div>
          <div>
            <div className="font-extrabold text-sm tracking-wide text-white leading-tight">
              ELECTRO FENNASSA
            </div>
            <div className="flex items-center gap-1.5 text-[10px] text-emerald-400 font-medium mt-0.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
              <span>ERP Sync Pro • v3.2</span>
            </div>
          </div>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto py-3 px-2 space-y-1">
        {menuItems.map((item) => {
          const isActive = currentView === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={`w-full text-left px-4 py-2.5 rounded-lg flex items-center gap-3 text-xs font-semibold transition-all ${
                isActive
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-600/20'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="p-3 border-t border-slate-800">
        <button
          onClick={onLogout}
          className="w-full px-4 py-2.5 rounded-lg flex items-center gap-3 text-xs font-semibold text-rose-400 hover:bg-rose-500/10 hover:text-rose-300 transition-colors"
        >
          <LogOut className="w-4 h-4" />
          <span>Déconnexion</span>
        </button>
      </div>
    </aside>
  );
};
