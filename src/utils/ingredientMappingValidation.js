export const CLEAN_CATEGORY_NAMES = [
  'none',
  'no restrictions',
  'unrestricted',
  'safe',
  'clean'
];

export const INGREDIENT_MAPPING_STATUS = {
  MAPPED_VERIFIED: 'mapped_verified',
  VERIFIED_NO_RESTRICTIONS: 'verified_no_restrictions',
  UNVERIFIED: 'unverified',
  UNMAPPED: 'unmapped',
  EMPTY: 'empty'
};

export function normalizeIngredientName(name) {
  return String(name || '')
    .toLowerCase()
    .trim()
    .replace(/\s+/g, ' ');
}

export function extractIngredientNameVariants(name) {
  const normalized = normalizeIngredientName(name);
  if (!normalized) return [];

  const variants = [normalized];
  const match = normalized.match(/^(.*?)\s*\((.*?)\)$/);
  if (match) {
    const outside = match[1].trim();
    const inside = match[2].trim();
    if (outside && !variants.includes(outside)) variants.push(outside);
    if (inside && !variants.includes(inside)) variants.push(inside);
  }

  return variants;
}

export function isCleanCategory(categoryName, categoryType = '') {
  if (normalizeIngredientName(categoryType) === 'none') {
    return true;
  }
  const normalized = normalizeIngredientName(categoryName);
  return normalized !== '' && CLEAN_CATEGORY_NAMES.includes(normalized);
}

export function findMatchingInventoryItem(rawName, inventoryItems = []) {
  const variants = extractIngredientNameVariants(rawName);
  if (variants.length === 0) return null;

  return (inventoryItems || []).find((item) => {
    if (!item || !item.name) return false;
    const invVariants = extractIngredientNameVariants(item.name);
    if (variants.some((v) => invVariants.includes(v))) {
      return true;
    }
    if (Array.isArray(item.aliases) && item.aliases.length > 0) {
      const aliasNorms = item.aliases.map((a) => normalizeIngredientName(a)).filter(Boolean);
      if (variants.some((v) => aliasNorms.includes(v))) {
        return true;
      }
    }
    return false;
  }) || null;
}

/**
 * Authoritative 4-state evaluation for a single recipe ingredient.
 * Mirrors backend AllergenMatchingService::evaluateIngredientVerification()
 * and never classifies unmapped or unverified ingredients as unrestricted.
 */
export function evaluateIngredientMapping(rawName, inventoryItems = [], ingredientMappings = []) {
  const trimmed = String(rawName || '').trim();
  if (!trimmed) {
    return {
      name: '',
      status: INGREDIENT_MAPPING_STATUS.EMPTY,
      label: 'Unspecified',
      isVerified: false,
      isMapped: false,
      categories: [],
      pendingCategories: [],
      badgeClass: 'bg-gray-100 text-gray-500 border-gray-200',
      iconType: 'none',
      matchedInventory: null
    };
  }

  const variants = extractIngredientNameVariants(trimmed);
  const invItem = findMatchingInventoryItem(trimmed, inventoryItems);

  const lookupVariants = [...variants];
  if (invItem && invItem.name) {
    extractIngredientNameVariants(invItem.name).forEach((iv) => {
      if (!lookupVariants.includes(iv)) {
        lookupVariants.push(iv);
      }
    });
  }

  const matchedMappings = (ingredientMappings || []).filter((m) => {
    if (!m) return false;
    const mName = normalizeIngredientName(m.ingredient_name);
    if (mName && lookupVariants.includes(mName)) {
      return true;
    }
    if (invItem?.id && m.ingredient_id && Number(m.ingredient_id) === Number(invItem.id)) {
      return true;
    }
    return false;
  });

  const confirmedMappings = matchedMappings.filter((m) => m.status === 'confirmed');
  const pendingMappings = matchedMappings.filter((m) => m.status !== 'confirmed');

  const confirmedNonClean = confirmedMappings.filter(
    (m) => !isCleanCategory(m.category_name, m.category_type)
  );
  const confirmedClean = confirmedMappings.filter(
    (m) => isCleanCategory(m.category_name, m.category_type)
  );

  const isInvVerified = Boolean(invItem && (invItem.isAllergenVerified || invItem.is_allergen_verified));
  const invRealAllergens = [];
  if (invItem && Array.isArray(invItem.allergens)) {
    const seenInv = new Set();
    invItem.allergens.forEach((al) => {
      const clean = String(al || '').trim();
      const key = clean.toLowerCase();
      if (clean && !isCleanCategory(clean, '') && !seenInv.has(key)) {
        seenInv.add(key);
        invRealAllergens.push(clean);
      }
    });
  }

  // Deduplicated list of confirmed non-clean categories
  const categoryMap = new Map();
  confirmedNonClean.forEach((m) => {
    const cName = String(m.category_name || '').trim();
    if (cName && !categoryMap.has(cName.toLowerCase())) {
      categoryMap.set(cName.toLowerCase(), cName);
    }
  });
  if (isInvVerified) {
    invRealAllergens.forEach((al) => {
      if (!categoryMap.has(al.toLowerCase())) {
        categoryMap.set(al.toLowerCase(), al);
      }
    });
  }
  const confirmedCategories = Array.from(categoryMap.values());

  const pendingCategories = pendingMappings.map((m) => ({
    id: m.id,
    name: m.category_name,
    type: m.category_type || 'allergen',
    status: m.status
  }));

  // 1. Any pending unconfirmed database mapping requires verification
  if (pendingMappings.length > 0) {
    return {
      name: trimmed,
      status: INGREDIENT_MAPPING_STATUS.UNVERIFIED,
      label: 'Verification Required',
      isVerified: false,
      isMapped: true,
      categories: confirmedCategories,
      pendingCategories,
      badgeClass: 'bg-amber-50 text-amber-800 border-amber-300',
      iconType: 'warning',
      matchedInventory: invItem
    };
  }

  // 2. Confirmed mapping with allergen/dietary restriction(s) or verified inventory item with recorded allergens
  if (confirmedNonClean.length > 0 || (isInvVerified && invRealAllergens.length > 0)) {
    return {
      name: trimmed,
      status: INGREDIENT_MAPPING_STATUS.MAPPED_VERIFIED,
      label: 'Mapped & Verified',
      isVerified: true,
      isMapped: true,
      categories: confirmedCategories,
      pendingCategories: [],
      badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      iconType: 'check',
      matchedInventory: invItem
    };
  }

  // 3. Explicitly verified as having no recorded restrictions
  if (confirmedClean.length > 0 || (isInvVerified && invRealAllergens.length === 0)) {
    return {
      name: trimmed,
      status: INGREDIENT_MAPPING_STATUS.VERIFIED_NO_RESTRICTIONS,
      label: 'No Recorded Restrictions',
      isVerified: true,
      isMapped: true,
      categories: [],
      pendingCategories: [],
      badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      iconType: 'check',
      matchedInventory: invItem
    };
  }

  // 4. Inventory record exists with unverified allergen data
  if (invItem && !isInvVerified && invRealAllergens.length > 0) {
    return {
      name: trimmed,
      status: INGREDIENT_MAPPING_STATUS.UNVERIFIED,
      label: 'Verification Required',
      isVerified: false,
      isMapped: true,
      categories: [],
      pendingCategories: [],
      badgeClass: 'bg-amber-50 text-amber-800 border-amber-300',
      iconType: 'warning',
      matchedInventory: invItem
    };
  }

  // 5. No valid mapping or verification exists yet
  return {
    name: trimmed,
    status: INGREDIENT_MAPPING_STATUS.UNMAPPED,
    label: 'Unmapped Ingredient',
    isVerified: false,
    isMapped: false,
    categories: [],
    pendingCategories: [],
    badgeClass: 'bg-red-50 text-red-700 border-red-200',
    iconType: 'error',
    matchedInventory: invItem
  };
}

