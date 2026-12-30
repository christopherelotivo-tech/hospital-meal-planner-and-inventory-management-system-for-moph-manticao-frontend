/**
 * Clinical Conflict Checker Utility for iPAWDIMS: Integrated Patient Admission, Ward, Dietary, and Inventory Management System for MOPH-Manticao
 * 
 * Strict Clinical Safety Rules:
 * 1. Checks BOTH Patient Allergies AND Patient Dietary Restrictions.
 * 2. Connects both to the ingredients of every dish in the Dish Menu.
 * 3. A dish must be blocked if it violates either a confirmed patient allergy OR an applicable dietary restriction.
 * 4. Logic: Patient Allergies OR Patient Dietary Restrictions = Conflict -> Block Dish Assignment.
 * 5. Identifies the exact ingredient causing each conflict.
 * 6. If both conflicts occur (e.g. Shrimp allergy + Pork restriction), BOTH are displayed. Never early-terminates on first match.
 * 
 * Format:
 * Cannot Assign This Dish
 * - Allergy Conflict: Shrimp — Ingredient found: Shrimp Paste.
 * - Dietary Restriction Conflict: Pork — Ingredient found: Lard.
 */

export const PLACEHOLDER_KEYWORDS = [
  'none', 'n/a', 'na', 'nil', 'null', '-', 'none reported',
  'no restrictions', 'no specific restrictions', 'no allergies',
  'no known allergies', 'nka', 'nkda'
];

export function isNpoDietType(dietType) {
  const norm = String(dietType || '').trim().toLowerCase();
  if (!norm) return false;
  return /\bnpo\b|nothing\s+by\s+mouth|nil\s+per\s+os|no\s+oral\s+intake/i.test(norm);
}

export function isNpoPrescription(prescription) {
  if (!prescription) return false;
  const status = String(prescription.status || 'Active').trim().toLowerCase();
  if (status && status !== 'active') return false;
  return isNpoDietType(prescription.dietType || prescription.diet_type || '');
}

/**
 * Normalizes an array or comma-separated string of patient requirements.
 */
export function normalizeRequirementList(raw) {
  if (!raw) return [];
  const list = new Set();
  const addFiltered = (val) => {
    if (!val) return;
    const str = String(val).trim();
    if (str && !PLACEHOLDER_KEYWORDS.includes(str.toLowerCase())) {
      list.add(str);
    }
  };

  const arr = Array.isArray(raw) ? raw : [raw];
  arr.forEach(item => {
    if (typeof item === 'string') {
      item.split(',').forEach(sub => addFiltered(sub));
    } else {
      addFiltered(item);
    }
  });

  return Array.from(list);
}

/**
 * Extracts all confirmed allergies from a patient profile and active prescription.
 */
export function extractPatientAllergies(patient, prescription = null) {
  const set = new Set();
  const add = (val) => normalizeRequirementList(val).forEach(v => set.add(v));

  if (patient?.allergies) add(patient.allergies);
  if (patient?.otherAllergies) add(patient.otherAllergies);
  if (patient?.other_allergies) add(patient.other_allergies);

  if (prescription?.allergies) add(prescription.allergies);

  return Array.from(set);
}

/**
 * Extracts all confirmed dietary restrictions from a patient profile and active prescription.
 */
export function extractPatientRestrictions(patient, prescription = null) {
  const set = new Set();
  const add = (val) => normalizeRequirementList(val).forEach(v => set.add(v));

  if (patient?.dietaryRestrictions) add(patient.dietaryRestrictions);
  if (patient?.dietary_restrictions) add(patient.dietary_restrictions);
  if (patient?.restrictions) add(patient.restrictions);

  if (prescription?.restrictions) add(prescription.restrictions);

  return Array.from(set);
}

const keywordRegexCache = new Map();
const inventoryMapCache = new WeakMap();
const mappingsMapCache = new WeakMap();

function getCachedInventoryMap(inventoryInput) {
  if (!Array.isArray(inventoryInput) || inventoryInput.length === 0) {
    return new Map();
  }
  const cached = inventoryMapCache.get(inventoryInput);
  if (cached && cached.length === inventoryInput.length) {
    return cached.map;
  }
  const map = new Map();
  for (let i = 0; i < inventoryInput.length; i++) {
    const item = inventoryInput[i];
    if (item && item.name) {
      map.set(item.name.toLowerCase().trim(), item);
    }
  }
  inventoryMapCache.set(inventoryInput, { length: inventoryInput.length, map });
  return map;
}

