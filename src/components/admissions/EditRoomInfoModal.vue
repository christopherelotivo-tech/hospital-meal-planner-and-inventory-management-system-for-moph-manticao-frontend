<template>
  <Teleport to="body">
    <transition
      enter-active-class="transition duration-200 ease-out"
      enter-from-class="opacity-0 scale-95"
      enter-to-class="opacity-100 scale-100"
      leave-active-class="transition duration-150 ease-in"
      leave-from-class="opacity-100 scale-100"
      leave-to-class="opacity-0 scale-95"
    >
      <div
        v-if="show && patient"
        class="fixed inset-0 z-[1000] flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
      >
        <!-- Backdrop -->
        <div
          class="fixed inset-0 bg-gray-900/40 backdrop-blur-sm transition-opacity"
          @click="handleCancel"
        ></div>

        <!-- Modal Container -->
        <div
          class="bg-white rounded-2xl shadow-2xl w-full max-w-xl max-h-[90vh] flex flex-col relative z-10 overflow-hidden border border-gray-100 my-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-room-info-title"
        >
          <!-- Header -->
          <div class="px-6 py-5 border-b border-gray-100 flex items-center justify-between bg-emerald-50/40 shrink-0">
            <div class="flex items-center space-x-3">
              <div class="w-10 h-10 rounded-xl bg-[#e6f4f1] text-[#00a67e] flex items-center justify-center shrink-0">
                <BedDouble :size="20" />
              </div>
              <div>
                <h2 id="edit-room-info-title" class="text-lg font-bold text-gray-800">
                  Edit Room Information
                </h2>
                <p class="text-xs text-gray-500">
                  Update admission type, assigned ward, and admission date &amp; time
                </p>
              </div>
            </div>
            <button
              type="button"
              @click="handleCancel"
              :disabled="isSaving"
              class="text-gray-400 hover:text-gray-600 p-2 rounded-full hover:bg-white/80 transition-colors cursor-pointer disabled:opacity-50"
              aria-label="Close Edit Room Information modal"
            >
              <X :size="20" />
            </button>
          </div>

          <!-- Body -->
          <div class="p-6 overflow-y-auto flex-1 bg-gray-50/30 space-y-5 custom-scrollbar">
            <!-- Patient Summary Banner -->
            <div class="bg-white rounded-xl p-4 border border-gray-200/80 shadow-2xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <div class="min-w-0">
                <span class="text-[10px] font-bold text-gray-400 uppercase tracking-wider font-mono block">
                  PAT-{{ String(patient.id).padStart(4, '0') }}
                </span>
                <p class="text-sm font-bold text-gray-900 truncate">{{ patient.name }}</p>
                <p class="text-xs text-gray-500 truncate">
                  Current: {{ patient.admissionType || 'Emergency' }}
                  <span v-if="patient.ward"> · {{ patient.ward }}</span>
                </p>
              </div>
              <span
                class="inline-flex items-center self-start sm:self-center px-2.5 py-1 rounded-full text-[11px] font-bold shrink-0"
                :class="patient.status === 'Active' ? 'bg-[#e6f4f1] text-[#00a67e]' : 'bg-gray-100 text-gray-600'"
              >
                <span
                  class="w-1.5 h-1.5 rounded-full mr-1.5"
                  :class="patient.status === 'Active' ? 'bg-[#00a67e]' : 'bg-gray-400'"
                ></span>
                {{ patient.status === 'Active' ? 'Admitted' : patient.status }}
              </span>
            </div>

            <!-- Inline Error Alert -->
            <div
              v-if="errorMessage"
              class="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 font-medium flex items-start space-x-2"
            >
              <AlertCircle :size="16" class="shrink-0 mt-0.5 text-red-600" />
              <span>{{ errorMessage }}</span>
            </div>

            <!-- Room Information Form -->
            <form id="editRoomInfoForm" @submit.prevent="handleSave" class="space-y-4">
              <!-- A. Admission Type -->
              <div class="bg-white rounded-xl p-4 border border-gray-100 shadow-2xs space-y-2">
                <label for="room-admission-type" class="block text-xs font-bold text-gray-700">
                  Admission Type <span class="text-red-500">*</span>
                </label>
                <select
                  id="room-admission-type"
                  v-model="form.admissionType"
                  required
                  :disabled="isSaving"
                  class="w-full px-3.5 py-2.5 border border-gray-300 rounded-xl focus:border-[#00a67e] focus:ring-1 focus:ring-[#00a67e] outline-none transition-all text-sm font-medium bg-white cursor-pointer disabled:bg-gray-50 disabled:cursor-not-allowed"
                >
                  <option value="Emergency">Emergency</option>
                  <option value="Inpatient">Inpatient</option>
                  <option value="Outpatient">Outpatient</option>
                  <option value="Transfer">Transfer</option>
                </select>
                <p
                  class="text-[11px] leading-relaxed flex items-start gap-1.5"
                  :class="form.admissionType === 'Outpatient' ? 'text-amber-700' : 'text-gray-500'"
                >
                  <Info :size="13" class="shrink-0 mt-0.5" />
                  <span v-if="form.admissionType === 'Outpatient'">
                    Outpatient records remain within Admissions Admin only and do not occupy an inpatient ward bed.
                  </span>
                  <span v-else>
                    {{ form.admissionType }} admissions require an active inpatient ward with available bed capacity and are visible across clinical and dietary modules.
                  </span>
                </p>
              </div>

              <!-- B. Assigned Ward -->
              <div class="bg-white rounded-xl p-4 border border-gray-100 shadow-2xs space-y-2">
                <div class="flex items-center justify-between gap-2 flex-wrap">
                  <label for="room-assigned-ward" class="block text-xs font-bold text-gray-700">
                    Assigned Ward
                    <span v-if="isWardRequired" class="text-red-500">*</span>
                    <span v-else class="text-gray-400 font-normal">(Optional for Outpatient)</span>
                  </label>
                  <span
                    v-if="selectedWardRecord && selectedWardRecord.status !== 'Active'"
                    class="text-[11px] font-bold text-amber-600"
                  >
                    Inactive Ward (Current Assignment)
                  </span>
                  <span
                    v-else-if="selectedWardRecord && isClinicWard(selectedWardRecord)"
                    class="text-[11px] font-bold text-blue-600"
                  >
                    Consultation Only (No Beds)
                  </span>
                  <span
                    v-else-if="selectedWardRecord"
                    class="text-[11px] font-bold"
                    :class="isWardFullForSelection(selectedWardRecord) ? 'text-red-500' : 'text-emerald-600'"
                  >
                    {{ selectedWardRecord.available_beds }} / {{ selectedWardRecord.bed_capacity }} Beds Available
                  </span>
                </div>

                <select
                  id="room-assigned-ward"
                  v-model="form.ward"
                  :required="isWardRequired"
                  :disabled="isSaving || wardsLoading"
                  class="w-full px-3.5 py-2.5 border border-gray-300 rounded-xl focus:border-[#00a67e] focus:ring-1 focus:ring-[#00a67e] outline-none transition-all text-sm font-medium bg-white cursor-pointer disabled:bg-gray-50 disabled:cursor-not-allowed"
                >
                  <option v-if="isWardRequired" value="" disabled>
                    {{ wardsLoading ? 'Loading wards...' : 'Select Active Ward' }}
                  </option>
                  <option v-else value="">
                    Unassigned / Consultation Only
                  </option>
                  <option
                    v-for="ward in selectableWards"
                    :key="ward.id || ward.name"
                    :value="ward.name"
                    :disabled="isWardDisabled(ward)"
                    :class="{ 'text-gray-400 bg-gray-50': isWardDisabled(ward) }"
                  >
                    {{ formatWardOptionLabel(ward) }}
                  </option>
                </select>

                <p
                  v-if="selectedWardRecord && isWardFullForSelection(selectedWardRecord)"
                  class="text-[11px] text-red-600 font-medium flex items-center gap-1"
                >
                  <AlertCircle :size="13" class="shrink-0" />
                  <span>This ward is at full occupancy ({{ selectedWardRecord.occupied_beds }}/{{ selectedWardRecord.bed_capacity }} beds). Please select another ward with available beds.</span>
                </p>
                <p
                  v-else-if="selectedWardRecord && selectedWardRecord.status !== 'Active' && !isCurrentPatientWard(selectedWardRecord.name)"
                  class="text-[11px] text-red-600 font-medium flex items-center gap-1"
                >
                  <AlertCircle :size="13" class="shrink-0" />
                  <span>Inactive wards cannot be selected for new ward assignments.</span>
                </p>
              </div>

              <!-- C. Admission Date and Time -->
              <div class="bg-white rounded-xl p-4 border border-gray-100 shadow-2xs space-y-2">
                <div class="flex items-center justify-between gap-2">
                  <label for="room-admission-date" class="block text-xs font-bold text-gray-700">
                    Admission Date and Time <span class="text-red-500">*</span>
                  </label>
                  <span
                    v-if="!hasAdmissionDateChanged"
                    class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200"
                  >
                    <Clock :size="11" />
                    <span>Original Timestamp Preserved</span>
                  </span>
                  <button
                    v-else
                    type="button"
                    @click="restoreOriginalAdmissionDate"
                    :disabled="isSaving"
                    class="text-[11px] font-semibold text-[#00a67e] hover:text-[#008a61] flex items-center gap-1 cursor-pointer transition-colors disabled:opacity-50"
                  >
                    <RotateCcw :size="11" />
                    <span>Restore Original</span>
                  </button>
                </div>

                <input
                  ref="admissionDateInputRef"
                  id="room-admission-date"
                  v-model="form.admissionDate"
                  type="datetime-local"
                  :max="maxAdmissionDate"
                  required
                  :disabled="isSaving"
                  @input="validateRoomAdmissionDate"
                  @change="validateRoomAdmissionDate"
                  @blur="validateRoomAdmissionDate"
                  class="w-full px-3.5 py-2.5 border rounded-xl outline-none transition-all text-sm bg-white disabled:bg-gray-50 disabled:cursor-not-allowed"
                  :class="admissionDateError ? 'border-red-400 bg-red-50/30 focus:border-red-500 focus:ring-1 focus:ring-red-400' : 'border-gray-300 focus:border-[#00a67e] focus:ring-1 focus:ring-[#00a67e]'"
                />
                <p v-if="admissionDateError" class="text-[11px] font-medium text-red-600 mt-1">{{ admissionDateError }}</p>

                <p class="text-[11px] text-gray-500 leading-relaxed">
                  Original admission timestamp ({{ formatDateTime(patient.admissionDate) }}) stays unchanged during ward transfers unless you explicitly modify this field.
                </p>
              </div>
            </form>
          </div>

          <!-- Footer -->
          <div class="px-6 py-4 border-t border-gray-100 bg-white shrink-0 flex items-center justify-end gap-3">
            <button
              type="button"
              @click="handleCancel"
              :disabled="isSaving"
              class="px-5 py-2.5 text-sm font-bold text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-xl transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="editRoomInfoForm"
              :disabled="isSaving || hasBlockingValidationError"
              class="px-6 py-2.5 bg-[#00a67e] hover:bg-[#008a61] text-white text-sm font-bold rounded-xl transition-colors shadow-sm flex items-center space-x-2 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
            >
              <svg
                v-if="isSaving"
                class="animate-spin h-4 w-4 text-white"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              <Save v-else :size="16" />
              <span>{{ isSaving ? 'Saving...' : 'Save Room Information' }}</span>
            </button>
          </div>
        </div>
      </div>
    </transition>
  </Teleport>
