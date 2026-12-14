<template>
  <div class="space-y-6">
    <!-- Camera Modal -->
    <div
      v-if="cameraOpen && !scannedWard"
      class="fixed inset-0 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 z-50"
      @click.self="closeCamera"
    >
      <div class="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[92vh] flex flex-col overflow-hidden border border-gray-200">
        <!-- Modal Header -->
        <div class="bg-gradient-to-r from-amber-500 to-orange-500 text-white px-5 py-4 flex items-center justify-between shrink-0">
          <div class="flex items-center gap-2.5 min-w-0">
            <div class="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center shrink-0">
              <QrCode :size="20" />
            </div>
            <div class="min-w-0">
              <h3 class="font-bold text-base leading-tight">Ward QR Scanner</h3>
              <p class="text-xs text-amber-50/90 mt-0.5">
                Active Shift: <span class="font-bold capitalize">{{ currentShift }}</span>
              </p>
            </div>
          </div>
          <button
            type="button"
            @click="closeCamera"
            class="hover:bg-white/20 p-1.5 rounded-lg transition-colors cursor-pointer shrink-0"
            aria-label="Close QR Scanner"
          >
            <X :size="20" />
          </button>
        </div>

        <!-- Modal Body -->
        <div class="p-5 space-y-4 overflow-y-auto flex-1">
          <!-- Camera Viewport -->
          <div class="relative rounded-xl overflow-hidden bg-slate-950 border border-slate-800 shadow-inner">
            <div id="qr-reader" class="w-full min-h-[220px] bg-slate-950"></div>

            <!-- Paused Cooldown Pill Overlay -->
            <div
              v-if="isScannerPaused && !cameraError"
              class="absolute inset-0 bg-slate-950/60 backdrop-blur-[1px] flex flex-col items-center justify-center p-4 text-center pointer-events-none"
            >
              <span class="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/95 text-slate-800 text-xs font-bold shadow-md">
                <Clock :size="14" class="text-amber-600" />
                <span>Scanner paused briefly...</span>
              </span>
            </div>
          </div>

          <!-- Camera Unavailable Error Card -->
          <div
            v-if="cameraError"
            class="rounded-xl bg-red-50 border border-red-200 p-4 flex items-start gap-3"
            role="alert"
          >
            <div class="w-8 h-8 rounded-lg bg-red-100 text-red-600 flex items-center justify-center shrink-0 mt-0.5">
              <AlertCircle :size="18" />
            </div>
            <div class="flex-1 min-w-0">
              <h4 class="text-sm font-bold text-red-800">Camera Unavailable</h4>
              <p class="text-xs text-red-700 mt-0.5 leading-relaxed">{{ cameraError }}</p>
            </div>
          </div>

          <!-- Inline Scan Feedback Card (Invalid QR / No Pending Meals / Already Served) -->
          <div
            v-if="scanFeedback"
            class="rounded-xl border p-4 flex items-start gap-3 transition-all"
            :class="scanFeedbackCardClasses"
            role="status"
          >
            <div
              class="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5"
              :class="scanFeedbackIconClasses"
            >
              <AlertCircle v-if="scanFeedback.type === 'invalid'" :size="18" />
              <CheckCircle2 v-else-if="scanFeedback.type === 'served'" :size="18" />
              <AlertTriangle v-else :size="18" />
            </div>
            <div class="flex-1 min-w-0">
              <div class="flex items-start justify-between gap-2">
                <h4 class="text-sm font-bold leading-snug" :class="scanFeedbackTitleClasses">
                  {{ scanFeedback.title }}
                </h4>
                <button
                  type="button"
                  @click="resumeScannerNow"
                  class="text-[11px] font-bold underline shrink-0 cursor-pointer"
                  :class="scanFeedbackActionClasses"
                >
                  {{ cameraError ? 'Dismiss' : 'Scan Again' }}
                </button>
              </div>
              <p class="text-xs mt-1 leading-relaxed break-words" :class="scanFeedbackBodyClasses">
                {{ scanFeedback.message }}
              </p>
              <p
                v-if="scanFeedback.scannedValue"
                class="mt-2 inline-block max-w-full truncate px-2 py-0.5 rounded bg-white/80 border text-[11px] font-mono"
                :class="scanFeedbackCodeClasses"
                :title="scanFeedback.scannedValue"
              >
                Scanned: {{ formatScannedPreview(scanFeedback.scannedValue) }}
              </p>
            </div>
          </div>

          <!-- Default Helper Prompt -->
          <div v-if="!cameraError && !scanFeedback" class="flex items-center justify-center gap-2 text-xs text-gray-500 bg-gray-50 border border-gray-200/80 rounded-xl px-3.5 py-2.5 text-center">
            <Info :size="15" class="text-amber-500 shrink-0" />
            <span>Point your camera at a registered hospital Ward QR code to inspect {{ currentShift }} trays.</span>
          </div>
        </div>

        <!-- Modal Footer -->
        <div class="px-5 py-3.5 bg-gray-50 border-t border-gray-100 flex flex-wrap items-center justify-end gap-2.5 shrink-0">
          <button
            type="button"
            @click="simulateScan"
            class="px-4 py-2 bg-blue-600 text-white rounded-xl text-sm font-semibold hover:bg-blue-700 transition-colors shadow-sm cursor-pointer"
          >
            Simulate Scan
          </button>
          <button
            type="button"
            @click="closeCamera"
            class="px-4 py-2 bg-white border border-gray-300 rounded-xl text-gray-700 text-sm font-semibold hover:bg-gray-100 transition-colors cursor-pointer"
          >
            Close Scanner
          </button>
        </div>
      </div>
    </div>

    <!-- Handheld Mode View -->
    <div v-if="handheldMode" class="min-h-screen bg-gray-50 pb-24 md:pb-6">
      <div class="bg-amber-600 text-white p-4 flex items-center justify-between rounded-t-xl">
        <div>
          <h3 class="text-lg font-semibold leading-tight">Handheld Distribution</h3>
          <p class="text-xs text-amber-100 capitalize">{{ currentShift }} Shift</p>
        </div>
        <button @click="closeHandheld" class="hover:bg-amber-700 p-1.5 rounded-lg transition-colors cursor-pointer">
          <X :size="22" />
        </button>
      </div>
      <div class="p-5 space-y-3">
        <div v-if="isShiftWaitingForKitchen" class="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start gap-3">
          <AlertTriangle :size="20" class="text-amber-500 shrink-0 mt-0.5" />
          <div>
            <h4 class="text-sm font-bold text-amber-800">Waiting for Kitchen Production</h4>
            <p class="text-xs text-amber-700 mt-0.5 leading-relaxed">
              Kitchen Staff has not completed <span class="font-semibold capitalize">{{ currentShift }}</span> production yet. Wards cannot be marked as served until production is completed.
            </p>
          </div>
        </div>
        <div v-if="Object.keys(sampleWards).length === 0" class="bg-white rounded-xl border border-gray-200 shadow-sm p-8 text-center">
          <AlertTriangle :size="32" class="mx-auto text-amber-400 mb-2" />
          <p class="text-sm font-semibold text-gray-700">No eligible active meals to distribute for {{ currentShift }}.</p>
          <p class="text-xs text-gray-500 mt-1">Switch shifts or check back once Kitchen Staff completes production.</p>
        </div>
        <div v-for="wardData in Object.values(sampleWards)" :key="wardData.ward" class="bg-white rounded-xl border border-gray-100 shadow-sm p-4 flex justify-between items-center gap-3">
          <div>
            <div class="font-bold text-gray-900">{{ wardData.ward }}</div>
            <div class="text-xs text-gray-500 mt-0.5">
              {{ wardData.patients.length }} active inpatient{{ wardData.patients.length !== 1 ? 's' : '' }}
              <span v-if="!isWardServed(wardData.ward) && !hasWardReadyMeals(wardData.ward)" class="text-amber-600 font-semibold"> • Pending Kitchen production</span>
            </div>
          </div>
          <button
            :disabled="isUpdatingWard || isWardServed(wardData.ward) || !hasWardReadyMeals(wardData.ward)"
            @click="markHandheldServed(wardData.ward)"
            :class="[
              'px-4 py-2 rounded-xl font-semibold disabled:cursor-not-allowed text-sm transition-colors shrink-0',
              isWardServed(wardData.ward)
                ? 'bg-emerald-100 text-emerald-800 border border-emerald-200 opacity-90'
                : (!hasWardReadyMeals(wardData.ward)
                    ? 'bg-amber-100 text-amber-800 border border-amber-200 opacity-90'
                    : 'bg-teal-600 hover:bg-teal-700 text-white cursor-pointer disabled:opacity-50')
            ]">
            {{ isWardServed(wardData.ward) ? 'Served' : (!hasWardReadyMeals(wardData.ward) ? 'Waiting for Kitchen' : (isUpdatingWard ? 'Updating...' : 'Mark Served')) }}
          </button>
        </div>
      </div>
    </div>

    <!-- Ward Detail View (After Scanning) -->
    <div v-if="scannedWard" class="min-h-screen bg-gray-50 flex flex-col pb-24 md:pb-6">
      <!-- Header -->
      <div class="bg-teal-600 text-white p-4 text-center shrink-0 rounded-t-xl">
        <button @click="backToScanner" class="flex items-center gap-2 text-white hover:text-teal-100 mb-2 cursor-pointer">
          <span>←</span>
          <span class="text-sm font-semibold">Back to Scanner</span>
        </button>
        <h2 class="text-3xl font-bold">{{ scannedWard.ward }}</h2>
        <div class="mt-2 text-teal-100 font-medium text-sm flex items-center justify-center gap-2">
          <span>{{ scannedWard.patients.length }} Patient{{ scannedWard.patients.length === 1 ? '' : 's' }} for {{ currentShift.charAt(0).toUpperCase() + currentShift.slice(1) }}</span>
        </div>
      </div>

      <!-- Content List -->
      <div class="flex-1 overflow-y-auto p-4 space-y-4">
        <!-- Info Box -->
        <div class="bg-cyan-50 border-2 border-cyan-400 rounded-xl p-3 flex gap-3 text-cyan-800">
          <Info class="flex-shrink-0 mt-0.5" :size="20" />
          <p class="text-xs font-medium leading-relaxed">Verify diet type and allergies for all patients before marking the ward as served.</p>
        </div>

        <!-- Patients List -->
        <div v-for="patient in scannedWard.patients" :key="patient.id" class="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden relative">
          <!-- Patient Header -->
          <div class="bg-teal-600 text-white p-4">
            <h3 class="text-xl font-bold">{{ patient.patientName }}</h3>
            <p class="text-teal-100 text-sm mt-1 font-semibold">Diagnosis: {{ patient.diagnosis }}</p>
            <div class="mt-2.5 pt-2 border-t border-teal-500/60 flex flex-wrap gap-2 text-xs">
              <span v-if="patient.chiefComplaint" class="inline-flex items-center px-2 py-0.5 rounded-md bg-teal-700/80 text-amber-200 border border-teal-500 font-medium">
                Symptoms: {{ patient.chiefComplaint }}
              </span>
              <span v-if="patient.comorbidities" class="inline-flex items-center px-2 py-0.5 rounded-md bg-teal-700/80 text-teal-100 border border-teal-500 font-medium">
                Co-morbidities: {{ patient.comorbidities }}
              </span>
            </div>
          </div>

          <!-- Patient Details -->
          <div class="p-5 space-y-5">
            <div class="flex gap-4">
              <div class="flex-1">
                <label class="text-xs text-gray-500 font-bold uppercase tracking-wider block mb-1">Diet Prescription</label>
                <span class="inline-block px-3 py-1.5 bg-green-100 text-green-800 rounded-lg text-sm font-bold border border-green-200 shadow-sm">{{ patient.diet }}</span>
              </div>
              <div class="flex-1">
                <label class="text-xs text-gray-500 font-bold uppercase tracking-wider block mb-1">Allergies</label>
                <span class="inline-block px-3 py-1.5 bg-red-50 text-red-700 rounded-lg text-sm font-semibold border border-red-100">{{ patient.allergies }}</span>
              </div>
            </div>

            <!-- Assigned Meal Components -->
            <div v-if="getPatientMeal(patient.id)" class="mt-2 pt-4 border-t border-gray-100">
              <label class="text-xs text-teal-700 font-bold uppercase tracking-wider mb-3 block">Assigned Tray Components ({{ currentShift }})</label>
              <div class="grid gap-2">
                <div class="bg-gray-50 p-3 rounded-lg border border-gray-200 flex justify-between items-center shadow-sm">
                  <span class="text-[11px] font-bold text-gray-500 uppercase tracking-widest">🌾 Carb</span>
                  <span class="font-bold text-gray-800 text-sm">{{ getPatientShiftMealItem(patient.id, 'Carb') }}</span>
                </div>
                <div class="bg-gray-50 p-3 rounded-lg border border-gray-200 flex justify-between items-center shadow-sm">
                  <span class="text-[11px] font-bold text-gray-500 uppercase tracking-widest">🍗 Viand</span>
                  <span class="font-bold text-gray-800 text-sm">{{ getPatientShiftMealItem(patient.id, 'Protein') }}</span>
                </div>
                <div class="bg-gray-50 p-3 rounded-lg border border-gray-200 flex justify-between items-center shadow-sm">
                  <span class="text-[11px] font-bold text-gray-500 uppercase tracking-widest">🍎 Side/Fruit</span>
                  <span class="font-bold text-gray-800 text-sm">{{ getPatientShiftMealItem(patient.id, 'Side') }}</span>
                </div>
              </div>
            </div>
            <div v-else class="mt-4 p-4 border border-amber-200 bg-amber-50 rounded-lg text-amber-700 font-bold text-sm text-center">
              ⚠️ No {{ currentShift }} assigned for today.
            </div>
          </div>
        </div>
      </div>

      <!-- Fixed Bottom Action Bar -->
      <div class="bg-white border-t border-gray-200 p-4 shrink-0 flex gap-3 pb-6">
        <button
          @click="markAllServed"
          :disabled="isUpdatingWard"
          class="flex-1 bg-green-600 hover:bg-green-700 disabled:opacity-60 disabled:cursor-not-allowed text-white font-bold py-4 rounded-xl flex items-center justify-center gap-2 shadow-lg transition active:scale-95 cursor-pointer"
        >
          <CheckCircle2 :size="24" />
          {{ isUpdatingWard ? 'Recording Distribution...' : 'Mark Ward as Served' }}
        </button>
      </div>
    </div>

    <!-- Initial View -->
    <div v-if="!cameraOpen && !scannedWard && !handheldMode" class="bg-gray-50 flex flex-col min-h-[calc(100vh-140px)] pb-24 md:pb-6">
      <div class="p-6 pb-2 text-center">
        <h2 class="text-2xl font-bold text-gray-900">Welcome back, Food Server {{ authStore.currentUser?.name ? authStore.currentUser.name : '' }}!</h2>
        <p class="text-sm text-gray-500 mt-1">Ready to deliver meals.</p>

        <!-- Shift Selector -->
        <div class="mt-4 bg-white rounded-xl p-1.5 border border-gray-200 shadow-sm inline-flex mx-auto">
          <button
            @click="currentShift = 'breakfast'"
            class="px-4 py-2 rounded-lg text-sm font-bold transition-colors cursor-pointer"
            :class="currentShift === 'breakfast' ? 'bg-amber-100 text-amber-800' : 'text-gray-500 hover:bg-gray-50'"
          >
            Breakfast
          </button>
          <button
            @click="currentShift = 'lunch'"
            class="px-4 py-2 rounded-lg text-sm font-bold transition-colors cursor-pointer"
            :class="currentShift === 'lunch' ? 'bg-amber-100 text-amber-800' : 'text-gray-500 hover:bg-gray-50'"
          >
            Lunch
          </button>
          <button
            @click="currentShift = 'dinner'"
            class="px-4 py-2 rounded-lg text-sm font-bold transition-colors cursor-pointer"
            :class="currentShift === 'dinner' ? 'bg-amber-100 text-amber-800' : 'text-gray-500 hover:bg-gray-50'"
          >
            Dinner
          </button>
        </div>

        <div v-if="isShiftWaitingForKitchen" class="mt-4 max-w-md mx-auto bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 flex items-start gap-2.5 text-left shadow-sm">
          <AlertTriangle :size="18" class="text-amber-500 shrink-0 mt-0.5" />
          <div>
            <h4 class="text-xs font-bold text-amber-800">Waiting for Kitchen Production</h4>
            <p class="text-xs text-amber-700 mt-0.5 leading-relaxed">
              Kitchen Staff has not completed <span class="font-semibold capitalize">{{ currentShift }}</span> production yet. Trays can only be marked as served once Kitchen completes production.
            </p>
          </div>
        </div>
      </div>

      <div class="flex-1 flex flex-col items-center justify-center p-6 space-y-5">
        <!-- Massive QR Scanner Button -->
        <button
          @click="openCamera"
          class="w-full max-w-sm aspect-square bg-gradient-to-br from-amber-500 to-orange-600 rounded-3xl shadow-xl flex flex-col items-center justify-center text-white transition-transform active:scale-95 focus:outline-none focus:ring-4 focus:ring-amber-300 cursor-pointer"
        >
          <div class="bg-white/20 p-6 rounded-full mb-6">
            <QrCode :size="80" stroke-width="1.5" />
          </div>
          <h3 class="font-caprasimo text-2xl tracking-wide mb-2">Scan QR Code</h3>
          <p class="text-amber-100 text-sm opacity-90 px-8 text-center">Tap to open camera and scan Ward QR code.</p>
        </button>

        <!-- Secondary Handheld Button -->
        <button
          @click="openHandheld"
          class="w-full max-w-sm bg-white border border-gray-200 rounded-xl p-4 shadow-sm flex items-center justify-center space-x-3 text-gray-700 hover:bg-gray-50 transition-colors active:scale-95 cursor-pointer"
        >
          <Smartphone :size="20" class="text-gray-400" />
          <span class="font-semibold">Manual Distribution List</span>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onUnmounted } from 'vue';
