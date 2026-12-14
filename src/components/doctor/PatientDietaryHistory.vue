<template>
  <div class="space-y-6">
    <!-- Header -->
    <div class="flex items-center space-x-4 mb-2">
      <div class="w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center text-white shadow-sm shrink-0">
        <FileText :size="24" />
      </div>
      <div>
        <h1 class="text-2xl font-bold text-gray-800 tracking-tight">Patient Dietary History</h1>
        <p class="text-sm text-gray-500">View meals served to patients with delivery verification</p>
      </div>
    </div>

    <!-- Main Card -->
    <div class="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
      <!-- Card Header & Search + Compact Filters -->
      <div class="p-6 border-b border-gray-100 space-y-3">
        <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div class="flex items-center flex-wrap gap-2">
              <h2 class="text-lg font-bold text-gray-900">Select a Patient</h2>
              <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-gray-100 text-gray-600">
                {{ filteredPatients.length }} of {{ tableData.length }} {{ tableData.length === 1 ? 'patient' : 'patients' }}
              </span>
            </div>
            <p class="text-sm text-gray-500 mt-0.5">Choose a patient to view their meal service history</p>
          </div>
          <div class="flex items-center gap-2.5 w-full md:w-auto">
            <div class="relative flex-1 md:w-72">
              <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search :size="16" class="text-gray-400" />
              </div>
              <input v-model="searchQuery" @input="searchQuery = toTitleCase($event.target.value)" type="text"
                placeholder="Search patients..."
                class="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-xl focus:border-blue-600 focus:ring-2 focus:ring-blue-100 outline-none transition-all text-sm"
              />
            </div>

            <DoctorFilterPopover
              v-model="appliedFilters"
              :fields="filterFields"
              align="right"
              button-size="sm"
            />
          </div>
        </div>

        <!-- Compact Removable Active Filter Chips (Hidden when no filters are active) -->
        <div v-if="activeFilterChips.length > 0" class="flex flex-wrap items-center gap-2 pt-2 border-t border-gray-100">
          <span class="text-[11px] font-semibold text-gray-400 uppercase tracking-wide mr-0.5">Active:</span>
          <span
            v-for="chip in activeFilterChips"
            :key="chip.key"
            class="inline-flex items-center gap-1.5 pl-2.5 pr-1.5 py-1 rounded-full text-xs font-medium bg-blue-50 text-blue-700 border border-blue-200 max-w-full"
          >
            <span class="text-blue-500 font-semibold shrink-0">{{ chip.label }}:</span>
            <span class="truncate max-w-[220px] font-semibold" :title="chip.value">{{ chip.value }}</span>
            <button
              type="button"
              @click="removeFilter(chip.key)"
              class="p-0.5 rounded-full text-blue-500 hover:text-blue-800 hover:bg-blue-100 transition-colors cursor-pointer shrink-0"
              :aria-label="`Remove ${chip.label} filter`"
              :title="`Remove ${chip.label} filter`"
            >
              <X :size="12" />
            </button>
          </span>
          <button
            type="button"
            @click="resetAllFilters"
            class="text-xs font-semibold text-blue-600 hover:text-blue-800 hover:underline px-1.5 py-0.5 cursor-pointer"
          >
            Reset All
          </button>
        </div>
      </div>

      <!-- Data Table -->
      <div class="overflow-x-auto">
        <table class="w-full text-left border-collapse">
          <thead>
            <tr class="bg-gray-50/80 border-b border-gray-200 text-[11px] font-bold text-gray-600 uppercase tracking-wider">
              <th class="px-6 py-4">Patient Name</th>
              <th class="px-6 py-4">Room & Bed</th>
              <th class="px-6 py-4">Diagnosis</th>
              <th class="px-6 py-4">Prescribed Diet</th>
              <th class="px-6 py-4">Action</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-100">
            <tr 
              v-for="item in paginatedPatients" 
              :key="item.patient.id"
              class="hover:bg-gray-50/50 transition-colors"
            >
              <td class="px-6 py-4 text-sm font-semibold text-gray-900">
                {{ item.patient.name }}
              </td>
              <td class="px-6 py-4 text-left">
                <span class="text-xs font-semibold text-gray-800 leading-snug block text-left">
                  {{ item.patient.ward || item.patient.room || 'N/A' }}
                </span>
              </td>
              <td class="px-6 py-4 text-sm text-gray-600">
                {{ item.patient.condition }}
              </td>
              <td class="px-6 py-4 text-xs">
                <span v-if="item.prescription?.dietType" class="inline-flex items-center font-semibold text-gray-800">
                  <span class="w-2 h-2 rounded-full bg-emerald-500 mr-1.5 shrink-0"></span>
                  {{ item.prescription.dietType }}
                </span>
                <span v-else class="inline-flex items-center font-medium text-amber-700">
                  <span class="w-2 h-2 rounded-full bg-amber-500 mr-1.5 shrink-0"></span>
                  Not Prescribed
                </span>
              </td>
              <td class="px-6 py-4">
                <button 
                  @click="openHistoryModal(item.patient)"
                  class="inline-flex items-center px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors shadow-sm"
                >
                  <FileText :size="16" class="mr-2" />
                  View History
                </button>
              </td>
            </tr>
            <tr v-if="filteredPatients.length === 0">
              <td colspan="5" class="px-6 py-12 text-center text-gray-500">
                <Search :size="48" class="mx-auto mb-4 text-gray-300" />
                <p class="font-medium text-gray-600">
                  {{ hasActiveSearchOrFilters ? 'No matching patients found. Try adjusting your search or selected filters.' : 'No active patients found.' }}
                </p>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <TablePagination
        :current-page="currentPage"
        :per-page="perPage"
        :total-records="filteredPatients.length"
        :total-pages="totalPages"
        :page-size-options="[5, 10, 15, 25, 50]"
        accent="blue"
        select-id="doctor-dietary-history-per-page"
        @update:current-page="currentPage = $event"
        @update:per-page="handlePerPageChange"
      />
    </div>

    <!-- History Modal -->
    <transition name="fade">
      <div v-if="isModalOpen" class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
        <div class="bg-white rounded-2xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col" @click.stop>
          
          <!-- Modal Header -->
          <div class="p-6 border-b border-gray-100 flex justify-between items-start bg-gray-50 shrink-0">
            <div class="flex items-center space-x-4">
              <div class="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                <User :size="24" class="text-blue-600" />
              </div>
              <div>
                <h2 class="text-xl font-bold text-gray-900">{{ selectedPatient?.name }}</h2>
                <div class="flex flex-wrap gap-3 mt-1 text-xs text-gray-500 font-medium">
                  <span class="flex items-center">
                    <Home :size="12" class="mr-1" />
                    Ward: {{ selectedPatient?.ward || selectedPatient?.room || 'N/A' }}
                  </span>
                  <span class="flex items-center">
                    <Calendar :size="12" class="mr-1" />
                    {{ selectedPatient?.age }}y {{ selectedPatient?.gender[0] }}
                  </span>
                  <span class="flex items-center">
                    <FileText :size="12" class="mr-1" />
                    {{ selectedPatient?.condition }}
                  </span>
                </div>
              </div>
            </div>
            <button @click="closeModal" class="text-gray-400 hover:text-gray-600 transition-colors bg-white rounded-full p-1 border border-gray-200">
              <X :size="20" />
            </button>
          </div>
          
          <!-- Timeline Content -->
          <div class="p-6 overflow-y-auto bg-white flex-1">
            <!-- Clinical & Medical Profile -->
            <div class="mb-6 p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
              <h4 class="text-xs font-bold text-gray-700 uppercase tracking-wider flex items-center">
                <span class="w-2 h-2 rounded-full bg-red-500 mr-2"></span>
                Clinical & Medical Information
              </h4>
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <span class="block text-[10px] font-bold text-gray-400 uppercase">Chief Complaint *</span>
                  <p class="font-bold text-amber-900 bg-amber-50/70 p-2 rounded-lg border border-amber-200 mt-1">
                    {{ selectedPatient?.chiefComplaint || 'None Reported' }}
                    <span v-if="selectedPatient?.chiefComplaintDetails" class="block text-[11px] font-normal text-amber-800 mt-0.5">
                      Details: {{ selectedPatient.chiefComplaintDetails }}
                    </span>
                  </p>
                </div>
                <div>
                  <span class="block text-[10px] font-bold text-gray-400 uppercase">Primary Admitting Diagnosis *</span>
                  <p class="font-bold text-blue-800 bg-blue-50/70 p-2 rounded-lg border border-blue-200 mt-1">
                    {{ selectedPatient?.condition || 'None Specified' }}
                  </p>
                </div>
                <div>
                  <span class="block text-[10px] font-bold text-gray-400 uppercase">Additional Diagnosis (Co-morbidities)</span>
                  <p class="font-bold text-gray-800 bg-white p-2 rounded-lg border border-gray-200 mt-1">
                    {{ selectedPatient?.comorbidities || 'None' }}
                  </p>
                </div>
                <div>
                  <span class="block text-[10px] font-bold text-gray-400 uppercase">Symptoms</span>
                  <p class="font-bold text-gray-800 bg-white p-2 rounded-lg border border-gray-200 mt-1">
                    {{ selectedPatient?.symptoms || 'None Reported' }}
                  </p>
                </div>
                <div>
                  <span class="block text-[10px] font-bold text-gray-400 uppercase">Attending Physician</span>
                  <p class="font-semibold text-gray-800 mt-0.5">{{ selectedPatient?.physician || 'Not assigned' }}</p>
                </div>
                <div>
                  <span class="block text-[10px] font-bold text-gray-400 uppercase">Known Allergies</span>
                  <p class="font-semibold text-red-650 mt-0.5">{{ selectedPatient?.allergies || 'None' }}</p>
                </div>
              </div>
            </div>

            <h3 class="text-lg font-bold text-gray-900 mb-6">Complete Dietary Timeline</h3>

            <div v-if="patientHistory.length === 0" class="text-center py-10">
              <History :size="48" class="mx-auto mb-3 text-gray-300" />
              <p class="text-gray-500 text-sm">No dietary history available for this patient.</p>
            </div>

            <div v-else class="relative pl-6 border-l-2 border-gray-100 space-y-8 py-2">
              <div
                v-for="(event, index) in patientHistory"
                :key="index"
                class="relative"
              >
                <!-- Timeline Dot -->
                <div
                  class="absolute -left-[33px] top-1 w-4 h-4 rounded-full border-2 border-white shadow-sm"
                  :class="getTimelineDotClass(event.type)"
                ></div>

                <!-- Event Card -->
                <div class="bg-white border border-gray-100 rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow">
                  <div class="flex items-start justify-between mb-3">
                    <div>
                      <h4 class="font-bold text-gray-900">{{ event.title }}</h4>
                      <p class="text-xs text-gray-500 mt-0.5">{{ formatDateTime(event.timestamp) }}</p>
                    </div>
                    <span
                      class="px-2.5 py-1 rounded-full text-xs font-semibold"
                      :class="getEventBadgeClass(event.type)"
                    >
                      {{ event.type }}
                    </span>
                  </div>

                  <div class="text-sm text-gray-700 bg-gray-50 rounded-lg p-3">
                    <component :is="getEventContent(event)" :event="event" />
                  </div>
                </div>
              </div>
            </div>
          </div>
          
        </div>
      </div>
    </transition>
  </div>
