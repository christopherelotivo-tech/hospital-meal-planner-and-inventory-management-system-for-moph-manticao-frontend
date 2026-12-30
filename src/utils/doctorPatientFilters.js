export const CANONICAL_DIET_TYPES = [
  'Normal Diet (Regular Diet)',
  'Light Diet',
  'Clear Liquid Diet',
  'Full Liquid Diet',
  'Pureed Diet',
  'Soft Diet (Mechanical Soft Diet)',
  'Bland Diet',
  'DM (Diabetic Mellitus) Diet',
  'Renal Diet',
  'Low Salt/Low Fat',
  'Low Purine',
  'Carbohydrate-Controlled Diet',
  'High Protein Diet',
  'High Fiber Diet',
  'NPO (Nothing by Mouth)'
];

export const NOT_PRESCRIBED_OPTION = 'Not Prescribed';

export const ALLERGY_STATUS_OPTIONS = [
  'With Recorded Allergies',
  'No Known Allergies',
  'Not Yet Recorded'
];

const DIAGNOSIS_PLACEHOLDERS = new Set([
  '',
  'none',
  'none reported',
  'n/a',
  'na',
  'nil',
  'null',
  '-',
  'unknown'
]);

const EXPLICIT_NO_ALLERGY_MARKERS = new Set([
  'no known allergies',
  'no known drug allergies',
  'no allergies',
  'nka',
  'nkda',
  'none',
  'none reported',
  'nil'
]);

const UNRECORDED_ALLERGY_MARKERS = new Set([
  '',
  'n/a',
  'na',
  'null',
  '-',
  'not recorded',
  'not yet recorded',
  'unknown',
  'pending'
]);

const ALLERGY_CANONICAL_ALIASES = {
  egg: 'Eggs',
  eggs: 'Eggs',
  peanut: 'Peanuts',
  peanuts: 'Peanuts',
  crustacean: 'Crustaceans',
  crustaceans: 'Crustaceans',
  'tree nut': 'Tree Nuts',
  'tree nuts': 'Tree Nuts'
};

export function normalizeFilterText(value) {
  return String(value ?? '').trim().replace(/\s+/g, ' ').toLowerCase();
}

export function cleanFilterLabel(value) {
  return String(value ?? '').trim().replace(/\s+/g, ' ');
}

export function canonicalizeAllergy(value) {
  const clean = cleanFilterLabel(value);
  const norm = normalizeFilterText(clean);
  if (!norm) return '';
  return ALLERGY_CANONICAL_ALIASES[norm] || clean;
}

export function splitClinicalTerms(value) {
  return String(value ?? '')
    .split(',')
    .map((part) => cleanFilterLabel(part))
    .filter((part) => {
      const norm = normalizeFilterText(part);
      return part !== '' && !DIAGNOSIS_PLACEHOLDERS.has(norm);
    });
}

export function getPatientRoomBedLabel(patient) {
  const label = cleanFilterLabel(patient?.ward || patient?.room || 'N/A');
  return label || 'N/A';
}

export function getPatientDiagnosisTokens(patient) {
  const tokens = [];
  const primary = cleanFilterLabel(patient?.condition || '');
  if (primary && !DIAGNOSIS_PLACEHOLDERS.has(normalizeFilterText(primary))) {
    tokens.push(primary);
    tokens.push(...splitClinicalTerms(primary));
  }
  if (patient?.comorbidities) {
    tokens.push(...splitClinicalTerms(patient.comorbidities));
  }

  const seen = new Set();
  const unique = [];
  for (const t of tokens) {
    const k = normalizeFilterText(t);
    if (!k || seen.has(k)) continue;
    seen.add(k);
    unique.push(t);
  }
  return unique;
}

/**
 * Classifies a patient's allergy state strictly without ever misclassifying
 * unrecorded / empty allergy fields as "No Known Allergies".
 */
