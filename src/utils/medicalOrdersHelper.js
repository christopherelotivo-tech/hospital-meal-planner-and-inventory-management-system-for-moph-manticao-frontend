export const MEDICAL_ORDER_CATEGORIES = [
  'Dietary Orders',
  'Food Restrictions',
  'Nutritional Support',
  'Fluid Management',
  'Patient Monitoring',
  'Meal Management',
  'Special Instructions'
];

const BLOCKED_CUSTOM_PLACEHOLDERS = new Set([
  'none',
  'none reported',
  'n/a',
  'na',
  'nil',
  'null',
  '-',
  'other',
  'others',
  'others (please specify)',
  'please specify'
]);

export function normalizeMedicalOrderText(value) {
  return String(value ?? '').trim().replace(/\s+/g, ' ').toLowerCase();
}

export function cleanMedicalOrderText(value) {
  return String(value ?? '').trim().replace(/\s+/g, ' ');
}

export function isInvalidCustomOrderText(value) {
  const clean = cleanMedicalOrderText(value);
  const norm = normalizeMedicalOrderText(clean);
  if (clean.length < 2) return true;
  if (!/[A-Za-z]/.test(clean)) return true;
  if (BLOCKED_CUSTOM_PLACEHOLDERS.has(norm)) return true;
  return false;
}

export function formatMedicalOrderItem(item) {
  const name = cleanMedicalOrderText(item?.name || '');
  if (!name) return '';
  const details = cleanMedicalOrderText(item?.details || '');
  return details ? `${name}: ${details}` : name;
}

/**
 * Formats structured medical order items into a clean, readable summary string
 * stored in `medicalOrders` so all existing tables, reports, history views, and
 * cross-module displays render the complete clinical orders seamlessly.
 */
export function formatMedicalOrdersSummary(items = []) {
  return (items || [])
    .map((item) => formatMedicalOrderItem(item))
    .filter(Boolean)
    .join('; ');
}

export function isDuplicateMedicalOrder(candidateName, existingItems = [], { candidateDetails = '' } = {}) {
  const normName = normalizeMedicalOrderText(candidateName);
  const normDetails = normalizeMedicalOrderText(candidateDetails);
  if (!normName) return false;

  return (existingItems || []).some((item) => {
    const existingNorm = normalizeMedicalOrderText(item?.name || '');
    if (existingNorm !== normName) return false;
    // If both are the same order name with no differentiating details (or identical details), treat as duplicate
    const existingDetails = normalizeMedicalOrderText(item?.details || '');
    if (!normDetails && !existingDetails) return true;
    return existingDetails === normDetails;
  });
}

/**
 * Hydrates structured medical order items from an existing prescription without
 * discarding, rewriting, or falsely splitting legacy manual text medical orders.
 */
