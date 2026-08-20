import React, { useState, useEffect } from 'react';
import { ERPData } from '../types';
import { saveData, logMovement } from '../utils/storage';
import {
  googleSignIn,
  logoutDrive,
  getAccessToken,
  initAuth,
  uploadToDrive,
  listDriveBackups,
  downloadDriveFile,
  deleteDriveFile,
  subscribeToSyncStatus,
  triggerAutoSyncToDrive,
  DriveFileItem,
  SyncStatusInfo,
} from '../utils/googleDrive';
import { User } from 'firebase/auth';
import {
  Cloud,
  CloudUpload,
  CloudDownload,
  Trash2,
  CheckCircle,
  RefreshCw,
  FileJson,
  ShieldAlert,
  HardDrive,
  LogOut,
  Zap,
  Check,
  AlertCircle,
} from 'lucide-react';

interface GoogleDriveBackupProps {
  data: ERPData;
  onDataChange: () => void;
}

export const GoogleDriveBackup: React.FC<GoogleDriveBackupProps> = ({
  data,
  onDataChange,
}) => {
  const [user, setUser] = useState<User | null>(null);
  const [isConnected, setIsConnected] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [backups, setBackups] = useState<DriveFileItem[]>([]);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [syncStatus, setSyncStatus] = useState<SyncStatusInfo>({
    state: 'disconnected',
    lastSyncTime: null,
    errorMessage: null,
  });

  useEffect(() => {
    const unsubscribeAuth = initAuth(
      (currentUser, token) => {
        setUser(currentUser);
        setIsConnected(true);
        fetchBackups();
      },
      () => {
        setUser(null);
        setIsConnected(false);
        setBackups([]);
      }
    );

    const unsubscribeSync = subscribeToSyncStatus((status) => {
      setSyncStatus(status);
    });

    return () => {
      unsubscribeAuth();
      unsubscribeSync();
    };
  }, []);

  const fetchBackups = async () => {
    setIsLoading(true);
    try {
      const items = await listDriveBackups();
      setBackups(items);
    } catch (err: any) {
      console.error('Erreur chargement sauvegardes:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogin = async () => {
    setIsLoading(true);
    setStatusMessage(null);
    try {
      const result = await googleSignIn();
      if (result) {
        setUser(result.user);
        setIsConnected(true);
        setStatusMessage('✅ Connecté à Google Drive avec succès ! La synchronisation automatique est active.');
        // Initial auto-sync
        triggerAutoSyncToDrive(data, 100);
        await fetchBackups();
      }
    } catch (err: any) {
      setStatusMessage(`❌ Erreur de connexion: ${err.message || 'Échec d\'authentification'}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await logoutDrive();
      setUser(null);
      setIsConnected(false);
      setBackups([]);
      setStatusMessage('Déconnecté de Google Drive.');
    } catch (err: any) {
      console.error('Erreur déconnexion:', err);
    }
  };

  const handleForceSyncNow = () => {
    setStatusMessage(null);
    triggerAutoSyncToDrive(data, 0);
    setStatusMessage('⚡ Synchronisation automatique déclenchée avec succès.');
  };

  const handleCreateBackup = async () => {
    setIsSyncing(true);
    setStatusMessage(null);
    try {
      const now = new Date();
      const timestamp = now.toISOString().replace(/[:.]/g, '-').slice(0, 19);
      const filename = `electro_fennassa_backup_${timestamp}.json`;
      const jsonContent = JSON.stringify(data, null, 2);

      const uploaded = await uploadToDrive(filename, jsonContent, 'application/json');
      logMovement(
        data,
        'Google Drive',
        `Sauvegarde cloud effectuée: ${uploaded.name}`
      );
      saveData(data);
      onDataChange();

      setStatusMessage(`✅ Sauvegarde manuelle réussie sur Google Drive (${uploaded.name})`);
      await fetchBackups();
    } catch (err: any) {
      setStatusMessage(`❌ Échec de la sauvegarde: ${err.message}`);
    } finally {
      setIsSyncing(false);
    }
  };

  const handleRestoreBackup = async (file: DriveFileItem) => {
    const confirmed = window.confirm(
      `⚠️ ATTENTION : Vous allez restaurer la sauvegarde "${file.name}".\nCette action va remplacer toutes les données actuelles de l'application par celles de cette sauvegarde.\n\nVoulez-vous vraiment continuer ?`
    );

    if (!confirmed) return;

    setIsSyncing(true);
    setStatusMessage(null);
    try {
      const rawJson = await downloadDriveFile(file.id);
      const parsedData = JSON.parse(rawJson);

      if (!parsedData || typeof parsedData !== 'object' || !parsedData.produits) {
        throw new Error('Le fichier sélectionné ne semble pas être une sauvegarde ERP valide.');
      }

      saveData(parsedData);
      logMovement(
        parsedData,
        'Google Drive',
        `Restauration effectuée depuis la sauvegarde Drive ${file.name}`
      );
      saveData(parsedData);
      onDataChange();

      setStatusMessage(`🎉 Restauration réussie depuis ${file.name} !`);
    } catch (err: any) {
      setStatusMessage(`❌ Échec de la restauration: ${err.message}`);
    } finally {
      setIsSyncing(false);
    }
  };

  const handleDeleteBackup = async (file: DriveFileItem) => {
    const confirmed = window.confirm(
      `🗑️ Êtes-vous sûr de vouloir supprimer définitivement la sauvegarde "${file.name}" de votre Google Drive ?\nCette action est irréversible.`
    );

    if (!confirmed) return;

    setIsSyncing(true);
    try {
      await deleteDriveFile(file.id);
      setStatusMessage(`Fichier "${file.name}" supprimé de Google Drive.`);
      await fetchBackups();
    } catch (err: any) {
      setStatusMessage(`❌ Erreur de suppression: ${err.message}`);
    } finally {
      setIsSyncing(false);
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-blue-50 dark:bg-blue-950/50 text-blue-600 rounded-xl border border-blue-200 dark:border-blue-800">
            <Cloud className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100">
              Google Drive Cloud Sync & Backups
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Synchronisation automatique à chaque action et gestion des sauvegardes sur Google Drive.
            </p>
          </div>
        </div>

        {isConnected && (
          <button
            onClick={fetchBackups}
            disabled={isLoading || isSyncing}
            className="px-3 py-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            <span>Actualiser</span>
          </button>
        )}
      </div>

      {statusMessage && (
        <div className="p-4 bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 text-blue-800 dark:text-blue-300 rounded-xl text-xs font-semibold flex items-center gap-2">
          <span>{statusMessage}</span>
        </div>
      )}

      {/* AUTO-SYNC ACTIVE STATUS BANNER */}
      {isConnected && (
        <div className="bg-gradient-to-r from-emerald-500/10 via-blue-500/10 to-transparent border border-emerald-500/30 dark:border-emerald-500/20 rounded-2xl p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-emerald-500 text-white rounded-xl shadow-xs">
              <Zap className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  Synchronisation Automatique Continue Active
                </h3>
                <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 rounded-full text-[10px] font-bold">
                  En Direct
                </span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                Chaque action effectuée dans l'ERP (stock, vente, achat, crédit, facture, devis) est instantanément synchronisée sur votre Google Drive.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-right hidden sm:block">
              <div className="text-[11px] text-slate-500 dark:text-slate-400">Dernière synchronisation</div>
              <div className="text-xs font-mono font-bold text-slate-800 dark:text-slate-200">
                {syncStatus.lastSyncTime ? `${syncStatus.lastSyncTime}` : 'En attente'}
              </div>
            </div>
            <button
              onClick={handleForceSyncNow}
              disabled={syncStatus.state === 'syncing'}
              className="px-3 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors shadow-sm cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${syncStatus.state === 'syncing' ? 'animate-spin' : ''}`} />
              <span>Synchroniser maintenant</span>
            </button>
          </div>
        </div>
      )}

      {/* LOGIN CARD */}
      {!isConnected ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 shadow-sm text-center space-y-5">
          <div className="w-16 h-16 bg-blue-50 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-800 text-blue-600 rounded-2xl flex items-center justify-center mx-auto">
            <HardDrive className="w-8 h-8" />
          </div>

          <div className="max-w-md mx-auto space-y-2">
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
              Connexion à votre compte Google Drive
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Connectez votre compte Google pour activer la synchronisation automatique en temps réel à chaque action sur votre Google Drive.
            </p>
          </div>

          <div className="pt-2 flex justify-center">
            {/* Official Material Google Sign-In Button */}
            <button
              onClick={handleLogin}
              disabled={isLoading}
              className="inline-flex items-center gap-3 bg-white hover:bg-slate-50 text-slate-700 font-semibold border border-slate-300 rounded-xl px-5 py-3 text-xs shadow-md hover:shadow-lg transition-all disabled:opacity-50 cursor-pointer"
            >
              <svg className="w-5 h-5" viewBox="0 0 48 48">
                <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
                <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
                <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
                <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
              </svg>
              <span>{isLoading ? 'Connexion en cours...' : 'Se connecter avec Google'}</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {/* USER ACCOUNT CARD & ACTION BANNER */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              {user?.photoURL ? (
                <img
                  src={user.photoURL}
                  alt={user.displayName || 'Google User'}
                  className="w-12 h-12 rounded-full border-2 border-emerald-500 shadow-sm"
                />
              ) : (
                <div className="w-12 h-12 rounded-full bg-blue-600 text-white font-bold flex items-center justify-center text-lg">
                  {user?.displayName ? user.displayName.charAt(0) : 'G'}
                </div>
              )}
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                    {user?.displayName || 'Compte Google'}
                  </h3>
                  <span className="px-2 py-0.5 bg-emerald-100 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-400 rounded-full text-[10px] font-bold flex items-center gap-1">
                    <CheckCircle className="w-3 h-3" /> Connecté
                  </span>
                </div>
                <p className="text-xs text-slate-500">{user?.email}</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={handleCreateBackup}
                disabled={isSyncing}
                className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold flex items-center gap-2 transition-all shadow-md shadow-blue-600/20 cursor-pointer disabled:opacity-50"
              >
                <CloudUpload className="w-4 h-4" />
                <span>{isSyncing ? 'Sauvegarde...' : 'Créer une Sauvegarde Datée'}</span>
              </button>

              <button
                onClick={handleLogout}
                className="px-3 py-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                title="Déconnecter Google Drive"
              >
                <LogOut className="w-4 h-4" />
                <span>Déconnexion</span>
              </button>
            </div>
          </div>

          {/* BACKUPS LIST */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
            <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileJson className="w-4 h-4 text-blue-600" />
                <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  Fichiers et Sauvegardes sur Google Drive ({backups.length})
                </h3>
              </div>
              <span className="text-[11px] text-slate-400">Ordre chronologique</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-700 dark:text-slate-200">
                <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400 font-semibold border-b border-slate-200 dark:border-slate-800">
                  <tr>
                    <th className="p-3">Nom du Fichier</th>
                    <th className="p-3">Dernière Modification</th>
                    <th className="p-3 text-right">Taille</th>
                    <th className="p-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {isLoading ? (
                    <tr>
                      <td colSpan={4} className="p-6 text-center text-slate-400 italic">
                        Chargement des fichiers depuis Google Drive...
                      </td>
                    </tr>
                  ) : backups.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="p-6 text-center text-slate-400 italic">
                        Aucun fichier ERP trouvé sur votre Google Drive. Effectuez une action ou cliquez sur "Créer une Sauvegarde Datée".
                      </td>
                    </tr>
                  ) : (
                    backups.map((b) => {
                      const sizeKb = b.size ? (parseInt(b.size) / 1024).toFixed(1) + ' Ko' : '-';
                      const created = (b.modifiedTime || b.createdTime)
                        ? new Date(b.modifiedTime || b.createdTime!).toLocaleString('fr-FR')
                        : '-';
                      const isAutoSyncFile = b.name.includes('auto_sync');

                      return (
                        <tr key={b.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40">
                          <td className="p-3 font-mono font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                            <FileJson className={`w-4 h-4 shrink-0 ${isAutoSyncFile ? 'text-emerald-500' : 'text-blue-500'}`} />
                            <div className="flex items-center gap-2">
                              <span>{b.name}</span>
                              {isAutoSyncFile && (
                                <span className="px-1.5 py-0.5 bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400 rounded text-[9px] font-sans font-bold">
                                  Auto-Sync Direct
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="p-3 text-slate-500">{created}</td>
                          <td className="p-3 text-right font-mono text-slate-500">{sizeKb}</td>
                          <td className="p-3 text-right">
                            <div className="flex items-center justify-end gap-2">
                              <button
                                onClick={() => handleRestoreBackup(b)}
                                disabled={isSyncing}
                                className="px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-[11px] font-semibold flex items-center gap-1 transition-colors cursor-pointer"
                                title="Remplacer les données actuelles par cette sauvegarde"
                              >
                                <CloudDownload className="w-3.5 h-3.5" />
                                <span>Restaurer</span>
                              </button>

                              <button
                                onClick={() => handleDeleteBackup(b)}
                                disabled={isSyncing}
                                className="p-1.5 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg transition-colors cursor-pointer"
                                title="Supprimer de Google Drive"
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
        </div>
      )}
    </div>
  );
};
