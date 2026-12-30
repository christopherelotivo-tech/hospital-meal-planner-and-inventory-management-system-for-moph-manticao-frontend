// Shared boundary validation constants (aligned 1:1 with Laravel backend rules)
export const PATIENT_AGE_MIN = 0;
export const PATIENT_AGE_MAX = 130;
export const PATIENT_HEIGHT_MIN = 30;
export const PATIENT_HEIGHT_MAX = 250;
export const PATIENT_WEIGHT_MIN = 0.5;
export const PATIENT_WEIGHT_MAX = 350;

export const WARD_CAPACITY_MIN = 1;
export const WARD_CAPACITY_MAX = 500;

export const DISH_COST_MIN = 0;
export const DISH_COST_MAX = 10000;
export const DISH_CALORIES_MIN = 0;
export const DISH_CALORIES_MAX = 5000;
export const DISH_MACRO_MIN = 0;
export const DISH_MACRO_MAX = 500;
export const DISH_SODIUM_MIN = 0;
export const DISH_SODIUM_MAX = 20000;
export const DISH_INGREDIENT_QTY_MIN = 0.01;
export const DISH_INGREDIENT_QTY_MAX = 10000;

export const INGREDIENT_REORDER_MIN = 0;
export const INGREDIENT_REORDER_MAX = 1000000;

export const PURCHASE_QTY_MIN = 0.01;
export const PURCHASE_QTY_MAX = 100000;
export const PURCHASE_COST_MIN = 0.01;
export const PURCHASE_COST_MAX = 1000000;

export const DAILY_BUDGET_MIN = 0;
export const DAILY_BUDGET_MAX = 100000;

export function isPresentValue(val) {
  return val !== null && val !== undefined && String(val).trim() !== '';
}

function pad2(n) {
  return String(n).padStart(2, '0');
}

export function getTodayDateString(refDate = new Date()) {
  return `${refDate.getFullYear()}-${pad2(refDate.getMonth() + 1)}-${pad2(refDate.getDate())}`;
}

export function getMinDobDateString(refDate = new Date()) {
  const targetYear = refDate.getFullYear() - PATIENT_AGE_MAX;
  const month = refDate.getMonth();
  let day = refDate.getDate();
  // Safely handle Feb 29 on leap years when target year is non-leap
  const candidate = new Date(targetYear, month, day);
  if (candidate.getMonth() !== month) {
    day = 28;
  }
  return `${String(targetYear).padStart(4, '0')}-${pad2(month + 1)}-${pad2(day)}`;
}

export function getTodayEndISO(refDate = new Date()) {
  return `${getTodayDateString(refDate)}T23:59`;
}

function parseExactYmd(dateStr) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (!Number.isInteger(year) || !Number.isInteger(month) || !Number.isInteger(day)) return null;
  if (year < 1 || month < 1 || month > 12 || day < 1 || day > 31) return null;

  const d = new Date(year, month - 1, day);
  d.setFullYear(year);
  if (
    d.getFullYear() !== year ||
    d.getMonth() !== month - 1 ||
    d.getDate() !== day
  ) {
    return null;
  }
  return { year, month, day };
}

export function validateDob(rawValue, { required = true, badInput = false, refDate = new Date() } = {}) {
  if (badInput) {
    return 'Please enter a valid Date of Birth (year 0000 or invalid calendar dates are not allowed).';
  }
  if (!isPresentValue(rawValue)) {
    return required ? 'Date of Birth is required to prevent duplicate patient records.' : '';
  }

  const str = String(rawValue).trim().slice(0, 10);
  const parsed = parseExactYmd(str);
  if (!parsed || parsed.year < 1) {
    return 'Date of Birth must be a valid calendar date (YYYY-MM-DD). Year 0000 or invalid dates are not allowed.';
  }

  const todayStr = getTodayDateString(refDate);
  if (str > todayStr) {
    return `Date of Birth cannot be in the future (latest allowed: ${todayStr}).`;
  }

  const minDobStr = getMinDobDateString(refDate);
  if (str < minDobStr) {
    return `Date of Birth cannot be more than ${PATIENT_AGE_MAX} years ago (earliest allowed: ${minDobStr}).`;
  }

  return '';
}

export function calculateAgeFromDob(dobStr, refDate = new Date()) {
  if (validateDob(dobStr, { required: true, refDate }) !== '') {
    return null;
  }
  const parsed = parseExactYmd(String(dobStr).trim().slice(0, 10));
  if (!parsed) return null;

  let age = refDate.getFullYear() - parsed.year;
  const monthDiff = (refDate.getMonth() + 1) - parsed.month;
  if (monthDiff < 0 || (monthDiff === 0 && refDate.getDate() < parsed.day)) {
    age -= 1;
  }
  return age >= 0 ? age : 0;
}

export function validateAge(rawValue, { required = true, badInput = false } = {}) {
  if (badInput) {
    return `Age must be a whole number between ${PATIENT_AGE_MIN} and ${PATIENT_AGE_MAX} years.`;
  }
  if (!isPresentValue(rawValue)) {
    return required ? `Age is required (valid range: ${PATIENT_AGE_MIN}–${PATIENT_AGE_MAX} years).` : '';
  }

  const num = typeof rawValue === 'number' ? rawValue : Number(String(rawValue).trim());
  if (!Number.isFinite(num) || !Number.isInteger(num)) {
    return `Age must be a whole number between ${PATIENT_AGE_MIN} and ${PATIENT_AGE_MAX} years.`;
  }
  if (num < PATIENT_AGE_MIN || num > PATIENT_AGE_MAX) {
    return `Age must be between ${PATIENT_AGE_MIN} and ${PATIENT_AGE_MAX} years.`;
  }
  return '';
}

