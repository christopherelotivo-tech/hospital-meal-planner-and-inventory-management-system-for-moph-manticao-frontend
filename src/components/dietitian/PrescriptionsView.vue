<template>
  <div class="space-y-6">
    <!-- Filter Bar -->
    <div class="bg-white rounded-2xl border border-gray-200 shadow-sm p-4 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
      <div class="relative flex-1 md:max-w-md">
        <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
          <Search :size="18" />
        </div>
        <input v-model="searchQuery" @input="searchQuery = toTitleCase($event.target.value)" type="text"
          placeholder="Search prescriptions by patient, diet, or doctor..."
          class="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl focus:border-[#3b8c66] outline-none text-sm bg-white transition-all"
        />
      </div>

      <div class="flex items-center space-x-3">
        <!-- Complete Diet Types Filter Dropdown -->
        <select
          v-model="dietTypeFilter"
          class="px-4 py-2.5 border border-gray-200 rounded-xl focus:border-[#3b8c66] outline-none text-sm bg-white transition-all font-semibold text-gray-700 min-w-[220px]"
        >
          <option value="all">All Diet Types ({{ activePrescriptionsCount }})</option>
          <option
            v-for="diet in allDietTypes"
            :key="diet"
            :value="diet"
          >
            {{ diet }} ({{ getDietCount(diet) }})
          </option>
        </select>

        <!-- Clear Filter Button (shown when filter or search is active) -->
        <button
          v-if="dietTypeFilter !== 'all' || searchQuery"
          @click="resetFilters"
          class="px-3.5 py-2.5 text-xs font-bold text-[#2f7353] hover:text-[#1f523a] bg-[#f3faf5] hover:bg-[#e3f3e8] rounded-xl transition-colors whitespace-nowrap"
          title="Reset to all diet types"
        >
          Reset Filter
        </button>
      </div>
    </div>

    <!-- Active Filter Indicator Badge -->
    <div v-if="dietTypeFilter !== 'all'" class="flex items-center justify-between px-4 py-2.5 bg-[#f3faf5] border border-[#cfe8d7] rounded-xl text-xs text-[#1f523a] shadow-2xs">
      <div class="flex items-center space-x-2">
        <span class="font-bold">Filtering by:</span>
        <span class="px-2.5 py-0.5 rounded-full bg-[#3b8c66] text-white font-bold">{{ dietTypeFilter }}</span>
        <span class="text-[#2f7353] font-medium">({{ filteredPrescriptions.length }} patient{{ filteredPrescriptions.length !== 1 ? 's' : '' }} found)</span>
      </div>
      <button @click="dietTypeFilter = 'all'" class="text-[#2f7353] hover:text-[#1f523a] font-bold underline text-[11px]">
        Show All Diets
      </button>
    </div>

    <!-- Collapsible Accordion / Dropdown Cards -->
    <div class="space-y-4">
      <div
        v-for="prescription in paginatedPrescriptions"
        :key="prescription.id"
        class="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden transition-all duration-300"
        :class="{ 'ring-2 ring-[#3b8c66]/70 border-transparent shadow-md': expandedId === prescription.id }"
      >
        <!-- Card Header (Clickable Dropdown Trigger) -->
        <button
          @click="toggleExpand(prescription.id)"
          class="w-full px-6 py-5 flex items-center justify-between text-left focus:outline-none hover:bg-[#f8fcf9] transition-colors"
        >
          <div class="flex items-center space-x-4">
            <div 
              class="w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm shrink-0 transition-colors"
              :class="expandedId === prescription.id ? 'bg-[#3b8c66] text-white shadow-sm' : 'bg-[#eaf6ee] text-[#3b8c66]'"
            >
              <User :size="20" />
            </div>
            <div>
              <div class="flex items-center space-x-2.5">
                <h3 class="font-bold text-gray-900 text-base">{{ prescription.patientName }}</h3>
                <span class="text-[10px] bg-[#f3faf5] text-[#2c6b4d] border border-[#cfe8d7] px-2 py-0.5 rounded font-bold shrink-0">
                  {{ prescription.patientId }}
                </span>
              </div>
              <p class="text-xs text-gray-500 font-semibold mt-1 flex items-center space-x-1.5">
                <span :class="isNpoDietType(prescription.dietType) ? 'text-red-600 font-bold' : 'text-[#3b8c66] font-bold'">
                  {{ prescription.dietType }}
                </span>
                <span v-if="isNpoDietType(prescription.dietType)" class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-100 text-red-700 border border-red-200">
                  NPO — No Oral Intake
                </span>
                <span>•</span>
                <span class="text-gray-400">Active Status</span>
              </p>
            </div>
          </div>
          
          <div class="flex items-center space-x-4">
            <span class="inline-flex items-center text-xs font-semibold text-gray-700">
              <span class="w-2 h-2 rounded-full bg-emerald-500 mr-1.5 shrink-0"></span>
              Active
            </span>
            <ChevronDown 
              :size="18" 
              class="text-gray-400 transition-transform duration-300"
              :class="{ 'rotate-180 text-[#3b8c66]': expandedId === prescription.id }"
            />
          </div>
        </button>

        <!-- Dropdown Details Panel (Accordion Content) -->
        <transition name="slide">
          <div v-if="expandedId === prescription.id" class="border-t border-gray-150/60 bg-gray-50/40 p-6 space-y-6">
            <!-- Patient Medical Information -->
            <div class="bg-white rounded-2xl p-5 border border-gray-200 shadow-2xs">
              <h4 class="text-xs font-bold text-gray-700 uppercase tracking-wider mb-3 flex items-center">
                <span class="w-2 h-2 rounded-full bg-[#3b8c66] mr-2"></span>
                Patient Medical Information
              </h4>
              <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div>
                  <span class="block text-[10px] font-bold text-[#4a7043] uppercase">Chief Complaint *</span>
                  <p class="font-bold text-slate-900 bg-[#f4f8f2] p-2.5 rounded-xl border border-[#d3e3cc] mt-1">
                    {{ getPatient(prescription.patientId)?.chiefComplaint || 'None Reported' }}
                    <span v-if="getPatient(prescription.patientId)?.chiefComplaintDetails" class="block text-[11px] font-normal text-slate-600 mt-0.5">
                      Details: {{ getPatient(prescription.patientId).chiefComplaintDetails }}
                    </span>
                  </p>
                </div>
                <div>
                  <span class="block text-[10px] font-bold text-[#2c6b4d] uppercase">Primary Admitting Diagnosis *</span>
                  <p class="font-bold text-slate-900 bg-[#ecf7f0] p-2.5 rounded-xl border border-[#b7dfc5] mt-1">
                    {{ getPatient(prescription.patientId)?.condition || 'None Specified' }}
                  </p>
                </div>
                <div>
                  <span class="block text-[10px] font-bold text-slate-500 uppercase">Additional Diagnosis (Co-morbidities)</span>
                  <p class="font-bold text-slate-800 bg-slate-50 p-2.5 rounded-xl border border-slate-200 mt-1">
                    {{ getPatient(prescription.patientId)?.comorbidities || 'None' }}
                  </p>
                </div>
                <div>
                  <span class="block text-[10px] font-bold text-stone-500 uppercase">Symptoms</span>
                  <p class="font-bold text-slate-800 bg-stone-50 p-2.5 rounded-xl border border-stone-200 mt-1">
                    {{ getPatient(prescription.patientId)?.symptoms || 'None Reported' }}
                  </p>
                </div>
              </div>
            </div>
            <!-- Details Grid -->
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
              <!-- Allergies -->
              <div class="bg-red-50/50 border border-red-200 rounded-2xl p-5">
                <h4 class="text-xs font-bold text-red-700 uppercase tracking-wider mb-3 flex items-center space-x-1.5">
                  <AlertCircle :size="14" />
                  <span>Known Allergies (Dishes Blocked)</span>
                </h4>
                <div v-if="prescription.allergies && prescription.allergies.length > 0" class="flex flex-wrap gap-2">
                  <span 
                    v-for="allergy in prescription.allergies" 
                    :key="allergy" 
                    class="bg-red-100 text-red-800 px-3 py-1 rounded-full text-xs font-black border border-red-300 shadow-2xs"
                  >
                    🚫 {{ allergy }}
                  </span>
                </div>
                <p v-else class="text-xs text-gray-400 italic">No allergies specified.</p>
              </div>

              <!-- Restrictions -->
              <div class="bg-amber-50/50 border border-amber-200 rounded-2xl p-5">
                <h4 class="text-xs font-bold text-amber-800 uppercase tracking-wider mb-3 flex items-center space-x-1.5">
                  <AlertCircle :size="14" />
                  <span>Dietary Restrictions</span>
                </h4>
                <div v-if="prescription.restrictions && prescription.restrictions.length > 0" class="flex flex-wrap gap-2">
                  <span 
                    v-for="restriction in prescription.restrictions" 
                    :key="restriction" 
                    class="bg-amber-100 text-amber-900 px-3 py-1 rounded-full text-xs font-bold border border-amber-300"
                  >
                    ⚠️ {{ restriction }}
                  </span>
                </div>
                <p v-else class="text-xs text-gray-400 italic">No restrictions specified.</p>
              </div>
            </div>

            <!-- Medical Orders -->
            <div class="bg-white rounded-2xl p-5 border border-gray-200 shadow-2xs">
              <h4 class="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Physician's Medical Orders</h4>
              <ul
                v-if="prescription.medicalOrderItems && prescription.medicalOrderItems.length > 0"
                class="space-y-1.5 bg-gray-50 rounded-xl p-3 border border-gray-150 text-sm text-gray-800"
              >
                <li
                  v-for="(order, oIdx) in prescription.medicalOrderItems"
                  :key="`${prescription.id}-order-${oIdx}`"
                  class="flex items-start gap-2 leading-relaxed"
                >
                  <span class="w-1.5 h-1.5 rounded-full bg-[#3b8c66] mt-2 shrink-0"></span>
                  <span>
                    <strong class="font-semibold text-gray-900">{{ order.name }}</strong>
                    <span v-if="order.details" class="text-gray-700"> — {{ order.details }}</span>
                  </span>
                </li>
              </ul>
              <p v-else class="text-sm text-gray-800 leading-relaxed font-semibold italic bg-gray-50 rounded-xl p-3 border border-gray-150">
                {{ prescription.medicalOrders || 'Standard clinical diet order.' }}
              </p>
            </div>

            <!-- Feeding Instructions -->
            <div class="bg-white rounded-2xl p-5 border border-gray-200 shadow-2xs">
              <h4 class="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Feeding & Texture Instructions</h4>
              <p class="text-sm text-gray-800 leading-relaxed font-semibold italic bg-gray-50 rounded-xl p-3 border border-gray-150">
                {{ prescription.feedingInstructions || 'Standard meal textures and portion sizes.' }}
              </p>
            </div>

            <!-- Prescribed By & Date info -->
            <div class="pt-4 border-t border-gray-200 flex items-center justify-between text-xs text-gray-500">
              <div>
                <p class="mb-0.5 text-[11px] font-semibold text-gray-400 uppercase">Prescribing Physician</p>
                <p class="font-bold text-gray-900 text-sm">Dr. {{ prescription.doctorName || 'Santos' }}</p>
              </div>
              <div class="text-right">
                <p class="mb-0.5 text-[11px] font-semibold text-gray-400 uppercase">Date Prescribed</p>
                <p class="font-bold text-gray-900 text-sm">{{ formatDate(prescription.createdAt) }}</p>
              </div>
            </div>
          </div>
        </transition>
      </div>
    </div>

    <!-- Pagination Bar -->
    <div v-if="filteredPrescriptions.length > 0" class="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
      <TablePagination
        :current-page="currentPage"
        :per-page="perPage"
        :total-records="filteredPrescriptions.length"
        :total-pages="totalPages"
        :page-size-options="[5, 10, 15, 25, 50]"
        accent="emerald"
        select-id="dietitian-prescriptions-per-page"
        @update:current-page="currentPage = $event"
        @update:per-page="handlePerPageChange"
      />
    </div>

    <!-- Empty State -->
    <div v-if="filteredPrescriptions.length === 0" class="bg-white border border-gray-200 p-12 rounded-2xl text-center shadow-sm">
      <ClipboardList :size="48" class="mx-auto mb-4 text-gray-300" />
      <h3 class="text-lg font-bold text-gray-900 mb-1">No prescriptions found</h3>
      <p class="text-gray-500 text-sm mb-4">
        {{ dietTypeFilter !== 'all' ? `No active prescriptions match "${dietTypeFilter}".` : 'No prescriptions match your search query.' }}
      </p>
      <button 
        @click="resetFilters" 
        class="px-4 py-2 bg-[#3b8c66] hover:bg-[#2f7353] text-white text-xs font-bold rounded-xl transition-colors shadow-sm"
      >
        View All Prescriptions
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue';
import { useDataStore } from '@/stores/dataStore';
import { isNpoDietType } from '@/utils/conflictChecker';
import TablePagination from '@/components/common/TablePagination.vue';
import {
  Search,
  User,
  AlertCircle,
  ClipboardList,
  ChevronDown
} from 'lucide-vue-next';

