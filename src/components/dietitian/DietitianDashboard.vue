<template>
  <div class="space-y-6 w-full max-w-full overflow-x-hidden pb-8">
    <!-- Zone 1: Top Context Header -->
    <div class="w-full rounded-2xl shadow-sm px-6 py-8 flex justify-between items-center text-white mb-6" style="background: linear-gradient(135deg, #3b8c66 0%, #86c78d 100%);">
      <div>
        <h2 class="text-2xl font-semibold tracking-tight">{{ greeting }}, Dietitian {{ authStore.currentUser?.name ? authStore.currentUser.name : '' }}!</h2>
        <p class="text-sm mt-1" style="color: rgba(255,255,255,0.92);">Menu Cycle: Week 2</p>
      </div>
      <div class="text-right hidden sm:block">
        <p class="text-xs uppercase tracking-wider font-semibold" style="color: rgba(255,255,255,0.9);">{{ currentDate }}</p>
        <p class="text-2xl font-bold font-mono tracking-tight mt-1 text-white flex items-center justify-end space-x-2">
          <Clock :size="20" style="color: rgba(255,255,255,0.9);" />
          <span>{{ currentTime }}</span>
        </p>
      </div>
    </div>

    <!-- Zone 2: KPI Cards -->
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
      <div class="bg-[#f3faf5] rounded-xl shadow-sm border border-[#cfe8d7] p-5 flex flex-col justify-center">
        <p class="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-2">Active Meal Census</p>
        <h3 class="text-3xl font-bold text-slate-800 mb-2">{{ activePatients }} <span class="text-lg text-slate-500 font-medium">Active Meals</span></h3>
        <div class="bg-white/90 border border-[#cfe8d7] text-[#2c6b4d] rounded-md px-2 py-1 text-xs font-bold self-start mt-auto">
          Daily Budget Pool: &#8369;{{ (activePatients * budgetLimit).toLocaleString() }}
        </div>
      </div>
      <div class="bg-[#f3faf5] rounded-xl shadow-sm border border-[#cfe8d7] p-5 flex flex-col justify-center">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-2">Active Prescriptions</p>
            <h3 class="text-3xl font-bold text-slate-800">{{ activePrescriptions }}</h3>
          </div>
          <div class="w-12 h-12 rounded-full bg-white/90 border border-[#d9eee0] flex items-center justify-center text-[#3b8c66]">
            <ClipboardList :size="24" />
          </div>
        </div>
      </div>
      <div class="bg-[#f3faf5] rounded-xl shadow-sm border border-[#cfe8d7] p-5 flex flex-col justify-center">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-2">Today's Meal Plans</p>
            <h3 class="text-3xl font-bold text-slate-800">{{ todayMealPlans }}</h3>
          </div>
          <div class="w-12 h-12 rounded-full bg-white/90 border border-[#d9eee0] flex items-center justify-center text-[#3b8c66]">
            <CalendarDays :size="24" />
          </div>
        </div>
      </div>
      <div class="bg-[#f3faf5] rounded-xl shadow-sm border border-[#cfe8d7] p-5 flex flex-col justify-center">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-2">Special Meal</p>
            <h3 class="text-3xl font-bold text-slate-800">{{ specialMealCount }}</h3>
            <p class="text-xs text-[#3b8c66] font-semibold mt-1">individually assigned today</p>
          </div>
          <div class="w-12 h-12 rounded-full bg-white/90 border border-[#d9eee0] flex items-center justify-center text-[#3b8c66]">
            <Utensils :size="24" />
          </div>
        </div>
      </div>
    </div>

    <!-- Zone 3: Quick Actions -->
    <div class="flex flex-wrap gap-4 mt-6">
      <button @click="$emit('navigate', 'prescriptions')" class="px-5 py-2.5 rounded-lg text-white font-medium shadow-sm hover:shadow-md transition-all active:scale-95 bg-[#3b8c66] hover:bg-[#2f7353] flex items-center space-x-2">
        <ClipboardList :size="18" /><span>View Prescriptions</span>
      </button>
      <button @click="$emit('navigate', 'meals')" class="px-5 py-2.5 rounded-lg font-medium shadow-sm hover:shadow-md transition-all active:scale-95 bg-white border border-[#3b8c66] text-[#2f7353] hover:bg-[#f3faf5] flex items-center space-x-2">
        <Utensils :size="18" /><span>Assign Meals</span>
      </button>
      <button @click="$emit('navigate', 'history')" class="px-5 py-2.5 rounded-lg font-medium shadow-sm hover:shadow-md transition-all active:scale-95 bg-white border border-[#3b8c66] text-[#2f7353] hover:bg-[#f3faf5] flex items-center space-x-2">
        <History :size="18" /><span>Service History</span>
      </button>
    </div>

    <!-- Zone 4: Special Meal Panel (Individually Assigned Today - View Only) -->
    <div v-if="specialMealPatients.length > 0" class="mt-6 bg-white rounded-xl shadow-sm border border-[#cfe8d7] overflow-hidden">
      <div class="p-5 border-b border-[#e2f2e7] flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#f3faf5]">
        <div class="flex items-center space-x-3">
          <div class="w-9 h-9 rounded-xl bg-[#3b8c66] text-white flex items-center justify-center shadow-sm shrink-0">
            <Utensils :size="17" />
          </div>
          <div>
            <h3 class="font-bold text-slate-800 text-base">Special Meal &mdash; Individually Assigned Today</h3>
            <p class="text-xs text-[#3b8c66] mt-0.5">Patients who have been assigned individual meals today based on their prescribed diet.</p>
          </div>
        </div>
        <span class="shrink-0 inline-flex items-center text-xs font-semibold text-[#2c6b4d]">
          <span class="w-2 h-2 rounded-full bg-[#3b8c66] mr-1.5"></span>
          View Only
        </span>
      </div>
      <div class="overflow-x-auto">
        <table class="w-full text-left border-collapse">
          <thead>
            <tr class="bg-white border-b border-emerald-100 text-xs text-slate-500">
              <th class="py-3 px-5 font-semibold">Patient</th>
              <th class="py-3 px-5 font-semibold">Ward / Room</th>
              <th class="py-3 px-5 font-semibold">Prescribed Diet</th>
              <th class="py-3 px-5 font-semibold">Breakfast</th>
              <th class="py-3 px-5 font-semibold">Lunch</th>
              <th class="py-3 px-5 font-semibold">Dinner</th>
              <th class="py-3 px-5 font-semibold text-right">Status</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="item in specialMealPatients"
              :key="item.patient.id"
              class="border-b border-slate-50 hover:bg-emerald-50/30 transition-colors"
            >
              <td class="py-3.5 px-5">
                <p class="text-sm font-bold text-slate-800">{{ item.patient.name }}</p>
                <p class="text-[11px] text-slate-400">ID: {{ item.patient.id }}</p>
              </td>
              <td class="py-3.5 px-5 text-sm text-slate-600">{{ item.patient.ward || item.patient.room || 'N/A' }}</td>
              <td class="py-3.5 px-5">
                <span v-if="item.prescription" class="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-900 border border-emerald-300">
                  {{ item.prescription.dietType }}
                </span>
                <span v-else class="text-xs text-slate-400 italic">—</span>
              </td>
              <td class="py-3.5 px-5">
                <div v-if="item.meal.breakfastProtein || item.meal.breakfastCarb" class="text-xs text-slate-700">
                  <div class="font-semibold">{{ item.meal.breakfastProtein || '—' }}</div>
                  <div class="text-slate-400">{{ item.meal.breakfastCarb }}</div>
                </div>
                <span v-else class="text-xs text-slate-300 italic">—</span>
              </td>
              <td class="py-3.5 px-5">
                <div v-if="item.meal.lunchProtein || item.meal.lunchCarb" class="text-xs text-slate-700">
                  <div class="font-semibold">{{ item.meal.lunchProtein || '—' }}</div>
                  <div class="text-slate-400">{{ item.meal.lunchCarb }}</div>
                </div>
                <span v-else class="text-xs text-slate-300 italic">—</span>
              </td>
              <td class="py-3.5 px-5">
                <div v-if="item.meal.dinnerProtein || item.meal.dinnerCarb" class="text-xs text-slate-700">
                  <div class="font-semibold">{{ item.meal.dinnerProtein || '—' }}</div>
                  <div class="text-slate-400">{{ item.meal.dinnerCarb }}</div>
                </div>
                <span v-else class="text-xs text-slate-300 italic">—</span>
              </td>
              <td class="py-3.5 px-5 text-right">
                <span class="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 border border-emerald-200">
                  Assigned
                </span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Zone 5: Recent Diet Prescriptions -->
    <div class="mt-6 bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
      <div class="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50">
        <h3 class="font-bold text-slate-800">Recent Diet Prescriptions</h3>
        <button @click="$emit('navigate', 'prescriptions')" class="text-[#3b8c66] text-sm font-medium hover:underline">View All</button>
      </div>
      <div class="overflow-x-auto">
        <table class="w-full text-left border-collapse">
          <thead>
            <tr class="bg-white border-b border-slate-100 text-sm text-slate-500">
              <th class="py-3 px-5 font-semibold">Date</th>
              <th class="py-3 px-5 font-semibold">Patient</th>
              <th class="py-3 px-5 font-semibold">Diet Type &amp; Restrictions</th>
              <th class="py-3 px-5 font-semibold">Prescribing Doctor</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="prescription in recentPrescriptions" :key="prescription.id" class="border-b border-slate-50 hover:bg-slate-50 transition-colors">
              <td class="py-3 px-5 text-sm text-slate-500 whitespace-nowrap">{{ formatDate(prescription.createdAt || prescription.created_at) }}</td>
              <td class="py-3 px-5 text-sm font-medium text-slate-800">{{ prescription.patientName || prescription.patient_name || 'Patient' }}</td>
              <td class="py-3 px-5 text-sm text-slate-600">
                <span class="font-semibold">{{ prescription.dietType || prescription.diet_type || 'Regular Diet' }}</span>
                <div v-if="Array.isArray(prescription.allergies) && prescription.allergies.length > 0" class="flex flex-wrap gap-1 mt-1">
                  <span v-for="allergy in prescription.allergies" :key="allergy" class="bg-red-100 text-red-800 px-2 py-0.5 rounded-full text-[10px] font-bold">{{ allergy }}</span>
                </div>
              </td>
              <td class="py-3 px-5 text-sm text-slate-500">{{ formatDoctorName(prescription.doctorName || prescription.doctor_name || prescription.physician) }}</td>
            </tr>
            <tr v-if="recentPrescriptions.length === 0">
              <td colspan="4" class="py-8 text-center text-sm text-slate-400">No recent prescriptions</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

  </div>
