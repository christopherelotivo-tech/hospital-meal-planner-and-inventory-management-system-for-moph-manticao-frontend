<template>
  <div class="space-y-5">
    <!-- Guided 3-Step Workflow Stepper Header -->
    <div class="bg-white rounded-2xl border border-gray-200/90 shadow-sm p-4 flex flex-col xl:flex-row xl:items-center justify-between gap-3.5">
      
      <!-- Left: Title, Icon & Description -->
      <div class="flex items-center space-x-3.5 min-w-0 flex-1">
        <div class="w-12 h-12 rounded-xl bg-[#3b8c66] text-white flex items-center justify-center shadow-sm shrink-0">
          <component :is="currentIcon" :size="24" />
        </div>
        <div class="min-w-0">
          <div class="flex flex-wrap items-center gap-x-2.5 gap-y-0.5">
            <h1 class="text-xl font-bold text-gray-900 tracking-tight">
              {{ currentTitle }}
            </h1>
            <span class="inline-flex items-center text-xs font-semibold text-[#2f7353] whitespace-nowrap">
              <span class="w-2 h-2 rounded-full bg-[#3b8c66] mr-1.5 shrink-0"></span>
              Step {{ currentStepNumber }} of 3
            </span>
          </div>
          <p class="text-xs text-gray-500 mt-0.5 leading-snug">
            {{ currentDesc }}
          </p>
        </div>
      </div>

      <!-- Right: Step-by-Step Stepper Navigation (Fixed, non-scrollable) -->
      <div class="flex items-center justify-between xl:justify-start p-1.5 bg-gray-100/90 rounded-2xl border border-gray-200/80 shadow-inner w-full xl:w-auto shrink-0 overflow-hidden gap-0.5 sm:gap-1 select-none">
        
        <!-- Step 1: Individual Assignment -->
        <button
          type="button"
          @click="handleTabClick('assignment')"
          class="flex-1 xl:flex-initial flex items-center justify-center xl:justify-start gap-2 px-2.5 xl:px-3 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer"
          :class="activeTab === 'assignment' 
            ? 'bg-white text-[#2f7353] shadow-sm ring-1 ring-black/5' 
            : 'text-gray-600 hover:text-gray-900 hover:bg-white/60'"
        >
          <div 
            class="w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-black shrink-0 transition-colors"
            :class="activeTab === 'assignment' ? 'bg-[#3b8c66] text-white shadow-xs' : 'bg-gray-200 text-gray-600'"
          >
            1
          </div>
          <div class="text-left">
            <div class="leading-tight">Individual Assignment</div>
            <div class="text-[10px] font-normal" :class="activeTab === 'assignment' ? 'text-[#3b8c66]' : 'text-gray-400'">
              {{ individualAssignedCount }}/{{ activePatientsCount }} Assigned
            </div>
          </div>
        </button>

        <!-- Divider Chevron -->
        <ChevronRight :size="14" class="text-gray-300 shrink-0" />

        <!-- Step 2: Bulk Production (Locked until 'Proceed to Bulk Production' is pressed) -->
        <button
          type="button"
          :disabled="!isProductionUnlocked"
          @click="handleTabClick('production')"
          class="flex-1 xl:flex-initial flex items-center justify-center xl:justify-start gap-2 px-2.5 xl:px-3 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all"
          :class="[
            !isProductionUnlocked
              ? 'opacity-40 cursor-not-allowed select-none text-gray-400'
              : (activeTab === 'production' 
                  ? 'bg-white text-[#2f7353] shadow-sm ring-1 ring-black/5 cursor-pointer' 
                  : 'text-gray-600 hover:text-gray-900 hover:bg-white/60 cursor-pointer')
          ]"
          :title="!isProductionUnlocked ? 'Locked: Click \'Proceed to Bulk Production\' in Step 1 to continue' : 'Step 2: Bulk Production'"
        >
          <div 
            class="w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-black shrink-0 transition-colors"
            :class="[
              activeTab === 'production' 
                ? 'bg-[#3b8c66] text-white shadow-xs' 
                : (!isProductionUnlocked ? 'bg-gray-200 text-gray-400' : 'bg-gray-200 text-gray-600')
            ]"
          >
            <Lock v-if="!isProductionUnlocked" :size="11" />
            <span v-else>2</span>
          </div>
          <div class="text-left">
            <div class="leading-tight flex items-center gap-1.5">
              <span>Bulk Production</span>
              <Lock v-if="!isProductionUnlocked" :size="10" class="text-gray-400 inline" />
            </div>
            <div class="text-[10px] font-normal" :class="activeTab === 'production' ? 'text-[#3b8c66]' : 'text-gray-400'">
              <span v-if="!isProductionUnlocked">Locked (Click Proceed)</span>
              <span v-else>{{ dietGroupsCount }} Diet Groups</span>
            </div>
          </div>
        </button>

        <!-- Divider Chevron -->
        <ChevronRight :size="14" class="text-gray-300 shrink-0" />

        <!-- Step 3: Meal Review (Locked until Bulk Production is dispatched) -->
        <button
          type="button"
          :disabled="!isReviewUnlocked"
          @click="handleTabClick('review')"
          class="flex-1 xl:flex-initial flex items-center justify-center xl:justify-start gap-2 px-2.5 xl:px-3 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all"
          :class="[
            !isReviewUnlocked
              ? 'opacity-40 cursor-not-allowed select-none text-gray-400'
              : (activeTab === 'review' 
                  ? 'bg-white text-[#2f7353] shadow-sm ring-1 ring-black/5 cursor-pointer' 
                  : 'text-gray-600 hover:text-gray-900 hover:bg-white/60 cursor-pointer')
          ]"
          :title="!isReviewUnlocked ? 'Locked: Dispatch Bulk Production in Step 2 to continue' : 'Step 3: Meal Review'"
        >
          <div 
            class="w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-black shrink-0 transition-colors"
            :class="[
              activeTab === 'review' 
                ? 'bg-[#3b8c66] text-white shadow-xs' 
                : (!isReviewUnlocked ? 'bg-gray-200 text-gray-400' : 'bg-gray-200 text-gray-600')
            ]"
          >
            <Lock v-if="!isReviewUnlocked" :size="11" />
            <span v-else>3</span>
          </div>
          <div class="text-left">
            <div class="leading-tight flex items-center gap-1.5">
              <span>Meal Review</span>
              <Lock v-if="!isReviewUnlocked" :size="10" class="text-gray-400 inline" />
            </div>
            <div class="text-[10px] font-normal" :class="activeTab === 'review' ? 'text-[#3b8c66]' : 'text-gray-400'">
              <span v-if="!isReviewUnlocked">Locked</span>
              <span v-else>{{ reviewBadgeText }} Ready</span>
            </div>
          </div>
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
        @go-to-bulk="unlockBulkAndProceed"
        @go-to-review="unlockReviewAndProceed"
      />
      <DailyProduction 
        v-else-if="activeTab === 'production'" 
        key="production"
        :hide-header="true"
        @go-to-assignment="handleTabClick('assignment')"
        @go-to-review="unlockReviewAndProceed"
      />
      <MealReviewScreen
        v-else-if="activeTab === 'review'"
        key="review"
        :hide-header="true"
        @go-to-assignment="handleTabClick('assignment')"
        @go-to-production="handleTabClick('production')"
      />
    </keep-alive>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue';