function getCachedMappingsMap(mappingsInput) {
  if (!Array.isArray(mappingsInput) || mappingsInput.length === 0) {
    return new Map();
  }
  const cached = mappingsMapCache.get(mappingsInput);
  if (cached && cached.length === mappingsInput.length) {
    return cached.map;
  }
  const map = new Map();
  for (let i = 0; i < mappingsInput.length; i++) {
    const m = mappingsInput[i];
    if (m && m.ingredient_name) {
      const key = m.ingredient_name.toLowerCase().trim();
      let arr = map.get(key);
      if (!arr) {
        arr = [];
        map.set(key, arr);
      }
      arr.push(m);
    }
  }
  mappingsMapCache.set(mappingsInput, { length: mappingsInput.length, map });
  return map;
}

/**
 * Helper to test if a keyword matches inside a haystack string (case-insensitive with plural variations).
 */
export function isKeywordMatch(haystack, needle) {
  if (!haystack || !needle) return false;
  const h = String(haystack).toLowerCase().trim();
  const n = String(needle).toLowerCase().trim();
  if (!h || !n) return false;

  if (h === n) return true;
  const hTrimS = h.endsWith('s') ? h.slice(0, -1) : h;
  const nTrimS = n.endsWith('s') ? n.slice(0, -1) : n;
  if (hTrimS === nTrimS) return true;

  if (h.includes(n)) return true;
  if (n.length >= 4 && n.includes(h)) return true;

  // Word boundary regex with optional plural 's' (compiled once per stem)
  try {
    let regex = keywordRegexCache.get(nTrimS);
    if (!regex) {
      const escaped = nTrimS.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      regex = new RegExp(`\\b${escaped}(s)?\\b`, 'i');
      if (keywordRegexCache.size < 500) {
        keywordRegexCache.set(nTrimS, regex);
      }
    }
    return regex.test(h);
  } catch (e) {
    return h.includes(nTrimS);
  }
}

/**
 * Returns prohibited ingredient keywords for a given dietary restriction.
 */
