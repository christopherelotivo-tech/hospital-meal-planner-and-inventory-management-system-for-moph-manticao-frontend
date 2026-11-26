<template>
  <div class="space-y-6">
    <!-- Camera Modal -->
    <div v-if="cameraOpen && !scannedWard" class="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50">
      <div class="bg-white rounded-lg w-full max-w-2xl">
        <div class="bg-amber-500 text-white p-4 flex items-center justify-between">
          <h3 class="font-semibold text-lg">QR Scanner</h3>
          <button @click="closeCamera" class="hover:bg-amber-600 p-1 rounded">
            <X :size="24" />
          </button>
        </div>
        <div class="p-6 space-y-4">
          <div id="qr-reader" class="w-full rounded-lg bg-black overflow-hidden relative"></div>
          <p v-if="cameraError" class="text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg p-3 text-center font-medium">{{ cameraError }}</p>
          <p v-else class="text-sm text-gray-600 text-center">Point your camera at the Ward QR code to scan</p>
          <div class="flex gap-3 justify-end">
            <button @click="simulateScan" class="px-4 py-2 bg-blue-500 text-white rounded-lg font-semibold hover:bg-blue-600">
              Simulate Scan
            </button>
            <button @click="closeCamera" class="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 font-semibold hover:bg-gray-50">
              Close Scanner
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Handheld Mode View -->
    <div v-if="handheldMode" class="min-h-screen bg-gray-50">
      <div class="bg-amber-600 text-white p-4 flex items-center justify-between">
        <h3 class="text-lg font-semibold">Handheld Distribution</h3>
        <button @click="closeHandheld" class="hover:bg-amber-700 p-1 rounded">
          <X :size="24" />
        </button>
      </div>
      <div class="p-6 space-y-4">
        <div v-if="Object.keys(sampleWards).length === 0" class="bg-white rounded-lg shadow p-8 text-center text-sm text-gray-500">No eligible active meals to distribute for {{ currentShift }}.</div>
        <div v-for="wardData in Object.values(sampleWards)" :key="wardData.ward" class="bg-white rounded-lg shadow p-4 flex justify-between items-center">
          <div>
            <div class="font-semibold">{{ wardData.ward }}</div>
            <div class="text-sm text-gray-600">{{ wardData.patients.length }} active inpatient{{ wardData.patients.length !== 1 ? 's' : '' }}</div>
          </div>
          <button
            :disabled="isUpdatingWard || isWardServed(wardData.ward)"
            @click="markHandheldServed(wardData.ward)"
            class="px-4 py-2 bg-teal-600 text-white rounded-lg disabled:opacity-50 disabled:cursor-not-allowed text-sm">
            {{ isWardServed(wardData.ward) ? 'Served' : (isUpdatingWard ? 'Updating...' : 'Mark Served') }}
          </button>
        </div>
      </div>
    </div>

    <!-- Ward Detail View (After Scanning) -->
    <div v-if="scannedWard" class="min-h-screen bg-gray-50 flex flex-col">
      <!-- Header -->
      <div class="bg-teal-600 text-white p-4 text-center shrink-0">
        <button @click="backToScanner" class="flex items-center gap-2 text-white hover:text-teal-100 mb-2">
          <span>←</span>
          <span class="text-sm font-semibold">Back to Scanner</span>
        </button>
        <h2 class="text-3xl font-bold">{{ scannedWard.ward }}</h2>
        <div class="mt-2 text-teal-100 font-medium text-sm flex items-center justify-center gap-2">
          <span>{{ scannedWard.patients.length }} Patients for {{ currentShift.charAt(0).toUpperCase() + currentShift.slice(1) }}</span>
        </div>
      </div>

      <!-- Content List -->
      <div class="flex-1 overflow-y-auto p-4 space-y-4">
        <!-- Info Box -->
        <div class="bg-cyan-50 border-2 border-cyan-400 rounded-lg p-3 flex gap-3 text-cyan-800">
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
      <div class="bg-white border-t border-gray-200 p-4 shrink-0 flex gap-3 pb-8">
        <button 
          @click="markAllServed" 
          class="flex-1 bg-green-600 hover:bg-green-700 text-white font-bold py-4 rounded-xl flex items-center justify-center gap-2 shadow-lg transition active:scale-95"
        >
          <CheckCircle2 :size="24" />
          Mark Ward as Served
        </button>
      </div>
    </div>

    <!-- Initial View -->
    <div v-if="!cameraOpen && !scannedWard && !handheldMode" class="bg-gray-50 flex flex-col h-[calc(100vh-100px)] min-h-[500px]">
        <div class="p-6 pb-2 text-center">
          <h2 class="text-2xl font-bold text-gray-900">Welcome back, Food Server {{ authStore.currentUser?.name ? authStore.currentUser.name : '' }}!</h2>
          <p class="text-sm text-gray-500 mt-1">Ready to deliver meals.</p>
        
        <!-- Shift Selector -->
        <div class="mt-4 bg-white rounded-lg p-2 border border-gray-200 shadow-sm inline-flex mx-auto">
          <button 
            @click="currentShift = 'breakfast'"
            class="px-4 py-2 rounded-md text-sm font-bold transition-colors"
            :class="currentShift === 'breakfast' ? 'bg-amber-100 text-amber-800' : 'text-gray-500 hover:bg-gray-50'"
          >
            Breakfast
          </button>
          <button 
            @click="currentShift = 'lunch'"
            class="px-4 py-2 rounded-md text-sm font-bold transition-colors"
            :class="currentShift === 'lunch' ? 'bg-amber-100 text-amber-800' : 'text-gray-500 hover:bg-gray-50'"
          >
            Lunch
          </button>
          <button 
            @click="currentShift = 'dinner'"
            class="px-4 py-2 rounded-md text-sm font-bold transition-colors"
            :class="currentShift === 'dinner' ? 'bg-amber-100 text-amber-800' : 'text-gray-500 hover:bg-gray-50'"
          >
            Dinner
          </button>
        </div>
      </div>
      
      <div class="flex-1 flex flex-col items-center justify-center p-6 space-y-6">
        <!-- Massive QR Scanner Button -->
        <button 
          @click="openCamera" 
          class="w-full max-w-sm aspect-square bg-gradient-to-br from-amber-500 to-orange-600 rounded-3xl shadow-xl flex flex-col items-center justify-center text-white transition-transform active:scale-95 focus:outline-none focus:ring-4 focus:ring-amber-300"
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
          class="w-full max-w-sm bg-white border border-gray-200 rounded-xl p-4 shadow-sm flex items-center justify-center space-x-3 text-gray-700 hover:bg-gray-50 transition-colors active:scale-95"
        >
          <Smartphone :size="20" class="text-gray-400" />
          <span class="font-semibold">Manual Distribution List</span>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue';
