import React, { useState } from 'react';
import { ERPData, Product } from '../types';
import { generateRef, saveData, formatMoney, logMovement } from '../utils/storage';
import { ShoppingCart, CheckCircle, Plus, X } from 'lucide-react';

interface AchatsProps {
  data: ERPData;
  onDataChange: () => void;
}

export const Achats: React.FC<AchatsProps> = ({ data, onDataChange }) => {
  const [ref, setRef] = useState('');
  const [categorie, setCategorie] = useState(data.categories[0] || '');
  const [marque, setMarque] = useState(data.marques[0] || '');
  const [prix, setPrix] = useState<number | ''>('');
  const [fournisseur, setFournisseur] = useState(data.fournisseurs[0]?.nom || '');
  const [description, setDescription] = useState('');
  const [qP, setQP] = useState<number | ''>('');
  const [qM, setQM] = useState<number | ''>('');
  const [qL, setQL] = useState<number | ''>('');

  // Quick-Add Modal States
  const [modalType, setModalType] = useState<'category' | 'marque' | 'fournisseur' | null>(null);
  const [newItemName, setNewItemName] = useState('');
  const [newFournTel, setNewFournTel] = useState('');
  const [newFournVille, setNewFournVille] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const purchaseRef = ref.trim() || generateRef(data);
    const unitPrice = typeof prix === 'number' ? prix : 0;
    const numQP = typeof qP === 'number' ? qP : 0;
    const numQM = typeof qM === 'number' ? qM : 0;
    const numQL = typeof qL === 'number' ? qL : 0;
    const totalQty = numQP + numQM + numQL;

    if (!categorie || !marque || !fournisseur || unitPrice <= 0) {
      alert('Veuillez remplir correctement les champs obligatoires (Catégorie, Marque, Fournisseur, Prix > 0)');
      return;
    }

    if (totalQty <= 0) {
      alert('Veuillez spécifier une quantité supérieure à zéro dans au moins un dépôt');
      return;
    }

    const totalCost = totalQty * unitPrice;

    // Ensure category, brand, supplier exist in lists
    if (!data.categories.includes(categorie)) data.categories.push(categorie);
    if (!data.marques.includes(marque)) data.marques.push(marque);

    // Update existing product stock or create new product
    let prod = data.produits.find((p) => p.reference?.toLowerCase() === purchaseRef.toLowerCase());
    if (prod) {
      prod.qP = (prod.qP || 0) + numQP;
      prod.qM = (prod.qM || 0) + numQM;
      prod.qL = (prod.qL || 0) + numQL;
      if (unitPrice > 0) prod.prixAchat = unitPrice;
    } else {
      const newProd: Product = {
        id: Date.now(),
        reference: purchaseRef,
        categorie,
        marque,
        prixAchat: unitPrice,
        prixVente: Math.round(unitPrice * 1.3),
        description,
        qP: numQP,
        qM: numQM,
        qL: numQL,
        dateCreation: new Date().toISOString(),
      };
      data.produits.push(newProd);
    }

    // Record Purchase transaction
    data.achats.push({
      id: Date.now(),
      date: new Date().toISOString(),
      ref: purchaseRef,
      fourn: fournisseur,
      prix: unitPrice,
      qP: numQP,
      qM: numQM,
      qL: numQL,
      total: totalCost,
    });

    // Capital Adjustments
    data.capital.actuel -= totalCost;
    data.capital.investi += totalCost;
    data.capital.historique.push({
      date: new Date().toISOString(),
      type: 'Achat',
      montant: -totalCost,
      desc: `Achat de ${totalQty}x ${purchaseRef} chez ${fournisseur}`,
    });

    logMovement(data, 'Achat', `Achat ${purchaseRef} chez ${fournisseur} pour ${formatMoney(totalCost, data.parametres.devise)}`);
    saveData(data);

    // Reset Form
    setRef('');
    setPrix('');
    setDescription('');
    setQP('');
    setQM('');
    setQL('');

    onDataChange();
    alert(`✅ Achat enregistré avec succès !\nMontant Total: ${formatMoney(totalCost, data.parametres.devise)}`);
  };

  const handleSaveModal = (e: React.FormEvent) => {
    e.preventDefault();
    const val = newItemName.trim();
    if (!val) return;

    if (modalType === 'category') {
      if (!data.categories.includes(val)) {
        data.categories.push(val);
        data.categories.sort();
      }
      setCategorie(val);
    } else if (modalType === 'marque') {
      if (!data.marques.includes(val)) {
        data.marques.push(val);
        data.marques.sort();
      }
      setMarque(val);
    } else if (modalType === 'fournisseur') {
      const existing = data.fournisseurs.find((f) => f.nom.toLowerCase() === val.toLowerCase());
      if (!existing) {
        data.fournisseurs.push({
          nom: val,
          tel: newFournTel.trim(),
          email: '',
          ville: newFournVille.trim(),
        });
      }
      setFournisseur(val);
    }

    saveData(data);
    onDataChange();

    // Reset and close modal
    setModalType(null);
    setNewItemName('');
    setNewFournTel('');
    setNewFournVille('');
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center gap-2">
        <ShoppingCart className="w-5 h-5 text-blue-600" />
        <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100">
          🛒 Nouvel Achat & Réapprovisionnement Stock
        </h2>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm">
        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-slate-600 dark:text-slate-400 font-semibold mb-1">
                Référence Produit
              </label>
              <input
                type="text"
                value={ref}
                onChange={(e) => setRef(e.target.value)}
                placeholder="Auto (ex: REF-00001)"
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-slate-600 dark:text-slate-400 font-semibold mb-1">
                Catégorie *
              </label>
              <div className="flex gap-1">
                <select
                  required
                  value={categorie}
                  onChange={(e) => setCategorie(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-500"
                >
                  {data.categories.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => {
                    setNewItemName('');
                    setModalType('category');
                  }}
                  className="px-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg flex items-center justify-center font-bold text-sm transition-colors cursor-pointer"
                  title="Ajouter une nouvelle Catégorie"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div>
              <label className="block text-slate-600 dark:text-slate-400 font-semibold mb-1">
                Marque *
              </label>
              <div className="flex gap-1">
                <select
                  required
                  value={marque}
                  onChange={(e) => setMarque(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-500"
                >
                  {data.marques.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => {
                    setNewItemName('');
                    setModalType('marque');
                  }}
                  className="px-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg flex items-center justify-center font-bold text-sm transition-colors cursor-pointer"
                  title="Ajouter une nouvelle Marque"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-600 dark:text-slate-400 font-semibold mb-1">
                Prix Unitaire d'Achat ({data.parametres.devise}) *
              </label>
              <input
                type="number"
                step="0.01"
                required
                value={prix}
                onChange={(e) => setPrix(e.target.value ? parseFloat(e.target.value) : '')}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-slate-600 dark:text-slate-400 font-semibold mb-1">
                Fournisseur *
              </label>
              <div className="flex gap-1">
                <select
                  required
                  value={fournisseur}
                  onChange={(e) => setFournisseur(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-500"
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
                    setNewItemName('');
                    setNewFournTel('');
                    setNewFournVille('');
                    setModalType('fournisseur');
                  }}
                  className="px-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg flex items-center justify-center font-bold text-sm transition-colors cursor-pointer"
                  title="Ajouter un nouveau Fournisseur"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-slate-600 dark:text-slate-400 font-semibold mb-1">
              Description / Notes d'Achat
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-500"
            />
          </div>

          <div className="border-t border-slate-200 dark:border-slate-800 pt-3">
            <span className="block font-bold text-slate-700 dark:text-slate-300 mb-2">
              Quantités par Dépôt
            </span>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-slate-500 dark:text-slate-400 text-[11px] mb-1">
                  Magasin
                </label>
                <input
                  type="number"
                  min="0"
                  value={qP}
                  placeholder="0"
                  onChange={(e) => {
                    const val = e.target.value;
                    setQP(val === '' ? '' : Math.max(0, parseInt(val, 10) || 0));
                  }}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-slate-500 dark:text-slate-400 text-[11px] mb-1">
                  Maison
                </label>
                <input
                  type="number"
                  min="0"
                  value={qM}
                  placeholder="0"
                  onChange={(e) => {
                    const val = e.target.value;
                    setQM(val === '' ? '' : Math.max(0, parseInt(val, 10) || 0));
                  }}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-slate-500 dark:text-slate-400 text-[11px] mb-1">
                  Lmaleab
                </label>
                <input
                  type="number"
                  min="0"
                  value={qL}
                  placeholder="0"
                  onChange={(e) => {
                    const val = e.target.value;
                    setQL(val === '' ? '' : Math.max(0, parseInt(val, 10) || 0));
                  }}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold flex items-center gap-2 shadow-sm transition-colors text-xs"
            >
              <CheckCircle className="w-4 h-4" />
              <span>Valider l'Achat</span>
            </button>
          </div>
        </form>
      </div>

      {/* QUICK ADD MODAL DIALOG */}
      {modalType && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 animate-in fade-in duration-200">
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-2xl w-full max-w-md p-5 space-y-4">
            <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
                <Plus className="w-4 h-4 text-blue-600" />
                <span>
                  {modalType === 'category' && 'Ajouter une Nouvelle Catégorie'}
                  {modalType === 'marque' && 'Ajouter une Nouvelle Marque'}
                  {modalType === 'fournisseur' && 'Ajouter un Nouveau Fournisseur'}
                </span>
              </h3>
              <button
                type="button"
                onClick={() => setModalType(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveModal} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-600 dark:text-slate-400 font-semibold mb-1">
                  {modalType === 'category' && 'Nom de la Catégorie *'}
                  {modalType === 'marque' && 'Nom de la Marque *'}
                  {modalType === 'fournisseur' && 'Nom de la Société / Fournisseur *'}
                </label>
                <input
                  type="text"
                  required
                  autoFocus
                  value={newItemName}
                  onChange={(e) => setNewItemName(e.target.value)}
                  placeholder={
                    modalType === 'category'
                      ? 'ex: Électroménager, Audio...'
                      : modalType === 'marque'
                      ? 'ex: Bosch, Whirlpool, LG...'
                      : 'ex: Ste Daiko Maroc, Samsung Maghreb...'
                  }
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-500"
                />
              </div>

              {modalType === 'fournisseur' && (
                <>
                  <div>
                    <label className="block text-slate-600 dark:text-slate-400 font-semibold mb-1">
                      Téléphone (Optionnel)
                    </label>
                    <input
                      type="text"
                      value={newFournTel}
                      onChange={(e) => setNewFournTel(e.target.value)}
                      placeholder="06 00 00 00 00"
                      className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-600 dark:text-slate-400 font-semibold mb-1">
                      Ville / Adresse (Optionnel)
                    </label>
                    <input
                      type="text"
                      value={newFournVille}
                      onChange={(e) => setNewFournVille(e.target.value)}
                      placeholder="ex: Casablanca, Fès..."
                      className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-500"
                    />
                  </div>
                </>
              )}

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setModalType(null)}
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
    </div>
  );
};
