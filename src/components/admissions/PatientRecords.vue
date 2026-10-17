<template>
  <div class="space-y-6 max-w-full overflow-hidden pb-8">
    <!-- Top Navigation Tabs -->
    <div class="flex items-center space-x-2 border-b border-gray-200 pb-3">
      <button
        @click="activeTab = 'outpatient'"
        class="px-5 py-2.5 rounded-xl font-bold text-xs md:text-sm transition-all flex items-center space-x-2 cursor-pointer"
        :class="activeTab === 'outpatient' ? 'bg-blue-600 text-white shadow-sm' : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'"
      >
        <History :size="16" />
        <span>Outpatient History</span>
      </button>

      <button
        @click="activeTab = 'all'"
        class="px-5 py-2.5 rounded-xl font-bold text-xs md:text-sm transition-all flex items-center space-x-2 cursor-pointer"
        :class="activeTab === 'all' ? 'bg-[#00a67e] text-white shadow-sm' : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'"
      >
        <FileText :size="16" />
        <span>All Patient Records</span>
      </button>
    </div>

    <!-- TAB 1: Outpatient History Screen -->
    <OutpatientHistory
      v-if="activeTab === 'outpatient'"
      @navigate="$emit('navigate', $event)"
    />

    <!-- TAB 2: All Patient Records (Inpatient & General History) -->
    <div v-else class="bg-white rounded-2xl p-6 md:p-8 shadow-sm border border-gray-100">
      <h2 class="text-xl font-bold text-gray-800 mb-6">Patient Record History</h2>
      
      <div class="space-y-4">
        <div 
          v-for="patient in patients" 
          :key="patient.id"
          @click="viewPatientDetails(patient)"
          class="border border-gray-100 rounded-xl p-5 hover:bg-gray-50 transition-colors cursor-pointer flex flex-col md:flex-row md:items-center justify-between shadow-sm"
        >
          <div class="space-y-1">
            <h3 class="text-[15px] font-bold text-gray-800">{{ patient.name }}</h3>
            <p class="text-[13px] text-gray-500">{{ patient.age }} years old • {{ patient.gender }} • Room {{ patient.room || patient.ward }}</p>
            <div class="mt-2 space-y-1 text-xs">
              <p class="text-gray-700 font-medium">Chief Complaint: <span class="font-bold text-amber-900 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">{{ patient.chiefComplaint || 'None Reported' }}</span></p>
              <p class="text-gray-700 font-medium">Primary Diagnosis: <span class="font-bold text-[#00a67e] bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">{{ patient.condition || 'None Specified' }}</span></p>
              <p v-if="patient.comorbidities" class="text-gray-600 font-medium">Co-morbidities: <span class="font-semibold text-gray-800 bg-gray-50 px-2 py-0.5 rounded border border-gray-200">{{ patient.comorbidities }}</span></p>
            </div>
            <p class="text-[11px] text-gray-400 mt-1">
              Admitted: {{ formatDateTime(patient.admissionDate) }}
              <span v-if="patient.status === 'Discharged'"> • Discharged: {{ formatDateTime(patient.dischargeDate || patient.updatedAt) }}</span>
            </p>
          </div>
          
          <div class="mt-4 md:mt-0 flex shrink-0">
            <span
              class="inline-flex items-center justify-center px-4 py-1.5 rounded-full text-xs font-bold w-28"
              :class="{
                'bg-[#e6f4f1] text-[#00a67e]': patient.status === 'Active',
                'bg-yellow-50 text-yellow-600': patient.status === 'Pending',
                'bg-red-50 text-red-500': patient.status === 'Discharged'
              }"
            >
              {{ patient.status === 'Active' ? 'Admitted' : patient.status }}
            </span>
          </div>
        </div>

        <div v-if="patients.length === 0" class="p-12 text-center border border-gray-100 rounded-xl bg-gray-50/50">
          <p class="text-gray-500">No patient records found.</p>
        </div>
      </div>
    </div>

    <!-- Modals -->
    <PatientDetailsModal 
      :show="showDetailsModal"
      :patient="selectedPatient"
      @close="showDetailsModal = false"
      @edit="openEditModal"
    />

    <PatientRegistration 
      :show="showAdmitModal" 
      :patientToEdit="selectedPatientToEdit"
      @close="closeRegistration" 
      @updated="handleUpdated"
    />
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';
import { useDataStore } from '@/stores/dataStore';
import { History, FileText } from 'lucide-vue-next';
import PatientDetailsModal from './PatientDetailsModal.vue';
import PatientRegistration from './PatientRegistration.vue';
import OutpatientHistory from './OutpatientHistory.vue';

defineEmits(['navigate']);

const dataStore = useDataStore();
const activeTab = ref('outpatient');

const patients = computed(() => {
  return [...dataStore.patients].sort((a, b) => {
    const timeA = a.updatedAt ? new Date(a.updatedAt).getTime() : (a.createdAt ? new Date(a.createdAt).getTime() : 0);
    const timeB = b.updatedAt ? new Date(b.updatedAt).getTime() : (b.createdAt ? new Date(b.createdAt).getTime() : 0);
    return timeB - timeA;
  });
});

const showDetailsModal = ref(false);
const showAdmitModal = ref(false);
const selectedPatient = ref(null);
const selectedPatientToEdit = ref(null);

function formatDateTime(dateString) {
  if (!dateString) return '';
  const date = new Date(dateString);
  const formattedDate = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  const formattedTime = date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
  return `${formattedDate} • ${formattedTime}`;
}

function viewPatientDetails(patient) {
  selectedPatient.value = patient;
  showDetailsModal.value = true;
}

function openEditModal() {
  showDetailsModal.value = false;
  selectedPatientToEdit.value = selectedPatient.value;
  showAdmitModal.value = true;
}

function closeRegistration() {
  showAdmitModal.value = false;
  selectedPatientToEdit.value = null;
}

function handleUpdated() {
  closeRegistration();
}
</script>