import { QrCode, Smartphone, X, Info, CheckCircle2 } from 'lucide-vue-next';
import { useDataStore, getLocalDateStr } from '@/stores/dataStore';
import { useAuthStore } from '@/stores/authStore';
import { useDialog } from '@/composables/useDialog';
import { useToast } from '@/composables/useToast';
import { Html5Qrcode } from 'html5-qrcode';

const dataStore = useDataStore();
const authStore = useAuthStore();
const dialog = useDialog();
const toast = useToast();
const isUpdatingWard = ref(false);
const cameraOpen = ref(false);
const cameraError = ref('');
const scannedWard = ref(null);
const currentPatientIndex = ref(0);
const lastScannedIndex = ref(-1);
const handheldMode = ref(false);
let html5QrCode = null;
  
const currentShift = ref('breakfast'); // 'breakfast', 'lunch', 'dinner'

const activeInpatients = computed(() => dataStore.patients.filter(p => p.status === 'Active' && p.admissionType !== 'Outpatient'));
const allAssignments = computed(() => {
  const today = getLocalDateStr();
  return dataStore.mealAssignments.filter(m => {
    const statusField = currentShift.value + 'Status';
    const activeIds = new Set(activeInpatients.value.map(p => p.id));
    if (m.date !== today || !activeIds.has(m.patientId) || m.status === 'pending' || m.status === 'cancelled' || m[statusField] === 'cancelled') return false;
    return m[currentShift.value] && m[currentShift.value] !== 'None Assigned';
  });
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

async function openCamera() {
  cameraError.value = '';
  cameraOpen.value = true;

  // Wait for DOM to update
  await new Promise((resolve) => setTimeout(resolve, 100));

  html5QrCode = new Html5Qrcode("qr-reader");

  html5QrCode.start(
    { facingMode: "environment" },
    { fps: 10, qrbox: { width: 250, height: 250 } },
    (decodedText) => {
      // Success!
      processScan(decodedText);
    },
    (errorMessage) => {
      // Ignore errors (it fires constantly when it doesn't see a QR code)
    }
  ).catch(err => {
    console.error("Failed to start scanner", err);
    cameraError.value = 'Unable to start camera. Check camera permissions/HTTPS, or use Simulate Scan below.';
    dialog.alert({
      title: 'Camera Unavailable',
      message: 'Unable to start camera.',
      description: 'Check camera permissions/HTTPS, or use Simulate Scan below.',
      variant: 'error',
      confirmText: 'OK'
    });
    return;
  });
}

function processScan(decodedText) {
  const today = getLocalDateStr();
  const selectedWard = decodedText.trim(); // Expecting something like "Male Ward"

  // Get patients for this selected ward who have pending meals
  let wardPatients = activeInpatients.value.filter(p => 
    (p.ward === selectedWard || (!p.ward && selectedWard === 'Unassigned Ward')) &&
    dataStore.mealAssignments.some(m => {
      const statusField = currentShift.value + 'Status';
      return m.patientId === p.id && m.date === today && m.status !== 'pending' && m.status !== 'cancelled' && m[statusField] !== 'cancelled' && m[statusField] !== 'served' && m[currentShift.value] && m[currentShift.value] !== 'None Assigned';
    })
  );

  wardPatients.sort((a, b) => new Date(b.updatedAt || b.createdAt || 0) - new Date(a.updatedAt || a.createdAt || 0));

  if (wardPatients.length === 0) {
    // Pause scanner briefly so it does not repeatedly trigger while notice displays
    if (html5QrCode) {
      try { html5QrCode.pause(); } catch (_) {}
      setTimeout(() => {
        try { html5QrCode.resume(); } catch (_) {}
      }, 2500);
    }
    toast.info(
      'No Pending Meals',
      `No pending meals were found for ${selectedWard}.`
    );
    return;
  }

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
    const today = getLocalDateStr();
    
    // Find unserved wards
    const pendingWards = new Set();
    allAssignments.value.forEach(m => {
      const statusField = currentShift.value + 'Status';
      if (m[statusField] !== 'served') {
        const p = activeInpatients.value.find(pat => pat.id === m.patientId);
        if (p) {
          pendingWards.add(p.ward || 'Unassigned Ward');
        }
      }
    });

    const wards = Array.from(pendingWards);
    
    if (wards.length === 0) {
      closeCamera();
      toast.info(
        'No Pending Meals',
        'No pending meals are available to scan for this shift.'
      );
      return;
    }
    
    lastScannedIndex.value = (lastScannedIndex.value + 1) % wards.length;
    const selectedWard = wards[lastScannedIndex.value];
    
    // Pass it directly to processScan since the new logic is very similar
    processScan(selectedWard);
}

function closeCamera() {
  cameraOpen.value = false;
  if (html5QrCode) {
    html5QrCode.stop().then(() => {
      html5QrCode.clear();
      html5QrCode = null;
    }).catch(err => {
      console.error("Failed to stop scanner", err);
    });
  }
}

function backToScanner() {
  scannedWard.value = null;
  cameraOpen.value = false;
}

function openHandheld() {
  handheldMode.value = true;
  // exit any scanning session
  cameraOpen.value = false;
  scannedWard.value = null;
}

function closeHandheld() {
  handheldMode.value = false;
}

async function markHandheldServed(ward) {
  if (isUpdatingWard.value) return;
  const today = getLocalDateStr();
  const shiftLabel = currentShift.value.charAt(0).toUpperCase() + currentShift.value.slice(1);
  isUpdatingWard.value = true;
  
  // Call the bulk update endpoint instead of looping
  try {
    await dataStore.bulkUpdateWardStatus(ward, today, 'served', currentShift.value);
  } catch (e) {
    console.error(e);
    toast.error(
      'Meal Service Confirmation Failed',
      `Unable to confirm meal service for ${ward}. Please check your connection and try again.`
    );
    isUpdatingWard.value = false;
    return;
  }

  // Check if ALL wards are now served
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
  const shiftLabel = currentShift.value.charAt(0).toUpperCase() + currentShift.value.slice(1);

  if (scannedWard.value) {
    const today = getLocalDateStr();
    isUpdatingWard.value = true;
    try {
      await dataStore.bulkUpdateWardStatus(scannedWard.value.ward, today, 'served', currentShift.value);
    } catch (e) {
      console.error(e);
      toast.error(
        'Meal Service Confirmation Failed',
        'Unable to update ward serving status. Please check your connection and try again.'
      );
      isUpdatingWard.value = false;
      return;
    }
    isUpdatingWard.value = false;
  }

  scannedWard.value = null;
  cameraOpen.value = true;

    // Reopen camera if wards are still pending
    const today2 = getLocalDateStr();
    const pendingWards = new Set();
    
    allAssignments.value.forEach(m => {
      const statusField = currentShift.value + 'Status';
      if (m[statusField] !== 'served') {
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
</script>

<style scoped>
</style>
