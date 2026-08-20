import { initializeApp } from 'firebase/app';
import {
  getAuth,
  signInWithPopup,
  GoogleAuthProvider,
  onAuthStateChanged,
  User,
} from 'firebase/auth';
import firebaseConfig from '../../firebase-applet-config.json';
import { ERPData } from '../types';

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);

const provider = new GoogleAuthProvider();
provider.addScope('https://www.googleapis.com/auth/drive');
provider.addScope('https://www.googleapis.com/auth/drive.file');
provider.addScope('https://www.googleapis.com/auth/drive.metadata');

let isSigningIn = false;
let cachedAccessToken: string | null = localStorage.getItem('google_drive_access_token');

export interface DriveFileItem {
  id: string;
  name: string;
  mimeType: string;
  createdTime?: string;
  modifiedTime?: string;
  size?: string;
}

export type SyncState = 'idle' | 'syncing' | 'synced' | 'error' | 'disconnected';

export interface SyncStatusInfo {
  state: SyncState;
  lastSyncTime: string | null;
  errorMessage: string | null;
}

let currentSyncStatus: SyncStatusInfo = {
  state: cachedAccessToken ? 'idle' : 'disconnected',
  lastSyncTime: localStorage.getItem('google_drive_last_sync') || null,
  errorMessage: null,
};

const syncListeners = new Set<(status: SyncStatusInfo) => void>();

function notifySyncListeners() {
  syncListeners.forEach((listener) => {
    try {
      listener(currentSyncStatus);
    } catch (e) {
      console.error('Error in sync listener:', e);
    }
  });
}

export function subscribeToSyncStatus(listener: (status: SyncStatusInfo) => void) {
  syncListeners.add(listener);
  listener(currentSyncStatus);
  return () => {
    syncListeners.delete(listener);
  };
}

export const initAuth = (
  onAuthSuccess?: (user: User, token: string) => void,
  onAuthFailure?: () => void
) => {
  return onAuthStateChanged(auth, async (user: User | null) => {
    if (user) {
      const token = await getAccessToken();
      if (token) {
        currentSyncStatus = {
          ...currentSyncStatus,
          state: currentSyncStatus.lastSyncTime ? 'synced' : 'idle',
          errorMessage: null,
        };
        notifySyncListeners();
        if (onAuthSuccess) onAuthSuccess(user, token);
      } else {
        currentSyncStatus = { ...currentSyncStatus, state: 'disconnected' };
        notifySyncListeners();
        if (onAuthFailure) onAuthFailure();
      }
    } else {
      cachedAccessToken = null;
      localStorage.removeItem('google_drive_access_token');
      currentSyncStatus = { ...currentSyncStatus, state: 'disconnected' };
      notifySyncListeners();
      if (onAuthFailure) onAuthFailure();
    }
  });
};

export const googleSignIn = async (): Promise<{ user: User; accessToken: string } | null> => {
  try {
    isSigningIn = true;
    const result = await signInWithPopup(auth, provider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    if (!credential?.accessToken) {
      throw new Error("Impossible d'obtenir le jeton d'accès Google Drive.");
    }

    cachedAccessToken = credential.accessToken;
    localStorage.setItem('google_drive_access_token', credential.accessToken);
    currentSyncStatus = {
      state: 'idle',
      lastSyncTime: currentSyncStatus.lastSyncTime,
      errorMessage: null,
    };
    notifySyncListeners();
    return { user: result.user, accessToken: cachedAccessToken };
  } catch (error: any) {
    console.error('Erreur de connexion Google:', error);
    currentSyncStatus = {
      state: 'error',
      lastSyncTime: currentSyncStatus.lastSyncTime,
      errorMessage: error.message || 'Erreur de connexion Google',
    };
    notifySyncListeners();
    throw error;
  } finally {
    isSigningIn = false;
  }
};

export const getAccessToken = async (): Promise<string | null> => {
  if (cachedAccessToken) return cachedAccessToken;
  const stored = localStorage.getItem('google_drive_access_token');
  if (stored) {
    cachedAccessToken = stored;
    return stored;
  }
  return null;
};

export const logoutDrive = async () => {
  await auth.signOut();
  cachedAccessToken = null;
  localStorage.removeItem('google_drive_access_token');
  localStorage.removeItem('google_drive_autosync_file_id');
  currentSyncStatus = {
    state: 'disconnected',
    lastSyncTime: null,
    errorMessage: null,
  };
  notifySyncListeners();
};

/**
 * Upload a file (JSON or PDF) to Google Drive
 */
export async function uploadToDrive(
  filename: string,
  content: string | Blob,
  mimeType: string = 'application/json'
): Promise<DriveFileItem> {
  const token = await getAccessToken();
  if (!token) {
    throw new Error("Non connecté à Google Drive. Veuillez vous connecter d'abord.");
  }

  const metadata = {
    name: filename,
    mimeType: mimeType,
  };

  const form = new FormData();
  form.append('metadata', new Blob([JSON.stringify(metadata)], { type: 'application/json' }));
  form.append('file', content instanceof Blob ? content : new Blob([content], { type: mimeType }));

  const response = await fetch(
    'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,mimeType,createdTime,size',
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: form,
    }
  );

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Erreur lors de l'envoi sur Google Drive: ${errText}`);
  }

  return await response.json();
}

