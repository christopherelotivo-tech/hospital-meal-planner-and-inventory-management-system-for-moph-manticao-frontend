<template>
  <div class="space-y-5">
    <!-- Unified Hub Navigation Bar / Segmented Switch -->
    <div class="bg-white rounded-2xl border border-gray-200/90 shadow-sm p-3.5 sm:p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
      
      <!-- Left: Title, Icon & Description -->
      <div class="flex items-center space-x-3.5">
        <div class="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-600 to-green-600 text-white flex items-center justify-center shadow-md shadow-emerald-600/20 shrink-0">
          <component :is="currentIcon" :size="24" />
        </div>
        <div>
          <div class="flex items-center space-x-2">
            <h1 class="text-xl font-bold text-gray-900 tracking-tight">
              {{ currentTitle }}
            </h1>
            <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200/80">
              Unified Workspace
            </span>
          </div>
          <p class="text-xs text-gray-500 mt-0.5">
            {{ currentDesc }}
          </p>
        </div>
      </div>

      <!-- Right: Modern Segmented Tab Switch (3-Tabs) -->
      <div class="inline-flex p-1 bg-gray-100 rounded-xl border border-gray-200/80 shadow-inner self-stretch md:self-auto shrink-0">
        <!-- Tab 1: Individual Assignment -->
        <button
          type="button"
          @click="setTab('assignment')"
          class="flex-1 md:flex-initial px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center space-x-2 transition-all duration-200 whitespace-nowrap"
          :class="activeTab === 'assignment' 
            ? 'bg-white text-emerald-800 shadow-sm ring-1 ring-black/5' 
            : 'text-gray-500 hover:text-gray-800 hover:bg-white/40'"
        >
          <Utensils :size="16" class="shrink-0" :class="activeTab === 'assignment' ? 'text-emerald-600' : 'text-gray-400'" />
          <span>Individual Assignment</span>
          <span 
            class="ml-1.5 px-2 py-0.5 text-[11px] font-bold rounded-full transition-colors"
            :class="activeTab === 'assignment' ? 'bg-emerald-100 text-emerald-800' : 'bg-gray-200 text-gray-600'"
          >
            {{ activePatientsCount }}
          </span>
        </button>

        <!-- Tab 2: Bulk Production -->
        <button
          type="button"
          @click="setTab('production')"
          class="flex-1 md:flex-initial px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center space-x-2 transition-all duration-200 whitespace-nowrap"
          :class="activeTab === 'production' 
            ? 'bg-white text-emerald-800 shadow-sm ring-1 ring-black/5' 
            : 'text-gray-500 hover:text-gray-800 hover:bg-white/40'"
        >
          <UtensilsCrossed :size="16" class="shrink-0" :class="activeTab === 'production' ? 'text-emerald-600' : 'text-gray-400'" />
          <span>Bulk Production</span>
          <span 
            class="ml-1.5 px-2 py-0.5 text-[11px] font-bold rounded-full transition-colors"
            :class="activeTab === 'production' ? 'bg-emerald-100 text-emerald-800' : 'bg-gray-200 text-gray-600'"
          >
            {{ dietGroupsCount }} Groups
          </span>
        </button>

        <!-- Tab 3: Meal Review -->
        <button
          type="button"
          @click="setTab('review')"
          class="flex-1 md:flex-initial px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center space-x-2 transition-all duration-200 whitespace-nowrap"
          :class="activeTab === 'review' 
            ? 'bg-white text-indigo-800 shadow-sm ring-1 ring-black/5' 
            : 'text-gray-500 hover:text-gray-800 hover:bg-white/40'"
        >
          <ClipboardCheck :size="16" class="shrink-0" :class="activeTab === 'review' ? 'text-indigo-600' : 'text-gray-400'" />
          <span>Meal Review</span>
          <span 
            class="ml-1.5 px-2 py-0.5 text-[11px] font-bold rounded-full transition-colors"
            :class="activeTab === 'review' ? 'bg-indigo-100 text-indigo-800' : 'bg-gray-200 text-gray-600'"
          >
            {{ reviewBadgeText }}
          </span>
        </button>
      </div>

    </div>

    <!-- Screen Content Container with KeepAlive for State Persistence -->
    <keep-alive>
      <MealAssignmentScreen 
        v-if="activeTab === 'assignment'" 
        key="assignment"
        :highlight-patient-id="props.highlightPatientId" 
        :hide-header="true"
        @go-to-review="setTab('review')"
      />
      <DailyProduction 
        v-else-if="activeTab === 'production'" 
        key="production"
        :hide-header="true"
        @go-to-review="setTab('review')"
      />
      <MealReviewScreen
        v-else-if="activeTab === 'review'"
        key="review"
        :hide-header="true"
      />
    </keep-alive>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue';