</template>

<script setup>
import { ref, computed, watch } from 'vue';
import { BedDouble, X, Save, AlertCircle, Clock, Info, RotateCcw } from 'lucide-vue-next';
import { useDataStore } from '@/stores/dataStore';
import { formatDateTime, formatForDateTimeLocal } from '@/utils/dateFormatter';
import { getTodayEndISO, validateAdmissionDate } from '@/utils/validationHelpers';

const props = defineProps({
  show: {
    type: Boolean,
    default: false
  },
  patient: {
    type: Object,
    default: null
  }
});

const emit = defineEmits(['close', 'saved', 'error']);
const dataStore = useDataStore();

const isSaving = ref(false);
const wardsLoading = ref(false);
const errorMessage = ref('');
const admissionDateError = ref('');
const admissionDateInputRef = ref(null);
const maxAdmissionDate = computed(() => getTodayEndISO());
const initialAdmissionDateLocal = ref('');

const form = ref({
  admissionType: 'Emergency',
  ward: '',
  admissionDate: ''
});

function normalizeWardName(name) {
  return String(name || '').trim().toLowerCase().replace(/\s+/g, ' ');
}

function isClinicWard(ward) {
  if (!ward) return false;
  if (typeof ward === 'object' && ward.is_clinic) return true;
  const name = typeof ward === 'string' ? ward : ward.name;
  const norm = normalizeWardName(name);
  return norm === 'clinic' || norm === 'clinic room' || norm === 'outpatient clinic' || norm.startsWith('clinic ');
}

