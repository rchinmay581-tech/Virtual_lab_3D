import { ReagentVolumeSpec } from '../types/lab';

/**
 * Standard exact reagent volumes (mL / drops / mass) for all 30 Chemistry practicals.
 * Aligned with NCERT / CBSE Class 10–12 laboratory manual procedures.
 */
export const CHEMISTRY_REAGENT_VOLUMES: Record<string, ReagentVolumeSpec[]> = {
  'chem-1': [
    { reagent: 'Dilute HCl (0.1 M)', volume: '2 mL (2–3 drops)', note: 'Well 1 on tile' },
    { reagent: 'Dilute NaOH (0.1 M)', volume: '2 mL (2–3 drops)', note: 'Well 2 on tile' },
    { reagent: 'Ethanoic Acid (CH₃COOH)', volume: '2 mL (2–3 drops)', note: 'Well 3 on tile' },
    { reagent: 'Fresh Lemon Juice', volume: '2 mL (2–3 drops)', note: 'Well 4 on tile' },
    { reagent: 'Distilled Water (H₂O)', volume: '2 mL (2–3 drops)', note: 'Well 5 (neutral control)' },
    { reagent: 'Dilute NaHCO₃ Solution', volume: '2 mL (2–3 drops)', note: 'Well 6 on tile' },
  ],
  'chem-2': [
    { reagent: 'Dilute HCl (1 M)', volume: '5 mL', note: 'For litmus, Zn & Na₂CO₃ tests' },
    { reagent: 'Dilute NaOH (1 M)', volume: '5 mL', note: 'For alkaline litmus & Zn test' },
    { reagent: 'Zinc Granules (Zn)', volume: '2–3 pieces (~1 g)', note: 'Add slowly to HCl' },
    { reagent: 'Sodium Carbonate (Na₂CO₃)', volume: '1 g (or 3 mL soln)', note: 'CO₂ effervescence test' },
    { reagent: 'Fresh Limewater Ca(OH)₂', volume: '3 mL', note: 'In delivery test tube' },
  ],
  'chem-3': [
    { reagent: 'Calcium Oxide (Quicklime, CaO)', volume: '5 g solid', note: 'In dry 250 mL beaker' },
    { reagent: 'Distilled Water (H₂O)', volume: '50 mL (2 × 25 mL)', note: 'Add slowly in two portions' },
  ],
  'chem-4': [
    { reagent: 'Ferrous Sulphate (FeSO₄·7H₂O)', volume: '2 g green crystals', note: 'In dry boiling tube' },
    { reagent: 'Acidified K₂Cr₂O₇ paper', volume: '1 strip (moistened)', note: 'To confirm SO₂ gas' },
  ],
  'chem-5': [
    { reagent: 'Copper Sulphate (CuSO₄, 1 M)', volume: '20 mL (10 mL × 2)', note: '10 mL test + 10 mL control' },
    { reagent: 'Cleaned Iron Nails (Fe)', volume: '2 nails', note: 'Sandpaper before dipping' },
  ],
  'chem-6': [
    { reagent: 'Sodium Sulphate (Na₂SO₄)', volume: '5 mL', note: 'Clear aqueous solution' },
    { reagent: 'Barium Chloride (BaCl₂)', volume: '5 mL', note: 'Forms white BaSO₄ ppt' },
  ],
  'chem-7': [
    { reagent: 'Al₂(SO₄)₃ Solution (1 M)', volume: '10 mL per tube', note: '4 test tubes (Set A)' },
    { reagent: 'ZnSO₄ Solution (1 M)', volume: '10 mL per tube', note: '4 test tubes (Set B)' },
    { reagent: 'FeSO₄ Solution (1 M)', volume: '10 mL per tube', note: '4 test tubes (Set C)' },
    { reagent: 'CuSO₄ Solution (1 M)', volume: '10 mL per tube', note: '4 test tubes (Set D)' },
    { reagent: 'Metal Strips (Al, Zn, Fe, Cu)', volume: '4 strips (~2 cm each)', note: 'Cleaned with emery paper' },
  ],
  'chem-8': [
    { reagent: 'Glacial Acetic Acid (CH₃COOH)', volume: '4 mL (2 mL × 2)', note: 'Solubility & NaHCO₃ test' },
    { reagent: 'Distilled Water (H₂O)', volume: '5 mL', note: 'For miscibility test' },
    { reagent: 'NaHCO₃ (solid / sat. soln)', volume: '0.5 g (or 2 mL)', note: 'For brisk CO₂ fizz' },
    { reagent: 'Limewater Ca(OH)₂', volume: '2 mL', note: 'Confirms evolved CO₂' },
  ],
  'chem-9': [
    { reagent: 'Vegetable / Castor Oil', volume: '20 mL', note: 'In 250 mL beaker' },
    { reagent: '20% NaOH Solution', volume: '30 mL', note: 'Saponification alkali' },
    { reagent: 'Common Salt (NaCl)', volume: '8 g (5–10 g)', note: 'For salting out soap' },
    { reagent: 'Distilled Water (H₂O)', volume: '20 mL', note: 'Lather comparison test' },
  ],
  'chem-10': [
    { reagent: 'Distilled Water (H₂O)', volume: '100 mL', note: 'Fill Hoffman voltameter' },
    { reagent: 'Dilute H₂SO₄ (1 M)', volume: '5 mL (few drops)', note: 'Electrolyte to aid conduction' },
    { reagent: 'Target Gas Collected', volume: '12–16 mL H₂ : 6–8 mL O₂', note: 'Exact 2 : 1 volume ratio' },
  ],
  'chem-11': [
    { reagent: 'FeCl₃ Solution (0.002 M)', volume: '10 mL + 5 mL extra', note: '5 mL extra for forward shift' },
    { reagent: 'KSCN Solution (0.002 M)', volume: '10 mL', note: 'Forms blood-red [Fe(SCN)]²⁺' },
    { reagent: 'Distilled Water (H₂O)', volume: '20 mL', note: 'Dilute across 4 tubes' },
    { reagent: 'KCl Solution (0.1 M)', volume: '5 mL', note: 'Shifts equilibrium backward' },
  ],
  'chem-12': [
    { reagent: 'Saturated NaCl Filtrate', volume: '10 mL', note: 'Clear brine in beaker' },
    { reagent: 'Concentrated HCl', volume: '5 mL (or HCl gas stream)', note: 'Supplies common Cl⁻ ions' },
  ],
  'chem-13': [
    { reagent: '0.05 M Oxalic Acid (Pipette)', volume: '10.0 mL', note: 'Standard solution in flask' },
    { reagent: 'Phenolphthalein Indicator', volume: '2 drops (~0.1 mL)', note: 'Colorless → pale pink' },
    { reagent: 'Unknown NaOH (Burette)', volume: '18.2–19.0 mL (50 mL fill)', note: 'Stop at pale pink endpoint' },
  ],
  'chem-14': [
    { reagent: '0.05 M FAS Solution (Pipette)', volume: '10.0 mL', note: 'Ferrous ammonium sulphate' },
    { reagent: 'Dilute H₂SO₄ (2 M)', volume: '10.0 mL (1 test tube)', note: 'Prevents MnO₂ formation' },
    { reagent: 'KMnO₄ Solution (Burette)', volume: '17.8–19.2 mL (50 mL fill)', note: 'Read upper meniscus' },
  ],
  'chem-15': [
    { reagent: '0.05 M Oxalic Acid (Pipette)', volume: '10.0 mL', note: 'Heat to 60–70 °C first' },
    { reagent: 'Dilute H₂SO₄ (2 M)', volume: '10.0 mL (1 test tube)', note: 'Acidify before heating' },
    { reagent: 'KMnO₄ Solution (Burette)', volume: '17.9–19.2 mL (50 mL fill)', note: 'Self-indicating titrant' },
  ],
  'chem-16': [
    { reagent: 'Dilute H₂SO₄ (2 M)', volume: '3 mL', note: 'Add to ~0.5 g dry salt' },
    { reagent: 'Fresh Limewater Ca(OH)₂', volume: '3 mL', note: 'Turns milky with CO₂' },
    { reagent: 'Original Salt Solution', volume: '2 mL', note: 'Clear aqueous extract' },
    { reagent: 'MgSO₄ Reagent', volume: '2 mL', note: 'White ppt in cold confirms CO₃²⁻' },
  ],
  'chem-17': [
    { reagent: 'Concentrated H₂SO₄', volume: '2 mL', note: 'Add carefully to 0.5 g salt' },
    { reagent: 'Original Salt Solution', volume: '2 mL', note: 'Acidify with 1 mL dil. HNO₃' },
    { reagent: 'Dilute HNO₃', volume: '1 mL', note: 'Before adding AgNO₃' },
    { reagent: 'AgNO₃ Solution (0.1 M)', volume: '2 mL', note: 'AgCl white / AgBr cream / AgI yellow' },
    { reagent: 'Cl₂ Water + CCl₄ / CHCl₃', volume: '1 mL + 1 mL', note: 'Organic layer test' },
  ],
  'chem-18': [
    { reagent: 'Concentrated H₂SO₄ (Tube 1)', volume: '2 mL', note: 'Heat with 0.2 g Cu turnings' },
    { reagent: 'Aqueous Nitrate Solution', volume: '2 mL', note: 'Original solution in Tube 2' },
    { reagent: 'Freshly Prepared FeSO₄', volume: '2 mL', note: 'Mix thoroughly & cool' },
    { reagent: 'Concentrated H₂SO₄ (Ring)', volume: '2 mL (dropwise down wall)', note: 'Forms brown ring at junction' },
  ],
  'chem-19': [
    { reagent: 'Original Salt Solution', volume: '3 mL', note: 'Clear aqueous solution' },
    { reagent: 'BaCl₂ Solution (5%)', volume: '2 mL', note: 'Thick white BaSO₄ precipitate' },
    { reagent: 'Concentrated HCl', volume: '2 mL', note: 'Confirms ppt is insoluble' },
  ],
  'chem-20': [
    { reagent: 'Concentrated NaOH Solution', volume: '3 mL', note: 'Heat with ~0.5 g salt for NH₃' },
    { reagent: 'Concentrated HCl (glass rod)', volume: '2 drops on rod tip', note: 'Dense white NH₄Cl fumes' },
    { reagent: 'Original Salt Solution', volume: '2 mL', note: 'For confirmatory test' },
    { reagent: "Nessler's Reagent", volume: '2 mL', note: 'Reddish-brown precipitate' },
  ],
  'chem-21': [
    { reagent: 'Original Salt Solution', volume: '5 mL', note: 'Starting cation sample' },
    { reagent: 'Dilute HCl (Group I)', volume: '2 mL', note: 'PbCl₂ test + 1 mL KI' },
    { reagent: 'H₂S Water / Gas (Group II)', volume: '3 mL (or pass 2 min)', note: 'CuS black ppt separation' },
    { reagent: 'NH₄Cl + NH₄OH (Group III)', volume: '2 mL + 3 mL', note: 'Deep blue [Cu(NH₃)₄]²⁺' },
    { reagent: 'KSCN Reagent (Fe³⁺)', volume: '1 mL', note: 'Blood-red Fe(SCN)₃' },
  ],
  'chem-22': [
    { reagent: 'Group III Filtrate', volume: '5 mL', note: 'After removing Grp I–III' },
    { reagent: 'NH₄OH + H₂S (Group IV)', volume: '2 mL + 2 mL', note: 'ZnS ppt; add 1 mL K₄[Fe(CN)₆]' },
    { reagent: '(NH₄)₂CO₃ (Group V)', volume: '3 mL', note: 'Ba²⁺ / Ca²⁺ carbonate ppt' },
    { reagent: 'K₂CrO₄ Reagent (Ba²⁺)', volume: '2 mL', note: 'Yellow BaCrO₄ ppt' },
    { reagent: 'Na₂HPO₄ + NH₄OH (Group VI)', volume: '2 mL + 2 mL', note: 'White MgNH₄PO₄ crystals' },
  ],
  'chem-23': [
    { reagent: 'Organic Sample (in ethanol)', volume: '2 mL', note: 'In two clean test tubes' },
    { reagent: 'Bromine Water (Br₂/H₂O)', volume: '2 mL (dropwise)', note: 'Orange → colorless' },
    { reagent: 'Alkaline KMnO₄ (Baeyer)', volume: '2 mL (dropwise)', note: 'Purple → brown MnO₂' },
  ],
  'chem-24': [
    { reagent: 'Phenol / Alcohol Sample', volume: '2 mL', note: 'In dry test tube' },
    { reagent: 'Neutral FeCl₃ Solution', volume: '1 mL (3–5 drops)', note: 'Violet complex for Ar-OH' },
    { reagent: 'Phthalic Anhydride', volume: '0.5 g', note: 'Phthalein dye test' },
    { reagent: 'Concentrated H₂SO₄', volume: '1 mL (few drops)', note: 'Heat gently 1–2 min' },
    { reagent: 'Dilute NaOH (10%)', volume: '5 mL', note: 'Pour mixture for pink dye' },
  ],
  'chem-25': [
    { reagent: 'Carbonyl Sample', volume: '2 mL', note: 'In each test tube' },
    { reagent: '2,4-DNP Reagent', volume: '2 mL', note: 'Yellow-orange ppt' },
    { reagent: "Tollen's Reagent (AgNO₃/NH₃)", volume: '3 mL', note: 'Warm in water bath for mirror' },
    { reagent: "Fehling's A + B (1:1)", volume: '1 mL + 1 mL (2 mL total)', note: 'Brick-red Cu₂O on warming' },
  ],
  'chem-26': [
    { reagent: 'Organic Acid Sample', volume: '2 mL', note: 'For NaHCO₃ & ester tests' },
    { reagent: 'Saturated NaHCO₃ Solution', volume: '3 mL (or 0.5 g solid)', note: 'Brisk CO₂ effervescence' },
    { reagent: 'Ethanol (C₂H₅OH)', volume: '2 mL', note: 'For esterification tube' },
    { reagent: 'Concentrated H₂SO₄', volume: '0.5 mL (5–6 drops)', note: 'Catalyst; warm gently' },
    { reagent: 'Cold Na₂CO₃ Solution', volume: '5 mL', note: 'Pour to smell fruity ester' },
  ],
  'chem-27': [
    { reagent: 'Primary Amine Sample', volume: '2 mL', note: '0.5 mL carbylamine + 1.5 mL azo' },
    { reagent: 'CHCl₃ + Alcoholic KOH', volume: '0.5 mL + 2 mL', note: 'Carbylamine warm test' },
    { reagent: 'Dilute HCl + Ice Water', volume: '3 mL + 5 mL', note: 'Cool to 0–5 °C in ice bath' },
    { reagent: 'Cold NaNO₂ Solution (10%)', volume: '2 mL', note: 'Diazotization step' },
    { reagent: 'Alkaline β-Naphthol (NaOH)', volume: '5 mL', note: 'Scarlet-red azo dye' },
  ],
  'chem-28': [
    { reagent: '0.1 M Na₂S₂O₃ Solution', volume: '50 mL', note: 'Conical flask over tile "X"' },
    { reagent: '1 M HCl Solution', volume: '10 mL', note: 'Add quickly & start timer' },
    { reagent: 'Distilled Water (Trial 2)', volume: '25 mL (+ 25 mL Na₂S₂O₃)', note: 'Halves concentration to 0.05 M' },
  ],
  'chem-29': [
    { reagent: '1 M HCl Solution', volume: '50 mL', note: 'In insulated calorimeter' },
    { reagent: '1 M NaOH Solution', volume: '50 mL', note: 'Pour rapidly & stir (100 mL total)' },
  ],
  'chem-30': [
    { reagent: 'Distilled Water (H₂O)', volume: '100 mL', note: 'In insulated calorimeter' },
    { reagent: 'Finely Powdered KNO₃', volume: '5.0 g solid', note: 'Stir until fully dissolved' },
  ],
};