</template>

<script setup>
import { computed, ref } from 'vue';
import { useDataStore, getLocalDateStr } from '@/stores/dataStore';
import { useAuthStore } from '@/stores/authStore';
import { ClipboardList, CalendarDays, Utensils, History, Clock } from 'lucide-vue-next';
import { useRealtimeClock } from '@/composables/useRealtimeClock';

defineEmits(['navigate', 'navigate-with-patient']);

const dataStore = useDataStore();
const authStore = useAuthStore();
const { currentDate, currentTime, greeting } = useRealtimeClock();
const budgetLimit = computed(() => dataStore.settings?.daily_budget_limit ? Number(dataStore.settings.daily_budget_limit) : 150);

const today = getLocalDateStr();

const activePrescriptions = computed(() => (dataStore.prescriptions || []).filter((p) => p && p.status === 'Active').length);
const todayMealPlans = computed(() => (dataStore.mealAssignments || []).filter((m) => m && m.date === today).length);
const activePatients = computed(() => (dataStore.patients || []).filter((p) => p && p.status === 'Active' && p.admissionType !== 'Outpatient').length);

// Special Meal: patients who have been individually assigned a meal today
const specialMealPatients = computed(() => {
  const result = [];
  const pList = (dataStore.patients || []).filter(p => p && p.status === 'Active' && p.admissionType !== 'Outpatient');
  const mList = dataStore.mealAssignments || [];
  const rxList = dataStore.prescriptions || [];

  for (const patient of pList) {
    const meal = mList.find(m => m && m.patientId === patient.id && m.date === today && (m.assignmentType === 'individual' || m.assignment_type === 'individual'));
    if (!meal) continue;
    const prescription = rxList.find(p => p && p.patientId === patient.id && p.status === 'Active');
    result.push({ patient, meal, prescription: prescription || null });
  }
  return result.sort((a, b) => (a.patient?.name || '').localeCompare(b.patient?.name || ''));
});

const specialMealCount = computed(() => specialMealPatients.value.length);

const recentPrescriptions = computed(() => {
  return [...(dataStore.prescriptions || [])].sort((a, b) => {
    const timeA = a && a.updatedAt ? new Date(a.updatedAt).getTime() : (a && a.createdAt ? new Date(a.createdAt).getTime() : 0);
    const timeB = b && b.updatedAt ? new Date(b.updatedAt).getTime() : (b && b.createdAt ? new Date(b.createdAt).getTime() : 0);
    return timeB - timeA;
  }).slice(0, 3);
});

function formatDate(dateString) {
  if (!dateString) return '—';
  const d = new Date(dateString);
  return isNaN(d.getTime()) ? '—' : d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function formatDoctorName(name) {
  if (!name || typeof name !== 'string') return 'Dr. Attending';
  const clean = name.trim().replace(/^Dr\.\s*/i, '');
  const last = clean.split(/\s+/).pop();
  return `Dr. ${last || clean}`;
}
</script>