function isCurrentPatientWard(wardName) {
  if (!props.patient || !props.patient.ward) return false;
  return normalizeWardName(props.patient.ward) === normalizeWardName(wardName);
}

// Outpatient does not occupy inpatient ward beds; Emergency, Inpatient, and Transfer require a ward
const isWardRequired = computed(() => form.value.admissionType !== 'Outpatient');

// Determine whether the patient ALREADY holds an inpatient bed in this ward
function patientAlreadyHoldsBedInWard(wardName) {
  if (!props.patient) return false;
  return (
    props.patient.status === 'Active' &&
    props.patient.admissionType !== 'Outpatient' &&
    isCurrentPatientWard(wardName)
  );
}

function isWardFullForSelection(ward) {
  if (!ward) return false;
  // Outpatient records do not occupy inpatient beds
  if (form.value.admissionType === 'Outpatient') return false;
  // Clinic is consultation-only with no inpatient beds
  if (isClinicWard(ward)) return false;
  // Patient already occupies a bed in this ward, so retaining it never adds occupancy
  if (patientAlreadyHoldsBedInWard(ward.name)) return false;
  return Number(ward.bed_capacity || 0) > 0 && (Number(ward.available_beds || 0) <= 0 || Boolean(ward.is_full));
}

function isWardDisabled(ward) {
  if (!ward) return false;
  if (form.value.admissionType !== 'Outpatient' && isClinicWard(ward)) {
    return true;
  }
  const isCurrent = isCurrentPatientWard(ward.name);
  if (ward.status && ward.status !== 'Active' && !isCurrent) {
    return true;
  }
  return isWardFullForSelection(ward);
}

