<template>
  <div class="space-y-6 max-w-full overflow-hidden pb-8">
    <div class="bg-white rounded-2xl p-6 md:p-8 shadow-sm border border-gray-100 flex flex-col min-h-[calc(100vh-200px)]">
      
      <!-- Top Header -->
      <div class="flex flex-col md:flex-row md:items-center justify-between mb-6 gap-4 border-b border-gray-100 pb-5">
        <div>
          <div class="flex items-center space-x-2.5">
            <div class="w-9 h-9 rounded-xl bg-emerald-50 text-[#00a67e] flex items-center justify-center font-bold">
              <FileText :size="20" />
            </div>
            <h2 class="text-xl font-bold text-gray-800">Patient Records</h2>
            <span class="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
              {{ activePatients.length }} Active Record(s)
            </span>
          </div>
          <p class="text-xs text-gray-500 mt-1 pl-11">
            Clinical profiles, admitting diagnoses, physician assignments, and active patient medical records.
          </p>
        </div>

        <!-- Search Bar -->
        <div class="flex items-center space-x-3 shrink-0 w-full md:w-auto">
          <div class="relative w-full md:w-72">
            <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
              <Search :size="15" />
            </div>
            <input
              v-model="searchQuery"
              type="text"
              placeholder="Search records by name, ID, or diagnosis..."
              class="w-full pl-9 pr-8 py-2 border border-gray-200 rounded-xl text-xs focus:outline-none focus:border-[#00a67e] focus:ring-1 focus:ring-[#00a67e] transition-colors bg-white shadow-2xs font-medium"
            />
            <button
              v-if="searchQuery"
              @click="searchQuery = ''"
              class="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer"
            >
              <X :size="14" />
            </button>
          </div>
        </div>
      </div>

      <!-- Active Patient Records List (Record History Removed to avoid duplication with Patient History) -->
      <div class="space-y-4 flex-1">
        <div 
          v-for="patient in filteredPatients" 
          :key="patient.id"
          @click="viewPatientDetails(patient)"
          class="border border-gray-200/80 rounded-2xl p-5 hover:border-emerald-300 hover:shadow-sm transition-all cursor-pointer bg-white group"
        >
          <div class="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
            
            <!-- Left Info: Patient ID, Name, Demographics, and Ward -->
            <div class="space-y-2 flex-1">
              <div class="flex flex-wrap items-center gap-2">
                <span class="text-[10px] font-bold text-gray-400 uppercase tracking-wider font-mono bg-gray-100 px-2 py-0.5 rounded">
                  PAT-{{ String(patient.id).padStart(4, '0') }}
                </span>
                <h3 class="text-base font-bold text-gray-900 group-hover:text-[#00a67e] transition-colors">
                  {{ patient.name }}
                </h3>
                <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#e6f4f1] text-[#00a67e]">
                  Admitted
                </span>
                <span
                  v-if="patient.admissionType"
                  class="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold"
                  :class="patient.admissionType === 'Check Up Only' ? 'bg-cyan-50 text-cyan-800 border border-cyan-200' : 'bg-blue-50 text-blue-700 border border-blue-200'"
                >
                  {{ patient.admissionType }}
                </span>
              </div>

              <div class="flex flex-wrap items-center gap-3 text-xs text-gray-500 font-medium">
                <span>{{ patient.age }} yrs old</span>
                <span>•</span>
                <span>{{ patient.gender }}</span>
                <span>•</span>
                <span class="font-semibold" :class="patient.admissionType === 'Check Up Only' || patient.ward === 'N/A' ? 'text-gray-400 italic' : 'text-gray-700'">
                  {{ patient.admissionType === 'Check Up Only' || patient.ward === 'N/A' ? 'Room: N/A (Check Up Only)' : (patient.ward || patient.room || 'Unassigned Ward') }}
                </span>
                <span v-if="patient.physician">•</span>
                <span v-if="patient.physician" class="text-emerald-800 font-bold flex items-center space-x-1">
                  <Stethoscope :size="12" class="text-emerald-600" />
                  <span>{{ patient.physician }}</span>
                </span>
              </div>

              <!-- Medical Highlights -->
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2 text-xs">
                <div>
                  <span class="text-[10px] font-bold text-gray-400 uppercase block mb-0.5">Primary Diagnosis</span>
                  <div class="font-bold text-[#00a67e] bg-emerald-50/70 px-2.5 py-1.5 rounded-lg border border-emerald-100">
                    {{ patient.condition || 'None Specified' }}
                  </div>
                </div>
                <div>
                  <span class="text-[10px] font-bold text-gray-400 uppercase block mb-0.5">Chief Complaint (Symptoms)</span>
                  <div class="font-semibold text-amber-900 bg-amber-50/70 px-2.5 py-1.5 rounded-lg border border-amber-100">
                    {{ patient.chiefComplaint || 'None Reported' }}
                  </div>
                </div>
              </div>

              <!-- Additional Clinical Info -->
              <div class="flex flex-wrap items-center gap-4 text-[11px] text-gray-500 pt-1">
                <span v-if="patient.comorbidities">
                  <strong class="text-gray-600 font-bold">Co-morbidities:</strong> {{ patient.comorbidities }}
                </span>
                <span v-if="patient.allergies || patient.otherAllergies">
                  <strong class="text-red-600 font-bold">Allergies:</strong> {{ patient.allergies || patient.otherAllergies }}
                </span>
                <span v-if="patient.height">
                  <strong class="text-gray-600 font-bold">Height:</strong> {{ patient.height }} cm
                </span>
                <span v-if="patient.weight">
                  <strong class="text-gray-600 font-bold">Weight:</strong> {{ patient.weight }} kg
                </span>
                <span v-if="patient.bloodType">
                  <strong class="text-red-600 font-bold">Blood:</strong> {{ patient.bloodType }}
                </span>
              </div>
            </div>

            <!-- Right: Action Button -->
            <div class="flex lg:flex-col items-center lg:items-end justify-between shrink-0 gap-2 pt-2 lg:pt-0 border-t lg:border-t-0 border-gray-100">
              <span class="text-[11px] text-gray-400">
                Admitted: {{ formatDateTime(patient.admissionDate || patient.createdAt) }}
              </span>
              <button
                type="button"
                @click.stop="viewPatientDetails(patient)"
                class="px-4 py-2 rounded-xl text-xs font-bold bg-[#00a67e] hover:bg-[#008a61] text-white transition-all shadow-xs flex items-center space-x-1.5 cursor-pointer"
              >
                <span>View Medical Profile</span>
                <ChevronRight :size="14" />
              </button>
            </div>

          </div>
        </div>

        <!-- Empty State -->
        <div v-if="filteredPatients.length === 0" class="p-12 text-center border border-gray-100 rounded-2xl bg-gray-50/50 space-y-2">
          <FileText :size="32" class="mx-auto text-gray-300" />
          <h4 class="text-sm font-bold text-gray-700">No active patient records found</h4>
          <p class="text-xs text-gray-400">
            {{ searchQuery ? 'Try adjusting your search criteria.' : 'No active patient records currently in census.' }}
          </p>
        </div>
      </div>

    </div>

    <!-- Modals -->
    <PatientDetailsModal 
      :show="showDetailsModal"
      :patient="selectedPatient"
      @close="showDetailsModal = false"
      @edit="openEditModal"
      @edit-medical="openMedicalEditModal"
    />

    <PatientRegistration 
      :show="showAdmitModal" 
      :patientToEdit="selectedPatientToEdit"
      :openMedicalFirst="shouldOpenMedicalFirst"
      @close="closeRegistration" 
      @updated="handleUpdated"
    />
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';
import { useDataStore } from '@/stores/dataStore';
import { formatDateTime } from '@/utils/dateFormatter';
import { FileText, Search, X, Stethoscope, ChevronRight } from 'lucide-vue-next';
import PatientDetailsModal from './PatientDetailsModal.vue';
import PatientRegistration from './PatientRegistration.vue';