import { QrCode, Smartphone, X, Info, CheckCircle2, AlertCircle, AlertTriangle, Clock } from 'lucide-vue-next';
import { useDataStore, getLocalDateStr } from '@/stores/dataStore';
import { useAuthStore } from '@/stores/authStore';
import { useToast } from '@/composables/useToast';
import { Html5Qrcode } from 'html5-qrcode';

const dataStore = useDataStore();
const authStore = useAuthStore();
const toast = useToast();

const isUpdatingWard = ref(false);
const cameraOpen = ref(false);
const cameraError = ref('');
const scanFeedback = ref(null); // { type: 'invalid' | 'empty' | 'served', title, message, scannedValue }
const isScannerPaused = ref(false);
const scannedWard = ref(null);
const lastScannedIndex = ref(-1);
const handheldMode = ref(false);

let html5QrCode = null;
let resumeTimeoutId = null;

const currentShift = ref('breakfast'); // 'breakfast', 'lunch', 'dinner'

const shiftDisplayLabel = computed(() => currentShift.value.charAt(0).toUpperCase() + currentShift.value.slice(1));

const activeInpatients = computed(() =>
  dataStore.patients.filter(p => p.status === 'Active' && p.admissionType !== 'Outpatient')
);

const allAssignments = computed(() => {
  const today = getLocalDateStr();
  const statusField = currentShift.value + 'Status';
  const activeIds = new Set(activeInpatients.value.map(p => p.id));
  return dataStore.mealAssignments.filter(m => {
    if (m.date !== today || !activeIds.has(m.patientId) || m.status === 'pending' || m.status === 'cancelled' || m[statusField] === 'cancelled') return false;
    return m[currentShift.value] && m[currentShift.value] !== 'None Assigned';
  });
});

