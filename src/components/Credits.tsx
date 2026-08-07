import React, { useState } from 'react';
import { ERPData, Credit } from '../types';
import { formatMoney, formatDate, saveData, logMovement } from '../utils/storage';
import { HandCoins, Plus, History, DollarSign, Trash2, X, Search, Calendar, AlertTriangle } from 'lucide-react';

interface CreditsProps {
  data: ERPData;
  onDataChange: () => void;
}

export const Credits: React.FC<CreditsProps> = ({ data, onDataChange }) => {
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isHistoryModalOpen, setIsHistoryModalOpen] = useState(false);
  const [selectedCredit, setSelectedCredit] = useState<Credit | null>(null);
  const [deleteTargetCredit, setDeleteTargetCredit] = useState<Credit | null>(null);

  // Filters state
  const [searchQuery, setSearchQuery] = useState('');
  const [dateMin, setDateMin] = useState('');
  const [dateMax, setDateMax] = useState('');
  const [montantMin, setMontantMin] = useState<number | ''>('');
  const [montantMax, setMontantMax] = useState<number | ''>('');

  // New Credit Form
  const [clientNom, setClientNom] = useState('');
  const [clientTel, setClientTel] = useState('');
  const [totalCredit, setTotalCredit] = useState<number | ''>('');
  const [avance, setAvance] = useState<number>(0);

  const handleAddManualCredit = (e: React.FormEvent) => {
    e.preventDefault();
    const tot = typeof totalCredit === 'number' ? totalCredit : 0;
    if (!clientNom.trim() || tot <= 0) {
      alert('Nom du client et montant total du crédit requis (>0)');
      return;
    }

    const existingIndex = data.credits.findIndex(
      (c) => c.clientNom.toLowerCase() === clientNom.trim().toLowerCase()
    );

    if (existingIndex >= 0) {
      data.credits[existingIndex].totalCredit += tot;
      data.credits[existingIndex].avances += avance;
      if (clientTel.trim()) data.credits[existingIndex].clientTel = clientTel.trim();
      if (avance > 0) {
        data.credits[existingIndex].paiements.push({
          montant: avance,
          date: new Date().toISOString(),
        });
      }
    } else {
      data.credits.push({
        id: Date.now(),
        clientNom: clientNom.trim(),
        clientTel: clientTel.trim(),
        totalCredit: tot,
        avances: avance,
        paiements: avance > 0 ? [{ montant: avance, date: new Date().toISOString() }] : [],
      });
    }

    logMovement(
      data,
      'Crédit',
      `Ajout crédit manuel pour ${clientNom} de ${formatMoney(tot, data.parametres.devise)}`
    );
    saveData(data);

    setClientNom('');
    setClientTel('');
    setTotalCredit('');
    setAvance(0);
    setIsAddModalOpen(false);
    onDataChange();
  };

  const [paymentCredit, setPaymentCredit] = useState<Credit | null>(null);
  const [paymentAmount, setPaymentAmount] = useState<number | ''>('');

  const handlePayment = (credit: Credit) => {
    const reste = credit.totalCredit - credit.avances;
    if (reste <= 0) return;

    setPaymentCredit(credit);
    setPaymentAmount(reste);
  };

  const handleSavePayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!paymentCredit) return;

    const reste = paymentCredit.totalCredit - paymentCredit.avances;
    const p = typeof paymentAmount === 'number' ? paymentAmount : 0;

    if (p > 0 && p <= reste + 0.01) {
      paymentCredit.avances += p;
      if (!paymentCredit.paiements) paymentCredit.paiements = [];
      paymentCredit.paiements.push({
        montant: p,
        date: new Date().toISOString(),
      });

      data.capital.actuel += p;
      data.capital.historique.push({
        date: new Date().toISOString(),
        type: 'Règlement Crédit',
        montant: p,
        desc: `Paiement crédit client ${paymentCredit.clientNom}`,
      });

      logMovement(
        data,
        'Paiement Crédit',
        `Paiement de ${formatMoney(p, data.parametres.devise)} par ${paymentCredit.clientNom}`
      );
      saveData(data);
      onDataChange();

      setPaymentCredit(null);
      setPaymentAmount('');
    } else {
      alert('Montant invalide ou supérieur au reste dû.');
    }
  };

  const openHistory = (credit: Credit) => {
    setSelectedCredit(credit);
    setIsHistoryModalOpen(true);
  };

  const confirmDeleteCredit = () => {
    if (!deleteTargetCredit) return;
    data.credits = data.credits.filter((c) => c.id !== deleteTargetCredit.id);
    saveData(data);
    onDataChange();
    setDeleteTargetCredit(null);
  };

  // Filtered Credits
  const filteredCredits = data.credits.filter((c) => {
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      const matchNom = c.clientNom.toLowerCase().includes(q);
      const matchTel = c.clientTel?.toLowerCase().includes(q) || false;
      if (!matchNom && !matchTel) return false;
    }

    // Dates check
    if (dateMin || dateMax) {
      const creditDates: string[] = [];
      if (typeof c.id === 'number' && c.id > 1000000000000) {
        try {
          creditDates.push(new Date(c.id).toISOString().slice(0, 10));
        } catch (e) {}
      }
      if (c.paiements && c.paiements.length > 0) {
        c.paiements.forEach((p) => {
          if (p.date) creditDates.push(p.date.slice(0, 10));
        });
      }

      if (creditDates.length > 0) {
        const matchesDate = creditDates.some((d) => {
          if (dateMin && d < dateMin) return false;
          if (dateMax && d > dateMax) return false;
          return true;
        });
        if (!matchesDate) return false;
      }
    }

    // Montant check
    const reste = c.totalCredit - c.avances;
    if (typeof montantMin === 'number' && montantMin > 0) {
      if (c.totalCredit < montantMin && reste < montantMin) return false;
    }
    if (typeof montantMax === 'number' && montantMax > 0) {
      if (c.totalCredit > montantMax && reste > montantMax) return false;
    }

    return true;
  });

  const hasActiveFilters =
    searchQuery !== '' || dateMin !== '' || dateMax !== '' || montantMin !== '' || montantMax !== '';

  const resetFilters = () => {
    setSearchQuery('');
    setDateMin('');
    setDateMax('');
    setMontantMin('');
    setMontantMax('');
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div className="flex items-center gap-2">
          <HandCoins className="w-5 h-5 text-amber-500" />
          <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100">
            💳 Crédits & Créances Clients ({filteredCredits.length}/{data.credits.length})
          </h2>
        </div>

        <button
          onClick={() => setIsAddModalOpen(true)}
          className="px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-sm"
        >
          <Plus className="w-4 h-4" />
          <span>Nouveau Crédit Manuel</span>
        </button>
      </div>

      {/* FILTER BAR */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-3 shadow-sm flex flex-wrap items-center gap-2 text-xs">
        <div className="relative flex-1 min-w-[180px]">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Rechercher par client, téléphone..."
            className="w-full pl-8 pr-3 py-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-500"
          />
        </div>

        <div className="flex items-center gap-1 bg-slate-50 dark:bg-slate-800 px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700">
          <Calendar className="w-3.5 h-3.5 text-slate-400" />
          <input
            type="date"
            value={dateMin}
            onChange={(e) => setDateMin(e.target.value)}
            className="bg-transparent border-none text-slate-900 dark:text-slate-100 focus:outline-none text-[11px]"
            title="Date début"
          />
          <span className="text-slate-400">à</span>
          <input
            type="date"
            value={dateMax}
            onChange={(e) => setDateMax(e.target.value)}
            className="bg-transparent border-none text-slate-900 dark:text-slate-100 focus:outline-none text-[11px]"
            title="Date fin"
          />
        </div>

        <div className="flex items-center gap-1 bg-slate-50 dark:bg-slate-800 px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700">
          <span className="text-[11px] text-slate-400 font-semibold">DH</span>
          <input
            type="number"
            placeholder="Min"
            value={montantMin}
            onChange={(e) => setMontantMin(e.target.value === '' ? '' : parseFloat(e.target.value) || 0)}
            className="w-16 bg-transparent border-none text-slate-900 dark:text-slate-100 focus:outline-none text-[11px]"
          />
          <span className="text-slate-400">-</span>
          <input
            type="number"
            placeholder="Max"
            value={montantMax}
            onChange={(e) => setMontantMax(e.target.value === '' ? '' : parseFloat(e.target.value) || 0)}
            className="w-16 bg-transparent border-none text-slate-900 dark:text-slate-100 focus:outline-none text-[11px]"
          />
        </div>

        {hasActiveFilters && (
          <button
            onClick={resetFilters}
            className="px-2.5 py-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 rounded-lg text-xs font-medium flex items-center gap-1 transition-colors"
            title="Effacer les filtres"
          >
            <X className="w-3.5 h-3.5" />
            <span>Effacer</span>
          </button>
        )}
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-700 dark:text-slate-200">
            <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400 font-semibold border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="p-3">Client</th>
                <th className="p-3">Téléphone</th>
                <th className="p-3">Total Crédit</th>
                <th className="p-3">Avances Payées</th>
                <th className="p-3">Reste Dû</th>
                <th className="p-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredCredits.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-6 text-center text-slate-400 italic">
                    {hasActiveFilters ? 'Aucun crédit ne correspond aux filtres.' : 'Aucun crédit client enregistré.'}
                  </td>
                </tr>
              ) : (
                filteredCredits.map((c, idx) => {
                  const reste = (c.totalCredit || 0) - (c.avances || 0);
                  const isPaid = reste <= 0;

                  return (
                    <tr key={`${c.id}-${idx}`} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40">
                      <td className="p-3 font-bold text-slate-900 dark:text-slate-100">{c.clientNom}</td>
                      <td className="p-3 text-slate-500">{c.clientTel || '-'}</td>
                      <td className="p-3 font-semibold">
                        {formatMoney(c.totalCredit, data.parametres.devise)}
                      </td>
                      <td className="p-3 font-semibold text-emerald-600 dark:text-emerald-400">
                        {formatMoney(c.avances, data.parametres.devise)}
                      </td>
                      <td className="p-3">
                        <span
                          className={`font-bold ${
                            isPaid ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
                          }`}
                        >
                          {formatMoney(reste, data.parametres.devise)}
                        </span>
                      </td>
                      <td className="p-3 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            disabled={isPaid}
                            onClick={() => handlePayment(c)}
                            className="px-2 py-1 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 text-white rounded text-[11px] font-semibold flex items-center gap-1 transition-colors"
                          >
                            <DollarSign className="w-3 h-3" />
                            <span>Payer</span>
                          </button>
                          <button
                            onClick={() => openHistory(c)}
                            className="p-1.5 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950/40 rounded transition-colors"
                            title="Historique des paiements"
                          >
                            <History className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => setDeleteTargetCredit(c)}
                            className="p-1.5 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded transition-colors cursor-pointer"
                            title="Supprimer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ADD CREDIT MODAL */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 w-full max-w-md p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800 mb-4">
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                Nouveau Crédit Manuel
              </h3>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddManualCredit} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-600 dark:text-slate-400 font-semibold mb-1">
                  Nom du Client *
                </label>
                <input
                  type="text"
                  required
                  value={clientNom}
                  onChange={(e) => setClientNom(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
                />
              </div>

              <div>
                <label className="block text-slate-600 dark:text-slate-400 font-semibold mb-1">
                  Téléphone
                </label>
                <input
                  type="text"
                  value={clientTel}
                  onChange={(e) => setClientTel(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
                />
              </div>

              <div>
                <label className="block text-slate-600 dark:text-slate-400 font-semibold mb-1">
                  Montant Total du Crédit ({data.parametres.devise}) *
                </label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={totalCredit}
                  onChange={(e) =>
                    setTotalCredit(e.target.value ? parseFloat(e.target.value) : '')
                  }
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
                />
              </div>

              <div>
                <label className="block text-slate-600 dark:text-slate-400 font-semibold mb-1">
                  Avance Initiale Payée ({data.parametres.devise})
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={avance}
                  onChange={(e) => setAvance(parseFloat(e.target.value) || 0)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-lg font-semibold"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700"
                >
                  Ajouter Crédit
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* HISTORY MODAL */}
      {isHistoryModalOpen && selectedCredit && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 w-full max-w-lg p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800 mb-4">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                  Historique des Avances & Règlements
                </h3>
                <span className="text-xs text-slate-500 font-semibold">
                  Client: {selectedCredit.clientNom}
                </span>
              </div>
              <button
                onClick={() => setIsHistoryModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-lg">
                <table className="w-full text-left">
                  <thead className="bg-slate-50 dark:bg-slate-800 font-semibold text-slate-500">
                    <tr>
                      <th className="p-2.5">Date</th>
                      <th className="p-2.5 text-right">Montant Versé</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {selectedCredit.paiements && selectedCredit.paiements.length > 0 ? (
                      selectedCredit.paiements.map((p, idx) => (
                        <tr key={idx}>
                          <td className="p-2.5 text-slate-500">{formatDate(p.date)}</td>
                          <td className="p-2.5 text-right font-bold text-emerald-600">
                            {formatMoney(p.montant, data.parametres.devise)}
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={2} className="p-4 text-center text-slate-400 italic">
                          Aucun versement enregistré.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="button"
                  onClick={() => setIsHistoryModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 rounded-lg font-semibold"
                >
                  Fermer
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* PAYMENT MODAL OVERLAY */}
      {paymentCredit && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 animate-in fade-in duration-200">
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-2xl w-full max-w-md p-5 space-y-4">
            <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
                <DollarSign className="w-4 h-4 text-emerald-600" />
                <span>Règlement de Crédit : {paymentCredit.clientNom}</span>
              </h3>
              <button
                type="button"
                onClick={() => setPaymentCredit(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSavePayment} className="space-y-4 text-xs">
              <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-lg space-y-1">
                <div className="flex justify-between text-slate-500">
                  <span>Montant Total Crédit :</span>
                  <span className="font-semibold text-slate-800 dark:text-slate-200">
                    {formatMoney(paymentCredit.totalCredit, data.parametres.devise)}
                  </span>
                </div>
                <div className="flex justify-between text-slate-500">
                  <span>Déjà versé :</span>
                  <span className="font-semibold text-emerald-600">
                    {formatMoney(paymentCredit.avances, data.parametres.devise)}
                  </span>
                </div>
                <div className="flex justify-between text-slate-700 dark:text-slate-200 font-bold border-t border-slate-200 dark:border-slate-700 pt-1">
                  <span>Reste Dû :</span>
                  <span className="text-rose-600 dark:text-rose-400">
                    {formatMoney(
                      paymentCredit.totalCredit - paymentCredit.avances,
                      data.parametres.devise
                    )}
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-slate-600 dark:text-slate-400 font-semibold mb-1">
                  Montant à Régler ({data.parametres.devise}) *
                </label>
                <input
                  type="number"
                  step="0.01"
                  required
                  autoFocus
                  max={paymentCredit.totalCredit - paymentCredit.avances + 0.01}
                  value={paymentAmount}
                  onChange={(e) =>
                    setPaymentAmount(e.target.value ? parseFloat(e.target.value) : '')
                  }
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-500 font-bold"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setPaymentCredit(null)}
                  className="px-4 py-2 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 rounded-lg font-medium hover:bg-slate-50 dark:hover:bg-slate-800"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-semibold"
                >
                  Enregistrer Versement
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* DELETE CONFIRMATION MODAL */}
      {deleteTargetCredit !== null && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 w-full max-w-sm p-5 shadow-2xl space-y-4">
            <div className="flex items-center gap-3 text-rose-600 dark:text-rose-400">
              <div className="p-2.5 bg-rose-100 dark:bg-rose-950/60 rounded-xl">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 dark:text-slate-100 text-sm">
                  Confirmer la suppression
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Client: <strong className="text-slate-800 dark:text-slate-200">{deleteTargetCredit.clientNom}</strong>
                </p>
              </div>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              Voulez-vous vraiment supprimer le dossier crédit de cet utilisateur ? Cette action est irréversible.
            </p>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setDeleteTargetCredit(null)}
                className="px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-xl font-semibold text-xs hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={confirmDeleteCredit}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl font-semibold text-xs transition-colors shadow-sm"
              >
                Supprimer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
