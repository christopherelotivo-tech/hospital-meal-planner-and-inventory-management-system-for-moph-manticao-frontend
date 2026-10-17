<template>
  <div class="space-y-6 max-w-full overflow-hidden pb-8">
    <div class="bg-white rounded-2xl p-6 md:p-8 shadow-sm border border-gray-100 flex flex-col min-h-[calc(100vh-200px)]">

      <!-- Top Header -->
      <div class="flex flex-col md:flex-row md:items-center justify-between mb-6 gap-4 border-b border-gray-100 pb-5">
        <div>
          <div class="flex items-center space-x-2.5">
            <div class="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
              <History :size="20" />
            </div>
            <h2 class="text-xl font-bold text-gray-800">Outpatient History</h2>
            <span class="px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-50 text-blue-700 border border-blue-200">
              {{ availableForReadmissionCount }} Ready for Readmission
            </span>
          </div>
          <p class="text-xs text-gray-500 mt-1 pl-11">
            Review discharged outpatient medical records, previous visit assessments, and manage outpatient readmission.
          </p>
        </div>

        <div class="flex items-center space-x-3 shrink-0">
          <button
            @click="refreshHistory"
            :disabled="isLoading"
            class="px-4 py-2.5 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-gray-600 text-xs font-bold transition-all shadow-xs flex items-center space-x-1.5 cursor-pointer"
            title="Refresh History"
          >
            <RotateCw :size="15" :class="{ 'animate-spin': isLoading }" />
            <span>Refresh</span>
          </button>
          <button
            @click="$emit('navigate', 'register')"
            class="bg-[#00a67e] hover:bg-[#008a61] text-white px-5 py-2.5 rounded-xl text-xs md:text-sm font-bold transition-colors shadow-sm flex items-center space-x-2 cursor-pointer"
          >
            <UserPlus :size="17" />
            <span>Admit New Outpatient</span>
          </button>
        </div>
      </div>

      <!-- KPI Summary Cards -->
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <!-- Card 1: Ready for Readmission -->
        <div class="bg-gradient-to-br from-blue-50/40 to-white rounded-xl p-4 border border-blue-100 shadow-xs flex items-center justify-between">
          <div>
            <p class="text-[11px] font-bold text-blue-800 uppercase tracking-wider">Ready for Readmission</p>
            <h3 class="text-2xl font-bold text-gray-800 mt-0.5">{{ availableForReadmissionCount }}</h3>
            <p class="text-[11px] text-gray-500 mt-0.5">Discharged outpatients</p>
          </div>
          <div class="w-11 h-11 rounded-xl bg-blue-100/70 text-blue-600 flex items-center justify-center">
            <UserCheck :size="22" />
          </div>
        </div>

        <!-- Card 2: Total Historical Visits -->
        <div class="bg-gradient-to-br from-purple-50/40 to-white rounded-xl p-4 border border-purple-100 shadow-xs flex items-center justify-between">
          <div>
            <p class="text-[11px] font-bold text-purple-800 uppercase tracking-wider">Total Outpatient Visits</p>
            <h3 class="text-2xl font-bold text-gray-800 mt-0.5">{{ historyRecords.length }}</h3>
            <p class="text-[11px] text-gray-500 mt-0.5">Historical clinical admissions</p>
          </div>
          <div class="w-11 h-11 rounded-xl bg-purple-100/70 text-purple-600 flex items-center justify-center">
            <ClipboardList :size="22" />
          </div>
        </div>

        <!-- Card 3: Active Admitted Patients Link -->
        <div class="bg-gradient-to-br from-emerald-50/40 to-white rounded-xl p-4 border border-emerald-100 shadow-xs flex items-center justify-between">
          <div>
            <p class="text-[11px] font-bold text-emerald-800 uppercase tracking-wider">Currently Admitted</p>
            <h3 class="text-2xl font-bold text-[#00a67e] mt-0.5">{{ currentlyAdmittedCount }} Patients</h3>
            <button
              @click="$emit('navigate', 'patients')"
              class="text-[11px] text-[#00a67e] hover:underline font-bold mt-0.5 block text-left"
            >
              View Admitted Patients List →
            </button>
          </div>
          <div class="w-11 h-11 rounded-xl bg-emerald-100/70 text-[#00a67e] flex items-center justify-center">
            <Users :size="22" />
          </div>
        </div>
      </div>

      <!-- Search & Filters Toolbar -->
      <div class="bg-gray-50/80 border border-gray-100 rounded-xl p-4 mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div class="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 flex-1 max-w-xl">
          <!-- Search input -->
          <div class="relative flex-1">
            <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
              <Search :size="16" />
            </div>
            <input
              v-model="searchQuery"
              type="text"
              placeholder="Search by patient name, ID (e.g. PAT-004), or diagnosis..."
              class="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors bg-white shadow-xs"
            />
            <button v-if="searchQuery" @click="searchQuery = ''" class="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
              <X :size="15" />
            </button>
          </div>

          <!-- View Filter Toggle -->
          <div class="flex items-center space-x-1 bg-gray-200/60 p-1 rounded-xl text-xs font-semibold shrink-0">
            <button
              @click="filterMode = 'ready'"
              class="px-3 py-1.5 rounded-lg transition-all cursor-pointer"
              :class="filterMode === 'ready' ? 'bg-white text-blue-700 shadow-xs font-bold' : 'text-gray-600 hover:text-gray-900'"
            >
              Ready for Readmission ({{ availableForReadmissionCount }})
            </button>
            <button
              @click="filterMode = 'all'"
              class="px-3 py-1.5 rounded-lg transition-all cursor-pointer"
              :class="filterMode === 'all' ? 'bg-white text-gray-800 shadow-xs font-bold' : 'text-gray-600 hover:text-gray-900'"
            >
              All Records ({{ historyRecords.length }})
            </button>
          </div>
        </div>

        <div class="text-xs text-gray-500 self-end md:self-center shrink-0">
          Showing <strong class="text-gray-800">{{ filteredRecords.length }}</strong> of {{ historyRecords.length }} outpatient records
        </div>
      </div>

      <!-- Outpatient History Table -->
      <div class="bg-white rounded-xl border border-gray-200/80 shadow-xs overflow-hidden flex-1 flex flex-col justify-between">
        <div class="overflow-x-auto">
          <table class="w-full text-left border-collapse min-w-[950px]">
            <thead>
              <tr class="bg-gray-50/80 border-b border-gray-200 text-[11px] font-bold text-gray-600 uppercase tracking-wider">
                <th class="px-5 py-3.5">Patient ID</th>
                <th class="px-5 py-3.5">Patient Name</th>
                <th class="px-5 py-3.5">Admission Type</th>
                <th class="px-5 py-3.5">Previous Admission Date</th>
                <th class="px-5 py-3.5">Discharge Date</th>
                <th class="px-5 py-3.5">Status</th>
                <th class="px-5 py-3.5 text-center">Actions</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-gray-100 text-xs">
              <tr
                v-for="record in filteredRecords"
                :key="record.admission_id"
                class="hover:bg-blue-50/30 transition-colors"
              >
                <!-- 1. Patient ID -->
                <td class="px-5 py-4 font-mono font-bold text-gray-700">
                  <span class="inline-flex items-center px-2 py-0.5 rounded bg-gray-100 text-gray-800 border border-gray-200">
                    PAT-{{ String(record.patient_id).padStart(4, '0') }}
                  </span>
                </td>

                <!-- 2. Patient Name -->
                <td class="px-5 py-4">
                  <div class="font-bold text-sm text-gray-900">{{ record.patient_name }}</div>
                  <div class="text-[11px] text-gray-400 mt-0.5">
                    {{ record.age ? record.age + ' yrs old' : '' }}
                    {{ record.gender ? '· ' + record.gender : '' }}
                    <span v-if="record.condition" class="text-emerald-700 font-semibold block truncate max-w-[200px]" :title="record.condition">
                      Dx: {{ record.condition }}
                    </span>
                  </div>
                </td>

                <!-- 3. Admission Type -->
                <td class="px-5 py-4">
                  <span class="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold bg-blue-50 text-blue-700 border border-blue-200">
                    {{ record.admission_type || 'Outpatient' }}
                  </span>
                </td>

                <!-- 4. Previous Admission Date -->
                <td class="px-5 py-4 font-medium text-gray-600">
                  <div>{{ formatDatePart(record.admission_date) }}</div>
                  <div class="text-[10px] text-gray-400">{{ formatTimePart(record.admission_date) }}</div>
                </td>

                <!-- 5. Discharge Date -->
                <td class="px-5 py-4 font-medium text-gray-600">
                  <div class="text-gray-800 font-semibold">{{ formatDatePart(record.discharge_date) }}</div>
                  <div class="text-[10px] text-gray-400">{{ formatTimePart(record.discharge_date) }}</div>
                </td>

                <!-- 6. Status -->
                <td class="px-5 py-4">
                  <span class="inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-bold bg-gray-100 text-gray-700 border border-gray-200">
                    <span class="w-1.5 h-1.5 rounded-full bg-gray-400 mr-1.5"></span>
                    {{ record.status || 'Discharged' }}
                  </span>
                  <span
                    v-if="record.current_patient_status === 'admitted'"
                    class="block text-[10px] text-emerald-600 font-bold mt-1"
                  >
                    ● Currently Admitted
                  </span>
                </td>

                <!-- 7. Actions: Two Buttons as requested -->
                <td class="px-5 py-4 text-center">
                  <div class="flex items-center justify-center space-x-2">
                    <!-- Button 1: View Medical Information -->
                    <button
                      @click="openMedicalModal(record)"
                      class="px-3 py-1.5 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 text-gray-700 hover:text-[#00a67e] hover:border-emerald-300 font-bold text-xs transition-all shadow-xs flex items-center space-x-1.5 cursor-pointer"
                      title="View Medical Information for this visit"
                    >
                      <Eye :size="13" class="text-[#00a67e]" />
                      <span>View Medical Information</span>
                    </button>

                    <!-- Button 2: Readmit -->
                    <button
                      v-if="record.current_patient_status !== 'admitted'"
                      @click="promptReadmit(record)"
                      class="px-3.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs transition-colors shadow-xs flex items-center space-x-1.5 cursor-pointer"
                      title="Readmit this outpatient to active census"
                    >
                      <RotateCcw :size="13" />
                      <span>Readmit</span>
                    </button>
                    <span
                      v-else
                      class="px-3 py-1.5 text-xs font-semibold text-gray-400 bg-gray-50 rounded-lg border border-gray-100 cursor-not-allowed select-none"
                      title="Patient is currently admitted in hospital census"
                    >
                      Already Admitted
                    </span>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Empty State -->
        <div v-if="filteredRecords.length === 0" class="text-center py-16 px-4">
          <div class="w-14 h-14 rounded-full bg-gray-100 text-gray-400 flex items-center justify-center mx-auto mb-3">
            <ClipboardList :size="24" />
          </div>
          <h3 class="text-base font-bold text-gray-800">No Outpatient History Found</h3>
          <p class="text-xs text-gray-500 max-w-sm mx-auto mt-1">
            {{ searchQuery ? 'No records match your search query.' : (filterMode === 'ready' ? 'There are currently no discharged outpatients awaiting readmission.' : 'No outpatient history records currently registered.') }}
          </p>
          <button
            v-if="searchQuery"
            @click="searchQuery = ''"
            class="mt-4 px-4 py-2 text-xs font-bold text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-xl transition-colors cursor-pointer"
          >
            Clear Search
          </button>
        </div>
      </div>

    </div>

    <!-- 1. VIEW MEDICAL INFORMATION MODAL -->
    <OutpatientMedicalModal
      :show="showMedicalModal"
      :record="selectedRecord"
      @close="showMedicalModal = false"
    />

    <!-- 2. READMIT CONFIRMATION DIALOG -->
    <ConfirmDialog
      :show="showReadmitConfirm"
      title="Confirm Outpatient Readmission"
      :message="readmitConfirmMessage"
      confirmText="Yes, Readmit Patient"
      cancelText="Cancel"
      variant="primary"
      @confirm="executeReadmission"
      @cancel="showReadmitConfirm = false"
    />

  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useDataStore } from '@/stores/dataStore';
