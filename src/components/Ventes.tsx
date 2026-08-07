import React, { useState } from 'react';
import { ERPData, Product, Vente } from '../types';
import { formatMoney, formatDate, saveData, logMovement } from '../utils/storage';
import { Banknote, Plus, Trash2, CheckCircle2, Search } from 'lucide-react';

interface CartLine {
  id: string;
  selectedProductId: number | null;
  searchQuery: string;
  depot: 'qP' | 'qM' | 'qL';
  qte: number;
  prixVente: number;
}

interface VentesProps {
  data: ERPData;
  onDataChange: () => void;
}

export const Ventes: React.FC<VentesProps> = ({ data, onDataChange }) => {
  const [cart, setCart] = useState<CartLine[]>([
    {
      id: 'line-0',
      selectedProductId: null,
      searchQuery: '',
      depot: 'qP',
      qte: 1,
      prixVente: 0,
    },
  ]);

  const [modePaiement, setModePaiement] = useState<'Espèces' | 'Crédit' | 'Chèque'>('Espèces');

  // Credit Form
  const [creditClient, setCreditClient] = useState('');
  const [creditTel, setCreditTel] = useState('');
  const [creditAvance, setCreditAvance] = useState<number>(0);

  // Check Form
  const [chequeNom, setChequeNom] = useState('');
  const [chequeTel, setChequeTel] = useState('');
  const [chequeBanque, setChequeBanque] = useState('Attijariwafa Bank');
  const [chequeNum, setChequeNum] = useState('');
  const [chequeDate, setChequeDate] = useState('');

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

  const addCartLine = () => {
    setCart([
      ...cart,
      {
        id: `line-${Date.now()}-${Math.random()}`,
        selectedProductId: null,
        searchQuery: '',
        depot: 'qP',
        qte: 1,
        prixVente: 0,
      },
    ]);
  };

  const removeCartLine = (id: string) => {
    if (cart.length <= 1) return;
    setCart(cart.filter((line) => line.id !== id));
  };

  const updateCartLine = (id: string, updates: Partial<CartLine>) => {
    setCart(
      cart.map((line) => {
        if (line.id === id) {
          return { ...line, ...updates };
        }
        return line;
      })
    );
  };

  const selectProductForLine = (lineId: string, product: Product) => {
    updateCartLine(lineId, {
      selectedProductId: product.id,
      searchQuery: `${product.reference} - ${product.categorie} (${product.marque})`,
      prixVente: product.prixVente || Math.round(product.prixAchat * 1.3),
    });
  };

  const calculateGrandTotal = () => {
    return cart.reduce((sum, line) => sum + (line.qte || 0) * (line.prixVente || 0), 0);
  };

  const handleProcessSale = (e: React.FormEvent) => {
    e.preventDefault();

    if (cart.length === 0) {
      alert('Veuillez ajouter au moins un produit au panier.');
      return;
    }

    // Validate cart lines
    for (let i = 0; i < cart.length; i++) {
      const line = cart[i];
      if (!line.selectedProductId) {
        alert(`Veuillez sélectionner un produit valide pour la ligne ${i + 1}.`);
        return;
      }

      const prod = data.produits.find((p) => p.id === line.selectedProductId);
      if (!prod) {
        alert(`Produit introuvable pour la ligne ${i + 1}.`);
        return;
      }

      const available = prod[line.depot] || 0;
      if (line.qte > available) {
        alert(
          `Stock insuffisant pour ${prod.reference} dans le dépôt sélectionné (Disponible: ${available}, Demandé: ${line.qte}).`
        );
        return;
      }

      if (line.qte <= 0 || line.prixVente <= 0) {
        alert(`La quantité et le prix de vente doivent être supérieurs à zéro pour la ligne ${i + 1}.`);
        return;
      }
    }

    // Validate Payment specific details
    if (modePaiement === 'Crédit') {
      if (!creditClient.trim()) {
        alert('Le nom du client est obligatoire pour une vente à crédit.');
        return;
      }
    }

    if (modePaiement === 'Chèque') {
      if (!chequeNom.trim()) {
        alert("L'émetteur du chèque est obligatoire.");
        return;
      }
    }

    const totalSaleAmount = calculateGrandTotal();

    // Deduct stock and record sales
    cart.forEach((line, idx) => {
      const prod = data.produits.find((p) => p.id === line.selectedProductId)!;
      prod[line.depot] -= line.qte;

      const lineTotal = line.qte * line.prixVente;
      const netProfit = lineTotal - line.qte * prod.prixAchat;

      const newVente: Vente = {
        id: Date.now() * 1000 + idx + Math.floor(Math.random() * 900),
        date: new Date().toISOString(),
        produitId: prod.id,
        produitRef: prod.reference,
        qte: line.qte,
        total: lineTotal,
        benefice: netProfit,
        modePaiement,
        depot: line.depot,
      };

      data.ventes.push(newVente);
    });

    // Payment Processing Logic
    if (modePaiement === 'Crédit') {
      let existingCredit = data.credits.find(
        (c) => c.clientNom.toLowerCase() === creditClient.trim().toLowerCase()
      );

      if (existingCredit) {
        existingCredit.totalCredit += totalSaleAmount;
        existingCredit.avances += creditAvance;
        if (creditTel.trim()) existingCredit.clientTel = creditTel.trim();
        if (creditAvance > 0) {
          existingCredit.paiements.push({
            montant: creditAvance,
            date: new Date().toISOString(),
          });
        }
      } else {
        data.credits.push({
          id: Date.now(),
          clientNom: creditClient.trim(),
          clientTel: creditTel.trim(),
          totalCredit: totalSaleAmount,
          avances: creditAvance,
          paiements:
            creditAvance > 0
              ? [{ montant: creditAvance, date: new Date().toISOString() }]
              : [],
        });
      }
    }

    if (modePaiement === 'Chèque') {
      data.cheques.push({
        id: Date.now(),
        type: 'reçu',
        nom: chequeNom.trim(),
        tel: chequeTel.trim(),
        banque: chequeBanque,
        numero: chequeNum.trim(),
        dateEcheance: chequeDate,
        montant: totalSaleAmount,
        etat: 'en_attente',
      });
    }

    // Capital increase
    data.capital.actuel += totalSaleAmount;
    data.capital.historique.push({
      date: new Date().toISOString(),
      type: 'Vente',
      montant: totalSaleAmount,
      desc: `Vente de ${cart.length} article(s) (${modePaiement})`,
    });

    logMovement(
      data,
      'Vente',
      `Vente ${modePaiement} d'un montant de ${formatMoney(totalSaleAmount, data.parametres.devise)}`
    );

    saveData(data);

    // Reset Cart & Form
    setCart([
      {
        id: 'line-0',
        selectedProductId: null,
        searchQuery: '',
        depot: 'qP',
        qte: 1,
        prixVente: 0,
      },
    ]);
    setCreditClient('');
    setCreditTel('');
    setCreditAvance(0);
    setChequeNom('');
    setChequeTel('');
    setChequeNum('');
    setChequeDate('');

    onDataChange();
    alert(`🎉 Vente enregistrée avec succès !\nMontant Total: ${formatMoney(totalSaleAmount, data.parametres.devise)}`);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <Banknote className="w-5 h-5 text-emerald-600" />
        <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100">
          💰 Nouvelle Vente (Caisse Point de Vente)
        </h2>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm">
        <form onSubmit={handleProcessSale} className="space-y-6">
          {/* CART ITEMS */}
          <div className="space-y-4">
            <h3 className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
              Articles à Vendre ({cart.length})
            </h3>

            {cart.map((line, idx) => {
              const selectedProd = data.produits.find((p) => p.id === line.selectedProductId);

              // Filter products matching search
              const searchFiltered = line.searchQuery.trim()
                ? data.produits.filter((p) => {
                    const q = line.searchQuery.toLowerCase();
                    return (
                      p.reference.toLowerCase().includes(q) ||
                      p.categorie.toLowerCase().includes(q) ||
                      p.marque.toLowerCase().includes(q)
                    );
                  })
                : [];

              const availableStock = selectedProd ? selectedProd[line.depot] || 0 : 0;

              return (
                <div
                  key={line.id}
                  className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-700/60 relative space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-blue-600 dark:text-blue-400">
                      Article #{idx + 1}
                    </span>
                    {cart.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeCartLine(line.id)}
                        className="text-rose-500 hover:text-rose-700 p-1 rounded"
                        title="Supprimer cet article"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {/* PRODUCT AUTOCOMPLETE SEARCH */}
                    <div className="relative">
                      <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                        Rechercher & Sélectionner Produit *
                      </label>
                      <div className="relative">
                        <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input
                          type="text"
                          value={line.searchQuery}
                          onChange={(e) => {
                            updateCartLine(line.id, {
                              searchQuery: e.target.value,
                              selectedProductId: null,
                            });
                          }}
                          placeholder="Saisissez réf, catégorie ou marque..."
                          className="w-full pl-8 pr-3 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-500"
                        />
                      </div>

                      {/* AUTOCOMPLETE DROPDOWN */}
                      {!line.selectedProductId && searchFiltered.length > 0 && (
                        <div className="absolute left-0 right-0 top-full mt-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg shadow-xl max-h-48 overflow-y-auto z-30">
                          {searchFiltered.slice(0, 15).map((p, pIdx) => {
                            const tot = (p.qP || 0) + (p.qM || 0) + (p.qL || 0);
                            return (
                              <button
                                key={`${p.id}-${pIdx}`}
                                type="button"
                                onClick={() => selectProductForLine(line.id, p)}
                                className="w-full text-left p-2 hover:bg-blue-50 dark:hover:bg-slate-800 border-b border-slate-100 dark:border-slate-800 text-xs flex justify-between items-center transition-colors"
                              >
                                <div>
                                  <div className="font-bold text-slate-900 dark:text-slate-100">
                                    {p.reference}
                                  </div>
                                  <div className="text-[11px] text-slate-500">
                                    {p.categorie} • {p.marque}
                                  </div>
                                </div>
                                <div className="text-right">
                                  <div className="font-semibold text-emerald-600">
                                    {formatMoney(p.prixVente || p.prixAchat * 1.3, data.parametres.devise)}
                                  </div>
                                  <div className="text-[10px] text-slate-400">Stock: {tot}</div>
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    {/* SELECTED PRODUCT INFO */}
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                        Produit Confirmé
                      </label>
                      <input
                        type="text"
                        readOnly
                        value={
                          selectedProd
                            ? `${selectedProd.reference} (${selectedProd.categorie})`
                            : 'Aucun produit sélectionné'
                        }
                        className="w-full px-3 py-1.5 text-xs bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-600 dark:text-slate-300 font-medium"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                        Dépôt d'Origine
                      </label>
                      <select
                        value={line.depot}
                        onChange={(e) =>
                          updateCartLine(line.id, { depot: e.target.value as 'qP' | 'qM' | 'qL' })
                        }
                        className="w-full px-3 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
                      >
                        <option value="qP">Magasin (Principal)</option>
                        <option value="qM">Maison</option>
                        <option value="qL">Lmaleab</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                        Quantité (Disponible: {availableStock})
                      </label>
                      <input
                        type="number"
                        min="1"
                        max={availableStock || 1}
                        value={line.qte}
                        onChange={(e) =>
                          updateCartLine(line.id, { qte: parseInt(e.target.value) || 1 })
                        }
                        className="w-full px-3 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                        Prix de Vente Unitaire ({data.parametres.devise})
                      </label>
                      <input
                        type="number"
                        step="0.01"
                        value={line.prixVente}
                        onChange={(e) =>
                          updateCartLine(line.id, { prixVente: parseFloat(e.target.value) || 0 })
                        }
                        className="w-full px-3 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
                      />
                    </div>
                  </div>
                </div>
              );
            })}

            <button
              type="button"
              onClick={addCartLine}
              className="px-3 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Ajouter un autre produit au panier</span>
            </button>
          </div>

          {/* PAYMENT MODE & DETAILS */}
          <div className="border-t border-slate-200 dark:border-slate-800 pt-4 space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Mode de Paiement
              </label>
              <select
                value={modePaiement}
                onChange={(e) => setModePaiement(e.target.value as any)}
                className="w-full sm:w-64 px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-semibold text-slate-900 dark:text-slate-100"
              >
                <option value="Espèces">Espèces (Cash)</option>
                <option value="Crédit">Crédit Client</option>
                <option value="Chèque">Chèque Client</option>
              </select>
            </div>

            {/* CREDIT FORM FIELDS */}
            {modePaiement === 'Crédit' && (
              <div className="p-4 bg-amber-50/50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/40 rounded-xl space-y-3 text-xs">
                <h4 className="font-bold text-amber-800 dark:text-amber-300">
                  Informations Crédit Client
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                      Nom du Client *
                    </label>
                    <input
                      type="text"
                      required
                      value={creditClient}
                      onChange={(e) => setCreditClient(e.target.value)}
                      placeholder="Nom complet"
                      className="w-full px-3 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                      Téléphone
                    </label>
                    <input
                      type="text"
                      value={creditTel}
                      onChange={(e) => setCreditTel(e.target.value)}
                      placeholder="06XXXXXXXX"
                      className="w-full px-3 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                      Avance Payée ({data.parametres.devise})
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      value={creditAvance}
                      onChange={(e) => setCreditAvance(parseFloat(e.target.value) || 0)}
                      className="w-full px-3 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* CHEQUE FORM FIELDS */}
            {modePaiement === 'Chèque' && (
              <div className="p-4 bg-blue-50/50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-900/40 rounded-xl space-y-3 text-xs">
                <h4 className="font-bold text-blue-800 dark:text-blue-300">
                  Détails du Chèque Client
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                      Émetteur / Nom *
                    </label>
                    <input
                      type="text"
                      required
                      value={chequeNom}
                      onChange={(e) => setChequeNom(e.target.value)}
                      placeholder="Nom émetteur"
                      className="w-full px-3 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                      Téléphone Client
                    </label>
                    <input
                      type="text"
                      value={chequeTel}
                      onChange={(e) => setChequeTel(e.target.value)}
                      placeholder="06XXXXXXXX"
                      className="w-full px-3 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                      Banque
                    </label>
                    <select
                      value={chequeBanque}
                      onChange={(e) => setChequeBanque(e.target.value)}
                      className="w-full px-3 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
                    >
                      {moroccanBanks.map((b) => (
                        <option key={b} value={b}>
                          {b}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                      N° Chèque
                    </label>
                    <input
                      type="text"
                      value={chequeNum}
                      onChange={(e) => setChequeNum(e.target.value)}
                      placeholder="1234567"
                      className="w-full px-3 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                      Date d'Échéance
                    </label>
                    <input
                      type="date"
                      value={chequeDate}
                      onChange={(e) => setChequeDate(e.target.value)}
                      className="w-full px-3 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* GRAND TOTAL SUMMARY */}
          <div className="bg-emerald-50/80 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900/50 p-4 rounded-xl flex items-center justify-between">
            <div>
              <span className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
                Total de la Vente
              </span>
              <div className="text-2xl font-extrabold text-emerald-600 dark:text-emerald-400">
                {formatMoney(calculateGrandTotal(), data.parametres.devise)}
              </div>
            </div>

            <button
              type="submit"
              className="px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg text-xs flex items-center gap-2 shadow-lg shadow-emerald-600/20 transition-all transform hover:-translate-y-0.5"
            >
              <CheckCircle2 className="w-5 h-5" />
              <span>Valider la Vente</span>
            </button>
          </div>
        </form>
      </div>

      {/* RECENT SALES TABLE */}
      <div className="space-y-3">
        <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">
          📜 Historique Récent des Ventes
        </h3>

        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-700 dark:text-slate-200">
              <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400 font-semibold border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="p-3">Date</th>
                  <th className="p-3">Réf Produit</th>
                  <th className="p-3">Quantité</th>
                  <th className="p-3">Dépôt</th>
                  <th className="p-3">Paiement</th>
                  <th className="p-3 text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {data.ventes.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-6 text-center text-slate-400 italic">
                      Aucune vente enregistrée.
                    </td>
                  </tr>
                ) : (
                  [...data.ventes]
                    .reverse()
                    .slice(0, 20)
                    .map((v, idx) => (
                      <tr key={`${v.id}-${idx}`} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40">
                        <td className="p-3 text-slate-500">{formatDate(v.date)}</td>
                        <td className="p-3 font-bold text-slate-900 dark:text-slate-100">
                          {v.produitRef}
                        </td>
                        <td className="p-3 font-semibold">{v.qte}</td>
                        <td className="p-3">
                          {v.depot === 'qP' ? 'Magasin' : v.depot === 'qM' ? 'Maison' : 'Lmaleab'}
                        </td>
                        <td className="p-3">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              v.modePaiement === 'Espèces'
                                ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-400'
                                : v.modePaiement === 'Crédit'
                                ? 'bg-amber-100 text-amber-700 dark:bg-amber-950/50 dark:text-amber-400'
                                : 'bg-blue-100 text-blue-700 dark:bg-blue-950/50 dark:text-blue-400'
                            }`}
                          >
                            {v.modePaiement}
                          </span>
                        </td>
                        <td className="p-3 text-right font-bold text-emerald-600 dark:text-emerald-400">
                          {formatMoney(v.total, data.parametres.devise)}
                        </td>
                      </tr>
                    ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