const isShiftWaitingForKitchen = computed(() => {
  const statusField = currentShift.value + 'Status';
  return (
    allAssignments.value.length > 0 &&
    !allAssignments.value.some(m => m[statusField] === 'ready' || m[statusField] === 'served')
  );
});

// Authoritative lookup map of known hospital wards (DB wards + wards assigned to active inpatients)
const knownWardMap = computed(() => {
  const map = new Map();
  (dataStore.wards || []).forEach(w => {
    const clean = String(w?.name || '').trim();
    if (clean) map.set(clean.toLowerCase(), clean);
  });
  activeInpatients.value.forEach(p => {
    const clean = String(p?.ward || '').trim();
    if (clean) {
      if (!map.has(clean.toLowerCase())) map.set(clean.toLowerCase(), clean);
    } else {
      map.set('unassigned ward', 'Unassigned Ward');
    }
  });
  return map;
});

const sampleWards = computed(() => {
  const wards = {};

  allAssignments.value.forEach(assignment => {
    const patient = activeInpatients.value.find(p => p.id === assignment.patientId);
    if (patient) {
      const wardName = patient.ward || 'Unassigned Ward';
      if (!wards[wardName]) {
        wards[wardName] = {
          ward: wardName,
          patientName: patient.name,
          patients: []
        };
      }
      wards[wardName].patients.push(patient);
    }
  });

  return wards;
});

