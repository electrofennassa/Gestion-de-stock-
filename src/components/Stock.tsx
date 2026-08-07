import React, { useState } from 'react';
import { Product, ERPData } from '../types';
import { formatMoney, generateRef, saveData, logMovement } from '../utils/storage';
import { exportStockToExcel, importProduitsFromFile } from '../utils/excelExport';
import { getDaikoCatalogProducts } from '../data/daikoCatalog';
import { Plus, Download, Upload, Search, Edit2, Trash2, ArrowUpDown, X, Save, Sparkles, AlertTriangle } from 'lucide-react';

interface StockProps {
  data: ERPData;
  onDataChange: () => void;
}

export const Stock: React.FC<StockProps> = ({ data, onDataChange }) => {
  const [search, setSearch] = useState('');
  const [sortCol, setSortCol] = useState<keyof Product | 'total'>('reference');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editIndex, setEditIndex] = useState<number | null>(null);

  // Deletion modal state
  const [deleteProductRef, setDeleteProductRef] = useState<string | null>(null);
  const [showDeleteAllModal, setShowDeleteAllModal] = useState(false);

  // Form state
  const [formRef, setFormRef] = useState('');
  const [formCat, setFormCat] = useState('');
  const [formMarque, setFormMarque] = useState('');
  const [formPrixAchat, setFormPrixAchat] = useState<number | ''>('');
  const [formPrixVente, setFormPrixVente] = useState<number | ''>('');
  const [formDesc, setFormDesc] = useState('');
  const [formQP, setFormQP] = useState<number | ''>('');
  const [formQM, setFormQM] = useState<number | ''>('');
  const [formQL, setFormQL] = useState<number | ''>('');

  const handleSort = (col: keyof Product | 'total') => {
    if (sortCol === col) {
      setSortDir(sortDir === 'asc' ? 'desc' : 'asc');
    } else {
      setSortCol(col);
      setSortDir('asc');
    }
  };

  const filteredProducts = data.produits.filter((p) => {
    const q = search.toLowerCase();
    return (
      p.reference.toLowerCase().includes(q) ||
      p.categorie.toLowerCase().includes(q) ||
      p.marque.toLowerCase().includes(q) ||
      (p.description && p.description.toLowerCase().includes(q))
    );
  });

  const sortedProducts = [...filteredProducts].sort((a, b) => {
    let va: any = sortCol === 'total' ? (a.qP || 0) + (a.qM || 0) + (a.qL || 0) : a[sortCol] ?? '';
    let vb: any = sortCol === 'total' ? (b.qP || 0) + (b.qM || 0) + (b.qL || 0) : b[sortCol] ?? '';

    if (typeof va === 'string') va = va.toLowerCase();
    if (typeof vb === 'string') vb = vb.toLowerCase();

    if (va < vb) return sortDir === 'asc' ? -1 : 1;
    if (va > vb) return sortDir === 'asc' ? 1 : -1;
    return 0;
  });

  const openModal = (index: number | null = null) => {
    setEditIndex(index);
    if (index !== null) {
      const p = data.produits[index];
      setFormRef(p.reference);
      setFormCat(p.categorie);
      setFormMarque(p.marque);
      setFormPrixAchat(p.prixAchat || '');
      setFormPrixVente(p.prixVente || Math.round((p.prixAchat || 0) * 1.3) || '');
      setFormDesc(p.description || '');
      setFormQP(p.qP || '');
      setFormQM(p.qM || '');
      setFormQL(p.qL || '');
    } else {
      setFormRef(generateRef(data));
      setFormCat(data.categories[0] || '');
      setFormMarque(data.marques[0] || '');
      setFormPrixAchat('');
      setFormPrixVente('');
      setFormDesc('');
      setFormQP('');
      setFormQM('');
      setFormQL('');
    }
    setIsModalOpen(true);
  };

  const saveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formRef.trim() || !formCat || !formMarque) {
      alert('Veuillez remplir les champs obligatoires (Référence, Catégorie, Marque)');
      return;
    }

    if (!data.categories.includes(formCat)) data.categories.push(formCat);
    if (!data.marques.includes(formMarque)) data.marques.push(formMarque);

    const numPrixAchat = typeof formPrixAchat === 'number' ? formPrixAchat : 0;
    const numPrixVente = typeof formPrixVente === 'number' ? formPrixVente : Math.round(numPrixAchat * 1.3);
    const numQP = typeof formQP === 'number' ? formQP : 0;
    const numQM = typeof formQM === 'number' ? formQM : 0;
    const numQL = typeof formQL === 'number' ? formQL : 0;

    const productData: Product = {
      id: editIndex !== null ? data.produits[editIndex].id : Date.now(),
      reference: formRef.trim(),
      categorie: formCat,
      marque: formMarque,
      prixAchat: numPrixAchat,
      prixVente: numPrixVente,
      description: formDesc,
      qP: numQP,
      qM: numQM,
      qL: numQL,
      dateCreation: editIndex !== null ? data.produits[editIndex].dateCreation : new Date().toISOString(),
    };

    if (editIndex !== null) {
      data.produits[editIndex] = productData;
      logMovement(data, 'Modification', `Modification du produit ${productData.reference}`);
    } else {
      data.produits.push(productData);
      logMovement(data, 'Création', `Ajout du nouveau produit ${productData.reference}`);
    }

    saveData(data);
    setIsModalOpen(false);
    onDataChange();
  };

  const confirmDeleteProduct = () => {
    if (!deleteProductRef) return;
    const idx = data.produits.findIndex((p) => p.reference === deleteProductRef);
    if (idx !== -1) {
      const p = data.produits[idx];
      data.produits.splice(idx, 1);
      logMovement(data, 'Suppression', `Suppression du produit ${p.reference}`);
      saveData(data);
      onDataChange();
    }
    setDeleteProductRef(null);
  };

  const confirmDeleteAllProducts = () => {
    const count = data.produits.length;
    data.produits = [];
    logMovement(data, 'Suppression globale', `Suppression de l'ensemble des ${count} produits du stock`);
    saveData(data);
    onDataChange();
    setShowDeleteAllModal(false);
  };

  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    importProduitsFromFile(
      file,
      data,
      (count) => {
        alert(`✅ ${count} produits importés avec succès !`);
        logMovement(data, 'Import', `Import de ${count} produits depuis ${file.name}`);
        onDataChange();
      },
      (err) => {
        alert(`❌ Erreur d'importation: ${err}`);
      }
    );
  };

  // Sub-modal for adding category/marque in Stock
  const [stockModalType, setStockModalType] = useState<'category' | 'marque' | null>(null);
  const [stockNewItemName, setStockNewItemName] = useState('');

  const handleSaveStockModal = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = stockNewItemName.trim();
    if (!trimmed) return;

    if (stockModalType === 'category') {
      if (!data.categories.includes(trimmed)) {
        data.categories.push(trimmed);
        data.categories.sort();
      }
      setFormCat(trimmed);
    } else if (stockModalType === 'marque') {
      if (!data.marques.includes(trimmed)) {
        data.marques.push(trimmed);
        data.marques.sort();
      }
      setFormMarque(trimmed);
    }

    saveData(data);
    onDataChange();
    setStockModalType(null);
    setStockNewItemName('');
  };

  const handleDeleteAllProducts = () => {
    const count = data.produits.length;
    if (count === 0) {
      alert('Le stock est déjà vide.');
      return;
    }
    setShowDeleteAllModal(true);
  };

  const handleLoadDaikoCatalog = () => {
    const daikoProducts = getDaikoCatalogProducts();
    let addedCount = 0;

    daikoProducts.forEach((p) => {
      if (!data.categories.includes(p.categorie)) data.categories.push(p.categorie);
      if (!data.marques.includes(p.marque)) data.marques.push(p.marque);

      const existingIndex = data.produits.findIndex((item) => item.reference === p.reference);
      if (existingIndex >= 0) {
        data.produits[existingIndex].qP = 3;
        data.produits[existingIndex].qM = 3;
        data.produits[existingIndex].qL = 3;
        data.produits[existingIndex].prixAchat = p.prixAchat;
        data.produits[existingIndex].prixVente = p.prixVente;
        data.produits[existingIndex].description = p.description;
      } else {
        data.produits.push(p);
        addedCount++;
      }
    });

    data.categories.sort();
    data.marques.sort();

    logMovement(
      data,
      'Catalogue Daiko',
      `Import/Rechargement du catalogue complet Daiko.ma (${daikoProducts.length} références avec 3 unités/dépôt)`
    );
    saveData(data);
    onDataChange();

    alert(
      `✅ Catalogue Daiko.ma chargé avec succès !\n${daikoProducts.length} références configurées avec 3 unités dans chaque dépôt (Magasin, Maison, Lmaleab).`
    );
  };

  return (
    <div className="space-y-4">
      {/* HEADER CONTROLS */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-3">
        <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100">
          📦 Gestion du Stock ({data.produits.length} produits)
        </h2>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => openModal()}
            className="px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-sm"
          >
            <Plus className="w-4 h-4" />
            <span>Nouveau Produit</span>
          </button>

          <button
            onClick={handleLoadDaikoCatalog}
            className="px-3 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-sm"
            title="Charger les produits Daiko.ma avec 3 unités dans chaque dépôt"
          >
            <Sparkles className="w-4 h-4" />
            <span>Catalogue Daiko.ma (3/dépôt)</span>
          </button>

          <label className="px-3 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer shadow-sm">
            <Upload className="w-4 h-4" />
            <span>Importer</span>
            <input type="file" accept=".xlsx,.xls,.csv,.json" onChange={handleFileImport} className="hidden" />
          </label>

          <button
            onClick={() => exportStockToExcel(data.produits)}
            className="px-3 py-2 bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-sm"
          >
            <Download className="w-4 h-4" />
            <span>Exporter Excel</span>
          </button>

          <button
            onClick={handleDeleteAllProducts}
            className="px-3 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-sm"
            title="Supprimer tous les produits du stock"
          >
            <Trash2 className="w-4 h-4" />
            <span>Supprimer Tout</span>
          </button>
        </div>
      </div>

      {/* SEARCH BAR */}
      <div className="relative">
        <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Rechercher par référence, catégorie, marque ou description..."
          className="w-full pl-9 pr-4 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-xs text-slate-800 dark:text-slate-100 focus:outline-none focus:border-blue-500 transition-colors"
        />
      </div>

      {/* PRODUCTS TABLE */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-700 dark:text-slate-200">
            <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400 font-semibold border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th
                  onClick={() => handleSort('reference')}
                  className="p-3 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  <div className="flex items-center gap-1">
                    <span>Référence</span>
                    <ArrowUpDown className="w-3 h-3 text-slate-400" />
                  </div>
                </th>
                <th
                  onClick={() => handleSort('categorie')}
                  className="p-3 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  <div className="flex items-center gap-1">
                    <span>Catégorie</span>
                    <ArrowUpDown className="w-3 h-3 text-slate-400" />
                  </div>
                </th>
                <th
                  onClick={() => handleSort('marque')}
                  className="p-3 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  <div className="flex items-center gap-1">
                    <span>Marque</span>
                    <ArrowUpDown className="w-3 h-3 text-slate-400" />
                  </div>
                </th>
                <th
                  onClick={() => handleSort('prixAchat')}
                  className="p-3 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  <div className="flex items-center gap-1">
                    <span>Prix Achat</span>
                    <ArrowUpDown className="w-3 h-3 text-slate-400" />
                  </div>
                </th>
                <th className="p-3">Magasin</th>
                <th className="p-3">Maison</th>
                <th className="p-3">Lmaleab</th>
                <th
                  onClick={() => handleSort('total')}
                  className="p-3 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  <div className="flex items-center gap-1">
                    <span>Total Stock</span>
                    <ArrowUpDown className="w-3 h-3 text-slate-400" />
                  </div>
                </th>
                <th className="p-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {sortedProducts.length === 0 ? (
                <tr>
                  <td colSpan={9} className="p-6 text-center text-slate-400 italic">
                    Aucun produit ne correspond à votre recherche.
                  </td>
                </tr>
              ) : (
                sortedProducts.map((p, index) => {
                  const origIdx = data.produits.indexOf(p);
                  const total = (p.qP || 0) + (p.qM || 0) + (p.qL || 0);
                  const badgeColor =
                    total <= 0
                      ? 'bg-rose-100 text-rose-700 dark:bg-rose-950/50 dark:text-rose-400'
                      : total <= 2
                      ? 'bg-amber-100 text-amber-700 dark:bg-amber-950/50 dark:text-amber-400'
                      : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-400';

                  return (
                    <tr
                      key={`${p.id}-${index}`}
                      className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition-colors"
                    >
                      <td className="p-3 font-bold text-slate-900 dark:text-slate-100">{p.reference}</td>
                      <td className="p-3">{p.categorie}</td>
                      <td className="p-3">{p.marque}</td>
                      <td className="p-3 font-medium">{formatMoney(p.prixAchat, data.parametres.devise)}</td>
                      <td className="p-3">{p.qP || 0}</td>
                      <td className="p-3">{p.qM || 0}</td>
                      <td className="p-3">{p.qL || 0}</td>
                      <td className="p-3">
                        <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${badgeColor}`}>
                          {total} p.
                        </span>
                      </td>
                      <td className="p-3 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => openModal(origIdx)}
                            className="p-1.5 text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-950/40 rounded transition-colors"
                            title="Modifier"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => setDeleteProductRef(p.reference)}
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

      {/* CREATE / EDIT MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 w-full max-w-xl p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800 mb-4">
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                {editIndex !== null ? 'Modifier Produit' : 'Nouveau Produit'}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={saveProduct} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-600 dark:text-slate-400 font-semibold mb-1">
                    Référence *
                  </label>
                  <input
                    type="text"
                    required
                    value={formRef}
                    onChange={(e) => setFormRef(e.target.value)}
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
                      value={formCat}
                      onChange={(e) => setFormCat(e.target.value)}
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
                        setStockNewItemName('');
                        setStockModalType('category');
                      }}
                      className="px-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg flex items-center justify-center font-bold transition-colors cursor-pointer"
                      title="Ajouter catégorie"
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
                      value={formMarque}
                      onChange={(e) => setFormMarque(e.target.value)}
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
                        setStockNewItemName('');
                        setStockModalType('marque');
                      }}
                      className="px-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg flex items-center justify-center font-bold transition-colors cursor-pointer"
                      title="Ajouter marque"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 dark:text-slate-400 font-semibold mb-1">
                    Prix d'Achat ({data.parametres.devise}) *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={formPrixAchat}
                    placeholder="0.00"
                    onChange={(e) => {
                      const str = e.target.value;
                      if (str === '') {
                        setFormPrixAchat('');
                      } else {
                        const val = parseFloat(str) || 0;
                        setFormPrixAchat(val);
                        if (formPrixVente === '') setFormPrixVente(Math.round(val * 1.3));
                      }
                    }}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-600 dark:text-slate-400 font-semibold mb-1">
                    Prix de Vente Estimé ({data.parametres.devise})
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={formPrixVente}
                    placeholder="0.00"
                    onChange={(e) => {
                      const str = e.target.value;
                      setFormPrixVente(str === '' ? '' : parseFloat(str) || 0);
                    }}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-600 dark:text-slate-400 font-semibold mb-1">
                  Description / Caractéristiques
                </label>
                <textarea
                  rows={2}
                  value={formDesc}
                  onChange={(e) => setFormDesc(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="border-t border-slate-200 dark:border-slate-800 pt-3">
                <span className="block font-bold text-slate-700 dark:text-slate-300 mb-2">
                  Répartition du Stock Multi-Dépôts
                </span>
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-slate-500 dark:text-slate-400 text-[11px] mb-1">
                      Magasin (Principal)
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={formQP}
                      placeholder="0"
                      onChange={(e) => {
                        const str = e.target.value;
                        setFormQP(str === '' ? '' : Math.max(0, parseInt(str, 10) || 0));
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
                      value={formQM}
                      placeholder="0"
                      onChange={(e) => {
                        const str = e.target.value;
                        setFormQM(str === '' ? '' : Math.max(0, parseInt(str, 10) || 0));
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
                      value={formQL}
                      placeholder="0"
                      onChange={(e) => {
                        const str = e.target.value;
                        setFormQL(str === '' ? '' : Math.max(0, parseInt(str, 10) || 0));
                      }}
                      className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-500"
                    />
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 border-t border-slate-200 dark:border-slate-800 pt-4 mt-4">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-lg font-semibold hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors flex items-center gap-1.5"
                >
                  <Save className="w-4 h-4" />
                  <span>Enregistrer</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* QUICK ADD SUB-MODAL FOR STOCK */}
      {stockModalType && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 animate-in fade-in duration-200">
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-2xl w-full max-w-md p-5 space-y-4">
            <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
                <Plus className="w-4 h-4 text-blue-600" />
                <span>
                  {stockModalType === 'category' && 'Ajouter une Nouvelle Catégorie'}
                  {stockModalType === 'marque' && 'Ajouter une Nouvelle Marque'}
                </span>
              </h3>
              <button
                type="button"
                onClick={() => setStockModalType(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveStockModal} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-600 dark:text-slate-400 font-semibold mb-1">
                  {stockModalType === 'category' ? 'Nom de la Catégorie *' : 'Nom de la Marque *'}
                </label>
                <input
                  type="text"
                  required
                  autoFocus
                  value={stockNewItemName}
                  onChange={(e) => setStockNewItemName(e.target.value)}
                  placeholder={
                    stockModalType === 'category' ? 'ex: Électroménager, Audio...' : 'ex: Bosch, Samsung...'
                  }
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setStockModalType(null)}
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
      {/* DELETE SINGLE PRODUCT MODAL */}
      {deleteProductRef !== null && (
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
                  Produit: <strong className="text-slate-800 dark:text-slate-200">{deleteProductRef}</strong>
                </p>
              </div>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              Voulez-vous vraiment supprimer ce produit du stock ? Cette action est irréversible.
            </p>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setDeleteProductRef(null)}
                className="px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-xl font-semibold text-xs hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={confirmDeleteProduct}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl font-semibold text-xs transition-colors shadow-sm"
              >
                Supprimer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DELETE ALL PRODUCTS MODAL */}
      {showDeleteAllModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-rose-200 dark:border-rose-900/50 w-full max-w-sm p-5 shadow-2xl space-y-4">
            <div className="flex items-center gap-3 text-rose-600 dark:text-rose-400">
              <div className="p-2.5 bg-rose-100 dark:bg-rose-950/60 rounded-xl">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 dark:text-slate-100 text-sm">
                  Vider tout le catalogue ({data.produits.length} produits)
                </h3>
              </div>
            </div>

            <p className="text-xs text-rose-600 dark:text-rose-400 font-medium leading-relaxed bg-rose-50 dark:bg-rose-950/40 p-3 rounded-xl border border-rose-200 dark:border-rose-900/50">
              ⚠️ ATTENTION : Voulez-vous vraiment SUPPRIMER TOUS LES {data.produits.length} PRODUITS du stock ? Cette action videra entièrement votre catalogue de produits.
            </p>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setShowDeleteAllModal(false)}
                className="px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-xl font-semibold text-xs hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={confirmDeleteAllProducts}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl font-semibold text-xs transition-colors shadow-sm"
              >
                Tout Supprimer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
