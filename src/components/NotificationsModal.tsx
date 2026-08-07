import React from 'react';
import { X, Bell, AlertTriangle, AlertCircle, Clock, Calendar, Building, ArrowRight, CheckCircle2 } from 'lucide-react';
import { ViewType } from '../types';

export interface AlertItem {
  type: 'danger' | 'warning' | 'orange' | 'info';
  msg: string;
  icon: 'triangle' | 'x' | 'clock' | 'calendar' | 'building';
  targetView?: ViewType;
}

interface NotificationsModalProps {
  isOpen: boolean;
  onClose: () => void;
  alerts: AlertItem[];
  onNavigate: (view: ViewType) => void;
}

export const NotificationsModal: React.FC<NotificationsModalProps> = ({
  isOpen,
  onClose,
  alerts,
  onNavigate,
}) => {
  if (!isOpen) return null;

  const handleNavigate = (msg: string) => {
    onClose();
    if (msg.includes('Stock') || msg.includes('Rupture')) {
      onNavigate('stock');
    } else if (msg.includes('Crédit')) {
      onNavigate('credits');
    } else if (msg.includes('Chèque Client')) {
      onNavigate('cheques');
    } else if (msg.includes('Chèque Fournisseur')) {
      onNavigate('cheques-fournisseurs');
    }
  };

  const getAlertStyle = (type: AlertItem['type']) => {
    switch (type) {
      case 'danger':
        return {
          bg: 'bg-rose-50 dark:bg-rose-950/40',
          border: 'border-rose-200 dark:border-rose-900/60',
          badge: 'bg-rose-100 dark:bg-rose-900/60 text-rose-700 dark:text-rose-300',
          iconColor: 'text-rose-600 dark:text-rose-400',
        };
      case 'warning':
      case 'orange':
        return {
          bg: 'bg-amber-50 dark:bg-amber-950/40',
          border: 'border-amber-200 dark:border-amber-900/60',
          badge: 'bg-amber-100 dark:bg-amber-900/60 text-amber-700 dark:text-amber-300',
          iconColor: 'text-amber-600 dark:text-amber-400',
        };
      case 'info':
      default:
        return {
          bg: 'bg-blue-50 dark:bg-blue-950/40',
          border: 'border-blue-200 dark:border-blue-900/60',
          badge: 'bg-blue-100 dark:bg-blue-900/60 text-blue-700 dark:text-blue-300',
          iconColor: 'text-blue-600 dark:text-blue-400',
        };
    }
  };

  const renderIcon = (icon: AlertItem['icon'], type: AlertItem['type']) => {
    const style = getAlertStyle(type);
    switch (icon) {
      case 'x':
      case 'triangle':
        return <AlertTriangle className={`w-4 h-4 ${style.iconColor} flex-shrink-0 mt-0.5`} />;
      case 'clock':
        return <Clock className={`w-4 h-4 ${style.iconColor} flex-shrink-0 mt-0.5`} />;
      case 'calendar':
        return <Calendar className={`w-4 h-4 ${style.iconColor} flex-shrink-0 mt-0.5`} />;
      case 'building':
        return <Building className={`w-4 h-4 ${style.iconColor} flex-shrink-0 mt-0.5`} />;
      default:
        return <AlertCircle className={`w-4 h-4 ${style.iconColor} flex-shrink-0 mt-0.5`} />;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl w-full max-w-lg overflow-hidden flex flex-col max-h-[85vh]">
        {/* Header */}
        <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-800/50">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-blue-100 dark:bg-blue-950/80 text-blue-600 dark:text-blue-400 rounded-xl">
              <Bell className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-800 dark:text-slate-100 text-sm flex items-center gap-2">
                Notifications & Alertes Système
                {alerts.length > 0 && (
                  <span className="px-2 py-0.5 text-xs font-bold bg-rose-500 text-white rounded-full">
                    {alerts.length}
                  </span>
                )}
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Avertissements de stock, échéances et suivis clients
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-4 overflow-y-auto space-y-2.5 flex-1">
          {alerts.length === 0 ? (
            <div className="text-center py-10 px-4">
              <div className="w-12 h-12 bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 rounded-2xl flex items-center justify-center mx-auto mb-3">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <h4 className="font-bold text-slate-800 dark:text-slate-200 text-sm mb-1">
                Aucune alerte pour le moment
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Vos stocks, échéances de chèques et crédits clients sont parfaitement à jour.
              </p>
            </div>
          ) : (
            alerts.map((alert, idx) => {
              const style = getAlertStyle(alert.type);
              return (
                <div
                  key={idx}
                  className={`p-3 rounded-xl border ${style.bg} ${style.border} flex items-start justify-between gap-3 transition-all hover:scale-[1.01]`}
                >
                  <div className="flex items-start gap-2.5 min-w-0">
                    {renderIcon(alert.icon, alert.type)}
                    <span className="text-xs font-medium text-slate-800 dark:text-slate-200 leading-snug">
                      {alert.msg}
                    </span>
                  </div>
                  <button
                    onClick={() => handleNavigate(alert.msg)}
                    className="flex-shrink-0 p-1.5 hover:bg-white/80 dark:hover:bg-slate-800/80 rounded-lg text-slate-600 dark:text-slate-300 text-[11px] font-semibold flex items-center gap-1 transition-colors border border-slate-200/50 dark:border-slate-700/50"
                    title="Ouvrir le module concerné"
                  >
                    <span>Voir</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="p-3 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-semibold text-xs rounded-xl transition-colors"
          >
            Fermer
          </button>
        </div>
      </div>
    </div>
  );
};