const scanFeedbackCardClasses = computed(() => {
  if (scanFeedback.value?.type === 'invalid') return 'bg-red-50 border-red-200';
  if (scanFeedback.value?.type === 'served') return 'bg-emerald-50 border-emerald-200';
  return 'bg-amber-50 border-amber-200';
});

const scanFeedbackIconClasses = computed(() => {
  if (scanFeedback.value?.type === 'invalid') return 'bg-red-100 text-red-600';
  if (scanFeedback.value?.type === 'served') return 'bg-emerald-100 text-emerald-600';
  return 'bg-amber-100 text-amber-600';
});

const scanFeedbackTitleClasses = computed(() => {
  if (scanFeedback.value?.type === 'invalid') return 'text-red-800';
  if (scanFeedback.value?.type === 'served') return 'text-emerald-900';
  return 'text-amber-900';
});

const scanFeedbackBodyClasses = computed(() => {
  if (scanFeedback.value?.type === 'invalid') return 'text-red-700';
  if (scanFeedback.value?.type === 'served') return 'text-emerald-800';
  return 'text-amber-800';
});

const scanFeedbackActionClasses = computed(() => {
  if (scanFeedback.value?.type === 'invalid') return 'text-red-700 hover:text-red-900';
  if (scanFeedback.value?.type === 'served') return 'text-emerald-700 hover:text-emerald-900';
  return 'text-amber-800 hover:text-amber-950';
});