// Dynamically pull active wards from DB; exclude Clinic / Clinic Room whenever Admission Type is not Outpatient
const selectableWards = computed(() => {
  const allWards = dataStore.wards || [];
  const allowClinic = form.value.admissionType === 'Outpatient';
  const activeWards = allWards.filter(
    (w) => w.status === 'Active' && (allowClinic || !isClinicWard(w))
  );
  const currentWardName = String(props.patient?.ward || '').trim();

  if (!currentWardName || currentWardName === 'N/A') {
    return activeWards;
  }

  // Never include Clinic / Clinic Room as a selectable/retained ward when changing to Inpatient, Emergency, or Transfer
  if (!allowClinic && isClinicWard(currentWardName)) {
    return activeWards;
  }

  const alreadyIncluded = activeWards.some(
    (w) => normalizeWardName(w.name) === normalizeWardName(currentWardName)
  );
  if (alreadyIncluded) {
    return activeWards;
  }

  const inactiveMatch = allWards.find(
    (w) => normalizeWardName(w.name) === normalizeWardName(currentWardName)
  );
  if (inactiveMatch) {
    return [inactiveMatch, ...activeWards];
  }

  return [
    {
      id: `current-${currentWardName}`,
      name: currentWardName,
      status: 'Active',
      bed_capacity: 0,
      occupied_beds: 0,
      available_beds: 0,
      is_full: false
    },
    ...activeWards
  ];
});