</template>

<script setup>

import { ref, computed, h, onMounted, watch } from 'vue';
import { useDataStore } from '@/stores/dataStore';
import { useAuthStore } from '@/stores/authStore';
import DoctorFilterPopover from '@/components/doctor/DoctorFilterPopover.vue';
import TablePagination from '@/components/common/TablePagination.vue';
import {
  buildDoctorFilterOptionLists,
  matchesDoctorPatientFilters,
  normalizeFilterText,
  NOT_PRESCRIBED_OPTION
} from '@/utils/doctorPatientFilters';
import {
  User,
  Home,
  Calendar,
  FileText,
  History,
  Search,
  X,
  Bed,
  Activity,
  Utensils } from
'lucide-vue-next';

const dataStore = useDataStore();
const authStore = useAuthStore();

const searchQuery = ref('');
const appliedFilters = ref({
  roomBed: '',
  diagnosis: '',
  dietType: ''
});
const isModalOpen = ref(false);
const selectedPatient = ref(null);

// Get all active patients assigned to the current doctor
const activePatients = computed(() => {
  const currentDoc = normalizeFilterText(authStore.currentUser?.name || 'Dr. Santos');
  return dataStore.patients.filter(
    (p) =>
      p.status === 'Active' &&
      normalizeFilterText(p.physician) === currentDoc &&
      p.admissionType !== 'Outpatient'
  );
});