/**
 * List ERP Backups on Google Drive
 */
export async function listDriveBackups(): Promise<DriveFileItem[]> {
  const token = await getAccessToken();
  if (!token) {
    return [];
  }

  const q = "name contains 'electro_fennassa_' and trashed = false";
  const url = `https://www.googleapis.com/drive/v3/files?q=${encodeURIComponent(
    q
  )}&fields=files(id,name,mimeType,createdTime,modifiedTime,size)&orderBy=createdTime desc`;

  const response = await fetch(url, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    throw new Error('Erreur de lecture des fichiers Google Drive.');
  }

  const data = await response.json();
  return data.files || [];
}

/**
 * Read content of a JSON file from Google Drive
 */
export async function downloadDriveFile(fileId: string): Promise<string> {
  const token = await getAccessToken();
  if (!token) {
    throw new Error('Non connecté à Google Drive.');
  }

  const response = await fetch(
    `https://www.googleapis.com/drive/v3/files/${fileId}?alt=media`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  if (!response.ok) {
    throw new Error('Impossible de télécharger le fichier depuis Google Drive.');
  }

  return await response.text();
}

/**
 * Delete a file from Google Drive
 */
export async function deleteDriveFile(fileId: string): Promise<void> {
  const token = await getAccessToken();
  if (!token) {
    throw new Error('Non connecté à Google Drive.');
  }

  const response = await fetch(`https://www.googleapis.com/drive/v3/files/${fileId}`, {
    method: 'DELETE',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    throw new Error('Impossible de supprimer le fichier de Google Drive.');
  }
}

/**
 * Auto-Sync Engine: Automatically updates or uploads the ERP database to Google Drive on every action
 */
let autoSyncDebounceTimer: NodeJS.Timeout | null = null;

export function triggerAutoSyncToDrive(data: ERPData, delayMs: number = 600): void {
  if (autoSyncDebounceTimer) {
    clearTimeout(autoSyncDebounceTimer);
  }

  autoSyncDebounceTimer = setTimeout(async () => {
    const token = await getAccessToken();
    if (!token) {
      currentSyncStatus = {
        state: 'disconnected',
        lastSyncTime: currentSyncStatus.lastSyncTime,
        errorMessage: null,
      };
      notifySyncListeners();
      return;
    }

    currentSyncStatus = {
      state: 'syncing',
      lastSyncTime: currentSyncStatus.lastSyncTime,
      errorMessage: null,
    };
    notifySyncListeners();

    try {
      const filename = 'electro_fennassa_auto_sync.json';
      const jsonContent = JSON.stringify(data, null, 2);
      let fileId = localStorage.getItem('google_drive_autosync_file_id');

      let success = false;
      if (fileId) {
        try {
          const response = await fetch(
            `https://www.googleapis.com/upload/drive/v3/files/${fileId}?uploadType=media`,
            {
              method: 'PATCH',
              headers: {
                Authorization: `Bearer ${token}`,
                'Content-Type': 'application/json',
              },
              body: jsonContent,
            }
          );
          if (response.ok) {
            success = true;
          } else {
            // File might have been deleted on Drive or token issue
            localStorage.removeItem('google_drive_autosync_file_id');
          }
        } catch (patchErr) {
          console.warn('Patch failed, trying full re-upload:', patchErr);
          localStorage.removeItem('google_drive_autosync_file_id');
        }
      }

      if (!success) {
        const uploaded = await uploadToDrive(filename, jsonContent, 'application/json');
        if (uploaded && uploaded.id) {
          localStorage.setItem('google_drive_autosync_file_id', uploaded.id);
        }
      }

      const now = new Date();
      const timeFormatted = now.toLocaleTimeString('fr-FR', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      });
      localStorage.setItem('google_drive_last_sync', timeFormatted);

      currentSyncStatus = {
        state: 'synced',
        lastSyncTime: timeFormatted,
        errorMessage: null,
      };
      notifySyncListeners();
    } catch (err: any) {
      console.error('Erreur synchronisation automatique Google Drive:', err);
      currentSyncStatus = {
        state: 'error',
        lastSyncTime: currentSyncStatus.lastSyncTime,
        errorMessage: err.message || 'Erreur lors de la synchronisation automatique',
      };
      notifySyncListeners();
    }
  }, delayMs);
}