const scanFeedbackCodeClasses = computed(() => {
  if (scanFeedback.value?.type === 'invalid') return 'border-red-200 text-red-700';
  if (scanFeedback.value?.type === 'served') return 'border-emerald-200 text-emerald-700';
  return 'border-amber-200 text-amber-800';
});

function formatScannedPreview(raw) {
  const clean = String(raw || '').trim();
  return clean.length > 52 ? `${clean.slice(0, 49)}...` : clean;
}

function isWardServed(wardName) {
  if (!sampleWards.value[wardName]) return false;

  const wardPatients = sampleWards.value[wardName].patients;
  const statusField = currentShift.value + 'Status';

  for (const p of wardPatients) {
    const m = allAssignments.value.find(ma => ma.patientId === p.id);
    if (m && m[statusField] !== 'served') {
      return false; // Found an unserved meal
    }
  }
  return true;
}

function hasWardReadyMeals(wardName) {
  if (!sampleWards.value[wardName]) return false;

  const wardPatients = sampleWards.value[wardName].patients;
  const statusField = currentShift.value + 'Status';

  return wardPatients.some(p => {
    const m = allAssignments.value.find(ma => ma.patientId === p.id);
    return m && m[statusField] === 'ready';
  });
}

function getPatientMeal(patientId) {
  const today = getLocalDateStr();
  return dataStore.mealAssignments.find(m => m.patientId === patientId && m.date === today);
}