export function classifyPatientAllergies(patient, activePrescription = null) {
  const rawProfile = patient?.rawOtherAllergies !== undefined
    ? String(patient.rawOtherAllergies ?? '')
    : String(patient?.allergies ?? '');

  const profileParts = rawProfile
    .split(',')
    .map((s) => cleanFilterLabel(s))
    .filter(Boolean);

  let rxParts = [];
  const rawRxAllergies = activePrescription?.rawAllergies !== undefined
    ? activePrescription.rawAllergies
    : activePrescription?.allergies;

  if (Array.isArray(rawRxAllergies)) {
    rxParts = rawRxAllergies.map((s) => cleanFilterLabel(s)).filter(Boolean);
  } else if (typeof rawRxAllergies === 'string' && rawRxAllergies.trim() !== '') {
    rxParts = rawRxAllergies.split(',').map((s) => cleanFilterLabel(s)).filter(Boolean);
  } else if (Array.isArray(patient?.rawActiveRxAllergies)) {
    rxParts = patient.rawActiveRxAllergies.map((s) => cleanFilterLabel(s)).filter(Boolean);
  }

  const combinedRaw = [...rxParts, ...profileParts];
  const specificMap = new Map();
  let hasExplicitNoKnown = false;

  for (const token of combinedRaw) {
    const norm = normalizeFilterText(token);
    if (EXPLICIT_NO_ALLERGY_MARKERS.has(norm)) {
      hasExplicitNoKnown = true;
      continue;
    }
    if (UNRECORDED_ALLERGY_MARKERS.has(norm)) {
      continue;
    }
    const canonical = canonicalizeAllergy(token);
    const canonKey = normalizeFilterText(canonical);
    if (canonKey && !specificMap.has(canonKey)) {
      specificMap.set(canonKey, canonical);
    }
  }

  const specificAllergies = Array.from(specificMap.values());
  let status = 'Not Yet Recorded';
  if (specificAllergies.length > 0) {
    status = 'With Recorded Allergies';
  } else if (hasExplicitNoKnown) {
    status = 'No Known Allergies';
  }

  return {
    status,
    specificAllergies,
    normalizedSpecificKeys: new Set(specificMap.keys())
  };
}

export function dedupeOptions(items, { sort = true, exclude = [] } = {}) {
  const excludeSet = new Set(exclude.map((e) => normalizeFilterText(e)));
  const map = new Map();
  for (const raw of items || []) {
    const label = cleanFilterLabel(raw);
    if (!label) continue;
    const key = normalizeFilterText(label);
    if (excludeSet.has(key) || map.has(key)) continue;
    map.set(key, label);
  }
  const list = Array.from(map.values());
  if (sort) {
    list.sort((a, b) => a.localeCompare(b, undefined, { sensitivity: 'base' }));
  }
  return list;
}

export function buildDoctorFilterOptionLists({
  backendOptions = null,
  rows = [],
  masterDiagnoses = [],
  wards = [],
  allergenCategories = []
} = {}) {
  // 1. Diet Types (preserve canonical clinical terminology + backend + live active prescriptions)
  const dietPool = [
    ...(Array.isArray(backendOptions?.diet_types) && backendOptions.diet_types.length > 0
      ? backendOptions.diet_types
      : CANONICAL_DIET_TYPES)
  ];
  for (const row of rows || []) {
    const diet = cleanFilterLabel(row?.prescription?.dietType || '');
    if (diet) dietPool.push(diet);
  }
  const dietTypes = dedupeOptions(dietPool, {
    sort: false,
    exclude: [NOT_PRESCRIBED_OPTION]
  });

  // 2. Diagnoses (backend + master terminology DB + live primary & additional diagnoses)
  const diagPool = [
    ...(Array.isArray(backendOptions?.diagnoses) ? backendOptions.diagnoses : []),
    ...(masterDiagnoses || []).map((d) => (typeof d === 'string' ? d : d?.name)).filter(Boolean)
  ];
  for (const row of rows || []) {
    diagPool.push(...getPatientDiagnosisTokens(row?.patient));
  }
  const diagnoses = dedupeOptions(diagPool, {
    sort: true,
    exclude: Array.from(DIAGNOSIS_PLACEHOLDERS)
  });

  // 3. Room & Bed (live patient column values first to preserve exact casing + backend + active non-Clinic wards)
  const roomBedPool = [];
  for (const row of rows || []) {
    const roomLabel = getPatientRoomBedLabel(row?.patient);
    if (roomLabel && roomLabel.toUpperCase() !== 'N/A') {
      roomBedPool.push(roomLabel);
    }
  }
  if (Array.isArray(backendOptions?.rooms_and_beds)) {
    roomBedPool.push(...backendOptions.rooms_and_beds);
  }
  for (const w of wards || []) {
    if (w && w.status === 'Active') {
      const normW = normalizeFilterText(w.name);
      const isClinic = Boolean(w.is_clinic) || normW === 'clinic' || normW === 'clinic room' || normW === 'outpatient clinic' || normW.startsWith('clinic ');
      if (!isClinic) {
        roomBedPool.push(w.name);
      }
    }
  }
  const roomsAndBeds = dedupeOptions(roomBedPool, { sort: true, exclude: ['N/A'] });

  // 4. Specific Allergies (live patient recorded allergies + backend + allergen master list)
  const allergyPool = [];
  for (const row of rows || []) {
    const classified = classifyPatientAllergies(row?.patient, row?.prescription);
    allergyPool.push(...classified.specificAllergies);
  }
  if (Array.isArray(backendOptions?.allergies)) {
    allergyPool.push(...backendOptions.allergies.map(canonicalizeAllergy));
  }
  for (const cat of allergenCategories || []) {
    if (cat && cat.type === 'allergen' && cat.name) {
      allergyPool.push(canonicalizeAllergy(cat.name));
    }
  }
  const allergies = dedupeOptions(allergyPool, {
    sort: true,
    exclude: [
      ...ALLERGY_STATUS_OPTIONS,
      ...Array.from(EXPLICIT_NO_ALLERGY_MARKERS),
      ...Array.from(UNRECORDED_ALLERGY_MARKERS)
    ]
  });

  return {
    dietTypes,
    diagnoses,
    roomsAndBeds,
    allergyStatuses: [...ALLERGY_STATUS_OPTIONS],
    allergies
  };
}

