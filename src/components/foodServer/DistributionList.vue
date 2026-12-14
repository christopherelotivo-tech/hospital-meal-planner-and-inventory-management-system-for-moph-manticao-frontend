<template>
  <div class="space-y-6 w-full max-w-full overflow-x-hidden pb-8">
    
    <!-- Zone 1: Top Context Header -->
    <div class="w-full rounded-2xl shadow-sm px-6 py-8 flex justify-between items-center text-white mb-6 bg-gradient-to-r from-violet-600 to-fuchsia-500">
      <div>
        <h2 class="text-2xl font-semibold tracking-tight">Tray Dispatch & Delivery</h2>
        <p class="text-violet-100 text-sm mt-1">Current Run: {{ selectedTab.charAt(0).toUpperCase() + selectedTab.slice(1) }}</p>
      </div>
      <div class="text-right hidden sm:block">
        <p class="text-xs uppercase tracking-wider text-violet-100 font-semibold">{{ currentDate }}</p>
        <p class="text-2xl font-bold font-mono tracking-tight mt-1 text-white flex items-center justify-end space-x-2">
          <Clock :size="20" class="text-violet-100" />
          <span>{{ currentTime }}</span>
        </p>
      </div>
    </div>

    <!-- Zone 2: KPI & Census Metric Cards -->
    <div class="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
      
      <!-- Card 1: Tray Delivery Tracker -->
      <div class="bg-violet-50/35 rounded-xl shadow-sm border border-violet-200/70 p-5 flex flex-col justify-center">
        <p class="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-2">Tray Delivery Tracker ({{ selectedTab.charAt(0).toUpperCase() + selectedTab.slice(1) }})</p>
        <h3 class="text-2xl font-bold text-slate-800 mb-3">Served: {{ servedCount }} / {{ totalMeals }} Meals ({{ completionPercentage }}%)</h3>
        <div class="w-full bg-white/80 h-2 rounded-full overflow-hidden border border-violet-100">
          <div class="bg-violet-500 h-full rounded-full transition-all duration-500" :style="`width: ${completionPercentage}%`"></div>
        </div>
      </div>

      <!-- Card 2: Pending Distribution -->
      <div class="bg-violet-50/35 rounded-xl shadow-sm border border-violet-200/70 p-5 flex flex-col justify-center">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-2">Pending Distribution ({{ selectedTab.charAt(0).toUpperCase() + selectedTab.slice(1) }})</p>
            <h3 class="text-3xl font-bold text-slate-800">{{ currentPendingCount > 0 ? currentPendingCount : 0 }}</h3>
          </div>
          <div class="w-12 h-12 rounded-full bg-white/90 border border-violet-100 flex items-center justify-center text-violet-600">
            <Utensils :size="24" />
          </div>
        </div>
      </div>

    </div>



    <!-- Zone 4: Primary Content Grid Workspace -->
    <div class="mt-6 bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden flex flex-col">
      <div class="bg-slate-50 border-b border-slate-100 p-5">
        <h3 class="font-bold text-slate-800 text-lg flex items-center">
          <ClipboardList class="mr-2 text-violet-500" :size="20" />
          Distribution Checklist
        </h3>
      </div>
      
      <!-- Tabs -->
      <div class="flex border-b border-slate-200 bg-white">
        <button
          @click="selectedTab = 'breakfast'"
          :class="['flex-1 py-4 text-center font-semibold text-sm transition-colors border-b-2',
            selectedTab === 'breakfast' ? 'border-violet-600 text-violet-700 bg-violet-50/50' : 'border-transparent text-slate-500 hover:text-slate-700 hover:bg-slate-50']">
          Breakfast <span class="ml-1 bg-slate-100 text-slate-600 rounded-full px-2 py-0.5 text-xs">{{ counts.breakfast }}</span>
        </button>
        <button
          @click="selectedTab = 'lunch'"
          :class="['flex-1 py-4 text-center font-semibold text-sm transition-colors border-b-2',
            selectedTab === 'lunch' ? 'border-violet-600 text-violet-700 bg-violet-50/50' : 'border-transparent text-slate-500 hover:text-slate-700 hover:bg-slate-50']">
          Lunch <span class="ml-1 bg-slate-100 text-slate-600 rounded-full px-2 py-0.5 text-xs">{{ counts.lunch }}</span>
        </button>
        <button
          @click="selectedTab = 'dinner'"
          :class="['flex-1 py-4 text-center font-semibold text-sm transition-colors border-b-2',
            selectedTab === 'dinner' ? 'border-violet-600 text-violet-700 bg-violet-50/50' : 'border-transparent text-slate-500 hover:text-slate-700 hover:bg-slate-50']">
          Dinner <span class="ml-1 bg-slate-100 text-slate-600 rounded-full px-2 py-0.5 text-xs">{{ counts.dinner }}</span>
        </button>
      </div>

      <!-- Checklist Content -->
      <div class="p-5 space-y-4 bg-slate-50/50 min-h-[300px]">
        <div
          v-if="isSelectedShiftWaitingForKitchen"
          class="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start space-x-3"
        >
          <AlertCircle :size="19" class="text-amber-500 shrink-0 mt-0.5" />
          <div>
            <h4 class="text-sm font-bold text-amber-800">Waiting for Kitchen Production</h4>
            <p class="text-xs text-amber-700 mt-0.5">
              Kitchen Staff has not completed <span class="font-semibold capitalize">{{ selectedTab }}</span> production yet. Trays cannot be marked as served until Kitchen marks production complete.
            </p>
          </div>
        </div>

        <div v-for="item in currentList" :key="item.id" :class="['rounded-xl p-5 shadow-sm border',
          item.status === 'served' ? 'bg-green-50 border-green-200' : 'bg-white border-slate-200 transition-colors']">
          
          <div class="flex items-start justify-between">
            <div class="flex items-start space-x-4">
              <div :class="['w-8 h-8 rounded-full border-2 flex items-center justify-center shrink-0 mt-0.5',
                item.status === 'served' ? 'bg-green-500 border-green-500 text-white' : 'border-slate-300 text-transparent']">
                <CheckCircle :size="18" />
              </div>
              <div>
                <h4 :class="['text-lg font-bold', item.status === 'served' ? 'text-green-800' : 'text-slate-800']">{{ item.ward }}</h4>
                <p class="text-sm font-medium text-slate-600">{{ item.name }}</p>
                <div class="mt-2 flex flex-wrap gap-2">
                  <span class="inline-block px-2.5 py-1 bg-violet-100 text-violet-800 rounded text-xs font-bold">{{ item.diet }}</span>
                  <span v-if="item.allergy" class="px-2.5 py-1 bg-red-100 text-red-800 rounded text-xs font-bold flex items-center">
                    <AlertCircle :size="12" class="mr-1" />
                    ALLERGY: {{ item.allergy.toUpperCase() }}
                  </span>
                </div>
              </div>
            </div>
            
            <div class="text-right shrink-0 ml-3">
              <span v-if="item.status === 'served'" class="text-xs font-bold text-green-700 bg-green-200 px-2.5 py-1 rounded uppercase">Delivered</span>
              <span v-else-if="item.status === 'ready'" class="text-xs font-bold text-teal-700 bg-teal-100 border border-teal-200 px-2.5 py-1 rounded uppercase">Ready to Serve</span>
              <span v-else class="text-xs font-bold text-amber-700 bg-amber-100 border border-amber-200 px-2.5 py-1 rounded uppercase">Waiting for Kitchen</span>
            </div>
          </div>
        </div>
        
        <div v-if="currentList.length === 0" class="text-center py-10 text-slate-400">
          No meals to distribute for this shift.
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';
import { useDataStore, getLocalDateStr } from '@/stores/dataStore';
import { Utensils, CheckCircle, X, ClipboardList, Camera, AlertCircle, Clock } from 'lucide-vue-next';
import { useRealtimeClock } from '@/composables/useRealtimeClock';