// Map patients to include their active prescription for the table
const tableData = computed(() => {
  return activePatients.value.map((patient) => {
    const prescription = dataStore.prescriptions.find(
      (rx) => rx.patientId === patient.id && rx.status === 'Active'
    );
    return {
      patient,
      prescription
    };
  }).sort((a, b) => {
    const timeA = a.patient.updatedAt ? new Date(a.patient.updatedAt).getTime() : (a.patient.createdAt ? new Date(a.patient.createdAt).getTime() : new Date(a.patient.admissionDate).getTime());
    const timeB = b.patient.updatedAt ? new Date(b.patient.updatedAt).getTime() : (b.patient.createdAt ? new Date(b.patient.createdAt).getTime() : new Date(b.patient.admissionDate).getTime());
    return timeB - timeA;
  });
});

// Dynamic database-driven filter dropdown options
const filterOptions = computed(() =>
  buildDoctorFilterOptionLists({
    backendOptions: dataStore.doctorFilterOptions,
    rows: tableData.value,
    masterDiagnoses: dataStore.medicalTerms?.diagnoses || [],
    wards: dataStore.wards || [],
    allergenCategories: dataStore.allergenCategories || []
  })
);

// Exactly three searchable dropdown fields for Patient Dietary History
const filterFields = computed(() => [
  {
    key: 'roomBed',
    label: 'Room & Bed',
    defaultLabel: 'All Rooms & Beds',
    searchPlaceholder: 'Search rooms & beds...',
    icon: Bed,
    options: filterOptions.value.roomsAndBeds
  },
  {
    key: 'diagnosis',
    label: 'Diagnosis',
    defaultLabel: 'All Diagnoses',
    searchPlaceholder: 'Search diagnoses...',
    icon: Activity,
    options: filterOptions.value.diagnoses
  },
  {
    key: 'dietType',
    label: 'Prescribed Diet',
    defaultLabel: 'All Prescribed Diets',
    searchPlaceholder: 'Search prescribed diets...',
    icon: Utensils,
    pinnedOptions: [NOT_PRESCRIBED_OPTION],
    options: filterOptions.value.dietTypes,
    sortOptions: false
  }
]);