/**
 * Summarize mapping & verification status across all ingredients in a recipe.
 */
export function evaluateRecipeMappingSummary(ingredients = [], inventoryItems = [], ingredientMappings = []) {
  const rowEvaluations = [];
  const blockingMap = new Map();
  const unmappedMap = new Map();
  const unverifiedMap = new Map();

  let totalIngredients = 0;
  let verifiedCount = 0;

  (ingredients || []).forEach((ing) => {
    const rawName = String(ing?.name || '').trim();
    if (!rawName) return;

    totalIngredients += 1;
    const evaluation = evaluateIngredientMapping(rawName, inventoryItems, ingredientMappings);
    rowEvaluations.push(evaluation);

    if (evaluation.isVerified) {
      verifiedCount += 1;
    } else {
      const key = normalizeIngredientName(rawName);
      if (!blockingMap.has(key)) {
        blockingMap.set(key, {
          name: rawName,
          status: evaluation.status,
          label: evaluation.label
        });
      }
      if (evaluation.status === INGREDIENT_MAPPING_STATUS.UNVERIFIED) {
        if (!unverifiedMap.has(key)) unverifiedMap.set(key, rawName);
      } else {
        if (!unmappedMap.has(key)) unmappedMap.set(key, rawName);
      }
    }
  });

  const unverifiedOrUnmappedCount = totalIngredients - verifiedCount;
  const blockingItems = Array.from(blockingMap.values());

  return {
    totalIngredients,
    verifiedCount,
    unverifiedOrUnmappedCount,
    unmappedNames: Array.from(unmappedMap.values()),
    unverifiedNames: Array.from(unverifiedMap.values()),
    blockingNames: blockingItems.map((item) => item.name),
    blockingItems,
    hasBlockingIngredients: unverifiedOrUnmappedCount > 0,
    allIngredientsVerified: totalIngredients > 0 && unverifiedOrUnmappedCount === 0,
    rowEvaluations
  };
}

/**
 * Determine whether the Dish form satisfies all required fields AND mandatory ingredient mapping rules.
 */
export function canSubmitDishForm(form, inventoryItems = [], ingredientMappings = []) {
  if (!form) return false;
  if (!String(form.name || '').trim()) return false;
  if (!form.mealType) return false;
  if (!form.componentType) return false;
  if (form.cost === '' || form.cost === null || isNaN(Number(form.cost)) || Number(form.cost) < 0) {
    return false;
  }
  if (!Array.isArray(form.dietCategories) || form.dietCategories.length === 0) {
    return false;
  }

  const namedIngredients = (form.ingredients || []).filter(
    (ing) => ing && String(ing.name || '').trim() !== ''
  );
  if (namedIngredients.length === 0) {
    return false;
  }

  const allNamedHaveValidQty = namedIngredients.every((ing) => Number(ing.qty) > 0);
  if (!allNamedHaveValidQty) {
    return false;
  }

  const summary = evaluateRecipeMappingSummary(namedIngredients, inventoryItems, ingredientMappings);
  return summary.allIngredientsVerified;
}