const dataStore = useDataStore();
const searchQuery = ref('');

// Exclude Discharged patients: Record History is removed to avoid duplication with main Patient History
const activePatients = computed(() => {
  return (dataStore.patients || [])
    .filter(p => p && p.status !== 'Discharged')
    .sort((a, b) => {
      const timeA = a.updatedAt ? new Date(a.updatedAt).getTime() : (a.createdAt ? new Date(a.createdAt).getTime() : 0);
      const timeB = b.updatedAt ? new Date(b.updatedAt).getTime() : (b.createdAt ? new Date(b.createdAt).getTime() : 0);
      return timeB - timeA;
    });
});

const filteredPatients = computed(() => {
  if (!searchQuery.value || !searchQuery.value.trim()) {
    return activePatients.value;
  }
  const query = searchQuery.value.toLowerCase().trim();
  return activePatients.value.filter(p => {
    return (
      (p.name && p.name.toLowerCase().includes(query)) ||
      (p.firstName && p.firstName.toLowerCase().includes(query)) ||
      (p.lastName && p.lastName.toLowerCase().includes(query)) ||
      String(p.id).includes(query) ||
      (p.condition && p.condition.toLowerCase().includes(query)) ||
      (p.chiefComplaint && p.chiefComplaint.toLowerCase().includes(query)) ||
      (p.physician && p.physician.toLowerCase().includes(query)) ||
      (p.ward && p.ward.toLowerCase().includes(query)) ||
      (p.room && String(p.room).toLowerCase().includes(query))
    );
  });
});

const showDetailsModal = ref(false);
const showAdmitModal = ref(false);
const shouldOpenMedicalFirst = ref(false);
const selectedPatient = ref(null);
const selectedPatientToEdit = ref(null);

function viewPatientDetails(patient) {
  selectedPatient.value = patient;
  showDetailsModal.value = true;
}

function openEditModal() {
  showDetailsModal.value = false;
  selectedPatientToEdit.value = selectedPatient.value;
  shouldOpenMedicalFirst.value = false;
  showAdmitModal.value = true;
}

function openMedicalEditModal(patient) {
  showDetailsModal.value = false;
  selectedPatientToEdit.value = patient || selectedPatient.value;
  shouldOpenMedicalFirst.value = true;
  showAdmitModal.value = true;
}

function closeRegistration() {
  showAdmitModal.value = false;
  selectedPatientToEdit.value = null;
  shouldOpenMedicalFirst.value = false;
}

function handleUpdated() {
  closeRegistration();
}
</script>