import {
  History,
  RotateCw,
  UserPlus,
  UserCheck,
  ClipboardList,
  Users,
  Search,
  X,
  Eye,
  RotateCcw
} from 'lucide-vue-next';
import OutpatientMedicalModal from './OutpatientMedicalModal.vue';
import ConfirmDialog from '@/components/ConfirmDialog.vue';

const emit = defineEmits(['navigate', 'patient-readmitted']);
const dataStore = useDataStore();

const isLoading = ref(false);
const searchQuery = ref('');
const filterMode = ref('ready'); // 'ready' (discharged outpatients available for readmission) or 'all'

const showMedicalModal = ref(false);
const selectedRecord = ref(null);

const showReadmitConfirm = ref(false);
const recordToReadmit = ref(null);

onMounted(async () => {
  await refreshHistory();
});

async function refreshHistory() {
  isLoading.value = true;
  try {
    await Promise.all([
      dataStore.fetchOutpatientHistory(),
      dataStore.fetchPatients()
    ]);
  } catch (err) {
    console.error('Error refreshing outpatient history:', err);
  } finally {
    isLoading.value = false;
  }
}

const historyRecords = computed(() => dataStore.outpatientHistory || []);

// Count of outpatients ready for readmission (current patient status is discharged)
const availableForReadmissionCount = computed(() => {
  return historyRecords.value.filter(r => r.current_patient_status !== 'admitted').length;
});