export function matchesDoctorPatientFilters(
  item,
  filters = {},
  searchQuery = '',
  { includeAllergyFilter = true } = {}
) {
  const patient = item?.patient;
  const prescription = item?.prescription || null;
  if (!patient) return false;

  // 1. Search keyword (case-insensitive partial match across visible clinical fields)
  const q = normalizeFilterText(searchQuery);
  if (q) {
    const nameMatch = normalizeFilterText(patient.name).includes(q);
    const roomBedMatch = normalizeFilterText(getPatientRoomBedLabel(patient)).includes(q);
    const primaryDiagMatch = normalizeFilterText(patient.condition).includes(q);
    const additionalDiagMatch = normalizeFilterText(patient.comorbidities).includes(q);
    const dietMatch = normalizeFilterText(prescription?.dietType || NOT_PRESCRIBED_OPTION).includes(q);
    let allergyTextMatch = false;
    if (includeAllergyFilter) {
      const classified = classifyPatientAllergies(patient, prescription);
      allergyTextMatch = classified.specificAllergies.some((a) => normalizeFilterText(a).includes(q));
    }
    if (!nameMatch && !roomBedMatch && !primaryDiagMatch && !additionalDiagMatch && !dietMatch && !allergyTextMatch) {
      return false;
    }
  }

  // 2. Current Diet Prescription / Prescribed Diet (AND)
  const selectedDiet = cleanFilterLabel(filters.dietType || '');
  if (selectedDiet) {
    const normSelected = normalizeFilterText(selectedDiet);
    const activeDietRaw = cleanFilterLabel(prescription?.dietType || '');
    if (normSelected === normalizeFilterText(NOT_PRESCRIBED_OPTION)) {
      if (activeDietRaw !== '') return false;
    } else {
      if (!activeDietRaw) return false;
      const dietParts = activeDietRaw
        .split(',')
        .map((p) => normalizeFilterText(p))
        .filter(Boolean);
      if (normalizeFilterText(activeDietRaw) !== normSelected && !dietParts.includes(normSelected)) {
        return false;
      }
    }
  }

  // 3. Diagnosis — Primary Admitting Diagnosis OR Additional Diagnosis (AND)
  const selectedDiagnosis = cleanFilterLabel(filters.diagnosis || '');
  if (selectedDiagnosis) {
    const normDiag = normalizeFilterText(selectedDiagnosis);
    const patientDiags = getPatientDiagnosisTokens(patient).map((t) => normalizeFilterText(t));
    if (!patientDiags.includes(normDiag)) {
      return false;
    }
  }

  // 4. Room & Bed — exact Room & Bed column value (AND)
  const selectedRoomBed = cleanFilterLabel(filters.roomBed || '');
  if (selectedRoomBed) {
    if (normalizeFilterText(getPatientRoomBedLabel(patient)) !== normalizeFilterText(selectedRoomBed)) {
      return false;
    }
  }

  // 5. Allergies — general status or specific allergen (AND, Patient & Prescriptions only)
  if (includeAllergyFilter) {
    const selectedAllergy = cleanFilterLabel(filters.allergy || '');
    if (selectedAllergy) {
      const classified = classifyPatientAllergies(patient, prescription);
      const normSelected = normalizeFilterText(selectedAllergy);
      if (normSelected === normalizeFilterText('With Recorded Allergies')) {
        if (classified.status !== 'With Recorded Allergies') return false;
      } else if (normSelected === normalizeFilterText('No Known Allergies')) {
        if (classified.status !== 'No Known Allergies') return false;
      } else if (normSelected === normalizeFilterText('Not Yet Recorded')) {
        if (classified.status !== 'Not Yet Recorded') return false;
      } else {
        const canonicalTarget = normalizeFilterText(canonicalizeAllergy(selectedAllergy));
        if (!classified.normalizedSpecificKeys.has(canonicalTarget)) {
          return false;
        }
      }
    }
  }

  return true;
}
