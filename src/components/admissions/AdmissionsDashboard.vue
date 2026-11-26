<template>
  <div class="space-y-6 w-full max-w-full overflow-x-hidden pb-8">
    
    <!-- Zone 1: Top Context Header -->
    <div class="w-full rounded-2xl shadow-sm px-6 py-8 flex justify-between items-center text-white mb-6" style="background: linear-gradient(135deg, #007a5e 0%, #00c49a 100%);">
      <div>
        <h2 class="text-2xl font-semibold tracking-tight">{{ greeting }}, Admissions {{ authStore.currentUser?.name ? authStore.currentUser.name : '' }}!</h2>
        <p class="text-emerald-50 text-sm mt-1">System Status: Online</p>
      </div>
      <div class="text-right hidden sm:block">
        <p class="text-xs uppercase tracking-wider text-emerald-100 font-semibold">{{ currentDate }}</p>
        <p class="text-2xl font-bold font-mono tracking-tight mt-1 text-white flex items-center justify-end space-x-2">
          <Clock :size="20" class="text-emerald-100" />
          <span>{{ currentTime }}</span>
        </p>
      </div>
    </div>

    <!-- Zone 2: KPI & Census Metric Cards -->
    <div class="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
      
      <!-- Card 1: Logistical Occupancy Census -->
      <div class="bg-emerald-50/35 rounded-xl shadow-sm border border-emerald-200/70 p-5 flex flex-col justify-center">
        <p class="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-2">Logistical Occupancy Census</p>
        <h3 class="text-2xl font-bold text-slate-800 mb-3">{{ activePatients }} / {{ totalHospitalBeds }} Beds Occupied</h3>
        <div class="w-full bg-white/80 h-2 rounded-full overflow-hidden border border-emerald-100">
          <div class="bg-[#00a67e] h-full rounded-full transition-all duration-500" :style="`width: ${totalHospitalBeds > 0 ? (activePatients / totalHospitalBeds) * 100 : 0}%`"></div>
        </div>
      </div>

      <!-- Card 2: Total Patients -->
      <div class="bg-emerald-50/35 rounded-xl shadow-sm border border-emerald-200/70 p-5 flex flex-col justify-center">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-2">Total Patients</p>
            <h3 class="text-3xl font-bold text-slate-800">{{ totalPatients }}</h3>
            <p class="text-xs text-slate-400 mt-1">All-time registered patients</p>
          </div>
          <div class="w-12 h-12 rounded-full bg-white/90 border border-emerald-100 flex items-center justify-center text-[#00a67e]">
            <ClipboardList :size="24" />
          </div>
        </div>
      </div>

      <!-- Card 3: New Admissions (Weekly: Monday - Sunday, Resets on Monday) -->
      <div class="bg-emerald-50/35 rounded-xl shadow-sm border border-emerald-200/70 p-5 flex flex-col justify-center">
        <div class="flex items-center justify-between">
          <div>
            <div class="flex items-center space-x-1.5 mb-2">
              <p class="text-sm font-semibold text-slate-500 uppercase tracking-wider">New Admissions</p>
              <span class="text-[10px] font-bold text-[#007a5e] bg-emerald-100/80 px-1.5 py-0.5 rounded">This Week</span>
            </div>
            <h3 class="text-3xl font-bold text-slate-800">{{ newAdmissionsThisWeek }}</h3>
            <p class="text-xs text-slate-400 mt-1">{{ currentWeekLabel }} · Resets on Mon</p>
          </div>
          <div class="w-12 h-12 rounded-full bg-white/90 border border-emerald-100 flex items-center justify-center text-[#00a67e]">
            <TrendingUp :size="24" />
          </div>
        </div>
      </div>

    </div>

    <!-- Zone 3: Quick Actions Row -->
    <div class="flex flex-wrap gap-4 mt-6">
      <button @click="$emit('navigate', 'register')" class="px-5 py-2.5 rounded-lg text-white font-medium shadow-sm hover:shadow-md transition-all active:scale-95 bg-[#00a67e] hover:bg-[#008a68] flex items-center space-x-2">
        <UserPlus :size="18" />
        <span>Admit New Patient</span>
      </button>
      <button @click="$emit('navigate', 'discharge')" class="px-5 py-2.5 rounded-lg font-medium shadow-sm hover:shadow-md transition-all active:scale-95 bg-white border border-[#00a67e] text-[#007a5e] hover:bg-emerald-50 flex items-center space-x-2">
        <Clock :size="18" />
        <span>Process Discharge</span>
      </button>
      <button @click="$emit('navigate', 'wards')" class="px-5 py-2.5 rounded-lg font-medium shadow-sm hover:shadow-md transition-all active:scale-95 bg-white border border-[#00a67e] text-[#007a5e] hover:bg-emerald-50 flex items-center space-x-2">
        <DoorOpen :size="18" />
        <span>Manage Wards & Rooms</span>
      </button>
      <button @click="$emit('navigate', 'outpatient-history')" class="px-5 py-2.5 rounded-lg font-medium shadow-sm hover:shadow-md transition-all active:scale-95 bg-white border border-blue-600 text-blue-700 hover:bg-blue-50 flex items-center space-x-2">
        <History :size="18" />
        <span>Records and Patient History</span>
      </button>
      </div>

    <!-- Zone 4: Primary Content Grid Workspace -->
    <div class="mt-6 bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
      <div class="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50">
        <h3 class="font-bold text-slate-800">Recent Activity Log</h3>
        <button @click="$emit('navigate', 'reports')" class="text-[#00a67e] text-sm font-medium hover:underline">View All</button>
      </div>
      <div class="overflow-x-auto">
        <table class="w-full text-left border-collapse">
          <thead>
            <tr class="bg-white border-b border-slate-100 text-sm text-slate-500">
              <th class="py-3 px-5 font-semibold">Time</th>
              <th class="py-3 px-5 font-semibold">Patient Name</th>
              <th class="py-3 px-5 font-semibold">Action</th>
              <th class="py-3 px-5 font-semibold">Status</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(log, idx) in activityLogs" :key="idx" class="border-b border-slate-50 hover:bg-slate-50 transition-colors">
              <td class="py-3 px-5 text-sm text-slate-500 whitespace-nowrap">{{ formatLogTime(log.time) }}</td>
              <td class="py-3 px-5 text-sm font-medium text-slate-800">{{ log.name }}</td>
              <td class="py-3 px-5 text-sm text-slate-600">{{ log.action }}</td>
              <td class="py-3 px-5 text-sm">
                <span class="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium" :class="getBadgeClass(log.type)">
                  {{ getBadgeLabel(log.type) }}
                </span>
              </td>
            </tr>
            <tr v-if="!activityLogs || activityLogs.length === 0">
              <td colspan="4" class="py-8 text-center text-sm text-slate-400">No recent activity</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useDataStore } from '@/stores/dataStore';