const selectedWardRecord = computed(() => {
  if (!form.value.ward) return null;
  const target = normalizeWardName(form.value.ward);
  return (dataStore.wards || []).find((w) => normalizeWardName(w.name) === target) || null;
});

const hasAdmissionDateChanged = computed(() => {
  return String(form.value.admissionDate || '').trim() !== String(initialAdmissionDateLocal.value || '').trim();
});

const hasBlockingValidationError = computed(() => {
  if (!form.value.admissionType) return true;
  if (!form.value.admissionDate) return true;
  if (isWardRequired.value && !String(form.value.ward || '').trim()) return true;
  if (form.value.admissionType !== 'Outpatient' && isClinicWard(form.value.ward)) return true;
  if (selectedWardRecord.value && isWardDisabled(selectedWardRecord.value)) return true;
  return false;
});

function formatWardOptionLabel(ward) {
  const isCurrent = isCurrentPatientWard(ward.name);
  const currentTag = isCurrent ? ' [Current Ward]' : '';

  if (ward.status && ward.status !== 'Active') {
    return `${ward.name} (Inactive)${currentTag}`;
  }
  if (isClinicWard(ward)) {
    return `${ward.name} (Consultation Only — No Beds)${currentTag}`;
  }
  if (form.value.admissionType === 'Outpatient') {
    return `${ward.name} (${ward.available_beds}/${ward.bed_capacity} beds available)${currentTag}`;
  }
  if (isWardFullForSelection(ward)) {
    return `${ward.name} (Full — ${ward.occupied_beds}/${ward.bed_capacity} Beds)${currentTag}`;
  }
  return `${ward.name} (${ward.available_beds}/${ward.bed_capacity} beds available)${currentTag}`;
}

function initializeForm(patientRecord) {
  errorMessage.value = '';
  admissionDateError.value = '';
  if (!patientRecord) return;

  const validTypes = ['Emergency', 'Inpatient', 'Outpatient', 'Transfer'];
  const currentType = validTypes.includes(patientRecord.admissionType)
    ? patientRecord.admissionType
    : 'Emergency';

  const rawCurrentWard =
    patientRecord.ward && patientRecord.ward !== 'N/A' ? String(patientRecord.ward).trim() : '';
  const currentWard =
    currentType !== 'Outpatient' && isClinicWard(rawCurrentWard) ? '' : rawCurrentWard;

  const formattedDate = formatForDateTimeLocal(patientRecord.admissionDate);
  initialAdmissionDateLocal.value = formattedDate;

  form.value = {
    admissionType: currentType,
    ward: currentWard,
    admissionDate: formattedDate
  };
}

function validateRoomAdmissionDate() {
  if (!hasAdmissionDateChanged.value && !admissionDateInputRef.value?.validity?.badInput) {
    admissionDateError.value = '';
    return '';
  }
  const err = validateAdmissionDate(form.value.admissionDate, {
    isNewAdmission: false,
    badInput: Boolean(admissionDateInputRef.value?.validity?.badInput)
  });
  admissionDateError.value = err;
  return err;
}