const dataStore = useDataStore();

const searchQuery = ref('');
const dietTypeFilter = ref('all');
const expandedId = ref(null);

function getPatient(patientId) {
  return dataStore.patients.find(p => p.id === patientId);
}

// Complete master list of all hospital diet types
const standardDietTypes = [
  'Normal Diet (Regular Diet)',
  'DM (Diabetic Mellitus) Diet',
  'Light Diet',
  'Clear Liquid Diet',
  'Full Liquid Diet',
  'Pureed Diet',
  'Soft Diet (Mechanical Soft Diet)',
  'Bland Diet',
  'Renal Diet',
  'Low Salt/Low Fat',
  'Low Purine',
  'Carbohydrate-Controlled Diet',
  'High Protein Diet',
  'High Fiber Diet',
  'NPO (Nothing by Mouth)'
];

// Computed list that combines all standard diet types + any dynamic custom diets from database
const allDietTypes = computed(() => {
  const dynamicDiets = [];
  dataStore.prescriptions.forEach((p) => {
    if (p.dietType) {
      const parts = p.dietType.split(',').map((s) => s.trim()).filter(Boolean);
      parts.forEach((part) => {
        if (!standardDietTypes.includes(part) && !dynamicDiets.includes(part)) {
          dynamicDiets.push(part);
        }
      });
    }
  });
  return [...standardDietTypes, ...dynamicDiets];
});