function getPatientShiftMealItem(patientId, type) {
  const meal = getPatientMeal(patientId);
  if (!meal) return 'None';
  const fieldName = currentShift.value + type; // e.g. 'breakfastCarb'
  return meal[fieldName] || 'None';
}

function clearResumeTimer() {
  if (resumeTimeoutId) {
    clearTimeout(resumeTimeoutId);
    resumeTimeoutId = null;
  }
}

function pauseScannerBriefly() {
  clearResumeTimer();
  isScannerPaused.value = true;

  if (html5QrCode) {
    try {
      html5QrCode.pause();
    } catch (_) {}
  }

  resumeTimeoutId = setTimeout(() => {
    resumeTimeoutId = null;
    isScannerPaused.value = false;
    if (html5QrCode && cameraOpen.value) {
      try {
        html5QrCode.resume();
      } catch (_) {}
    }
  }, 2500);
}

function resumeScannerNow() {
  clearResumeTimer();
  scanFeedback.value = null;
  isScannerPaused.value = false;
  if (html5QrCode && cameraOpen.value) {
    try {
      html5QrCode.resume();
    } catch (_) {}
  }
}

async function openCamera() {
  clearResumeTimer();
  cameraError.value = '';
  scanFeedback.value = null;
  isScannerPaused.value = false;
  cameraOpen.value = true;

  // Ensure wards are available for distinguishing valid hospital wards vs unrecognized QR codes
  if (!dataStore.wards || dataStore.wards.length === 0) {
    dataStore.fetchWards();
  }

  // Wait for DOM to mount #qr-reader
  await new Promise((resolve) => setTimeout(resolve, 100));
  if (!cameraOpen.value) return;

  try {
    html5QrCode = new Html5Qrcode('qr-reader');
    await html5QrCode.start(
      { facingMode: 'environment' },
      { fps: 10, qrbox: { width: 240, height: 240 } },
      (decodedText) => {
        if (isScannerPaused.value) return;
        processScan(decodedText);
      },
      () => {
        // Ignore continuous frame decode misses while scanning
      }
    );
  } catch (err) {
    console.error('Failed to start scanner', err);
    cameraError.value = 'Unable to access the device camera. Check camera permissions or HTTPS connection, or use Simulate Scan below.';
  }
}

