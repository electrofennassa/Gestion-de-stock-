/**
 * ELECTRO_FENNASSA ERP PRO V3 - Initial Data Generator
 * Includes 150 real electrical appliance products across Fitco, Daiko, Samsung, LG, Whirlpool, Dolidol.
 */

import { ERPData, Product } from '../types';
import { getDaikoCatalogProducts } from './daikoCatalog';

export const DATA_VERSION = 3;
export const STORAGE_KEY = 'erp_electro_v3_data';

export function getDefaultData(): ERPData {
  const produitsDefaut: Product[] = [];
  let refCounter = 0;

  const ajouterProduit = (
    ref: string,
    cat: string,
    marque: string,
    desc: string,
    prix: number,
    qP = 0,
    qM = 5,
    qL = 0
  ) => {
    refCounter++;
    produitsDefaut.push({
      id: Date.now() + refCounter,
      reference: ref,
      categorie: cat,
      marque: marque,
      prixAchat: prix,
      prixVente: Math.round(prix * 1.3),
      description: desc,
      qP,
      qM,
      qL,
      dateCreation: new Date().toISOString(),
    });
  };

  // FITCO (25 products)
  [
    ['FIT-RF-450B', 'Réfrigérateurs', 'Fitco Réfrigérateur 450L Bottom Mount - Classe A++ - Noir', 4500],
    ['FIT-RF-350T', 'Réfrigérateurs', 'Fitco Réfrigérateur 350L Top Mount - Classe A+ - Blanc', 3800],
    ['FIT-RF-500SBS', 'Réfrigérateurs', 'Fitco Réfrigérateur 500L Side by Side - Inox - Distributeur eau', 6500],
    ['FIT-RF-280M', 'Réfrigérateurs', 'Fitco Mini Réfrigérateur 280L - Silver - Idéal bureau', 2900],
    ['FIT-RF-600FD', 'Réfrigérateurs', 'Fitco Réfrigérateur 600L French Door - Inox brossé - Smart Inverter', 8500],
    ['FIT-TV-43LED', 'Téléviseurs LED', 'Fitco TV LED 43" - Full HD - Smart TV - WiFi intégré', 3200],
    ['FIT-TV-50UHD', 'Téléviseurs LED', 'Fitco TV LED 50" - 4K UHD - Smart TV - Dolby Audio', 4500],
    ['FIT-TV-55QLED', 'Téléviseurs QLED', 'Fitco TV QLED 55" - 4K - Smart TV - HDR10+', 5800],
    ['FIT-TV-65QLED', 'Téléviseurs QLED', 'Fitco TV QLED 65" - 4K UHD - Smart TV - Dolby Vision', 7500],
    ['FIT-TV-32LED', 'Téléviseurs LED', 'Fitco TV LED 32" - HD Ready - Idéal chambre', 1800],
    ['FIT-LV-8KG', 'Lave-linge', 'Fitco Lave-linge 8kg - 1200 tr/min - Classe A+++ - Blanc', 3500],
    ['FIT-LV-10KG', 'Lave-linge', 'Fitco Lave-linge 10kg - 1400 tr/min - Inverter - Silver', 4800],
    ['FIT-LV-7KG', 'Lave-linge', 'Fitco Lave-linge 7kg - 1000 tr/min - Compact - Blanc', 2800],
    ['FIT-LVS-9KG', 'Lave-linge séchant', 'Fitco Lave-linge séchant 9/6kg - 1400 tr/min - Inox', 6200],
    ['FIT-LV-12KG', 'Lave-linge', 'Fitco Lave-linge 12kg - 1600 tr/min - Grande capacité - Silver', 5500],
    ['FIT-LV-12CP', 'Lave-vaisselle', 'Fitco Lave-vaisselle 12 couverts - Classe A++ - Silver', 3200],
    ['FIT-LV-14CP', 'Lave-vaisselle', 'Fitco Lave-vaisselle 14 couverts - Inverter - Inox - WiFi', 4200],
    ['FIT-LV-10CP', 'Lave-vaisselle', 'Fitco Lave-vaisselle 10 couverts - Compact - Blanc', 2500],
    ['FIT-LV-16CP', 'Lave-vaisselle', 'Fitco Lave-vaisselle 16 couverts - Pro - Inox - 3 paniers', 5500],
    ['FIT-LV-12IN', 'Lave-vaisselle', 'Fitco Lave-vaisselle 12 couverts - Intégrable - Inox', 3800],
    ['FIT-MT-160', 'Matelas', 'Fitco Matelas 160x200 - Mousse mémoire - Confort ferme', 2800],
    ['FIT-MT-180', 'Matelas', 'Fitco Matelas 180x200 - Ressorts ensachés - Confort medium', 3500],
    ['FIT-MT-140', 'Matelas', 'Fitco Matelas 140x190 - Latex naturel - Confort souple', 3200],
    ['FIT-MT-90', 'Matelas', 'Fitco Matelas 90x200 - Mousse Haute Résilience - Une place', 1500],
    ['FIT-MT-200', 'Matelas', 'Fitco Matelas 200x200 - Hybrid - Ressorts + Mousse - Premium', 4800]
  ].forEach((p) => ajouterProduit(p[0] as string, p[1] as string, 'Fitco', p[2] as string, p[3] as number));

  // DAIKO Catalog (Daiko.ma)
  getDaikoCatalogProducts().forEach((dp) => {
    produitsDefaut.push(dp);
  });

  // SAMSUNG (25 products)
  [
    ['SAM-RF-FD7000', 'Réfrigérateurs', 'Samsung Family Hub 7000L - French Door - Smart Screen - Inox', 12000],
    ['SAM-RF-SBS6500', 'Réfrigérateurs', 'Samsung Side by Side 650L - Twin Cooling Plus - Inox', 9500],
    ['SAM-RF-BM4500', 'Réfrigérateurs', 'Samsung Bottom Mount 450L - Digital Inverter - Noir', 7500],
    ['SAM-RF-TM3800', 'Réfrigérateurs', 'Samsung Top Mount 380L - SpaceMax - Blanc', 5800],
    ['SAM-RF-BESPOKE', 'Réfrigérateurs', 'Samsung Bespoke 4 portes - Personnalisable - SmartThings', 15000],
    ['SAM-TV-Q80C', 'Téléviseurs QLED', 'Samsung QLED Q80C 65" - 4K - Quantum HDR - Dolby Atmos', 9800],
    ['SAM-TV-S95C', 'Téléviseurs OLED', 'Samsung OLED S95C 55" - 4K - Neural Quantum - Gaming', 12000],
    ['SAM-TV-CU8000', 'Téléviseurs LED', 'Samsung Crystal UHD CU8000 50" - 4K - Smart TV - PurColor', 5500],
    ['SAM-TV-NEO85', 'Téléviseurs QLED', 'Samsung Neo QLED QN85C 75" - 8K - Mini LED - HDR10+', 18000],
    ['SAM-TV-T5300', 'Téléviseurs LED', 'Samsung Full HD T5300 32" - Smart TV - Slim design', 2500],
    ['SAM-LV-WF11', 'Lave-linge', 'Samsung WW11BB704 - 11kg - EcoBubble - AI Wash - Inox', 7500],
    ['SAM-LV-WF9', 'Lave-linge', 'Samsung WF9BB604 - 9kg - EcoBubble - Digital Inverter - Blanc', 5500],
    ['SAM-LV-WD10', 'Lave-linge séchant', 'Samsung WD10T754 - 10/7kg - EcoBubble - SmartThings', 9500],
    ['SAM-LV-WF8', 'Lave-linge', 'Samsung WF8BB504 - 8kg - EcoBubble - Hygiene Steam', 4200],
    ['SAM-LV-WF12', 'Lave-linge', 'Samsung WW12BB844 - 12kg - AI Wash - Auto Dispense - Noir', 8800],
    ['SAM-LV-DW14', 'Lave-vaisselle', 'Samsung DW60M9550 - 14 couverts - WaterWall - WiFi - Inox', 6800],
    ['SAM-LV-DW12', 'Lave-vaisselle', 'Samsung DW60M8550 - 12 couverts - Auto Open Dry - Inox', 5500],
    ['SAM-LV-DW16', 'Lave-vaisselle', 'Samsung DW60M9970 - 16 couverts - Pro - 3 paniers - Smart', 8500],
    ['SAM-LV-DW10', 'Lave-vaisselle', 'Samsung DW60M6050 - 10 couverts - Compact - Blanc', 3800],
    ['SAM-LV-DW14IN', 'Lave-vaisselle', 'Samsung DW60M9550I - 14 couverts - Intégrable - WiFi', 7200],
    ['SAM-MT-HYBRID', 'Matelas', 'Samsung Matelas Hybrid 160x200 - Smart Sleep - IoT', 6500],
    ['SAM-MT-COOL', 'Matelas', 'Samsung Matelas Cooling 180x200 - Gel Memory - Régulation T°', 7800],
    ['SAM-MT-AIR', 'Matelas', 'Samsung Matelas Airflow 140x190 - Mousse ventilée', 4500],
    ['SAM-MT-ZONE', 'Matelas', 'Samsung Matelas 7 Zones 90x200 - Support ergonomique', 2800],
    ['SAM-MT-LUXE', 'Matelas', 'Samsung Matelas Luxe 200x200 - Latex + Mémoire - Premium', 9500]
  ].forEach((p) => ajouterProduit(p[0] as string, p[1] as string, 'Samsung', p[2] as string, p[3] as number));

  // LG (25 products)
  [
    ['LG-RF-INSTAVIEW', 'Réfrigérateurs', 'LG InstaView 670L - French Door - Door-in-Door - Inox', 14000],
    ['LG-RF-SBS635', 'Réfrigérateurs', 'LG Side by Side 635L - Linear Cooling - Smart Inverter', 9800],
    ['LG-RF-BM460', 'Réfrigérateurs', 'LG Bottom Mount 460L - Smart Inverter - Platinum Silver', 7800],
    ['LG-RF-TM350', 'Réfrigérateurs', 'LG Top Mount 350L - Smart Diagnosis - Blanc', 5500],
    ['LG-RF-CRAFT', 'Réfrigérateurs', 'LG Craft Ice 700L - French Door - Wi-Fi - Noir mat', 16000],
    ['LG-TV-C3', 'Téléviseurs OLED', 'LG OLED C3 65" - 4K - α9 Gen6 AI - Dolby Vision - Gaming', 11000],
    ['LG-TV-G3', 'Téléviseurs OLED', 'LG OLED G3 55" - Gallery Design - 4K - MLA - Smart', 13000],
    ['LG-TV-QNED80', 'Téléviseurs QLED', 'LG QNED80 75" - 4K - Quantum Dot - NanoCell - α7 Gen5', 9500],
    ['LG-TV-UR80', 'Téléviseurs LED', 'LG UR80 50" - 4K UHD - WebOS - ThinQ AI', 4800],
    ['LG-TV-LM32', 'Téléviseurs LED', 'LG LM6300 32" - Full HD - Smart TV - WebOS', 2400],
    ['LG-LV-FV14', 'Lave-linge', 'LG FV1410S3W - 14kg - AI DD - Steam+ - TurboWash - Inox', 8500],
    ['LG-LV-FV10', 'Lave-linge', 'LG FV1009S3W - 10kg - AI DD - 6 Motion - Smart Inverter', 6200],
    ['LG-LV-FV8', 'Lave-linge', 'LG FV0810S3W - 8kg - AI DD - Steam - Blanc', 4800],
    ['LG-LV-WD12', 'Lave-linge séchant', 'LG WD1210HD - 12/8kg - AI Wash+Dry - SmartThinQ', 10500],
    ['LG-LV-FV16', 'Lave-linge', 'LG FV1610S3W - 16kg - AI DD - TwinWash ready - Noir', 9800],
    ['LG-LV-DF14', 'Lave-vaisselle', 'LG DF14S3WS - 14 couverts - TrueSteam - QuadWash - WiFi', 6500],
    ['LG-LV-DF12', 'Lave-vaisselle', 'LG DF12S3WS - 12 couverts - QuadWash - Inverter Direct', 5200],
    ['LG-LV-DF16', 'Lave-vaisselle', 'LG DF16S3WS - 16 couverts - Pro - 3 paniers - Smart', 8200],
    ['LG-LV-DF10', 'Lave-vaisselle', 'LG DF10S3WS - 10 couverts - Compact - Silver', 3500],
    ['LG-LV-DF14IN', 'Lave-vaisselle', 'LG DF14S3WI - 14 couverts - Intégrable - TrueSteam', 7200],
    ['LG-MT-SLEEP', 'Matelas', 'LG Sleep+ 160x200 - Smart Matelas - Analyse sommeil', 7200],
    ['LG-MT-COOLING', 'Matelas', 'LG Cooling Gel 180x200 - Régulation thermique - Mousse', 8500],
    ['LG-MT-AIRFLOW', 'Matelas', 'LG AirFlow 140x190 - Latex ventilé - Anti-acariens', 5200],
    ['LG-MT-FIRM', 'Matelas', 'LG Firm Support 90x200 - Haute densité - Orthopédique', 3200],
    ['LG-MT-LUXURY', 'Matelas', 'LG Luxury 200x200 - Hybrid Premium - Mémoire + Ressorts', 9800]
  ].forEach((p) => ajouterProduit(p[0] as string, p[1] as string, 'LG', p[2] as string, p[3] as number));

  // WHIRLPOOL (25 products)
  [
    ['WHI-RF-FD600', 'Réfrigérateurs', 'Whirlpool French Door 600L - 6th Sense - FreshControl - Inox', 11000],
    ['WHI-RF-SBS550', 'Réfrigérateurs', 'Whirlpool Side by Side 550L - No Frost - MultiFlow', 8800],
    ['WHI-RF-BM400', 'Réfrigérateurs', 'Whirlpool Bottom Mount 400L - 6th Sense - FreshBox', 6800],
    ['WHI-RF-TM320', 'Réfrigérateurs', 'Whirlpool Top Mount 320L - Total No Frost - Blanc', 4800],
    ['WHI-RF-BM480', 'Réfrigérateurs', 'Whirlpool Bottom Mount 480L - Supreme No Frost - Silver', 8200],
    ['WHI-TV-43LED', 'Téléviseurs LED', 'Whirlpool TV LED 43" - Full HD - Smart - WiFi - Design italien', 3500],
    ['WHI-TV-50UHD', 'Téléviseurs LED', 'Whirlpool TV LED 50" - 4K UHD - Smart - HDR', 4800],
    ['WHI-TV-55QLED', 'Téléviseurs QLED', 'Whirlpool TV QLED 55" - 4K - Smart - 6th Sense Picture', 6200],
    ['WHI-TV-65OLED', 'Téléviseurs OLED', 'Whirlpool TV OLED 65" - 4K - Smart - Dolby Vision', 8500],
    ['WHI-TV-32HD', 'Téléviseurs LED', 'Whirlpool TV LED 32" - HD - Smart - Compact', 2000],
    ['WHI-LV-WW10', 'Lave-linge', 'Whirlpool WW10S86 - 10kg - 6th Sense - Steam - Inox', 6500],
    ['WHI-LV-WW8', 'Lave-linge', 'Whirlpool WW8S76 - 8kg - 6th Sense - FreshCare - Blanc', 4800],
    ['WHI-LV-WW12', 'Lave-linge', 'Whirlpool WW12S96 - 12kg - Supreme Care - Auto Dose', 7800],
    ['WHI-LV-WD10', 'Lave-linge séchant', 'Whirlpool WD10S86 - 10/7kg - 6th Sense - Inox', 8800],
    ['WHI-LV-WW7', 'Lave-linge', 'Whirlpool WW7S66 - 7kg - 6th Sense - Compact - Blanc', 3500],
    ['WHI-LV-WD14', 'Lave-vaisselle', 'Whirlpool WD14S96 - 14 couverts - 6th Sense - PowerClean - Inox', 5800],
    ['WHI-LV-WD12', 'Lave-vaisselle', 'Whirlpool WD12S86 - 12 couverts - 6th Sense - Silver', 4500],
    ['WHI-LV-WD16', 'Lave-vaisselle', 'Whirlpool WD16S96 - 16 couverts - Pro - 3 paniers - WiFi', 7200],
    ['WHI-LV-WD10', 'Lave-vaisselle', 'Whirlpool WD10S76 - 10 couverts - Compact - Blanc', 3200],
    ['WHI-LV-WD14IN', 'Lave-vaisselle', 'Whirlpool WD14S96I - 14 couverts - Intégrable - 6th Sense', 6200],
    ['WHI-MT-COMFORT', 'Matelas', 'Whirlpool Comfort 160x200 - 6th Sense Sleep - Mousse mémoire', 5500],
    ['WHI-MT-ELITE', 'Matelas', 'Whirlpool Elite 180x200 - Ressorts ensachés - Confort premium', 7200],
    ['WHI-MT-NATURE', 'Matelas', 'Whirlpool Nature 140x190 - Latex naturel - Anti-allergique', 4800],
    ['WHI-MT-FIRM', 'Matelas', 'Whirlpool Firm 90x200 - Haute densité - Soutien ferme', 2500],
    ['WHI-MT-LUXURY', 'Matelas', 'Whirlpool Luxury 200x200 - Hybrid - Mémoire + Ressorts - 7 zones', 8800]
  ].forEach((p) => ajouterProduit(p[0] as string, p[1] as string, 'Whirlpool', p[2] as string, p[3] as number));

  // DOLIDOL (25 products)
  [
    ['DOL-RF-450INV', 'Réfrigérateurs', 'Dolidol Réfrigérateur 450L Inverter - A++ - Silver', 5200],
    ['DOL-RF-550SBS', 'Réfrigérateurs', 'Dolidol Réfrigérateur 550L Side by Side - No Frost - Inox', 7500],
    ['DOL-RF-380BM', 'Réfrigérateurs', 'Dolidol Réfrigérateur 380L Bottom Mount - Blanc', 4500],
    ['DOL-RF-300TM', 'Réfrigérateurs', 'Dolidol Réfrigérateur 300L Top Mount - Silver', 3800],
    ['DOL-RF-250M', 'Réfrigérateurs', 'Dolidol Mini Réfrigérateur 250L - Compact - Noir', 2800],
    ['DOL-TV-43LED', 'Téléviseurs LED', 'Dolidol TV LED 43" - Full HD - Smart TV - WiFi', 3000],
    ['DOL-TV-50UHD', 'Téléviseurs LED', 'Dolidol TV LED 50" - 4K UHD - Smart TV - HDR', 4200],
    ['DOL-TV-55QLED', 'Téléviseurs QLED', 'Dolidol TV QLED 55" - 4K - Smart TV - Dolby Audio', 5500],
    ['DOL-TV-65QLED', 'Téléviseurs QLED', 'Dolidol TV QLED 65" - 4K UHD - Smart TV - Dolby Vision', 7200],
    ['DOL-TV-32LED', 'Téléviseurs LED', 'Dolidol TV LED 32" - HD Ready - Smart TV - Compact', 1800],
    ['DOL-LV-9ECO', 'Lave-linge', 'Dolidol Lave-linge 9kg - Eco Inverter - 1400 tr/min - Blanc', 4200],
    ['DOL-LV-11PRO', 'Lave-linge', 'Dolidol Lave-linge 11kg - Pro - 1600 tr/min - Silver', 5500],
    ['DOL-LV-8ECO', 'Lave-linge', 'Dolidol Lave-linge 8kg - Eco - 1200 tr/min - Blanc', 3200],
    ['DOL-LVS-10INV', 'Lave-linge séchant', 'Dolidol Lave-linge séchant 10/7kg - Inverter - Silver', 6500],
    ['DOL-LV-7CP', 'Lave-linge', 'Dolidol Lave-linge 7kg - Compact - 1000 tr/min - Blanc', 2500],
    ['DOL-LV-12ECO', 'Lave-vaisselle', 'Dolidol Lave-vaisselle 12 couverts - Eco - Silver - A++', 3200],
    ['DOL-LV-14PRO', 'Lave-vaisselle', 'Dolidol Lave-vaisselle 14 couverts - Pro - 3 paniers - Inox', 4800],
    ['DOL-LV-10CP', 'Lave-vaisselle', 'Dolidol Lave-vaisselle 10 couverts - Compact - Blanc', 2500],
    ['DOL-LV-16INOX', 'Lave-vaisselle', 'Dolidol Lave-vaisselle 16 couverts - Inox - WiFi - 3 paniers', 5800],
    ['DOL-LV-12INT', 'Lave-vaisselle', 'Dolidol Lave-vaisselle 12 couverts - Intégrable - A++', 3800],
    ['DOL-MT-ORTHO', 'Matelas', 'Dolidol Orthopédique 160x200 - Mousse mémoire - Soutien lombaire', 3200],
    ['DOL-MT-RESSORT', 'Matelas', 'Dolidol Ressorts 180x200 - Ensachés - Confort ferme', 4200],
    ['DOL-MT-LATEX', 'Matelas', 'Dolidol Latex Naturel 140x190 - Anti-acariens - Confort medium', 3800],
    ['DOL-MT-MOUSSE', 'Matelas', 'Dolidol Mousse HR 90x200 - Haute Résilience - Ferme - Une place', 1500],
    ['DOL-MT-LUXE', 'Matelas', 'Dolidol Luxe 200x200 - Hybrid Premium - Mémoire + Ressorts - 7 zones', 5500]
  ].forEach((p) => ajouterProduit(p[0] as string, p[1] as string, 'Dolidol', p[2] as string, p[3] as number));

  return {
    version: DATA_VERSION,
    produits: produitsDefaut,
    ventes: [],
    achats: [],
    credits: [],
    cheques: [],
    chequesFournisseurs: [],
    fournisseurs: [
      { nom: 'TIVOLI', tel: '', email: '', ville: '' },
      { nom: 'LA PERLE ÉLECTRONIQUE', tel: '', email: '', ville: '' },
      { nom: 'ELECTRO_SERGHINI', tel: '', email: '', ville: '' },
      { nom: 'Fitco Maroc', tel: '0522-000001', email: 'contact@fitco.ma', ville: 'Casablanca' },
      { nom: 'Daiko Electro', tel: '0522-000002', email: 'contact@daiko.ma', ville: 'Rabat' },
      { nom: 'Samsung Maroc', tel: '0522-000003', email: 'contact@samsung.ma', ville: 'Casablanca' },
      { nom: 'LG Electronics', tel: '0522-000004', email: 'contact@lg.ma', ville: 'Tanger' },
      { nom: 'Whirlpool Maroc', tel: '0522-000005', email: 'contact@whirlpool.ma', ville: 'Marrakech' },
      { nom: 'Dolidol Electro', tel: '0522-000006', email: 'contact@dolidol.ma', ville: 'Fès' },
    ],
    factures: [],
    devis: [],
    mouvements: [
      {
        date: new Date().toISOString(),
        type: 'Initialisation',
        description: 'Initialisation des 150 références de stock ELECTRO_FENNASSA',
        user: 'Nour',
      },
    ],
    capital: { initial: 100000, actuel: 100000, investi: 0, historique: [] },
    categories: [
      'Réfrigérateurs', 'Congélateurs', 'Réfrigérateurs-Congélateurs',
      'Lave-linge', 'Sèche-linge', 'Lave-linge séchant',
      'Lave-vaisselle', 'Fours encastrables', 'Fours posables', 'Micro-ondes',
      'Cuisinières', 'Tables de cuisson (gaz)', 'Tables de cuisson (électrique)',
      'Tables de cuisson (induction)', 'Hottes aspirantes',
      'Climatiseurs', 'Climatiseurs mobiles', 'Climatiseurs réversibles',
      'Chauffe-eau électriques', 'Chauffe-eau gaz',
      'Téléviseurs LED', 'Téléviseurs OLED', 'Téléviseurs QLED',
      'Home Cinéma', 'Barres de son', 'Enceintes Bluetooth',
      'Audio/Hi-Fi', 'Chaînes Hi-Fi', 'Platine vinyle',
      'Aspirateurs traîneaux', 'Aspirateurs balais', 'Aspirateurs robots',
      'Fers à repasser', 'Centrales vapeur', 'Défroisseurs',
      'Machines à coudre', 'Cafetières', 'Cafetières à expresso',
      'Cafetières à dosettes', 'Bouilloires', 'Grille-pain',
      'Mixeurs / Blenders', 'Robots de cuisine', 'Batteurs',
      'Friteuses', 'Friteuses sans huile', 'Appareils à raclette',
      'Pierrades', 'Fondues', 'Centrifugeuses', 'Extracteurs de jus',
      'Presse-agrumes', 'Sorbetières', 'Yaourtières', 'Cuiseurs vapeur',
      'Rice cookers', 'Autocuiseurs', 'Purificateurs d\'air',
      'Déshumidificateurs', 'Humidificateurs', 'Ventilateurs',
      'Radiateurs électriques', 'Chauffages d\'appoint', 'Smartphones',
      'Tablettes', 'Ordinateurs portables', 'Ordinateurs de bureau',
      'Imprimantes', 'Consoles de jeux', 'Appareils photo', 'Caméras',
      'Rasoirs électriques', 'Épilateurs', 'Sèche-cheveux', 'Lisseurs',
      'Brosses à dents électriques', 'Pèse-personnes', 'Tensiomètres',
      'Lampes / Éclairage', 'Piles & Chargeurs', 'Accessoires électroménagers', 'Matelas'
    ],
    marques: [
      'Samsung', 'LG', 'Sony', 'Panasonic', 'Philips', 'Whirlpool', 'Bosch',
      'Siemens', 'Electrolux', 'Candy', 'Haier', 'Hisense', 'TCL', 'Sharp',
      'Toshiba', 'Daikin', 'Gree', 'Midea', 'Beko', 'Vestel', 'Brandt',
      'De Dietrich', 'Arthur Martin', 'Rosières', 'Scholtes', 'Vedette',
      'Far', 'Continental Edison', 'Essentielb', 'Proline', 'Domena',
      'Tefal', 'Moulinex', 'Seb', 'Rowenta', 'Krups', 'Magimix', 'KitchenAid',
      'Kenwood', 'Delonghi', 'Ariete', 'G3 Ferrari', 'Cuisinart', 'Lagrange',
      'Ocarina', 'Dyson', 'Shark', 'Hoover', 'Kärcher', 'Bissell', 'Polti',
      'Calor', 'Babyliss', 'Remington', 'Braun', 'Oral-B', 'Waterpik',
      'Xiaomi', 'Oppo', 'Realme', 'Huawei', 'Apple', 'Lenovo', 'HP', 'Dell',
      'Asus', 'Acer', 'Canon', 'Epson', 'Brother', 'Microsoft', 'Nintendo',
      'JBL', 'Bose', 'Sennheiser', 'Audio-Technica', 'Jabra', 'Anker',
      'Ugreen', 'Ravpower', 'Ecoflow', 'Jackery', 'Nodor', 'Fagor',
      'Edilkamin', 'Thermor', 'Atlantic', 'Saunier Duval', 'Chaffoteaux',
      'Ariston', 'Indesit', 'Ignis', 'Maytag', 'Riviera & Bar',
      'Fitco', 'Daiko', 'Dolidol'
    ],
    parametres: {
      nom: 'ELECTRO_FENNASSA',
      devise: 'MAD',
      adresse: 'Maroc',
      tel: '',
      email: '',
      tva: 20,
      logo: null,
    },
    lastRef: produitsDefaut.length,
  };
}