// Robust matching function for diet types (handles full names, substrings, and standard synonyms)
function isDietMatch(patientDiet, filterValue) {
  if (!patientDiet || !filterValue) return false;
  if (filterValue === 'all') return true;

  const pLower = patientDiet.toLowerCase().trim();
  const fLower = filterValue.toLowerCase().trim();

  // 1. Direct equality
  if (pLower === fLower) return true;

  // 2. Substring matching (e.g. "Normal Diet (Regular Diet)" matches "Regular Diet" or "Normal Diet")
  if (pLower.includes(fLower) || fLower.includes(pLower)) return true;

  // 3. Synonym / alias matching for common clinical abbreviations
  // Diabetic / DM / Diabetes
  const isDiabeticFilter = fLower.includes('diabetic') || fLower.includes('dm') || fLower.includes('diabetes');
  const isDiabeticPatient = pLower.includes('diabetic') || pLower.includes('dm') || pLower.includes('diabetes');
  if (isDiabeticFilter && isDiabeticPatient) return true;

  // Normal / Regular
  const isRegularFilter = fLower.includes('regular') || fLower.includes('normal');
  const isRegularPatient = pLower.includes('regular') || pLower.includes('normal');
  if (isRegularFilter && isRegularPatient) return true;

  // Low Salt / Low Sodium
  const isSodiumFilter = fLower.includes('salt') || fLower.includes('sodium');
  const isSodiumPatient = pLower.includes('salt') || pLower.includes('sodium');
  if (isSodiumFilter && isSodiumPatient) return true;

  return false;
}