function processScan(decodedText) {
  const today = getLocalDateStr();
  const rawScanned = String(decodedText || '').trim();
  const statusField = currentShift.value + 'Status';
  const shiftLabel = shiftDisplayLabel.value;

  // 1. Validate whether the scanned QR corresponds to a recognized hospital ward
  const matchedWardName = knownWardMap.value.get(rawScanned.toLowerCase()) || null;

  if (!rawScanned || !matchedWardName) {
    const preview = formatScannedPreview(rawScanned || '(empty QR)');
    scanFeedback.value = {
      type: 'invalid',
      title: 'Invalid Ward QR Code',
      message: 'This QR code does not match any registered hospital ward. Please scan an official Ward QR code.',
      scannedValue: rawScanned || '(empty)'
    };
    pauseScannerBriefly();
    toast.warning(
      'Invalid Ward QR Code',
      `"${preview}" is not a recognized hospital ward.`
    );
    return;
  }

  const selectedWard = matchedWardName;

  // 2. Find active inpatients in this ward whose meals for the selected shift have completed Kitchen production ('ready')
  const wardInpatients = activeInpatients.value.filter(
    p => (p.ward ? p.ward.trim().toLowerCase() === selectedWard.toLowerCase() : selectedWard === 'Unassigned Ward')
  );

  const wardPatients = wardInpatients.filter(p =>
    dataStore.mealAssignments.some(m =>
      m.patientId === p.id &&
      m.date === today &&
      m.status !== 'pending' &&
      m.status !== 'cancelled' &&
      m[statusField] === 'ready' &&
      m[currentShift.value] &&
      m[currentShift.value] !== 'None Assigned'
    )
  );

  wardPatients.sort((a, b) => new Date(b.updatedAt || b.createdAt || 0) - new Date(a.updatedAt || a.createdAt || 0));

  if (wardPatients.length === 0) {
    const hasUnproducedMeals = wardInpatients.some(p =>
      dataStore.mealAssignments.some(m =>
        m.patientId === p.id &&
        m.date === today &&
        m.status !== 'pending' &&
        m.status !== 'cancelled' &&
        m[statusField] !== 'cancelled' &&
        m[statusField] !== 'ready' &&
        m[statusField] !== 'served' &&
        m[currentShift.value] &&
        m[currentShift.value] !== 'None Assigned'
      )
    );

    // Distinguish between "waiting for kitchen production", "all eligible meals already served", vs "no eligible meals dispatched yet"
    const hasAlreadyServedMeals = wardInpatients.some(p =>
      dataStore.mealAssignments.some(m =>
        m.patientId === p.id &&
        m.date === today &&
        m.status !== 'pending' &&
        m.status !== 'cancelled' &&
        m[statusField] === 'served' &&
        m[currentShift.value] &&
        m[currentShift.value] !== 'None Assigned'
      )
    );

    if (hasUnproducedMeals) {
      scanFeedback.value = {
        type: 'empty',
        title: 'Waiting for Kitchen Production',
        message: `Kitchen Staff has not completed ${shiftLabel} production for ${selectedWard} yet. Trays cannot be marked as served until Kitchen marks production complete.`,
        scannedValue: selectedWard
      };
      pauseScannerBriefly();
      toast.warning(
        'Kitchen Production Incomplete',
        `${shiftLabel} meals for ${selectedWard} are still in Kitchen preparation and cannot be served yet.`
      );
    } else if (hasAlreadyServedMeals) {
      scanFeedback.value = {
        type: 'served',
        title: `${selectedWard} Already Served`,
        message: `All eligible ${shiftLabel} meals for ${selectedWard} have already been marked as served.`,
        scannedValue: selectedWard
      };
      pauseScannerBriefly();
      toast.info(
        'Ward Already Served',
        `All eligible ${shiftLabel} meals for ${selectedWard} have already been served.`
      );
    } else {
      scanFeedback.value = {
        type: 'empty',
        title: 'No Pending Meals Found',
        message: `${selectedWard} currently has no eligible unserved ${shiftLabel} meals ready for distribution.`,
        scannedValue: selectedWard
      };
      pauseScannerBriefly();
      toast.info(
        'No Pending Meals',
        `No pending ${shiftLabel} meals were found for ${selectedWard}.`
      );
    }
    return;
  }

  // 3. Valid ward with eligible unserved meals — open Ward Detail View
  scanFeedback.value = null;
  const patientsWithDetails = wardPatients.map(patient => {
    const rx = dataStore.prescriptions
      .filter(p => p.patientId === patient.id)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())[0];

    return {
      id: patient.id,
      patientName: patient.name,
      diagnosis: patient.condition || 'Not specified',
      chiefComplaint: patient.chiefComplaint || '',
      comorbidities: patient.comorbidities || '',
      diet: rx ? rx.dietType : 'Normal Diet (Regular Diet)',
      allergies: patient.allergies ? patient.allergies : (rx && rx.allergies.length > 0 ? rx.allergies.join(', ') : 'No known allergies')
    };
  });

  scannedWard.value = {
    ward: selectedWard,
    patients: patientsWithDetails
  };
  closeCamera();
}

function simulateScan() {
  const statusField = currentShift.value + 'Status';
  const shiftLabel = shiftDisplayLabel.value;

  // Find wards that have Kitchen-ready ('ready') unserved trays
  const pendingWards = new Set();
  let hasUnproducedMeals = false;
  allAssignments.value.forEach(m => {
    if (m[statusField] === 'ready') {
      const p = activeInpatients.value.find(pat => pat.id === m.patientId);
      if (p) {
        pendingWards.add(p.ward || 'Unassigned Ward');
      }
    } else if (m[statusField] !== 'served') {
      hasUnproducedMeals = true;
    }
  });

  const wards = Array.from(pendingWards);

  if (wards.length === 0) {
    if (hasUnproducedMeals) {
      scanFeedback.value = {
        type: 'empty',
        title: 'Waiting for Kitchen Production',
        message: `Kitchen Staff has not completed ${shiftLabel} production yet. Trays can only be scanned and served once Kitchen marks production complete.`,
        scannedValue: ''
      };
      toast.warning(
        'Kitchen Production Incomplete',
        `Cannot serve ${shiftLabel} meals yet because Kitchen Staff has not completed ${shiftLabel} production.`
      );
      return;
    }

    scanFeedback.value = {
      type: 'empty',
      title: 'No Pending Meals Available',
      message: `There are no unserved ${shiftLabel} meals remaining to scan across all wards.`,
      scannedValue: ''
    };
    toast.info(
      'No Pending Meals',
      `No pending ${shiftLabel} meals are available to scan for this shift.`
    );
    return;
  }

  lastScannedIndex.value = (lastScannedIndex.value + 1) % wards.length;
  const selectedWard = wards[lastScannedIndex.value];

  processScan(selectedWard);
}

