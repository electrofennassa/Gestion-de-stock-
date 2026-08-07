import React, { useState } from 'react';
import { ERPData } from '../types';
import { saveData, logMovement } from '../utils/storage';
import { Settings, Image as ImageIcon, Save, Trash2, CheckCircle2, Upload, X, Moon, Sun, Palette, AlertTriangle } from 'lucide-react';

interface ParametresProps {
  data: ERPData;
  onDataChange: () => void;
  isDarkMode?: boolean;
  onToggleTheme?: () => void;
}

export const Parametres: React.FC<ParametresProps> = ({
  data,
  onDataChange,
  isDarkMode = false,
  onToggleTheme,
}) => {
  const [nom, setNom] = useState(data.parametres.nom);
  const [devise, setDevise] = useState(data.parametres.devise);
  const [adresse, setAdresse] = useState(data.parametres.adresse || '');
  const [tel, setTel] = useState(data.parametres.tel || '');
  const [email, setEmail] = useState(data.parametres.email || '');
  const [tva, setTva] = useState(data.parametres.tva || 20);
  const [logo, setLogo] = useState<string | null>(data.parametres.logo);

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      alert('Taille d\'image trop grande (maximum 2 Mo)');
      return;
    }

    const reader = new FileReader();
    reader.onload = (ev) => {
      const base64 = ev.target?.result as string;
      setLogo(base64);
      data.parametres.logo = base64;
      saveData(data);
      onDataChange();
    };
    reader.readAsDataURL(file);
  };

  // Confirmation modal states
  const [deleteCatTarget, setDeleteCatTarget] = useState<string | null>(null);
  const [deleteMarqueTarget, setDeleteMarqueTarget] = useState<string | null>(null);
  const [showDeleteLogoConfirm, setShowDeleteLogoConfirm] = useState(false);

  const confirmRemoveLogo = () => {
    setLogo(null);
    data.parametres.logo = null;
    saveData(data);
    onDataChange();
    setShowDeleteLogoConfirm(false);
  };

  const confirmRemoveCategoryTag = () => {
    if (!deleteCatTarget) return;
    data.categories = data.categories.filter((c) => c !== deleteCatTarget);
    saveData(data);
    onDataChange();
    setDeleteCatTarget(null);
  };

  const confirmRemoveMarqueTag = () => {
    if (!deleteMarqueTarget) return;
    data.marques = data.marques.filter((m) => m !== deleteMarqueTarget);
    saveData(data);
    onDataChange();
    setDeleteMarqueTarget(null);
  };

  const handleSaveParams = (e: React.FormEvent) => {
    e.preventDefault();
    data.parametres.nom = nom.trim();
    data.parametres.devise = devise.trim();
    data.parametres.adresse = adresse.trim();
    data.parametres.tel = tel.trim();
    data.parametres.email = email.trim();
    data.parametres.tva = tva;
    data.parametres.logo = logo;

    logMovement(data, 'Paramètres', 'Mise à jour des paramètres du magasin');
    saveData(data);
    onDataChange();
    alert('✅ Paramètres sauvegardés avec succès !');
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center gap-2">
        <Settings className="w-5 h-5 text-blue-600" />
        <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100">
          ⚙️ Paramètres & Configuration de la Société
        </h2>
      </div>

      {/* THEME & APPEARANCE SECTION */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-4">
        <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
          <Palette className="w-4 h-4 text-purple-500" />
          <span>Apparence & Mode d'Affichage</span>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <button
            type="button"
            onClick={() => {
              if (isDarkMode && onToggleTheme) onToggleTheme();
            }}
            className={`p-4 rounded-xl border text-left flex items-start gap-3 transition-all cursor-pointer ${
              !isDarkMode
                ? 'border-blue-500 bg-blue-50/50 dark:bg-blue-900/20 ring-2 ring-blue-500/20'
                : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 bg-slate-50 dark:bg-slate-800/50'
            }`}
          >
            <div className="p-2.5 rounded-lg bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400">
              <Sun className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
                <span>Mode Clair (Light Mode)</span>
                {!isDarkMode && (
                  <span className="px-1.5 py-0.5 rounded bg-blue-600 text-white text-[10px] font-bold">
                    Actif
                  </span>
                )}
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                Interface claire avec fort contraste, idéale pour le jour.
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              if (!isDarkMode && onToggleTheme) onToggleTheme();
            }}
            className={`p-4 rounded-xl border text-left flex items-start gap-3 transition-all cursor-pointer ${
              isDarkMode
                ? 'border-blue-500 bg-slate-800 ring-2 ring-blue-500/20'
                : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 bg-slate-50 dark:bg-slate-800/50'
            }`}
          >
            <div className="p-2.5 rounded-lg bg-slate-800 text-slate-200 dark:bg-slate-700">
              <Moon className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
                <span>Mode Sombre (Dark Mode)</span>
                {isDarkMode && (
                  <span className="px-1.5 py-0.5 rounded bg-blue-600 text-white text-[10px] font-bold">
                    Actif
                  </span>
                )}
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                Interface sombre reposante pour les yeux en faible luminosité.
              </p>
            </div>
          </button>
        </div>
      </div>

      {/* LOGO SECTION */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-4">
        <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
          <ImageIcon className="w-4 h-4 text-blue-500" />
          <span>Logo Officiel du Magasin</span>
        </h3>

        <div className="p-6 border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-xl text-center bg-slate-50/50 dark:bg-slate-800/30">
          {logo ? (
            <div className="space-y-3">
              <img src={logo} alt="Logo Store" className="max-h-24 mx-auto object-contain" />
              <p className="text-xs text-emerald-600 font-semibold flex items-center justify-center gap-1">
                <CheckCircle2 className="w-4 h-4" />
                <span>Logo actif (utilisé dans les factures & devis)</span>
              </p>
              <div className="flex items-center justify-center gap-2 pt-2">
                <label className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold cursor-pointer">
                  Changer Logo
                  <input type="file" accept="image/*" onChange={handleLogoUpload} className="hidden" />
                </label>
                <button
                  type="button"
                  onClick={() => setShowDeleteLogoConfirm(true)}
                  className="px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Supprimer Logo</span>
                </button>
              </div>
            </div>
          ) : (
            <label className="cursor-pointer space-y-2 block">
              <Upload className="w-8 h-8 text-slate-400 mx-auto" />
              <div className="text-xs font-bold text-slate-700 dark:text-slate-300">
                Cliquez pour importer un logo
              </div>
              <p className="text-[11px] text-slate-400">PNG, JPG, SVG • Max 2 Mo</p>
              <input type="file" accept="image/*" onChange={handleLogoUpload} className="hidden" />
            </label>
          )}
        </div>
      </div>

      {/* FORM CONFIG */}
      <form onSubmit={handleSaveParams} className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-4 text-xs">
        <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">
          Coordonnées & Préférences
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-slate-600 dark:text-slate-400 font-semibold mb-1">
              Nom du Magasin / Enseigne *
            </label>
            <input
              type="text"
              required
              value={nom}
              onChange={(e) => setNom(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
            />
          </div>

          <div>
            <label className="block text-slate-600 dark:text-slate-400 font-semibold mb-1">
              Devise *
            </label>
            <input
              type="text"
              required
              value={devise}
              onChange={(e) => setDevise(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-slate-600 dark:text-slate-400 font-semibold mb-1">
              Adresse Physique
            </label>
            <input
              type="text"
              value={adresse}
              onChange={(e) => setAdresse(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
            />
          </div>

          <div>
            <label className="block text-slate-600 dark:text-slate-400 font-semibold mb-1">
              Téléphone
            </label>
            <input
              type="text"
              value={tel}
              onChange={(e) => setTel(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-slate-600 dark:text-slate-400 font-semibold mb-1">
              Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
            />
          </div>

          <div>
            <label className="block text-slate-600 dark:text-slate-400 font-semibold mb-1">
              Taux TVA Par Défaut (%)
            </label>
            <input
              type="number"
              value={tva}
              onChange={(e) => setTva(parseFloat(e.target.value) || 0)}
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
            />
          </div>
        </div>

        {/* TAG MANAGERS */}
        <div className="border-t border-slate-200 dark:border-slate-800 pt-4 space-y-4">
          <div>
            <label className="block text-slate-700 dark:text-slate-300 font-bold mb-2">
              Gestion des Catégories ({data.categories.length})
            </label>
            <div className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto p-2 bg-slate-50 dark:bg-slate-800/50 rounded-lg border border-slate-200 dark:border-slate-700">
              {data.categories.map((c) => (
                <span
                  key={c}
                  className="px-2.5 py-1 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 rounded border border-slate-200 dark:border-slate-700 text-[11px] font-medium flex items-center gap-1.5 shadow-2xs"
                >
                  <span>{c}</span>
                  <button
                    type="button"
                    onClick={() => setDeleteCatTarget(c)}
                    className="text-slate-400 hover:text-rose-500 p-0.5 rounded cursor-pointer"
                    title={`Supprimer la catégorie ${c}`}
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-slate-700 dark:text-slate-300 font-bold mb-2">
              Gestion des Marques ({data.marques.length})
            </label>
            <div className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto p-2 bg-slate-50 dark:bg-slate-800/50 rounded-lg border border-slate-200 dark:border-slate-700">
              {data.marques.map((m) => (
                <span
                  key={m}
                  className="px-2.5 py-1 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 rounded border border-slate-200 dark:border-slate-700 text-[11px] font-medium flex items-center gap-1.5 shadow-2xs"
                >
                  <span>{m}</span>
                  <button
                    type="button"
                    onClick={() => setDeleteMarqueTarget(m)}
                    className="text-slate-400 hover:text-rose-500 p-0.5 rounded cursor-pointer"
                    title={`Supprimer la marque ${m}`}
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="pt-2 flex justify-end">
          <button
            type="submit"
            className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold flex items-center gap-2 shadow-sm transition-colors text-xs"
          >
            <Save className="w-4 h-4" />
            <span>Enregistrer la Configuration</span>
          </button>
        </div>
      </form>

      {/* CONFIRMATION MODALS FOR PARAMETRES */}
      {/* Delete Category Modal */}
      {deleteCatTarget !== null && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 w-full max-w-sm p-5 shadow-2xl space-y-4">
            <div className="flex items-center gap-3 text-rose-600 dark:text-rose-400">
              <div className="p-2.5 bg-rose-100 dark:bg-rose-950/60 rounded-xl">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 dark:text-slate-100 text-sm">
                  Supprimer la catégorie
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Catégorie: <strong className="text-slate-800 dark:text-slate-200">{deleteCatTarget}</strong>
                </p>
              </div>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              Êtes-vous sûr de vouloir supprimer cette catégorie de la liste ?
            </p>
            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setDeleteCatTarget(null)}
                className="px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-xl font-semibold text-xs hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={confirmRemoveCategoryTag}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl font-semibold text-xs transition-colors shadow-sm"
              >
                Supprimer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Marque Modal */}
      {deleteMarqueTarget !== null && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 w-full max-w-sm p-5 shadow-2xl space-y-4">
            <div className="flex items-center gap-3 text-rose-600 dark:text-rose-400">
              <div className="p-2.5 bg-rose-100 dark:bg-rose-950/60 rounded-xl">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 dark:text-slate-100 text-sm">
                  Supprimer la marque
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Marque: <strong className="text-slate-800 dark:text-slate-200">{deleteMarqueTarget}</strong>
                </p>
              </div>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              Êtes-vous sûr de vouloir supprimer cette marque de la liste ?
            </p>
            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setDeleteMarqueTarget(null)}
                className="px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-xl font-semibold text-xs hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={confirmRemoveMarqueTag}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl font-semibold text-xs transition-colors shadow-sm"
              >
                Supprimer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Logo Modal */}
      {showDeleteLogoConfirm && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 w-full max-w-sm p-5 shadow-2xl space-y-4">
            <div className="flex items-center gap-3 text-rose-600 dark:text-rose-400">
              <div className="p-2.5 bg-rose-100 dark:bg-rose-950/60 rounded-xl">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 dark:text-slate-100 text-sm">
                  Supprimer le logo
                </h3>
              </div>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              Voulez-vous vraiment supprimer le logo officiel du magasin ?
            </p>
            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setShowDeleteLogoConfirm(false)}
                className="px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-xl font-semibold text-xs hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={confirmRemoveLogo}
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
