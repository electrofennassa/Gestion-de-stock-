/**
 * PDF Generator Utility using jsPDF and jsPDF-AutoTable
 */

import { jsPDF } from 'jspdf';
import 'jspdf-autotable';
import { Facture, Devis, StoreParams } from '../types';
import { formatMoney } from './storage';

export function printFacturePDF(facture: Facture, params: StoreParams) {
  const doc = new jsPDF() as any;
  let y = 15;

  if (params.logo) {
    try {
      doc.addImage(params.logo, 'PNG', 15, y, 30, 20);
    } catch (e) {
      console.warn('Could not add logo image to PDF:', e);
    }
  }

  doc.setFontSize(20);
  doc.setTextColor(37, 99, 235);
  doc.text(params.nom || 'ELECTRO_FENNASSA', 105, y + 5, { align: 'center' });

  doc.setFontSize(9);
  doc.setTextColor(100, 100, 100);
  if (params.adresse) doc.text(params.adresse, 105, y + 15, { align: 'center' });
  if (params.tel) doc.text('Tél: ' + params.tel, 105, y + 20, { align: 'center' });

  y = 45;
  doc.setFontSize(18);
  doc.setTextColor(37, 99, 235);
  doc.text('FACTURE', 105, y, { align: 'center' });

  doc.setFontSize(10);
  doc.setTextColor(0, 0, 0);
  y += 12;
  doc.text(`N°: ${facture.numero}`, 15, y);
  doc.text(`Date: ${new Date(facture.date).toLocaleDateString('fr-FR')}`, 15, y + 7);
  doc.text(`Client: ${facture.client}`, 15, y + 14);

  y += 25;
  doc.autoTable({
    startY: y,
    head: [['Description', 'Qté', 'Prix Unit. HT', 'Total HT']],
    body: [
      [
        facture.description || 'Produits / Électroménager',
        '1',
        formatMoney(facture.montantHT, params.devise),
        formatMoney(facture.montantHT, params.devise),
      ],
    ],
    theme: 'grid',
    headStyles: { fillColor: [37, 99, 235], textColor: 255 },
  });

  y = doc.lastAutoTable.finalY + 10;
  doc.text(`TVA (${facture.tva || 20}%): ${formatMoney(facture.totalTTC - facture.montantHT, params.devise)}`, 195, y, { align: 'right' });
  y += 7;
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text(`Total TTC: ${formatMoney(facture.totalTTC, params.devise)}`, 195, y, { align: 'right' });

  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(150, 150, 150);
  doc.text('Merci de votre confiance ! - ELECTRO_FENNASSA ERP', 105, 280, { align: 'center' });

  doc.save(`Facture_${facture.numero}.pdf`);
}

export function printDevisPDF(devis: Devis, params: StoreParams) {
  const doc = new jsPDF() as any;
  let y = 15;

  if (params.logo) {
    try {
      doc.addImage(params.logo, 'PNG', 15, y, 30, 20);
    } catch (e) {
      console.warn('Could not add logo image to PDF:', e);
    }
  }

  doc.setFontSize(20);
  doc.setTextColor(37, 99, 235);
  doc.text(params.nom || 'ELECTRO_FENNASSA', 105, y + 5, { align: 'center' });

  y = 45;
  doc.setFontSize(18);
  doc.setTextColor(6, 182, 212);
  doc.text('DEVIS', 105, y, { align: 'center' });

  doc.setFontSize(10);
  doc.setTextColor(0, 0, 0);
  y += 12;
  doc.text(`N°: ${devis.numero}`, 15, y);
  doc.text(`Date: ${new Date(devis.date).toLocaleDateString('fr-FR')}`, 15, y + 7);
  doc.text(`Client: ${devis.client}`, 15, y + 14);

  y += 25;
  doc.autoTable({
    startY: y,
    head: [['Description', 'Qté', 'Prix Unit. HT', 'Total HT']],
    body: [
      [
        devis.description || 'Services / Électroménager',
        '1',
        formatMoney(devis.montantHT, params.devise),
        formatMoney(devis.montantHT, params.devise),
      ],
    ],
    theme: 'grid',
    headStyles: { fillColor: [6, 182, 212], textColor: 255 },
  });

  y = doc.lastAutoTable.finalY + 10;
  doc.text(`TVA (${devis.tva || 20}%): ${formatMoney(devis.totalTTC - devis.montantHT, params.devise)}`, 195, y, { align: 'right' });
  y += 7;
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text(`Total TTC: ${formatMoney(devis.totalTTC, params.devise)}`, 195, y, { align: 'right' });

  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(150, 150, 150);
  doc.text('Ce devis est valable 30 jours à compter de sa date d\'émission', 105, 280, { align: 'center' });

  doc.save(`Devis_${devis.numero}.pdf`);
}
