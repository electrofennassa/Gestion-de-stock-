/**
 * ELECTRO_FENNASSA ERP PRO V3 - TypeScript Types Definitions
 */

export interface Product {
  id: number;
  reference: string;
  categorie: string;
  marque: string;
  prixAchat: number;
  prixVente?: number;
  description?: string;
  qP: number; // Stock Magasin (Principal)
  qM: number; // Stock Maison
  qL: number; // Stock Lmaleab
  dateCreation?: string;
}

export interface VenteItem {
  produitId: number;
  produitRef: string;
  qte: number;
  prix: number;
  depot: 'qP' | 'qM' | 'qL';
}

export interface Vente {
  id: number;
  date: string;
  produitId: number;
  produitRef: string;
  qte: number;
  total: number;
  benefice: number;
  modePaiement: 'Espèces' | 'Crédit' | 'Chèque';
  depot: 'qP' | 'qM' | 'qL';
}

export interface Achat {
  id: number;
  date: string;
  ref: string;
  fourn: string;
  prix: number;
  qP: number;
  qM: number;
  qL: number;
  total: number;
}

export interface PaiementAvance {
  montant: number;
  date: string;
}

export interface Credit {
  id: number;
  clientNom: string;
  clientTel?: string;
  totalCredit: number;
  avances: number;
  ventes?: number[];
  paiements: PaiementAvance[];
}

export interface ChequeClient {
  id: number;
  type: 'reçu';
  nom: string;
  banque?: string;
  numero?: string;
  dateEcheance?: string;
  montant: number;
  etat: 'en_attente' | 'encaissé' | 'rejeté';
  tel?: string;
}

export interface ChequeFournisseur {
  id: number;
  fournisseur: string;
  banque: string;
  numero?: string;
  dateEcheance: string;
  montant: number;
  etat: 'en_attente' | 'payé' | 'annulé';
}

export interface Fournisseur {
  nom: string;
  tel?: string;
  email?: string;
  ville?: string;
}

export interface Facture {
  id: number;
  numero: string;
  date: string;
  client: string;
  description?: string;
  montantHT: number;
  tva: number;
  totalTTC: number;
  statut: 'Payée' | 'En attente' | 'Annulée';
}

export interface Devis {
  id: number;
  numero: string;
  date: string;
  client: string;
  description?: string;
  montantHT: number;
  tva: number;
  totalTTC: number;
  statut: 'En attente' | 'Accepté' | 'Refusé';
}

export interface CapitalHistorique {
  date: string;
  type: string;
  montant: number;
  desc?: string;
}

export interface Capital {
  initial: number;
  actuel: number;
  investi: number;
  historique: CapitalHistorique[];
}

export interface Mouvement {
  date: string;
  type: string;
  description: string;
  user: string;
}

export interface StoreParams {
  nom: string;
  devise: string;
  adresse: string;
  tel: string;
  email: string;
  tva: number;
  logo: string | null;
}

export interface ERPData {
  version: number;
  produits: Product[];
  ventes: Vente[];
  achats: Achat[];
  credits: Credit[];
  cheques: ChequeClient[];
  chequesFournisseurs: ChequeFournisseur[];
  fournisseurs: Fournisseur[];
  factures: Facture[];
  devis: Devis[];
  mouvements: Mouvement[];
  capital: Capital;
  categories: string[];
  marques: string[];
  parametres: StoreParams;
  lastRef: number;
}

export type ViewType =
  | 'dashboard'
  | 'stock'
  | 'achats'
  | 'ventes'
  | 'credits'
  | 'cheques'
  | 'cheques-fournisseurs'
  | 'fournisseurs'
  | 'factures'
  | 'devis'
  | 'inventaire'
  | 'benefices'
  | 'capital'
  | 'mouvements'
  | 'google-drive'
  | 'parametres';