const activePrescriptionsCount = computed(() => {
  return dataStore.prescriptions.filter((p) => p.status === 'Active').length;
});

function getDietCount(diet) {
  return dataStore.prescriptions.filter(
    (p) => p.status === 'Active' && isDietMatch(p.dietType, diet)
  ).length;
}

const filteredPrescriptions = computed(() => {
  let prescriptions = dataStore.prescriptions.filter((p) => p.status === 'Active');

  // Filter by diet type
  if (dietTypeFilter.value !== 'all') {
    prescriptions = prescriptions.filter((p) => isDietMatch(p.dietType, dietTypeFilter.value));
  }

  // Filter by search query
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase().trim();
    prescriptions = prescriptions.filter((p) =>
      (p.patientName || '').toLowerCase().includes(query) ||
      String(p.patientId || '').toLowerCase().includes(query) ||
      (p.dietType || '').toLowerCase().includes(query) ||
      (p.doctorName || '').toLowerCase().includes(query)
    );
  }

  return prescriptions.sort((a, b) => {
    const timeA = a.updatedAt ? new Date(a.updatedAt).getTime() : (a.createdAt ? new Date(a.createdAt).getTime() : 0);
    const timeB = b.updatedAt ? new Date(b.updatedAt).getTime() : (b.createdAt ? new Date(b.createdAt).getTime() : 0);
    return timeB - timeA;
  });
});

const currentPage = ref(1);
const perPage = ref(10);
const totalPages = computed(() => Math.max(1, Math.ceil(filteredPrescriptions.value.length / perPage.value)));
const paginatedPrescriptions = computed(() => {
  const start = (currentPage.value - 1) * perPage.value;
  return filteredPrescriptions.value.slice(start, start + perPage.value);
});

function handlePerPageChange(nextSize) {
  perPage.value = nextSize;
  currentPage.value = 1;
}

watch([searchQuery, dietTypeFilter], () => {
  currentPage.value = 1;
});

watch(totalPages, (nextTotal) => {
  if (currentPage.value > nextTotal) currentPage.value = nextTotal;
});

function resetFilters() {
  dietTypeFilter.value = 'all';
  searchQuery.value = '';
}

function toggleExpand(id) {
  if (expandedId.value === id) {
    expandedId.value = null;
  } else {
    expandedId.value = id;
  }
}

function formatDate(dateString) {
  if (!dateString) return 'N/A';
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true
  });
}

function toTitleCase(str) {
  if (!str) return '';
  return str.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
}
</script>

<style scoped>
.slide-enter-active,
.slide-leave-active {
  transition: max-height 0.3s ease-out, opacity 0.3s ease-out;
  max-height: 1000px;
  overflow: hidden;
}
.slide-enter-from,
.slide-leave-to {
  max-height: 0;
  opacity: 0;
}
</style>