const activeFilterChips = computed(() => {
  const chips = [];
  for (const field of filterFields.value) {
    const val = String(appliedFilters.value[field.key] || '').trim();
    if (val) {
      chips.push({ key: field.key, label: field.label, value: val });
    }
  }
  return chips;
});

const hasActiveSearchOrFilters = computed(() => {
  return Boolean(searchQuery.value.trim()) || activeFilterChips.value.length > 0;
});

function removeFilter(key) {
  appliedFilters.value = {
    ...appliedFilters.value,
    [key]: ''
  };
}

function resetAllFilters() {
  appliedFilters.value = {
    roomBed: '',
    diagnosis: '',
    dietType: ''
  };
}

// Combined search + multi-filter logic (AND logic across filter categories)
const filteredPatients = computed(() => {
  return tableData.value.filter((item) =>
    matchesDoctorPatientFilters(item, appliedFilters.value, searchQuery.value, {
      includeAllergyFilter: false
    })
  );
});

const currentPage = ref(1);
const perPage = ref(10);
const totalPages = computed(() => Math.max(1, Math.ceil(filteredPatients.value.length / perPage.value)));
const paginatedPatients = computed(() => {
  const start = (currentPage.value - 1) * perPage.value;
  return filteredPatients.value.slice(start, start + perPage.value);
});

function handlePerPageChange(nextSize) {
  perPage.value = nextSize;
  currentPage.value = 1;
}

watch([searchQuery, appliedFilters], () => {
  currentPage.value = 1;
}, { deep: true });

watch(totalPages, (nextTotal) => {
  if (currentPage.value > nextTotal) currentPage.value = nextTotal;
});

onMounted(async () => {
  await Promise.allSettled([
    dataStore.fetchDoctorFilterOptions?.(),
    dataStore.fetchMedicalTerms?.()
  ]);
});



const patientHistory = ref([]);
const isHistoryLoading = ref(false);