import { useAuthStore } from '@/stores/authStore';
import {
  Users,
  UserPlus,
  Clock,
  TrendingUp,
  ClipboardList,
  Activity,
  LogOut,
  Sparkles,
  DoorOpen,
  FileText,
  History
} from 'lucide-vue-next';

import { useRealtimeClock } from '@/composables/useRealtimeClock';

const dataStore = useDataStore();
const authStore = useAuthStore();
const { currentDate, currentTime, greeting } = useRealtimeClock();

onMounted(async () => {
  await Promise.all([
    dataStore.fetchActivityLogs(),
    dataStore.fetchWards()
  ]);
});

const totalHospitalBeds = computed(() => {
  if (dataStore.wardSummary?.total_hospital_beds) {
    return dataStore.wardSummary.total_hospital_beds;
  }
  if (dataStore.wards && dataStore.wards.length > 0) {
    return dataStore.wards.filter(w => w.status === 'Active').reduce((sum, w) => sum + (w.bed_capacity || 0), 0);
  }
  return 80;
});

const activePatients = computed(() => {
  return dataStore.patients.filter((p) => p.status === 'Active' && p.admissionType !== 'Outpatient').length;
});

const totalPatients = computed(() => {
  return dataStore.patients.length;
});

// Weekly cycle (Monday 00:00:00 to Sunday 23:59:59, resets every Monday)
function getWeekRange(date = new Date()) {
  const d = new Date(date);
  const day = d.getDay(); // 0 is Sunday, 1 is Monday, ..., 6 is Saturday
  const diffToMonday = (day === 0 ? -6 : 1) - day;

  const monday = new Date(d);
  monday.setDate(d.getDate() + diffToMonday);
  monday.setHours(0, 0, 0, 0);

  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);
  sunday.setHours(23, 59, 59, 999);

  return { monday, sunday };
}