import { useDataStore, getLocalDateStr } from '@/stores/dataStore';
import { Utensils, UtensilsCrossed, ClipboardCheck } from 'lucide-vue-next';
import MealAssignmentScreen from '@/components/dietitian/MealAssignmentScreen.vue';
import DailyProduction from '@/components/dietitian/DailyProduction.vue';
import MealReviewScreen from '@/components/dietitian/MealReviewScreen.vue';

const props = defineProps({
  highlightPatientId: {
    type: [String, Number],
    default: null
  },
  initialTab: {
    type: String,
    default: 'assignment'
  }
});

const dataStore = useDataStore();

// Tab state
const activeTab = ref(
  ['production', 'review'].includes(props.initialTab) ? props.initialTab : 'assignment'
);

function setTab(tab) {
  activeTab.value = tab;
}

const currentIcon = computed(() => {
  if (activeTab.value === 'review') return ClipboardCheck;
  if (activeTab.value === 'production') return UtensilsCrossed;
  return Utensils;
});

const currentTitle = computed(() => {
  if (activeTab.value === 'review') return 'Meal Review & Clinical Audit';
  if (activeTab.value === 'production') return 'Bulk Production & Kitchen Dispatch';
  return 'Individual Meal Assignment';
});

const currentDesc = computed(() => {
  if (activeTab.value === 'review') {
    return 'Double-check all assigned patient meals at once for mistakes, allergen conflicts, and missing trays before finalizing';
  }
  if (activeTab.value === 'production') {
    return 'Batch-group active patients by prescribed diet and generate bulk meal assignments for review';
  }
  return 'Assign customized daily meals per patient tray based on physician diet orders';
});

// Automatically switch to assignment tab if a specific patient is targeted
watch(
  () => props.highlightPatientId,
  (newId) => {
    if (newId) {
      activeTab.value = 'assignment';
    }
  },
  { immediate: true }
);

// Watch for initialTab prop changes
watch(
  () => props.initialTab,
  (newTab) => {
    if (newTab && ['assignment', 'production', 'review'].includes(newTab)) {
      activeTab.value = newTab;
    }
  }
);

// Real-time badge counters
const activePatientsCount = computed(() => {
  return dataStore.patients.filter((p) => p.status !== 'Discharged').length;
});

const dietGroupsCount = computed(() => {
  const activePatientIds = new Set(
    dataStore.patients.filter((p) => p.status !== 'Discharged').map((p) => p.id)
  );

  const distinctDiets = new Set();
  dataStore.prescriptions.forEach((rx) => {
    if (rx.status === 'Active' && activePatientIds.has(rx.patientId) && rx.dietType) {
      distinctDiets.add(rx.dietType);
    }
  });

  return distinctDiets.size || 0;
});

const reviewBadgeText = computed(() => {
  const today = getLocalDateStr();
  const activePatientIds = new Set(
    dataStore.patients.filter((p) => p.status !== 'Discharged').map((p) => p.id)
  );

  const todayAssignments = dataStore.mealAssignments.filter(
    (m) => m.date === today && activePatientIds.has(m.patientId)
  );

  const fullyAssigned = todayAssignments.filter(
    (m) => (m.breakfastProtein || m.breakfastCarb) &&
           (m.lunchProtein || m.lunchCarb) &&
           (m.dinnerProtein || m.dinnerCarb)
  ).length;

  return `${fullyAssigned}/${activePatientsCount.value || 0}`;
});
</script>