const dataStore = useDataStore();
const { currentDate, currentTime, greeting } = useRealtimeClock();
const selectedTab = ref('breakfast');

const todayStr = getLocalDateStr();
const activePatients = computed(() => dataStore.patients.filter(p => p.status === 'Active' && p.admissionType !== 'Outpatient'));

const meals = {
  breakfast: computed(() => {
    return activePatients.value.map(p => {
      const rx = dataStore.prescriptions.find(r => r.patientId === p.id && r.status === 'Active');
      const assignment = dataStore.mealAssignments.find(a => a.patientId === p.id && a.date === todayStr);
      if (!assignment || assignment.status === 'pending' || assignment.status === 'cancelled' || assignment.breakfastStatus === 'cancelled' || !assignment.breakfast || assignment.breakfast === 'None Assigned') return null;
      return {
        id: p.id,
        assignmentId: assignment.id,
        ward: p.ward || 'Unassigned',
        name: p.name,
        diet: assignment.breakfast,
        allergy: p.allergies || (rx?.allergies && rx.allergies.length > 0 ? rx.allergies.join(', ') : ''),
        status: assignment.breakfastStatus || 'pending'
      };
    }).filter(Boolean);
  }),
  lunch: computed(() => {
    return activePatients.value.map(p => {
      const rx = dataStore.prescriptions.find(r => r.patientId === p.id && r.status === 'Active');
      const assignment = dataStore.mealAssignments.find(a => a.patientId === p.id && a.date === todayStr);
      if (!assignment || assignment.status === 'pending' || assignment.status === 'cancelled' || assignment.lunchStatus === 'cancelled' || !assignment.lunch || assignment.lunch === 'None Assigned') return null;
      return {
        id: p.id,
        assignmentId: assignment.id,
        ward: p.ward || 'Unassigned',
        name: p.name,
        diet: assignment.lunch,
        allergy: p.allergies || (rx?.allergies && rx.allergies.length > 0 ? rx.allergies.join(', ') : ''),
        status: assignment.lunchStatus || 'pending'
      };
    }).filter(Boolean);
  }),
  dinner: computed(() => {
    return activePatients.value.map(p => {
      const rx = dataStore.prescriptions.find(r => r.patientId === p.id && r.status === 'Active');
      const assignment = dataStore.mealAssignments.find(a => a.patientId === p.id && a.date === todayStr);
      if (!assignment || assignment.status === 'pending' || assignment.status === 'cancelled' || assignment.dinnerStatus === 'cancelled' || !assignment.dinner || assignment.dinner === 'None Assigned') return null;
      return {
        id: p.id,
        assignmentId: assignment.id,
        ward: p.ward || 'Unassigned',
        name: p.name,
        diet: assignment.dinner,
        allergy: p.allergies || (rx?.allergies && rx.allergies.length > 0 ? rx.allergies.join(', ') : ''),
        status: assignment.dinnerStatus || 'pending'
      };
    }).filter(Boolean);
  })
};

const counts = computed(() => ({
  breakfast: meals.breakfast.value.length,
  lunch: meals.lunch.value.length,
  dinner: meals.dinner.value.length
}));

const currentList = computed(() => {
  const key = selectedTab.value;
  return [...meals[key].value].sort((a, b) => {
    const timeA = a.updatedAt ? new Date(a.updatedAt).getTime() : 0;
    const timeB = b.updatedAt ? new Date(b.updatedAt).getTime() : 0;
    return timeB - timeA;
  });
});

const totalMeals = computed(() => currentList.value.length);
const servedCount = computed(() => currentList.value.filter(item => item.status === 'served').length);
const isSelectedShiftWaitingForKitchen = computed(() =>
  currentList.value.length > 0 &&
  !currentList.value.some(item => item.status === 'ready' || item.status === 'served')
);

const completionPercentage = computed(() => {
  if (totalMeals.value === 0) return 0;
  return Math.round((servedCount.value / totalMeals.value) * 100);
});

const currentPendingCount = computed(() => totalMeals.value - servedCount.value);


</script>