function restoreOriginalAdmissionDate() {
  form.value.admissionDate = initialAdmissionDateLocal.value;
  errorMessage.value = '';
  admissionDateError.value = '';
}

watch(
  () => [props.show, props.patient],
  async ([isOpen, patientRecord]) => {
    if (isOpen && patientRecord) {
      initializeForm(patientRecord);
      wardsLoading.value = true;
      try {
        await dataStore.fetchWards();
      } catch (err) {
        console.error('Failed to refresh wards:', err);
      } finally {
        wardsLoading.value = false;
      }
    }
  },
  { immediate: true }
);

// Automatically clear Clinic / Clinic Room whenever Admission Type is changed away from Outpatient
watch(
  () => form.value.admissionType,
  (newType) => {
    if (newType !== 'Outpatient' && isClinicWard(form.value.ward)) {
      form.value.ward = '';
    }
  }
);

watch(
  () => [form.value.admissionType, form.value.ward, form.value.admissionDate],
  () => {
    if (errorMessage.value) {
      errorMessage.value = '';
    }
  }
);

function handleCancel() {
  if (isSaving.value) return;
  errorMessage.value = '';
  emit('close');
}

async function handleSave() {
  if (isSaving.value || !props.patient) return;

  errorMessage.value = '';

  const validTypes = ['Emergency', 'Inpatient', 'Outpatient', 'Transfer'];
  if (!validTypes.includes(form.value.admissionType)) {
    errorMessage.value = 'Please select a valid Admission Type.';
    return;
  }

  const trimmedWard = String(form.value.ward || '').trim();
  if (isWardRequired.value && !trimmedWard) {
    errorMessage.value = `Please assign an active ward for ${form.value.admissionType} admissions.`;
    return;
  }

  if (form.value.admissionType !== 'Outpatient' && isClinicWard(trimmedWard)) {
    errorMessage.value = `Clinic rooms are for Outpatient consultations only. Please assign an active inpatient ward for ${form.value.admissionType} admissions.`;
    return;
  }

  if (selectedWardRecord.value && isWardFullForSelection(selectedWardRecord.value)) {
    errorMessage.value = `Cannot assign ward: '${selectedWardRecord.value.name}' is currently at full occupancy.`;
    return;
  }

  if (
    selectedWardRecord.value &&
    selectedWardRecord.value.status !== 'Active' &&
    !isCurrentPatientWard(selectedWardRecord.value.name)
  ) {
    errorMessage.value = `Cannot assign ward: '${selectedWardRecord.value.name}' is currently inactive.`;
    return;
  }

  const dateErr = validateRoomAdmissionDate();
  if (dateErr) {
    errorMessage.value = dateErr;
    return;
  }

  const payload = {
    admissionType: form.value.admissionType,
    ward: trimmedWard
  };

  // Preserve original admission timestamp unless explicitly modified by the Admissions Admin
  if (hasAdmissionDateChanged.value) {
    payload.admissionDate = form.value.admissionDate;
  }

  isSaving.value = true;
  try {
    const savedPatient = await dataStore.updatePatient(props.patient.id, payload);
    emit('saved', {
      patientId: props.patient.id,
      savedPatient
    });
  } catch (err) {
    console.error('Failed to update room information:', err);
    const admErr = err?.response?.data?.errors?.admission_date?.[0];
    if (admErr) admissionDateError.value = admErr;
    errorMessage.value =
      admErr ||
      err?.response?.data?.message ||
      "Unable to update the patient's room information. Please try again.";
    emit('error', err);
  } finally {
    isSaving.value = false;
  }
}
</script>

<style scoped>
.custom-scrollbar::-webkit-scrollbar {
  width: 5px;
  height: 0px;
}
.custom-scrollbar::-webkit-scrollbar-track {
  background: transparent;
}
.custom-scrollbar::-webkit-scrollbar-thumb {
  background-color: #cbd5e1;
  border-radius: 9999px;
}
</style>