async function openHistoryModal(patient) {
  selectedPatient.value = patient;
  isModalOpen.value = true;
  isHistoryLoading.value = true;
  
  try {
    const history = [];

    // Add prescriptions
    const prescriptions = dataStore.prescriptions.filter((p) => p.patientId === patient.id);
    prescriptions.forEach((prescription) => {
      history.push({
        type: 'Prescription',
        title: `Diet Prescription: ${prescription.dietType}`,
        timestamp: prescription.createdAt,
        data: prescription
      });
    });

    // Add meal assignments from backend
    const meals = await dataStore.fetchPatientMealHistory(patient.id);
    meals.forEach((meal) => {
      history.push({
        type: 'Meal Assignment',
        title: 'Meal Plan Assigned',
        timestamp: meal.assignedAt || meal.date,
        data: meal
      });
    });

    history.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
    patientHistory.value = history;
  } catch (e) {
    console.error(e);
  } finally {
    isHistoryLoading.value = false;
  }
}

function closeModal() {
  isModalOpen.value = false;
  setTimeout(() => {
    selectedPatient.value = null;
  }, 200);
}

function getTimelineDotClass(type) {
  const classes = {
    'Prescription': 'bg-green-500',
    'Meal Assignment': 'bg-purple-500',
    'Meal Served': 'bg-blue-500'
  };
  return classes[type] || 'bg-gray-400';
}

function getEventBadgeClass(type) {
  const classes = {
    'Prescription': 'bg-green-100 text-green-800',
    'Meal Assignment': 'bg-purple-100 text-purple-800',
    'Meal Served': 'bg-blue-100 text-blue-800'
  };
  return classes[type] || 'bg-gray-100 text-gray-800';
}

function getEventContent(event) {
  if (event.type === 'Prescription') {
    const orderItems = Array.isArray(event.data.medicalOrderItems) ? event.data.medicalOrderItems : [];
    const medicalOrderNode = orderItems.length > 0
      ? h('div', { class: 'pt-0.5' }, [
          h('span', { class: 'font-semibold text-gray-900 block mb-1' }, 'Medical Orders:'),
          h('ul', { class: 'list-disc pl-5 space-y-0.5 text-gray-700' },
            orderItems.map((item) =>
              h('li', {}, [
                h('span', { class: 'font-medium text-gray-800' }, item.name),
                item.details ? h('span', { class: 'text-gray-600' }, ` — ${item.details}`) : null
              ])
            )
          )
        ])
      : (event.data.medicalOrders
        ? h('p', {}, [
            h('span', { class: 'font-semibold text-gray-900' }, 'Medical Orders: '),
            h('span', {}, event.data.medicalOrders)
          ])
        : null);

    return h('div', { class: 'space-y-1.5' }, [
    h('p', {}, [
    h('span', { class: 'font-semibold text-gray-900' }, 'Diet Type: '),
    h('span', {}, event.data.dietType)]
    ),
    event.data.allergies.length > 0 && h('p', {}, [
    h('span', { class: 'font-semibold text-gray-900' }, 'Allergies: '),
    h('span', {}, event.data.allergies.join(', '))]
    ),
    medicalOrderNode,
    h('p', {}, [
    h('span', { class: 'font-semibold text-gray-900' }, 'Prescribed by: '),
    h('span', {}, event.data.doctorName)]
    )]
    );
  }

  if (event.type === 'Meal Assignment') {
    return h('div', { class: 'space-y-1.5' }, [
    h('p', {}, [
    h('span', { class: 'font-semibold text-gray-900' }, 'Date: '),
    h('span', {}, event.data.date)]
    ),
    h('p', {}, [
    h('span', { class: 'font-semibold text-gray-900' }, 'Breakfast: '),
    h('span', {}, event.data.breakfast || 'N/A')]
    ),
    h('p', {}, [
    h('span', { class: 'font-semibold text-gray-900' }, 'Lunch: '),
    h('span', {}, event.data.lunch || 'N/A')]
    ),
    h('p', {}, [
    h('span', { class: 'font-semibold text-gray-900' }, 'Dinner: '),
    h('span', {}, event.data.dinner || 'N/A')]
    ),
    h('p', {}, [
    h('span', { class: 'font-semibold text-gray-900' }, 'Total Cost: '),
    h('span', {}, `₱${event.data.totalCost.toFixed(2)}`)]
    )]
    );
  }

  return h('p', {}, 'Event details');
}

function formatDateTime(dateString) {
  const date = new Date(dateString);
  return date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

function toTitleCase(str) {
  if (!str) return '';
  return str.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
}
</script>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
