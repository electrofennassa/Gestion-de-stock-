import { Product } from '../types';

/**
 * Catalogue complet des produits DAIKO Maroc (Daiko.ma)
 * Chaque produit est initialisé avec 3 unités dans chaque dépôt (qP: 3, qM: 3, qL: 3)
 */
export function getDaikoCatalogProducts(): Product[] {
  const now = new Date().toISOString();
  let idCounter = 200000;

  const rawDaikoItems: Array<{
    ref: string;
    cat: string;
    desc: string;
    prixAchat: number;
    prixVente: number;
  }> = [
    // TÉLÉVISEURS & AUDIO (Daiko.ma)
    {
      ref: 'DAIKO-TV32-SMART-AND',
      cat: 'Téléviseurs LED',
      desc: 'Daiko TV LED 32" HD Smart Android TV - Frameless - WiFi - HDMI/USB - Dolby Audio',
      prixAchat: 1450,
      prixVente: 1890,
    },
    {
      ref: 'DAIKO-TV43-FHD-AND',
      cat: 'Téléviseurs LED',
      desc: 'Daiko TV LED 43" Full HD Smart Android TV 11 - Netflix/YouTube - HDR10 - Design sans bordure',
      prixAchat: 2350,
      prixVente: 2990,
    },
    {
      ref: 'DAIKO-TV50-4K-GTV',
      cat: 'Téléviseurs LED',
      desc: 'Daiko TV LED 50" 4K Ultra HD Google TV - Commandes Vocales - Bluetooth 5.0 - HDR10+',
      prixAchat: 3200,
      prixVente: 3990,
    },
    {
      ref: 'DAIKO-TV55-QLED-4K',
      cat: 'Téléviseurs QLED',
      desc: 'Daiko TV QLED 55" 4K UHD Smart TV WebOS - Quantum Dot - Dolby Vision & Atmos - MEMC 60Hz',
      prixAchat: 4100,
      prixVente: 5200,
    },
    {
      ref: 'DAIKO-TV65-QLED-4K',
      cat: 'Téléviseurs QLED',
      desc: 'Daiko TV QLED 65" 4K UHD Smart Google TV - 100% Volume Couleur - HDMI 2.1 - Game Mode',
      prixAchat: 5800,
      prixVente: 7200,
    },
    {
      ref: 'DAIKO-TV75-QLED-PRO',
      cat: 'Téléviseurs QLED',
      desc: 'Daiko TV QLED 75" 4K Ultra HD Smart TV Premium - Écran Géant - Google Assistant - Dual Band WiFi',
      prixAchat: 8900,
      prixVente: 10900,
    },
    {
      ref: 'DAIKO-BS21-120W-BT',
      cat: 'Barres de son',
      desc: 'Daiko Barre de son 2.1 avec Caisson de Basses Sans Fil 120W - Bluetooth - Optique - HDMI ARC',
      prixAchat: 650,
      prixVente: 890,
    },

    // RÉFRIGÉRATEURS & CONGÉLATEURS (Daiko.ma)
    {
      ref: 'DAIKO-REF250-TOP-SILVER',
      cat: 'Réfrigérateurs',
      desc: 'Daiko Réfrigérateur 2 Portes 250 Litres - Defrost - Silencieux - Classe A+ - Silver',
      prixAchat: 2400,
      prixVente: 2990,
    },
    {
      ref: 'DAIKO-REF350-NF-INOX',
      cat: 'Réfrigérateurs',
      desc: 'Daiko Réfrigérateur NoFrost 350 Litres - Multi Air Flow - Poignées Intégrées - Inox Brossé',
      prixAchat: 3600,
      prixVente: 4490,
    },
    {
      ref: 'DAIKO-REF420-INV-NOIR',
      cat: 'Réfrigérateurs',
      desc: 'Daiko Réfrigérateur 420 Litres Smart Inverter NoFrost - Éclairage LED - Noir Mat Premium',
      prixAchat: 4500,
      prixVente: 5600,
    },
    {
      ref: 'DAIKO-REF520-SBS-DIST',
      cat: 'Réfrigérateurs',
      desc: 'Daiko Réfrigérateur Américain Side by Side 520L - Distributeur d\'Eau - Inox - Écran Tactile',
      prixAchat: 6800,
      prixVente: 8400,
    },
    {
      ref: 'DAIKO-CF150-COFFRE',
      cat: 'Congélateurs',
      desc: 'Daiko Congélateur Coffre 150 Litres - Panier de Rangement - Fonction Fast Freeze - Blanc',
      prixAchat: 1650,
      prixVente: 2100,
    },
    {
      ref: 'DAIKO-CF250-COFFRE',
      cat: 'Congélateurs',
      desc: 'Daiko Congélateur Coffre Horizontal 250 Litres - Serrure à Clé - Drainage Facile',
      prixAchat: 2200,
      prixVente: 2790,
    },
    {
      ref: 'DAIKO-CF220-ARM-NF',
      cat: 'Congélateurs',
      desc: 'Daiko Congélateur Armoire Vertical 6 Tiroirs NoFrost 220 Litres - Inox - Régulation Électronique',
      prixAchat: 3800,
      prixVente: 4700,
    },

    // LAVE-LINGE & LAVE-VAISSELLE (Daiko.ma)
    {
      ref: 'DAIKO-LL7KG-FRONT-SILVER',
      cat: 'Lave-linge',
      desc: 'Daiko Lave-linge Hublot 7kg - 1200 tr/min - 15 Programmes - A+++ - Silver',
      prixAchat: 2500,
      prixVente: 3190,
    },
    {
      ref: 'DAIKO-LL8KG-INV-INOX',
      cat: 'Lave-linge',
      desc: 'Daiko Lave-linge Hublot 8kg Moteur Inverter - 1400 tr/min - Lavage Vapeur Hygiène - Inox',
      prixAchat: 3200,
      prixVente: 3990,
    },
    {
      ref: 'DAIKO-LL10KG-INV-DD',
      cat: 'Lave-linge',
      desc: 'Daiko Lave-linge 10kg Inverter Direct Drive - Grande Capacité - Écran LED - Gris Anthracite',
      prixAchat: 4200,
      prixVente: 5200,
    },
    {
      ref: 'DAIKO-LL8KG-TOP-BLANC',
      cat: 'Lave-linge',
      desc: 'Daiko Lave-linge Ouverture par le Dessus 8kg - Tambour Inox - Programmes Automatiques',
      prixAchat: 2100,
      prixVente: 2690,
    },
    {
      ref: 'DAIKO-LV12C-INOX-6P',
      cat: 'Lave-vaisselle',
      desc: 'Daiko Lave-vaisselle 12 Couverts Inox - 6 Programmes - Départ Différé - Option Demi-Charge',
      prixAchat: 2800,
      prixVente: 3490,
    },
    {
      ref: 'DAIKO-LV14C-3PAN-INV',
      cat: 'Lave-vaisselle',
      desc: 'Daiko Lave-vaisselle 14 Couverts 3ème Panier Couverts - Moteur Inverter Silencieux - Inox',
      prixAchat: 3600,
      prixVente: 4490,
    },

    // CUISSON & ENCASTRABLE (Daiko.ma)
    {
      ref: 'DAIKO-CUIS60-4F-INOX',
      cat: 'Cuisinières',
      desc: 'Daiko Cuisinière 60x60 Inox - 4 Feux Gaz - Four Électrique Multifonction - Allumage Une Main',
      prixAchat: 2600,
      prixVente: 3290,
    },
    {
      ref: 'DAIKO-CUIS90-5F-GEANT',
      cat: 'Cuisinières',
      desc: 'Daiko Cuisinière 90x60 Inox - 5 Feux Gaz dont 1 Bruleur Wok - Tournebroche - Sécurité Gaz Total',
      prixAchat: 4200,
      prixVente: 5300,
    },
    {
      ref: 'DAIKO-FOUR60-ENC-CT',
      cat: 'Fours encastrables',
      desc: 'Daiko Four Encastrable 60cm Inox/Verre Noir - Chaleur Tournante 70L - Écran Digital Tactile',
      prixAchat: 2300,
      prixVente: 2890,
    },
    {
      ref: 'DAIKO-PLAQ60-4G-VN',
      cat: 'Tables de cuisson (gaz)',
      desc: 'Daiko Plaque de Cuisson Encastrable 60cm Gaz - Verre Trempé Noir - Grilles en Fonte Indépendantes',
      prixAchat: 1350,
      prixVente: 1690,
    },
    {
      ref: 'DAIKO-PLAQ-IND-4F',
      cat: 'Tables de cuisson (induction)',
      desc: 'Daiko Plaque Induction Encastrable 60cm 4 Foyers Tactile - Booster 7200W - Minuteur Individuel',
      prixAchat: 2400,
      prixVente: 2990,
    },
    {
      ref: 'DAIKO-HOTTE60-PYR-INOX',
      cat: 'Hottes aspirantes',
      desc: 'Daiko Hotte Aspirante Pyramidale 60cm Inox - Débit 650 m3/h - Filtres Aluminium Lavables - LED',
      prixAchat: 850,
      prixVente: 1190,
    },
    {
      ref: 'DAIKO-HOTTE90-INC-TACC',
      cat: 'Hottes aspirantes',
      desc: 'Daiko Hotte Aspirante Inclinée Design 90cm Verre Noir - Commande Tactile - Moteur Puissant 800m3/h',
      prixAchat: 1750,
      prixVente: 2290,
    },
    {
      ref: 'DAIKO-MO25L-GRILL-DIG',
      cat: 'Micro-ondes',
      desc: 'Daiko Micro-ondes Digital 25 Litres avec Grill 1000W - Inox/Noir - 8 Menus Automatiques',
      prixAchat: 950,
      prixVente: 1290,
    },

    // CLIMATISATION & CHAUFFE-EAU (Daiko.ma)
    {
      ref: 'DAIKO-CLIM09-INV-R32',
      cat: 'Climatiseurs',
      desc: 'Daiko Climatiseur Split 9000 BTU Inverter R32 Chaud/Froid - A++ - Filtre Anti-Bactérien - Ultra Silencieux',
      prixAchat: 2900,
      prixVente: 3590,
    },
    {
      ref: 'DAIKO-CLIM12-INV-R32',
      cat: 'Climatiseurs',
      desc: 'Daiko Climatiseur Split 12000 BTU Smart Inverter R32 - Chaud/Froid - WiFi Ready - Display Masqué',
      prixAchat: 3400,
      prixVente: 4190,
    },
    {
      ref: 'DAIKO-CLIM18-INV-R32',
      cat: 'Climatiseurs',
      desc: 'Daiko Climatiseur Split 18000 BTU Inverter R32 - Refroidissement & Chauffage Rapide 3D Airflow',
      prixAchat: 4800,
      prixVente: 5890,
    },
    {
      ref: 'DAIKO-CLIM24-INV-R32',
      cat: 'Climatiseurs',
      desc: 'Daiko Climatiseur Split 24000 BTU Inverter R32 - Puissance Intensive pour Grands Espaces',
      prixAchat: 6200,
      prixVente: 7500,
    },
    {
      ref: 'DAIKO-CEG-6L-AUTO',
      cat: 'Chauffe-eau gaz',
      desc: 'Daiko Chauffe-eau à Gaz 6 Litres Automatique - Affichage Numérique Température - Sécurité Modulante',
      prixAchat: 880,
      prixVente: 1150,
    },
    {
      ref: 'DAIKO-CEG-10L-AUTO',
      cat: 'Chauffe-eau gaz',
      desc: 'Daiko Chauffe-eau à Gaz 10 Litres Automatique - Basse Pression d\'Eau - Corps Inox',
      prixAchat: 1250,
      prixVente: 1590,
    },
    {
      ref: 'DAIKO-CEE-50L-ELEC',
      cat: 'Chauffe-eau électriques',
      desc: 'Daiko Chauffe-eau Électrique 50 Litres - Résistance Blindée - Émail Vitrifié - Thermostat Réglable',
      prixAchat: 920,
      prixVente: 1190,
    },
    {
      ref: 'DAIKO-CEE-80L-ELEC',
      cat: 'Chauffe-eau électriques',
      desc: 'Daiko Chauffe-eau Électrique 80 Litres - Anode en Magnésium - Isolation Haute Densité',
      prixAchat: 1150,
      prixVente: 1490,
    },

    // PETIT ÉLECTROMÉNAGER (Daiko.ma)
    {
      ref: 'DAIKO-ROB-1200W-INOX',
      cat: 'Robots de cuisine',
      desc: 'Daiko Robot Pétrin Pâtissier Multifonction 1200W - Bol Inox 5.5L - Kit Pâtisserie Complet (Fouet, Crochet, Feuille)',
      prixAchat: 850,
      prixVente: 1190,
    },
    {
      ref: 'DAIKO-AF55L-DIG-AIRFRY',
      cat: 'Friteuses sans huile',
      desc: 'Daiko Friteuse Sans Huile Air Fryer 5.5 Litres 1700W - 8 Programmes Tactiles - Cuisson Saine 360°',
      prixAchat: 620,
      prixVente: 850,
    },
    {
      ref: 'DAIKO-BLENDER-800W-GLASS',
      cat: 'Mixeurs / Blenders',
      desc: 'Daiko Blender Mixeur 800W Bol en Verre Incassable 1.5L - Lames 6 Branched Inox - Pileur de Glace',
      prixAchat: 280,
      prixVente: 390,
    },
    {
      ref: 'DAIKO-CAF-EXP15-BARS',
      cat: 'Cafetières à expresso',
      desc: 'Daiko Machine à Café Expresso 15 Bars Pompe Italienne - Buse Vapeur Cappuccino - Chauffe-Tasses',
      prixAchat: 690,
      prixVente: 950,
    },
    {
      ref: 'DAIKO-ASP-2000W-CYCLONE',
      cat: 'Aspirateurs traîneaux',
      desc: 'Daiko Aspirateur Sans Sac Cyclonique 2000W - Filtre HEPA Lavable - Variateur de Puissance',
      prixAchat: 540,
      prixVente: 750,
    },
    {
      ref: 'DAIKO-CENT-VAP-2400W',
      cat: 'Centrales vapeur',
      desc: 'Daiko Centrale Vapeur 2400W Pression 6 Bars - Autonomie Illimitée - Semelle Céramique Glisse Parfaite',
      prixAchat: 780,
      prixVente: 1090,
    },
  ];

  return rawDaikoItems.map((item) => {
    idCounter++;
    return {
      id: Date.now() + idCounter,
      reference: item.ref,
      categorie: item.cat,
      marque: 'Daiko',
      prixAchat: item.prixAchat,
      prixVente: item.prixVente,
      description: item.desc,
      qP: 3, // 3 en magasin
      qM: 3, // 3 en maison
      qL: 3, // 3 en lmaleab
      dateCreation: now,
    };
  });
}