export function validateHeight(rawValue, { required = false, badInput = false } = {}) {
  if (badInput) {
    return `Height must be a valid number between ${PATIENT_HEIGHT_MIN} and ${PATIENT_HEIGHT_MAX} cm.`;
  }
  if (!isPresentValue(rawValue)) {
    return required ? `Height is required (valid range: ${PATIENT_HEIGHT_MIN}–${PATIENT_HEIGHT_MAX} cm).` : '';
  }

  const num = typeof rawValue === 'number' ? rawValue : Number(String(rawValue).trim());
  if (!Number.isFinite(num)) {
    return `Height must be a valid number between ${PATIENT_HEIGHT_MIN} and ${PATIENT_HEIGHT_MAX} cm.`;
  }
  if (num < PATIENT_HEIGHT_MIN) {
    return `Height must be at least ${PATIENT_HEIGHT_MIN} cm (valid range: ${PATIENT_HEIGHT_MIN}–${PATIENT_HEIGHT_MAX} cm).`;
  }
  if (num > PATIENT_HEIGHT_MAX) {
    return `Height cannot exceed ${PATIENT_HEIGHT_MAX} cm (valid range: ${PATIENT_HEIGHT_MIN}–${PATIENT_HEIGHT_MAX} cm).`;
  }
  return '';
}

export function validateWeight(rawValue, { required = false, badInput = false } = {}) {
  if (badInput) {
    return `Weight must be a valid number between ${PATIENT_WEIGHT_MIN} and ${PATIENT_WEIGHT_MAX} kg.`;
  }
  if (!isPresentValue(rawValue)) {
    return required ? `Weight is required (valid range: ${PATIENT_WEIGHT_MIN}–${PATIENT_WEIGHT_MAX} kg).` : '';
  }

  const num = typeof rawValue === 'number' ? rawValue : Number(String(rawValue).trim());
  if (!Number.isFinite(num)) {
    return `Weight must be a valid number between ${PATIENT_WEIGHT_MIN} and ${PATIENT_WEIGHT_MAX} kg.`;
  }
  if (num < PATIENT_WEIGHT_MIN) {
    return `Weight must be at least ${PATIENT_WEIGHT_MIN} kg (valid range: ${PATIENT_WEIGHT_MIN}–${PATIENT_WEIGHT_MAX} kg).`;
  }
  if (num > PATIENT_WEIGHT_MAX) {
    return `Weight cannot exceed ${PATIENT_WEIGHT_MAX} kg (valid range: ${PATIENT_WEIGHT_MIN}–${PATIENT_WEIGHT_MAX} kg).`;
  }
  return '';
}

export function validateAdmissionDate(rawValue, { isNewAdmission = true, badInput = false, refDate = new Date() } = {}) {
  if (badInput) {
    return 'Please enter a valid Admission Date & Time.';
  }
  if (!isPresentValue(rawValue)) {
    return 'Admission Date & Time is required.';
  }

  const str = String(rawValue).trim();
  const datePartMatch = /^(\d{4}-\d{2}-\d{2})(?:[T\s]\d{2}:\d{2}(?::\d{2})?)?$/.exec(str);
  if (!datePartMatch) {
    return 'Admission Date & Time must be a valid calendar date.';
  }
  const datePart = datePartMatch[1];
  const parsed = parseExactYmd(datePart);
  if (!parsed || parsed.year < 1900) {
    return 'Admission Date & Time must be a valid calendar date on or after 1900-01-01.';
  }

  const todayStr = getTodayDateString(refDate);
  if (isNewAdmission && datePart < todayStr) {
    return 'Admission date cannot be earlier than today.';
  }
  if (datePart > todayStr) {
    return 'Admission date cannot be in the future.';
  }

  return '';
}

export function validateNumericRange(
  rawValue,
  {
    label = 'Value',
    min = 0,
    max = Infinity,
    integer = false,
    required = false,
    strictMin = false,
    unit = '',
    badInput = false
  } = {}
) {
  const unitSuffix = unit ? ` ${unit}` : '';
  if (badInput) {
    return `${label} must be a valid number.`;
  }
  if (!isPresentValue(rawValue)) {
    return required ? `${label} is required.` : '';
  }

  const num = typeof rawValue === 'number' ? rawValue : Number(String(rawValue).trim());
  if (!Number.isFinite(num)) {
    return `${label} must be a valid number.`;
  }
  if (integer && !Number.isInteger(num)) {
    return `${label} must be a whole number.`;
  }
  if (strictMin ? num <= min : num < min) {
    return strictMin
      ? `${label} must be greater than ${min}${unitSuffix}.`
      : `${label} must be at least ${min}${unitSuffix}.`;
  }
  if (num > max) {
    return `${label} cannot exceed ${max.toLocaleString()}${unitSuffix}.`;
  }
  return '';
}

export function mapLaravelErrors(serverErrors, keyMap = {}) {
  const mapped = {};
  if (!serverErrors || typeof serverErrors !== 'object') return mapped;

  for (const [serverKey, messages] of Object.entries(serverErrors)) {
    const firstMsg = Array.isArray(messages) ? messages.find(Boolean) : messages;
    if (!firstMsg) continue;
    const targetKey = keyMap[serverKey] || serverKey;
    if (!mapped[targetKey]) {
      mapped[targetKey] = String(firstMsg);
    }
  }
  return mapped;
}