const currentlyAdmittedCount = computed(() => {
  return (dataStore.patients || []).filter(p => p.status === 'Active' || p.status === 'admitted').length;
});

// Filtered Records based on filterMode and searchQuery
const filteredRecords = computed(() => {
  return historyRecords.value.filter(r => {
    // Mode filter: if 'ready', only show patients not currently active in census
    if (filterMode.value === 'ready' && r.current_patient_status === 'admitted') {
      return false;
    }

    if (!searchQuery.value) return true;

    const q = searchQuery.value.trim().toLowerCase();
    const idStr = `pat-${String(r.patient_id).padStart(4, '0')}`.toLowerCase();
    const rawId = String(r.patient_id);
    const nameMatch = r.patient_name && r.patient_name.toLowerCase().includes(q);
    const idMatch = idStr.includes(q) || rawId.includes(q);
    const condMatch = r.condition && r.condition.toLowerCase().includes(q);
    const ccMatch = r.chief_complaint && r.chief_complaint.toLowerCase().includes(q);

    return nameMatch || idMatch || condMatch || ccMatch;
  });
});

function openMedicalModal(record) {
  selectedRecord.value = record;
  showMedicalModal.value = true;
}

const readmitConfirmMessage = computed(() => {
  if (!recordToReadmit.value) return '';
  return `Are you sure you want to readmit '${recordToReadmit.value.patient_name}' as an Outpatient?\n\n• Their previous medical records and admission diagnosis will be safely preserved in history.\n• The patient will be placed in the Admitted Patients List where you can update their returning details.`;
});

function promptReadmit(record) {
  recordToReadmit.value = record;
  showReadmitConfirm.value = true;
}

async function executeReadmission() {
  if (!recordToReadmit.value) return;

  const target = recordToReadmit.value;
  showReadmitConfirm.value = false;

  try {
    await dataStore.readmitPatient(target.patient_id, 'Outpatient');
    // Notify parent to navigate to Admitted Patients list
    emit('patient-readmitted', target);
    emit('navigate', 'patients');
  } catch (err) {
    alert(err.response?.data?.message || 'Failed to readmit patient. Please try again.');
  } finally {
    recordToReadmit.value = null;
  }
}

function formatDatePart(dateStr) {
  if (!dateStr) return 'Not Recorded';
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return 'Not Recorded';
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  } catch (e) {
    return 'Not Recorded';
  }
}

function formatTimePart(dateStr) {
  if (!dateStr) return '';
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return '';
    return d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
  } catch (e) {
    return '';
  }
}
</script>
