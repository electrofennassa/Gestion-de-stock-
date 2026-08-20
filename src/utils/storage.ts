/**
 * Storage & Data Utility Helper
 */

import { ERPData } from '../types';
import { getDefaultData, DATA_VERSION, STORAGE_KEY } from '../data/initialData';
import { triggerAutoSyncToDrive } from './googleDrive';

export function loadData(): ERPData {
  let savedData = localStorage.getItem(STORAGE_KEY);
  if (savedData) {
    try {
      const parsed = JSON.parse(savedData);
      if (!parsed.version || parsed.version < DATA_VERSION) {
        console.log('🔄 Upgrade data version to v' + DATA_VERSION);
        localStorage.removeItem(STORAGE_KEY);
        savedData = null;
      }
    } catch (e) {
      console.error('Error parsing stored ERP data:', e);
      localStorage.removeItem(STORAGE_KEY);
      savedData = null;
    }
  }

  const data: ERPData = savedData ? JSON.parse(savedData) : getDefaultData();
  const defaults = getDefaultData();

  // Merge any missing keys from default schema
  for (const k in defaults) {
    const key = k as keyof ERPData;
    if (!(key in data)) {
      (data as any)[key] = defaults[key];
    }
  }

  if (!data.chequesFournisseurs) data.chequesFournisseurs = [];
  if (!data.parametres.logo) data.parametres.logo = null;
  if (!data.mouvements) data.mouvements = [];

  // Deduplicate/ensure unique IDs for all entity lists
  const seenIds = new Set<string | number>();
  let nextIdOffset = 1;

  const sanitizeIds = (list: any[]) => {
    if (!Array.isArray(list)) return;
    list.forEach((item) => {
      if (item && item.id !== undefined) {
        if (seenIds.has(item.id)) {
          item.id = Date.now() * 1000 + nextIdOffset++;
        }
        seenIds.add(item.id);
      }
    });
  };

  sanitizeIds(data.produits);
  sanitizeIds(data.ventes);
  sanitizeIds(data.achats);
  sanitizeIds(data.devis);
  sanitizeIds(data.factures);
  sanitizeIds(data.cheques);
  sanitizeIds(data.chequesFournisseurs);
  sanitizeIds(data.credits);

  return data;
}

export function saveData(data: ERPData): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    // Trigger automatic cloud sync to Google Drive on every action
    triggerAutoSyncToDrive(data);
  } catch (err) {
    console.error('Failed to save ERP data to localStorage:', err);
  }
}

export function generateRef(data: ERPData): string {
  data.lastRef = (data.lastRef || 0) + 1;
  saveData(data);
  return 'REF-' + String(data.lastRef).padStart(5, '0');
}

export function formatMoney(amount: number, devise = 'MAD'): string {
  return (amount || 0).toLocaleString('fr-FR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }) + ' ' + (devise || 'MAD');
}

export function formatDate(dateStr?: string): string {
  if (!dateStr) return '-';
  try {
    return new Date(dateStr).toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch (e) {
    return dateStr;
  }
}

export function logMovement(data: ERPData, type: string, description: string): void {
  if (!data.mouvements) data.mouvements = [];
  data.mouvements.unshift({
    date: new Date().toISOString(),
    type,
    description,
    user: 'Nour',
  });
  saveData(data);
}
