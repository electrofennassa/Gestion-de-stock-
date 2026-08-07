import React, { useState } from 'react';
import { ERPData, ChequeFournisseur } from '../types';
import { formatMoney, saveData, logMovement } from '../utils/storage';
import { FileCheck, Plus, Trash2, X, Search, Calendar, AlertTriangle } from 'lucide-react';

interface ChequesFournisseursProps {
  data: ERPData;
  onDataChange: () => void;
}

export const ChequesFournisseurs: React.FC<ChequesFournisseursProps> = ({
  data,
  onDataChange,
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [deleteTargetId, setDeleteTargetId] = useState<number | null>(null);

  // Filters state
  const [searchQuery, setSearchQuery] = useState('');
  const [dateMin, setDateMin] = useState('');
  const [dateMax, setDateMax] = useState('');
  const [montantMin, setMontantMin] = useState<number | ''>('');
  const [montantMax, setMontantMax] = useState<number | ''>('');

  // Form
  const [fournisseur, setFournisseur] = useState(data.fournisseurs[0]?.nom || '');
  const [banque, setBanque] = useState('Attijariwafa Bank');
  const [numero, setNumero] = useState('');
  const [montant, setMontant] = useState<number | ''>('');
  const [dateEcheance, setDateEcheance] = useState('');

  const moroccanBanks = [
    'Attijariwafa Bank',
    'Banque Populaire',
    'Bank of Africa',
    'CIH Bank',
    'Crédit Agricole du Maroc',
    'Société Générale Maroc',
    'BMCI',
    'Crédit du Maroc',
    'Al Barid Bank',
    'CFG Bank',
  ];

  const handleAddCheque = (e: React.FormEvent) => {
    e.preventDefault();
    const m = typeof montant === 'number' ? montant : 0;
    if (!fournisseur || !banque || m <= 0 || !dateEcheance) {
      alert('Veuillez remplir tous les champs obligatoires');
      return;
    }

    const newCheque: ChequeFournisseur = {
      id: Date.now(),
      fournisseur,
      banque,
      numero: numero.trim(),
      montant: m,
      dateEcheance,
      etat: 'en_attente',
    };

    data.chequesFournisseurs.push(newCheque);
    logMovement(
      data,
      'Chèque Fournisseur',
      `Émission chèque fournisseur ${fournisseur} de ${formatMoney(m, data.parametres.devise)}`
    );
    saveData(data);

    setNumero('');
    setMontant('');
    setDateEcheance('');
    setIsModalOpen(false);
    onDataChange();
  };

  const handleStatusChange = (chequeId: number, newEtat: 'en_attente' | 'payé' | 'annulé') => {
    const cheque = data.chequesFournisseurs.find((c) => c.id === chequeId);
    if (cheque) {
      cheque.etat = newEtat;
      saveData(data);
      onDataChange();
    }
  };

  const confirmDeleteCheque = () => {
    if (deleteTargetId !== null) {
      const idx = data.chequesFournisseurs.findIndex((c) => c.id === deleteTargetId);
      if (idx !== -1) {
        data.chequesFournisseurs.splice(idx, 1);
        saveData(data);
        onDataChange();
      }
      setDeleteTargetId(null);
    }
  };

  const [isFournModalOpen, setIsFournModalOpen] = useState(false);
  const [newFournNom, setNewFournNom] = useState('');

  const handleSaveFournisseur = (e: React.FormEvent) => {
    e.preventDefault();
    const f = newFournNom.trim();
    if (!f) return;

    if (!data.fournisseurs.find((item) => item.nom.toLowerCase() === f.toLowerCase())) {
      data.fournisseurs.push({ nom: f, tel: '', email: '', ville: '' });
      saveData(data);
      setFournisseur(f);
      onDataChange();
    }
    setIsFournModalOpen(false);
    setNewFournNom('');
  };

  // Filtered Cheques
  const filteredCheques = data.chequesFournisseurs.filter((c) => {
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      const matchFourn = c.fournisseur.toLowerCase().includes(q);
      const matchBanque = c.banque?.toLowerCase().includes(q) || false;
      const matchNum = c.numero?.toLowerCase().includes(q) || false;
      if (!matchFourn && !matchBanque && !matchNum) return false;
    }

    if (dateMin && (!c.dateEcheance || c.dateEcheance < dateMin)) return false;
    if (dateMax && (!c.dateEcheance || c.dateEcheance > dateMax)) return false;

    if (typeof montantMin === 'number' && montantMin > 0 && c.montant < montantMin) return false;
    if (typeof montantMax === 'number' && montantMax > 0 && c.montant > montantMax) return false;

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
          <FileCheck className="w-5 h-5 text-indigo-600" />
          <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100">
            🏦 Chèques Émis aux Fournisseurs ({filteredCheques.length}/{data.chequesFournisseurs.length})
          </h2>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-sm"
        >
          <Plus className="w-4 h-4" />
          <span>Nouveau Chèque Fournisseur</span>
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
            placeholder="Rechercher par fournisseur, banque, N°..."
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
            title="Date d'échéance début"
          />
          <span className="text-slate-400">à</span>
          <input
            type="date"
            value={dateMax}
            onChange={(e) => setDateMax(e.target.value)}
            className="bg-transparent border-none text-slate-900 dark:text-slate-100 focus:outline-none text-[11px]"
            title="Date d'échéance fin"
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
                <th className="p-3">Fournisseur</th>
                <th className="p-3">Banque Émettrice</th>
                <th className="p-3">N° Chèque</th>
                <th className="p-3">Montant</th>
                <th className="p-3">Date Échéance</th>
                <th className="p-3">Statut</th>
                <th className="p-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredCheques.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-6 text-center text-slate-400 italic">
                    {hasActiveFilters ? 'Aucun chèque ne correspond aux filtres.' : 'Aucun chèque fournisseur émis.'}
                  </td>
                </tr>
              ) : (
                filteredCheques.map((c, idx) => {
                  const today = new Date();
                  today.setHours(0, 0, 0, 0);
                  const isOverdue =
                    c.etat === 'en_attente' && c.dateEcheance && new Date(c.dateEcheance) < today;

                  return (
                    <tr key={`${c.id}-${idx}`} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40">
                      <td className="p-3 font-bold text-slate-900 dark:text-slate-100">
                        {c.fournisseur}
                      </td>
                      <td className="p-3">{c.banque || '-'}</td>
                      <td className="p-3 font-mono">{c.numero || '-'}</td>
                      <td className="p-3 font-bold text-slate-900 dark:text-slate-100">
                        {formatMoney(c.montant, data.parametres.devise)}
                      </td>
                      <td className="p-3">
                        <span className={isOverdue ? 'text-rose-600 font-bold' : ''}>
                          {c.dateEcheance ? new Date(c.dateEcheance).toLocaleDateString('fr-FR') : '-'}
                          {isOverdue && ' ⚠️'}
                        </span>
                      </td>
                      <td className="p-3">
                        <select
                          value={c.etat}
                          onChange={(e) =>
                            handleStatusChange(c.id, e.target.value as 'en_attente' | 'payé' | 'annulé')
                          }
                          className={`px-2 py-1 rounded text-[11px] font-bold border ${
                            c.etat === 'en_attente'
                              ? 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300'
                              : c.etat === 'payé'
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300'
                              : 'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-300'
                          }`}
                        >
                          <option value="en_attente">En attente</option>
                          <option value="payé">Payé</option>
                          <option value="annulé">Annulé</option>
                        </select>
                      </td>
                      <td className="p-3 text-right">
                        <button
                          onClick={() => setDeleteTargetId(c.id)}
                          className="p-1.5 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded transition-colors cursor-pointer"
                          title="Supprimer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ADD MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 w-full max-w-md p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800 mb-4">
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                Nouveau Chèque Fournisseur
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddCheque} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-600 dark:text-slate-400 font-semibold mb-1">
                  Fournisseur *
                </label>
                <div className="flex gap-1">
                  <select
                    required
                    value={fournisseur}
                    onChange={(e) => setFournisseur(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
                  >
                    {data.fournisseurs.map((f) => (
                      <option key={f.nom} value={f.nom}>
                        {f.nom}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => {
                      setNewFournNom('');
                      setIsFournModalOpen(true);
                    }}
                    className="px-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg flex items-center justify-center font-bold cursor-pointer"
                    title="Ajouter Fournisseur"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 dark:text-slate-400 font-semibold mb-1">
                    Banque *
                  </label>
                  <select
                    value={banque}
                    onChange={(e) => setBanque(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
                  >
                    {moroccanBanks.map((b) => (
                      <option key={b} value={b}>
                        {b}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-slate-600 dark:text-slate-400 font-semibold mb-1">
                    N° Chèque
                  </label>
                  <input
                    type="text"
                    value={numero}
                    onChange={(e) => setNumero(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 dark:text-slate-400 font-semibold mb-1">
                    Montant ({data.parametres.devise}) *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={montant}
                    onChange={(e) =>
                      setMontant(e.target.value ? parseFloat(e.target.value) : '')
                    }
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
                  />
                </div>

                <div>
                  <label className="block text-slate-600 dark:text-slate-400 font-semibold mb-1">
                    Date d'Échéance *
                  </label>
                  <input
                    type="date"
                    required
                    value={dateEcheance}
                    onChange={(e) => setDateEcheance(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-lg font-semibold"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700"
                >
                  Enregistrer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL POUR AJOUTER NOUVEAU FOURNISSEUR */}
      {isFournModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 animate-in fade-in duration-200">
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-2xl w-full max-w-md p-5 space-y-4">
            <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
                <Plus className="w-4 h-4 text-blue-600" />
                <span>Ajouter un Nouveau Fournisseur</span>
              </h3>
              <button
                type="button"
                onClick={() => setIsFournModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveFournisseur} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-600 dark:text-slate-400 font-semibold mb-1">
                  Nom du Fournisseur *
                </label>
                <input
                  type="text"
                  required
                  autoFocus
                  value={newFournNom}
                  onChange={(e) => setNewFournNom(e.target.value)}
                  placeholder="ex: Ste Daiko Maroc, Samsung Maghreb..."
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsFournModalOpen(false)}
                  className="px-4 py-2 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 font-medium"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold"
                >
                  Ajouter
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* DELETE CONFIRMATION MODAL */}
      {deleteTargetId !== null && (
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
              </div>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              Voulez-vous vraiment supprimer ce chèque fournisseur ? Cette action est irréversible.
            </p>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setDeleteTargetId(null)}
                className="px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-xl font-semibold text-xs hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={confirmDeleteCheque}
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