const currentWeekLabel = computed(() => {
  const { monday, sunday } = getWeekRange();
  const monStr = monday.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  const sunStr = sunday.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  return `${monStr} – ${sunStr}`;
});

function parsePatientDate(dateVal) {
  if (!dateVal) return null;
  if (dateVal instanceof Date) return isNaN(dateVal.getTime()) ? null : dateVal;
  const str = String(dateVal).trim();
  const isoStr = str.includes(' ') && !str.includes('T') ? str.replace(' ', 'T') : str;
  const d = new Date(isoStr);
  if (!isNaN(d.getTime())) return d;
  const fallback = new Date(str);
  return isNaN(fallback.getTime()) ? null : fallback;
}

const newAdmissionsThisWeek = computed(() => {
  const { monday, sunday } = getWeekRange();

  return dataStore.patients.filter((p) => {
    const admDate = parsePatientDate(p.admissionDate) || parsePatientDate(p.createdAt);
    if (!admDate) return false;
    return admDate >= monday && admDate <= sunday;
  }).length;
});

const activityLogs = computed(() => {
  if (dataStore.activityLogs && dataStore.activityLogs.length > 0) {
    return [...dataStore.activityLogs]
      .sort((a, b) => new Date(b.updatedAt || b.time || b.createdAt || 0) - new Date(a.updatedAt || a.time || a.createdAt || 0))
      .slice(0, 5).map(l => ({
      id: l.id,
      time: l.time || l.updatedAt || l.createdAt,
      name: l.name || 'Patient',
      action: l.action || 'Activity recorded',
      type: l.type || 'admission'
    }));
  }

  const logs = [];
  dataStore.patients.forEach(p => {
    if (p.status === 'Discharged') {
      logs.push({
        id: 'dis-' + p.id,
        time: p.updatedAt || p.createdAt || p.admissionDate,
        name: p.name,
        action: 'Patient discharged',
        type: 'discharge'
      });
    } else {
      logs.push({
        id: 'adm-' + p.id,
        time: p.createdAt || p.admissionDate,
        name: p.name,
        action: 'New patient registered',
        type: 'admission'
      });
    }
  });

  return logs
    .filter(l => l.time)
    .sort((a, b) => new Date(b.time) - new Date(a.time))
    .slice(0, 5);
});

function formatLogTime(dateString) {
  if (!dateString) return 'Recent';
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return 'Recent';

  const now = new Date();
  const isToday = date.toDateString() === now.toDateString();
  const timeStr = date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });

  if (isToday) {
    return `Today, ${timeStr}`;
  }
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) + ', ' + timeStr;
}

function getBadgeClass(type) {
  switch (type) {
    case 'admission':
      return 'bg-emerald-100 text-[#007a5e]';
    case 'discharge':
      return 'bg-slate-100 text-slate-800';
    case 'diet_prescribed':
    case 'diet_changed':
      return 'bg-blue-100 text-blue-800';
    case 'meal_assigned':
      return 'bg-purple-100 text-purple-800';
    default:
      return 'bg-slate-100 text-slate-800';
  }
}

function getBadgeLabel(type) {
  switch (type) {
    case 'admission':
      return 'Admitted';
    case 'discharge':
      return 'Discharged';
    case 'diet_prescribed':
      return 'Diet Prescribed';
    case 'diet_changed':
      return 'Diet Updated';
    case 'meal_assigned':
      return 'Meal Assigned';
    default:
      if (!type) return 'Logged';
      return type.charAt(0).toUpperCase() + type.slice(1).replace(/_/g, ' ');
  }
}
</script>