export function getDietaryRestrictionKeywords(restriction) {
  const r = String(restriction || '').toLowerCase().trim();
  if (!r) return [];

  // 1. Pork / Swine / Baboy restrictions
  if (
    r.includes('pork') ||
    r.includes('baboy') ||
    r.includes('pig') ||
    r.includes('swine') ||
    r.includes('halal') ||
    r.includes('no pork')
  ) {
    return [
      'pork', 'baboy', 'lard', 'pork lard', 'bacon', 'ham', 'chorizo', 'longganisa',
      'chicharon', 'lechon', 'liempo', 'pork cubes', 'pork seasoning', 'prosciutto',
      'pancetta', 'gelatin', 'carnitas', 'tocino', 'pork belly', 'pork chop',
      'pork ribs', 'pork tenderloin', 'pork shoulder', 'pork broth', 'pork stock'
    ];
  }

  // 2. Beef / Cow / Baka restrictions
  if (r.includes('beef') || r.includes('baka') || r.includes('cow') || r.includes('no beef')) {
    return [
      'beef', 'baka', 'beef cubes', 'beef seasoning', 'ox', 'veal', 'brisket',
      'corned beef', 'suet', 'tallow', 'beef broth', 'beef stock', 'sirloin', 'ribeye'
    ];
  }

  // 3. Chicken / Poultry / Manok restrictions
  if (r.includes('chicken') || r.includes('manok') || r.includes('poultry')) {
    return ['chicken', 'manok', 'poultry', 'chicken cubes', 'chicken seasoning', 'turkey', 'duck', 'chicken broth'];
  }

  // 4. Fish / Isda restrictions
  if (r.includes('fish') || r.includes('isda')) {
    return ['fish', 'isda', 'bangus', 'tilapia', 'tuna', 'salmon', 'cod', 'patis', 'fish sauce', 'anchovy', 'sardine', 'mackerel'];
  }

  // 5. Seafood / Shellfish restrictions
  if (r.includes('seafood') || r.includes('shellfish') || r.includes('crustacean')) {
    return [
      'shrimp', 'prawn', 'crab', 'lobster', 'hipon', 'alimango', 'alimasag', 'squid',
      'pusit', 'octopus', 'shellfish', 'crustacean', 'mollusk', 'clam', 'mussel',
      'tahong', 'oyster', 'talaba', 'scallop', 'shrimp paste', 'bagoong', 'shrimp powder', 'alamang'
    ];
  }

  // 6. Vegetarian / Vegan restrictions
  if (r.includes('vegetarian') || r.includes('vegan') || r.includes('no meat')) {
    return [
      'pork', 'beef', 'chicken', 'meat', 'fish', 'seafood', 'poultry', 'lard',
      'gelatin', 'bacon', 'ham', 'lamb', 'mutton', 'veal', 'bagoong', 'patis'
    ];
  }

  // 7. Egg / Itlog restrictions
  if (r.includes('egg') || r.includes('itlog')) {
    return ['egg', 'eggs', 'itlog', 'mayo', 'mayonnaise', 'albumin', 'egg yolk', 'egg white'];
  }

  // 8. Milk / Dairy / Gatas restrictions
  if (r.includes('milk') || r.includes('dairy') || r.includes('gatas') || r.includes('lactose')) {
    return ['milk', 'dairy', 'gatas', 'cheese', 'butter', 'lactose', 'casein', 'whey', 'cream', 'condensed milk', 'evaporated milk'];
  }

  // 9. Peanut / Mani restrictions
  if (r.includes('peanut') || r.includes('mani')) {
    return ['peanut', 'peanuts', 'mani', 'peanut butter', 'groundnut'];
  }

  // 10. Soy / Tokwa / Tofu restrictions
  if (r.includes('soy') || r.includes('soya') || r.includes('tofu') || r.includes('tokwa')) {
    return ['soy', 'soya', 'tofu', 'tokwa', 'soy sauce', 'toyo', 'taho', 'miso'];
  }

  // 11. Wheat / Gluten restrictions
  if (r.includes('wheat') || r.includes('gluten') || r.includes('trigo')) {
    return ['wheat', 'gluten', 'flour', 'bread', 'trigo', 'pasta', 'noodle', 'noodles', 'barley', 'rye'];
  }

  // 12. Tree Nuts / Kasoy restrictions
  if (r.includes('tree nut') || r.includes('cashew') || r.includes('almond') || r.includes('walnut') || r.includes('kasoy')) {
    return ['tree nut', 'tree nuts', 'cashew', 'almond', 'walnut', 'kasoy', 'pistachio', 'hazelnut'];
  }

  // 13. Sesame / Lenga restrictions
  if (r.includes('sesame') || r.includes('lenga')) {
    return ['sesame', 'sesame oil', 'sesame seeds', 'lenga', 'tahini'];
  }

  // 14. General / Custom restrictions (e.g., "No Organ Meats" -> extract "organ meats")
  const stripped = r
    .replace(/\b(no|avoid|without|free|zero|low|high)\b/gi, '')
    .trim();
  const keywords = [r];
  if (stripped && stripped !== r && stripped.length > 2) {
    keywords.push(stripped);
  }
  return keywords;
}

/**
 * Checks if a patient allergen requirement matches an allergen category or known alias.
 */
export function isAllergenCategoryEquivalent(patientAllergy, candidateCategory) {
  const p = String(patientAllergy || '').toLowerCase().trim();
  const c = String(candidateCategory || '').toLowerCase().trim();
  if (!p || !c) return false;
  if (p === c) return true;

  // Crustaceans / Shellfish / Shrimp / Hipon
  const crustaceanKeywords = ['shrimp', 'prawn', 'crab', 'lobster', 'hipon', 'alimango', 'alimasag', 'crustacean', 'crustaceans', 'shellfish', 'alamang', 'bagoong'];
  if (crustaceanKeywords.some(k => p.includes(k)) && crustaceanKeywords.some(k => c.includes(k))) {
    return true;
  }

  // Peanuts / Tree Nuts
  const nutKeywords = ['peanut', 'peanuts', 'mani', 'tree nut', 'tree nuts', 'nut', 'nuts', 'cashew', 'almond', 'walnut'];
  if (nutKeywords.some(k => p.includes(k)) && nutKeywords.some(k => c.includes(k))) {
    return true;
  }

  // Fish / Seafood
  const fishKeywords = ['fish', 'isda', 'patis', 'seafood'];
  if (fishKeywords.some(k => p.includes(k)) && fishKeywords.some(k => c.includes(k))) {
    return true;
  }

  // Milk / Dairy
  const dairyKeywords = ['milk', 'dairy', 'gatas', 'cheese', 'butter', 'lactose', 'casein', 'whey'];
  if (dairyKeywords.some(k => p.includes(k)) && dairyKeywords.some(k => c.includes(k))) {
    return true;
  }

  // Egg / Eggs
  const eggKeywords = ['egg', 'eggs', 'itlog', 'mayonnaise', 'albumin'];
  if (eggKeywords.some(k => p.includes(k)) && eggKeywords.some(k => c.includes(k))) {
    return true;
  }

  // Gluten / Wheat
  const glutenKeywords = ['gluten', 'wheat', 'flour', 'bread', 'trigo'];
  if (glutenKeywords.some(k => p.includes(k)) && glutenKeywords.some(k => c.includes(k))) {
    return true;
  }

  // Soy / Soya
  const soyKeywords = ['soy', 'soya', 'tofu', 'tokwa', 'soy sauce'];
  if (soyKeywords.some(k => p.includes(k)) && soyKeywords.some(k => c.includes(k))) {
    return true;
  }

  return c.includes(p) || p.includes(c);
}