function closeCamera() {
  clearResumeTimer();
  cameraOpen.value = false;
  isScannerPaused.value = false;
  scanFeedback.value = null;
  cameraError.value = '';

  if (html5QrCode) {
    const instance = html5QrCode;
    html5QrCode = null;
    try {
      Promise.resolve(instance.stop())
        .then(() => instance.clear())
        .catch(() => {
          try { instance.clear(); } catch (_) {}
        });
    } catch (_) {
      try { instance.clear(); } catch (__) {}
    }
  }
}

function backToScanner() {
  scannedWard.value = null;
  cameraOpen.value = false;
}

function openHandheld() {
  closeCamera();
  handheldMode.value = true;
  scannedWard.value = null;
}

function closeHandheld() {
  handheldMode.value = false;
}

async function markHandheldServed(ward) {
  if (isUpdatingWard.value) return;
  const today = getLocalDateStr();
  const shiftLabel = shiftDisplayLabel.value;

  if (!hasWardReadyMeals(ward)) {
    toast.warning(
      'Kitchen Production Incomplete',
      `Cannot mark ${ward} as served yet because Kitchen Staff has not completed ${shiftLabel} production.`
    );
    return;
  }

  isUpdatingWard.value = true;

  try {
    await dataStore.bulkUpdateWardStatus(ward, today, 'served', currentShift.value);
  } catch (e) {
    console.error(e);
    toast.error(
      'Meal Service Confirmation Failed',
      e?.response?.data?.message || `Unable to confirm meal service for ${ward}. Please check your connection and try again.`
    );
    isUpdatingWard.value = false;
    return;
  }

  let allServed = true;
  for (const w of Object.keys(sampleWards.value)) {
    if (!isWardServed(w)) {
      allServed = false;
      break;
    }
  }

  isUpdatingWard.value = false;
  if (allServed) {
    toast.success(
      'Meal Distribution Recorded Successfully',
      `All wards for ${shiftLabel} have been recorded as served.`
    );
    closeHandheld();
  } else {
    toast.success(
      'Meal Served Successfully',
      `${ward} meals for ${shiftLabel} have been successfully recorded as served.`
    );
  }
}

async function markAllServed() {
  if (isUpdatingWard.value) return;
  const servedWardName = scannedWard.value?.ward || 'Ward';
  const shiftLabel = shiftDisplayLabel.value;

  if (scannedWard.value) {
    if (!hasWardReadyMeals(scannedWard.value.ward)) {
      toast.warning(
        'Kitchen Production Incomplete',
        `Cannot mark ${servedWardName} as served yet because Kitchen Staff has not completed ${shiftLabel} production.`
      );
      return;
    }

    const today = getLocalDateStr();
    isUpdatingWard.value = true;
    try {
      await dataStore.bulkUpdateWardStatus(scannedWard.value.ward, today, 'served', currentShift.value);
    } catch (e) {
      console.error(e);
      toast.error(
        'Meal Service Confirmation Failed',
        e?.response?.data?.message || 'Unable to update ward serving status. Please check your connection and try again.'
      );
      isUpdatingWard.value = false;
      return;
    }
    isUpdatingWard.value = false;
  }

  scannedWard.value = null;

  const pendingWards = new Set();
  allAssignments.value.forEach(m => {
    const statusField = currentShift.value + 'Status';
    if (m[statusField] === 'ready') {
      const p = activeInpatients.value.find(pat => pat.id === m.patientId);
      if (p) {
        pendingWards.add(p.ward || 'Unassigned Ward');
      }
    }
  });

  if (pendingWards.size > 0) {
    toast.success(
      'Meal Served Successfully',
      `${servedWardName} meals for ${shiftLabel} have been successfully recorded as served.`
    );
    openCamera();
  } else {
    closeCamera();
    toast.success(
      'Meal Distribution Recorded Successfully',
      `All wards have been served for ${shiftLabel}.`
    );
  }
}

onUnmounted(() => {
  closeCamera();
});
</script>

<style scoped>
</style>