export function hydrateMedicalOrderItems(prescription, templates = []) {
  if (!prescription) return [];

  const templateById = new Map();
  const templateByNorm = new Map();
  for (const tpl of templates || []) {
    if (!tpl || !tpl.name) continue;
    if (tpl.id !== undefined && tpl.id !== null) {
      templateById.set(String(tpl.id), tpl);
    }
    templateByNorm.set(normalizeMedicalOrderText(tpl.name), tpl);
  }

  // Case 1: Structured medicalOrderItems already stored on this prescription
  if (Array.isArray(prescription.medicalOrderItems) && prescription.medicalOrderItems.length > 0) {
    const hydrated = [];
    const seen = new Set();
    for (const raw of prescription.medicalOrderItems) {
      if (!raw || typeof raw !== 'object') continue;
      const cleanName = cleanMedicalOrderText(raw.name || '');
      if (!cleanName) continue;
      const normName = normalizeMedicalOrderText(cleanName);
      const tpl =
        (raw.templateId !== null && raw.templateId !== undefined && templateById.get(String(raw.templateId))) ||
        templateByNorm.get(normName) ||
        null;

      const cleanDetails = cleanMedicalOrderText(raw.details || '');
      const requiresInstructions = Boolean(tpl ? tpl.requires_instructions : raw.requiresInstructions);
      const dedupeKey = requiresInstructions
        ? `${normalizeMedicalOrderText(tpl ? tpl.name : cleanName)}::${normalizeMedicalOrderText(cleanDetails)}`
        : normalizeMedicalOrderText(tpl ? tpl.name : cleanName);
      if (seen.has(dedupeKey)) continue;
      seen.add(dedupeKey);

      hydrated.push({
        templateId: tpl ? tpl.id : (raw.templateId ?? null),
        name: tpl ? tpl.name : cleanName,
        category: tpl ? tpl.category : (cleanMedicalOrderText(raw.category || '') || 'Special Instructions'),
        requiresInstructions,
        instructionLabel: tpl?.instruction_label || raw.instructionLabel || 'Additional Instructions',
        instructionPlaceholder: tpl?.instruction_placeholder || raw.instructionPlaceholder || 'Specify patient-specific instructions...',
        details: cleanDetails,
        isCustom: tpl ? false : Boolean(raw.isCustom ?? true),
        isLegacy: Boolean(raw.isLegacy ?? false)
      });
    }
    if (hydrated.length > 0) return hydrated;
  }

  // Case 2: Legacy manual text medicalOrders — preserve verbatim without blind splitting
  const legacyText = cleanMedicalOrderText(prescription.medicalOrders || prescription.medical_orders || '');
  if (!legacyText) return [];

  const exactTemplate = templateByNorm.get(normalizeMedicalOrderText(legacyText));
  if (exactTemplate) {
    return [
      {
        templateId: exactTemplate.id,
        name: exactTemplate.name,
        category: exactTemplate.category,
        requiresInstructions: Boolean(exactTemplate.requires_instructions),
        instructionLabel: exactTemplate.instruction_label || 'Additional Instructions',
        instructionPlaceholder: exactTemplate.instruction_placeholder || 'Specify patient-specific instructions...',
        details: '',
        isCustom: false,
        isLegacy: false
      }
    ];
  }

  return [
    {
      templateId: null,
      name: legacyText,
      category: 'Previous Manual Order',
      requiresInstructions: false,
      instructionLabel: '',
      instructionPlaceholder: '',
      details: '',
      isCustom: true,
      isLegacy: true
    }
  ];
}

export function validateMedicalOrderItems(items = [], templates = []) {
  const list = Array.isArray(items) ? items : [];
  if (list.length === 0) {
    return {
      valid: false,
      generalError: 'Please select at least one medical order before saving.',
      itemErrors: {}
    };
  }

  const templateByNorm = new Map();
  for (const tpl of templates || []) {
    if (tpl?.name) {
      templateByNorm.set(normalizeMedicalOrderText(tpl.name), tpl);
    }
  }

  const itemErrors = {};
  const seenKeys = new Set();
  let generalError = '';

  list.forEach((item, idx) => {
    const cleanName = cleanMedicalOrderText(item?.name || '');
    const normName = normalizeMedicalOrderText(cleanName);
    const tpl = templateByNorm.get(normName);
    const requiresInstructions = Boolean(tpl ? tpl.requires_instructions : item?.requiresInstructions);
    const cleanDetails = cleanMedicalOrderText(item?.details || '');

    if (!cleanName) {
      itemErrors[idx] = 'Medical order name cannot be empty.';
      return;
    }

    if (requiresInstructions && !cleanDetails) {
      const label = tpl?.instruction_label || item?.instructionLabel || 'additional instructions';
      itemErrors[idx] = `Please specify ${label.toLowerCase()} for "${tpl ? tpl.name : cleanName}".`;
    }

    const dedupeKey = requiresInstructions ? `${normName}::${normalizeMedicalOrderText(cleanDetails)}` : normName;
    if (seenKeys.has(dedupeKey)) {
      generalError = `Duplicate medical order detected: "${cleanName}".`;
    }
    seenKeys.add(dedupeKey);
  });

  const valid = !generalError && Object.keys(itemErrors).length === 0;
  return { valid, generalError, itemErrors };
}