/**
 * Checks if a candidate category matches a dietary restriction.
 */
export function isRestrictionCategoryEquivalent(restriction, candidateCategory) {
  const r = String(restriction || '').toLowerCase().trim();
  const c = String(candidateCategory || '').toLowerCase().trim();
  if (!r || !c) return false;
  if (r === c) return true;

  if ((r.includes('pork') || r.includes('baboy') || r.includes('swine')) && (c === 'pork' || c === 'meat/poultry' || c === 'meat')) {
    return true;
  }
  if ((r.includes('beef') || r.includes('baka')) && (c === 'beef' || c === 'meat/poultry' || c === 'meat')) {
    return true;
  }
  if ((r.includes('chicken') || r.includes('poultry')) && (c === 'chicken' || c === 'poultry' || c === 'meat/poultry')) {
    return true;
  }

  const strippedR = r.replace(/\b(no|avoid|without|free|zero|low|high)\b/gi, '').trim();
  const strippedC = c.replace(/\b(no|avoid|without|free|zero|low|high)\b/gi, '').trim();

  if (strippedR && strippedC && (strippedR === strippedC || strippedC.includes(strippedR) || strippedR.includes(strippedC))) {
    return true;
  }

  return c.includes(r) || r.includes(c);
}

/**
 * Comprehensive Evaluation: Checks dish against Patient Allergies AND Dietary Restrictions.
 * 
 * Returns:
 * {
 *   hasConflict: boolean,
 *   allergyConflicts: [{ requirement, ingredients: string[] }],
 *   restrictionConflicts: [{ requirement, ingredients: string[] }],
 *   reviewWarnings: string[],
 *   formattedMessage: string | null
 * }
 */
