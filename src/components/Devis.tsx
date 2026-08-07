import React, { useState } from 'react';
import { ERPData, Devis } from '../types';
import { formatMoney, formatDate, saveData, logMovement } from '../utils/storage';
import { printDevisPDF } from '../utils/pdfGenerator';
import { FileSpreadsheet, Plus, Printer, X, Trash2, AlertTriangle } from 'lucide-react';

interface DevisProps {
  data: ERPData;
  onDataChange: () => void;
}

export const DevisComponent: React.FC<DevisProps> = ({ data, onDataChange }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [deleteTargetId, setDeleteTargetId] = useState<number | null>(null);

  // Form
  const [num, setNum] = useState('');
  const [date, setDate] = useState('');
  const [client, setClient] = useState('');
  const [description, setDescription] = useState('');
  const [montantHT, setMontantHT] = useState<number | ''>('');
  const [tva, setTva] = useState<number>(data.parametres.tva || 20);

  const openModal = () => {
    setNum(`DEV-${String(data.devis.length + 1).padStart(4, '0')}`);
    setDate(new Date().toISOString().split('T')[0]);
    setClient('');
    setDescription('');
    setMontantHT('');
    setTva(data.parametres.tva || 20);
    setIsModalOpen(true);
  };

  const handleCreateDevis = (e: React.FormEvent) => {
    e.preventDefault();
    const ht = typeof montantHT === 'number' ? montantHT : 0;
    if (!client.trim() || ht <= 0) {
      alert('Nom du client et montant HT requis (>0)');
      return;
    }

    const totalTTC = ht * (1 + tva / 100);

    const newDevis: Devis = {
      id: Date.now(),
      numero: num,
      date,
      client: client.trim(),
      description,
      montantHT: ht,
      tva,
      totalTTC,
      statut: 'En attente',
    };

    data.devis.push(newDevis);
    logMovement(data, 'Devis', `Création devis ${num} pour ${client}`);
    saveData(data);

    setIsModalOpen(false);
    printDevisPDF(newDevis, data.parametres);
    onDataChange();
  };

  const confirmDeleteDevis = () => {
    if (deleteTargetId !== null) {
      data.devis = data.devis.filter((d) => d.id !== deleteTargetId);
      saveData(data);
      onDataChange();
      setDeleteTargetId(null);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-2">
          <FileSpreadsheet className="w-5 h-5 text-cyan-600" />
          <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100">
            📋 Gestion des Devis ({data.devis.length})
          </h2>
        </div>

        <button
          onClick={openModal}
          className="px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-sm"
        >
          <Plus className="w-4 h-4" />
          <span>Nouveau Devis</span>
        </button>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-700 dark:text-slate-200">
            <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400 font-semibold border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="p-3">N° Devis</th>
                <th className="p-3">Date</th>
                <th className="p-3">Client</th>
                <th className="p-3">Montant HT</th>
                <th className="p-3">Total TTC</th>
                <th className="p-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {data.devis.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-6 text-center text-slate-400 italic">
                    Aucun devis enregistré.
                  </td>
                </tr>
              ) : (
                data.devis.map((d, idx) => (
                  <tr key={`${d.id}-${idx}`} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40">
                    <td className="p-3 font-bold text-slate-900 dark:text-slate-100">{d.numero}</td>
                    <td className="p-3 text-slate-500">{formatDate(d.date)}</td>
                    <td className="p-3 font-medium">{d.client}</td>
                    <td className="p-3">{formatMoney(d.montantHT, data.parametres.devise)}</td>
                    <td className="p-3 font-bold text-cyan-600 dark:text-cyan-400">
                      {formatMoney(d.totalTTC, data.parametres.devise)}
                    </td>
                    <td className="p-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => printDevisPDF(d, data.parametres)}
                          className="px-2.5 py-1 bg-cyan-600 hover:bg-cyan-700 text-white rounded text-[11px] font-semibold flex items-center gap-1 transition-colors"
                        >
                          <Printer className="w-3 h-3" />
                          <span>PDF</span>
                        </button>
                        <button
                          onClick={() => setDeleteTargetId(d.id)}
                          className="p-1.5 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded transition-colors"
                          title="Supprimer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 w-full max-w-lg p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800 mb-4">
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                Créer Nouveau Devis
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateDevis} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 dark:text-slate-400 font-semibold mb-1">
                    N° Devis
                  </label>
                  <input
                    type="text"
                    readOnly
                    value={num}
                    className="w-full px-3 py-2 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-slate-600 dark:text-slate-400 font-semibold mb-1">
                    Date
                  </label>
                  <input
                    type="date"
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-600 dark:text-slate-400 font-semibold mb-1">
                  Nom / Client *
                </label>
                <input
                  type="text"
                  required
                  value={client}
                  onChange={(e) => setClient(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
                />
              </div>

              <div>
                <label className="block text-slate-600 dark:text-slate-400 font-semibold mb-1">
                  Description des Produits / Proposition
                </label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="ex: Offre TV Samsung 55 QLED + Support"
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 dark:text-slate-400 font-semibold mb-1">
                    Montant HT ({data.parametres.devise}) *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={montantHT}
                    onChange={(e) =>
                      setMontantHT(e.target.value ? parseFloat(e.target.value) : '')
                    }
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
                  />
                </div>

                <div>
                  <label className="block text-slate-600 dark:text-slate-400 font-semibold mb-1">
                    TVA (%)
                  </label>
                  <input
                    type="number"
                    value={tva}
                    onChange={(e) => setTva(parseFloat(e.target.value) || 0)}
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
                  Générer & Imprimer PDF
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
              Voulez-vous vraiment supprimer ce devis ? Cette action est irréversible.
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
                onClick={confirmDeleteDevis}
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