import { useDataStore, getLocalDateStr } from '@/stores/dataStore';
import { isNpoPrescription } from '@/utils/conflictChecker';
import { Utensils, UtensilsCrossed, ClipboardCheck, ChevronRight, Lock } from 'lucide-vue-next';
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

// Step Unlocking State: Guided progressive workflow
// Step 2 & 3 are locked until the user advances through the workflow buttons
const isProductionUnlocked = ref(false);
const isReviewUnlocked = ref(false);

// If existing bulk meals exist in the database for today, allow direct review access
const hasBulkMealsToday = computed(() => {
  const today = getLocalDateStr();
  return dataStore.mealAssignments.some(
    m => m.date === today && (m.assignmentType === 'bulk' || m.assignment_type === 'bulk')
  );
});

watch(hasBulkMealsToday, (has) => {
  if (has) {
    isProductionUnlocked.value = true;
    isReviewUnlocked.value = true;
  }
}, { immediate: true });

// Prop override if explicit initial tab provided
if (props.initialTab === 'production') {
  isProductionUnlocked.value = true;
} else if (props.initialTab === 'review') {
  isProductionUnlocked.value = true;
  isReviewUnlocked.value = true;
}

// Tab state
const activeTab = ref(
  ['production', 'review'].includes(props.initialTab) ? props.initialTab : 'assignment'
);

function setTab(tab) {
  activeTab.value = tab;
}

function handleTabClick(tab) {
  if (tab === 'production' && !isProductionUnlocked.value) {
    return; // Strictly disabled until user presses "Proceed to Bulk Production" in Step 1
  }
  if (tab === 'review' && !isReviewUnlocked.value) {
    return; // Strictly disabled until Bulk Production is dispatched
  }
  activeTab.value = tab;
}

function unlockBulkAndProceed() {
  isProductionUnlocked.value = true;
  activeTab.value = 'production';
}

function unlockReviewAndProceed() {
  isProductionUnlocked.value = true;
  isReviewUnlocked.value = true;
  activeTab.value = 'review';
}

const currentStepNumber = computed(() => {
  if (activeTab.value === 'review') return 3;
  if (activeTab.value === 'production') return 2;
  return 1;
});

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
const npoPatientIds = computed(() => {
  const ids = new Set();
  for (const rx of dataStore.prescriptions || []) {
    if (isNpoPrescription(rx)) {
      ids.add(String(rx.patientId));
    }
  }
  return ids;
});

const activePatientsCount = computed(() => {
  return dataStore.patients.filter(
    (p) => p.status !== 'Discharged' && p.admissionType !== 'Outpatient' && !npoPatientIds.value.has(String(p.id))
  ).length;
});

const individualAssignedCount = computed(() => {
  const today = getLocalDateStr();
  const activePatientIds = new Set(
    dataStore.patients
      .filter((p) => p.status !== 'Discharged' && p.admissionType !== 'Outpatient' && !npoPatientIds.value.has(String(p.id)))
      .map((p) => p.id)
  );
  return dataStore.mealAssignments.filter(
    (m) => m.date === today && activePatientIds.has(m.patientId) && 
    (m.assignmentType === 'individual' || m.assignment_type === 'individual')
  ).length;
});

const dietGroupsCount = computed(() => {
  const activePatientIds = new Set(
    dataStore.patients
      .filter((p) => p.status !== 'Discharged' && p.admissionType !== 'Outpatient' && !npoPatientIds.value.has(String(p.id)))
      .map((p) => p.id)
  );

  const distinctDiets = new Set();
  dataStore.prescriptions.forEach((rx) => {
    if (rx.status === 'Active' && !isNpoPrescription(rx) && activePatientIds.has(rx.patientId) && rx.dietType) {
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