export function evaluateDishConflicts(dish, patientAllergies = [], patientRestrictions = [], inventoryItems = [], ingredientMappings = []) {
  if (!dish) {
    return {
      hasConflict: false,
      hasHardConflict: false,
      hasReviewAdvisory: false,
      allergyConflicts: [],
      restrictionConflicts: [],
      reviewWarnings: [],
      reviewAdvisories: [],
      reviewAdvisory: null,
      formattedMessage: null
    };
  }

  let allergiesInput = patientAllergies;
  let restrictionsInput = patientRestrictions;
  let inventoryInput = inventoryItems;
  let mappingsInput = ingredientMappings;

  // Polymorphic support: If 2nd argument is a patient object
  if (patientAllergies && typeof patientAllergies === 'object' && !Array.isArray(patientAllergies)) {
    allergiesInput = patientAllergies.allergies || patientAllergies.allergyList || [];
    restrictionsInput = patientAllergies.dietaryRestrictions || patientAllergies.restrictions || [];
    if (patientRestrictions && typeof patientRestrictions === 'object' && !Array.isArray(patientRestrictions)) {
      if (patientRestrictions.inventoryItems) inventoryInput = patientRestrictions.inventoryItems;
      if (patientRestrictions.ingredientMappings) mappingsInput = patientRestrictions.ingredientMappings;
    }
  }

  const allergies = normalizeRequirementList(allergiesInput);
  const restrictions = normalizeRequirementList(restrictionsInput);

  // Dish metadata
  const dishName = dish.name || '';
  const dishNameLower = dishName.toLowerCase();
  const dishAllergens = (dish.allergens || []).map(a => String(a).toLowerCase().trim());

  // Extract ingredients from dish using cached O(1) lookup maps
  const rawIngredients = Array.isArray(dish.ingredients) ? dish.ingredients : [];
  const inventoryMap = getCachedInventoryMap(inventoryInput);
  const mappingsMap = getCachedMappingsMap(mappingsInput);

  // Pre-process ingredient list with inventory composition & metadata
  const parsedIngredients = rawIngredients.map(ing => {
    const name = typeof ing === 'string' ? ing : (ing?.name || '');
    const nameLower = name.toLowerCase().trim();
    const inv = inventoryMap.get(nameLower) || (typeof ing === 'object' ? ing : null);
    const matchedMappings = mappingsMap.get(nameLower) || [];

    let composition = (inv?.product_composition || inv?.productComposition || '').toLowerCase();
    matchedMappings.forEach(m => {
      if (!composition && m?.composition) {
        composition = m.composition.toLowerCase();
      }
    });

    let allergens = Array.isArray(inv?.allergens) ? inv.allergens.map(a => String(a).toLowerCase().trim()) : [];
    matchedMappings.forEach(mapping => {
      if (mapping && mapping.status === 'confirmed' && mapping.category_name) {
        const cat = mapping.category_name.toLowerCase().trim();
        if (!['none', 'no restrictions', 'unrestricted', 'safe', 'clean'].includes(cat) && !allergens.includes(cat)) {
          allergens.push(cat);
        }
      }
    });

    const isVerified = (inv?.is_allergen_verified ?? inv?.isAllergenVerified ?? false) ||
      (typeof ing === 'object' && (ing?.is_allergen_verified ?? ing?.isAllergenVerified ?? false)) ||
      (typeof ing === 'object' && Boolean(ing?.acknowledged_safety_review)) ||
      matchedMappings.some(m => m.status === 'confirmed');

    return {
      name,
      nameLower,
      composition,
      allergens,
      isVerified
    };
  }).filter(ing => ing.name.length > 0);

  const allergyConflicts = [];
  const restrictionConflicts = [];
  const reviewWarnings = [];

  // ─────────────────────────────────────────────────────────────────
  // CHECK 1: PATIENT ALLERGIES
  // ─────────────────────────────────────────────────────────────────
  for (const allergen of allergies) {
    const aClean = allergen.trim();
    const aLow = aClean.toLowerCase();
    if (!aLow) continue;

    const matchedIngredients = new Set();

    // A. Check dish ingredients
    for (const item of parsedIngredients) {
      let isMatch = false;

      // 1. Direct keyword match in ingredient name
      if (isKeywordMatch(item.nameLower, aLow)) {
        isMatch = true;
      }

      // 2. Mapped allergen categories in ingredient metadata
      if (!isMatch) {
        for (const da of item.allergens) {
          if (isAllergenCategoryEquivalent(aLow, da)) {
            isMatch = true;
            break;
          }
        }
      }

      // 3. Product composition inspection (e.g. "Shrimp Powder", "Shrimp Paste")
      if (!isMatch && item.composition) {
        if (isKeywordMatch(item.composition, aLow)) {
          isMatch = true;
        }
      }

      // 4. Known allergen category equivalents for common names
      if (!isMatch) {
        if (isAllergenCategoryEquivalent(aLow, item.nameLower)) {
          isMatch = true;
        }
      }

      if (isMatch) {
        matchedIngredients.add(item.name);
      }
    }

    // B. Check dish name & dish allergens if no ingredients matched
    if (matchedIngredients.size === 0) {
      if (isKeywordMatch(dishNameLower, aLow)) {
        matchedIngredients.add(dishName);
      } else {
        for (const da of dishAllergens) {
          if (isAllergenCategoryEquivalent(aLow, da)) {
            matchedIngredients.add(dishName);
            break;
          }
        }
      }
    }

    if (matchedIngredients.size > 0) {
      allergyConflicts.push({
        requirement: aClean,
        ingredients: Array.from(matchedIngredients)
      });
    }
  }

  // ─────────────────────────────────────────────────────────────────
  // CHECK 2: PATIENT DIETARY RESTRICTIONS
  // ─────────────────────────────────────────────────────────────────
  for (const restriction of restrictions) {
    const rClean = restriction.trim();
    const rLow = rClean.toLowerCase();
    if (!rLow) continue;

    const matchedIngredients = new Set();
    const targetKeywords = getDietaryRestrictionKeywords(rLow);

    // A. Check dish ingredients
    for (const item of parsedIngredients) {
      let isMatch = false;

      // 1. Prohibited keywords in ingredient name (e.g. Pork, Lard, Pork Cubes)
      for (const kw of targetKeywords) {
        if (isKeywordMatch(item.nameLower, kw)) {
          isMatch = true;
          break;
        }
      }

      // 2. Prohibited keywords in product composition
      if (!isMatch && item.composition) {
        for (const kw of targetKeywords) {
          if (item.composition.includes(kw)) {
            isMatch = true;
            break;
          }
        }
      }

      // 3. Category match on ingredient's allergen tags or categories
      if (!isMatch) {
        for (const da of item.allergens) {
          if (isRestrictionCategoryEquivalent(rLow, da)) {
            isMatch = true;
            break;
          }
        }
      }

      if (isMatch) {
        matchedIngredients.add(item.name);
      }
    }

    // B. Check dish name if no ingredients matched directly
    if (matchedIngredients.size === 0) {
      for (const kw of targetKeywords) {
        if (isKeywordMatch(dishNameLower, kw)) {
          matchedIngredients.add(dishName);
          break;
        }
      }
    }

    if (matchedIngredients.size > 0) {
      restrictionConflicts.push({
        requirement: rClean,
        ingredients: Array.from(matchedIngredients)
      });
    }
  }

  // ─────────────────────────────────────────────────────────────────
  // CHECK 3: UNVERIFIED / MISSING INGREDIENT REVIEW ADVISORY (NON-BLOCKING)
  // ─────────────────────────────────────────────────────────────────
  // Business Rule: New ingredients without restriction mappings are treated as
  // unrestricted by default. They do NOT block dish assignment.
  // We record unreviewed ingredients so an advisory banner can be displayed,
  // allowing the Dietitian to review and acknowledge safely.
  if (parsedIngredients.length === 0 && dishName) {
    reviewWarnings.push(`${dishName} (No recipe ingredients recorded)`);
  }

  for (const item of parsedIngredients) {
    if (!item.isVerified && item.allergens.length === 0 && !item.composition) {
      // Ingredient has unknown composition and has not yet been reviewed by dietitian
      reviewWarnings.push(item.name);
    }
  }

  const hasHardConflict = allergyConflicts.length > 0 || restrictionConflicts.length > 0;
  // ONLY confirmed allergy or dietary restriction conflicts block assignment!
  const hasConflict = hasHardConflict;

  let formattedMessage = null;
  if (hasHardConflict) {
    const lines = ['Cannot Assign This Dish'];

    allergyConflicts.forEach(ac => {
      const ingList = ac.ingredients.join(', ');
      lines.push(`- Allergy Conflict: ${ac.requirement} — Ingredient found: ${ingList}.`);
    });

    restrictionConflicts.forEach(rc => {
      const ingList = rc.ingredients.join(', ');
      lines.push(`- Dietary Restriction Conflict: ${rc.requirement} — Ingredient found: ${ingList}.`);
    });

    formattedMessage = lines.join('\n');
  }

  let reviewAdvisory = null;
  if (reviewWarnings.length > 0) {
    const uniqueWarns = Array.from(new Set(reviewWarnings)).join(', ');
    reviewAdvisory = `Ingredient review needed: ${uniqueWarns} has no recorded dietary restrictions. Please review its safety information before proceeding.`;
  }

  return {
    hasConflict,
    hasHardConflict,
    hasReviewAdvisory: reviewWarnings.length > 0,
    allergyConflicts,
    restrictionConflicts,
    reviewWarnings,
    reviewAdvisories: reviewWarnings.map(w => ({ ingredient: w })),
    reviewAdvisory,
    formattedMessage
  };
}

/**
 * Returns formatted conflict string or null if safe.
 * Note: Only confirmed Allergy/Restriction Hard Conflicts return a blocking message.
 * Unmapped/unverified ingredients return null (unrestricted by default).
 */
export function checkPatientDishConflicts(dish, patientAllergies = [], patientRestrictions = [], inventoryItems = [], ingredientMappings = []) {
  const result = evaluateDishConflicts(dish, patientAllergies, patientRestrictions, inventoryItems, ingredientMappings);
  return result.formattedMessage;
}
