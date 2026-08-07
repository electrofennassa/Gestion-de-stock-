/**
 * Excel / File Import & Export Utility
 */

import * as XLSX from 'xlsx';
import { Product, ERPData } from '../types';
import { generateRef, saveData } from './storage';

export function exportStockToExcel(produits: Product[]): void {
  const data = produits.map((p) => ({
    Référence: p.reference,
    Catégorie: p.categorie,
    Marque: p.marque,
    'Prix Achat': p.prixAchat,
    'Prix Vente': p.prixVente || Math.round(p.prixAchat * 1.3),
    Magasin: p.qP || 0,
    Maison: p.qM || 0,
    Lmaleab: p.qL || 0,
    Total: (p.qP || 0) + (p.qM || 0) + (p.qL || 0),
    Description: p.description || '',
  }));

  const worksheet = XLSX.utils.json_to_sheet(data);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Stock');
  XLSX.writeFile(workbook, 'stock_electro_fennassa.xlsx');
}

export function importProduitsFromFile(
  file: File,
  erpData: ERPData,
  onComplete: (count: number) => void,
  onError: (msg: string) => void
): void {
  const reader = new FileReader();

  reader.onload = (e) => {
    try {
      const result = e.target?.result;
      if (!result) return;
      let rawData: any[];

      if (file.name.endsWith('.json')) {
        rawData = JSON.parse(result as string);
      } else {
        const wb = XLSX.read(result, { type: 'binary' });
        const firstSheetName = wb.SheetNames[0];
        rawData = XLSX.utils.sheet_to_json(wb.Sheets[firstSheetName]);
      }

      if (!Array.isArray(rawData)) {
        rawData = [rawData];
      }

      let importedCount = 0;
      rawData.forEach((row: any) => {
        const ref = row.Référence || row.reference || generateRef(erpData);
        const cat = row.Catégorie || row.categorie || 'Importé';
        const marque = row.Marque || row.marque || 'Importé';

        if (!erpData.categories.includes(cat)) erpData.categories.push(cat);
        if (!erpData.marques.includes(marque)) erpData.marques.push(marque);

        const existingIdx = erpData.produits.findIndex(
          (p) => p.reference?.toLowerCase() === ref.toLowerCase()
        );

        const newProd: Product = {
          id: existingIdx >= 0 ? erpData.produits[existingIdx].id : Date.now() * 1000 + importedCount + Math.floor(Math.random() * 900),
          reference: ref,
          categorie: cat,
          marque: marque,
          prixAchat: parseFloat(row['Prix Achat'] || row.prixAchat || 0),
          prixVente: parseFloat(row['Prix Vente'] || row.prixVente || 0) || Math.round(parseFloat(row['Prix Achat'] || row.prixAchat || 0) * 1.3),
          description: row.Description || row.description || '',
          qP: parseInt(row.Magasin || row.qP || 0),
          qM: parseInt(row.Maison || row.qM || 0),
          qL: parseInt(row.Lmaleab || row.qL || 0),
          dateCreation: new Date().toISOString(),
        };

        if (existingIdx >= 0) {
          erpData.produits[existingIdx] = newProd;
        } else {
          erpData.produits.push(newProd);
        }
        importedCount++;
      });

      saveData(erpData);
      onComplete(importedCount);
    } catch (err: any) {
      onError(err.message || 'Erreur lors du traitement du fichier');
    }
  };

  if (file.name.endsWith('.json')) {
    reader.readAsText(file);
  } else {
    reader.readAsBinaryString(file);
  }
}
