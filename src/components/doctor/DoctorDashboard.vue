<template>
  <div class="space-y-6 w-full max-w-full overflow-x-hidden pb-8">
    
    <!-- Zone 1: Top Context Header -->
    <div class="w-full rounded-2xl shadow-sm px-6 py-8 flex justify-between items-center text-white mb-6 bg-gradient-to-r from-blue-600 to-blue-500">
      <div>
        <h2 class="text-2xl font-semibold tracking-tight">{{ greeting }}, Doctor {{ authStore.currentUser?.name ? authStore.currentUser.name : '' }}!</h2>
        <p class="text-blue-50 text-sm mt-1">Global Status: Active</p>
      </div>
      <div class="text-right hidden sm:block">
        <p class="text-xs uppercase tracking-wider text-blue-100 font-semibold">{{ currentDate }}</p>
        <p class="text-2xl font-bold font-mono tracking-tight mt-1 text-white flex items-center justify-end space-x-2">
          <Clock :size="20" class="text-blue-100" />
          <span>{{ currentTime }}</span>
        </p>
      </div>
    </div>

    <!-- Zone 2: KPI & Census Metric Cards -->
    <div class="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
      
      <!-- Card 1: Pending Action Alert -->
      <div class="bg-amber-50/45 rounded-xl shadow-sm border border-amber-200/70 p-5 flex flex-col justify-center">
        <div class="flex items-center justify-between mb-2">
          <p class="text-sm font-semibold text-amber-700 uppercase tracking-wider flex items-center space-x-2">
            <span class="w-2 h-2 rounded-full bg-amber-500 animate-pulse"></span>
            <span>Pending Action Alert</span>
          </p>
          <div class="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center text-amber-600">
            <AlertCircle :size="20" />
          </div>
        </div>
        <h3 class="text-2xl font-bold text-amber-900 mb-1">{{ activePrescriptions }}</h3>
        <p class="text-sm text-amber-800">Patients Awaiting Diet Orders</p>
      </div>

      <!-- Card 2: Total Assigned Patients -->
      <div class="bg-blue-50/35 rounded-xl shadow-sm border border-blue-200/70 p-5 flex flex-col justify-center">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-2">Total Assigned Patients</p>
            <h3 class="text-3xl font-bold text-slate-800">{{ myPatients }}</h3>
          </div>
          <div class="w-12 h-12 rounded-full bg-white/90 border border-blue-100 flex items-center justify-center text-blue-600">
            <Users :size="24" />
          </div>
        </div>
      </div>

      <!-- Card 3: Prescribed Patients -->
      <div class="bg-blue-50/35 rounded-xl shadow-sm border border-blue-200/70 p-5 flex flex-col justify-center">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-2">Prescribed Patients</p>
            <h3 class="text-3xl font-bold text-slate-800">{{ prescribedPatients }}</h3>
          </div>
          <div class="w-12 h-12 rounded-full bg-white/90 border border-blue-100 flex items-center justify-center text-blue-600">
            <CheckCircle :size="24" />
          </div>
        </div>
      </div>

    </div>

    <!-- Zone 3: Quick Actions Row -->
    <div class="flex flex-wrap gap-4 mt-6">
      <button @click="$emit('navigate', 'patients')" class="px-5 py-2.5 rounded-lg text-white font-medium shadow-sm hover:shadow-md transition-all active:scale-95 bg-blue-600 hover:bg-blue-700 flex items-center space-x-2">
        <FileText :size="18" />
        <span>Issue New Prescription</span>
      </button>
      <button @click="$emit('navigate', 'patients')" class="px-5 py-2.5 rounded-lg font-medium shadow-sm hover:shadow-md transition-all active:scale-95 bg-white border border-blue-600 text-blue-700 hover:bg-blue-50 flex items-center space-x-2">
        <Search :size="18" />
        <span>Search Patient Directory</span>
      </button>
    </div>

    <!-- Zone 4: Primary Content Grid Workspace -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
      
      <!-- Left Column: Recently Added Patients -->
      <div class="bg-white rounded-xl shadow-sm border border-slate-100 p-6 flex flex-col">
        <h3 class="font-bold text-slate-800 mb-4 border-b border-slate-100 pb-3">Recently Added Patients</h3>
        <div class="space-y-4 flex-1">
          <div v-for="patient in recentPatients" :key="patient.id" class="flex items-center justify-between">
            <div>
              <h4 class="font-bold text-slate-800 text-sm">{{ patient.name }}</h4>
              <p class="text-xs text-slate-500 mt-0.5">
                <span class="font-semibold text-slate-700">{{ patient.ward || patient.room || 'N/A' }}</span>
                <span v-if="patient.chiefComplaint"> • Symptoms: <strong class="text-amber-800">{{ patient.chiefComplaint }}</strong></span>
                <span> • Diagnosis: <strong class="text-blue-700">{{ patient.condition }}</strong></span>
              </p>
            </div>
            <button @click="$emit('navigate', 'patients')" class="text-blue-600 text-xs font-semibold hover:underline bg-blue-50 px-3 py-1.5 rounded-md">
              + Prescription
            </button>
          </div>
          <div v-if="recentPatients.length === 0" class="text-sm text-slate-500 text-center py-4">
            No recently added patients
          </div>
        </div>
      </div>

      <!-- Right Column: Pending Prescriptions -->
      <div class="bg-white rounded-xl shadow-sm border border-slate-100 p-6 flex flex-col">
        <h3 class="font-bold text-slate-800 mb-4 border-b border-slate-100 pb-3 flex items-center">
          <Clock :size="18" class="text-amber-500 mr-2" />
          Pending Prescriptions
        </h3>
        <div class="space-y-3 flex-1">
          <div v-for="patient in pendingPatients" :key="patient.id" class="p-4 bg-slate-50 border border-slate-100 rounded-lg flex items-center justify-between">
            <div>
              <h4 class="font-bold text-slate-800 text-sm">{{ patient.name }}</h4>
              <p class="text-xs text-slate-500 mt-0.5">
                <span class="font-semibold text-slate-700">{{ patient.ward || patient.room || 'N/A' }}</span>
                <span v-if="patient.chiefComplaint"> • Symptoms: <strong class="text-amber-800">{{ patient.chiefComplaint }}</strong></span>
                <span> • Diagnosis: <strong class="text-blue-700">{{ patient.condition }}</strong></span>
              </p>
            </div>
            <div class="text-xs font-bold text-amber-600 bg-amber-100 px-2 py-1 rounded">
              Needs Order
            </div>
          </div>
          <div v-if="pendingPatients.length === 0" class="text-sm text-slate-500 text-center py-4">
            All caught up! No pending prescriptions.
          </div>
        </div>
      </div>

    </div>

    <!-- Zone 5: Recent Activity Log -->
    <div class="mt-6 bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
      <div class="p-5 border-b border-slate-100 bg-slate-50 flex items-center justify-between">
        <h3 class="font-bold text-slate-800 flex items-center space-x-2">
          <Activity :size="18" class="text-blue-600" />
          <span>Recent Activity Log</span>
        </h3>
        <span class="text-xs font-semibold text-slate-500 bg-white border border-slate-200 px-3 py-1 rounded-full">{{ activityLogs.length }} entries</span>
      </div>
      <div class="divide-y divide-slate-50 max-h-80 overflow-y-auto">
        <div v-for="log in activityLogs.slice(0, 20)" :key="log.id" class="flex items-center space-x-4 px-5 py-3 hover:bg-slate-50 transition-colors">
          <div class="w-8 h-8 rounded-full flex items-center justify-center shrink-0" :class="getActivityTypeColor(log.type)">
            <UserCheck v-if="log.type === 'admission'" :size="14" />
            <LogOut v-else-if="log.type === 'discharge'" :size="14" />
            <FileText v-else-if="log.type === 'diet_changed'" :size="14" />
            <ClipboardCheck v-else-if="log.type === 'profile_updated'" :size="14" />
            <RefreshCw v-else :size="14" />
          </div>
          <div class="flex-1 min-w-0">
            <p class="text-sm font-semibold text-slate-800 truncate">{{ log.name }}</p>
            <p class="text-xs text-slate-500">{{ log.action }}</p>
          </div>
          <div class="text-right shrink-0">
            <span v-if="log.performedBy" class="text-[11px] font-medium text-slate-500 block">by {{ log.performedBy }}</span>
            <span class="text-xs text-slate-400">{{ formatLogTime(log.time) }}</span>
          </div>
        </div>
        <div v-if="activityLogs.length === 0" class="py-8 text-center text-sm text-slate-400">No activity recorded yet.</div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, ref, onMounted } from 'vue';
import { useDataStore, getLocalDateStr } from '@/stores/dataStore';
import { useAuthStore } from '@/stores/authStore';
import {
  Users,
  Clock,
  Sparkles,
  CheckCircle,
  TrendingUp,
  FileText,
  AlertCircle,
  Search,
  Activity,
  UserCheck,
  LogOut,
  ClipboardCheck,
  RefreshCw } from 'lucide-vue-next';

const dataStore = useDataStore();
const authStore = useAuthStore();
import { useRealtimeClock } from '@/composables/useRealtimeClock';

const { currentDate, currentTime, greeting } = useRealtimeClock();

const myPatients = computed(() => {
  const currentDoc = authStore.currentUser?.name || 'Dr. Santos';
  return dataStore.patients.filter((p) => p.status === 'Active' && p.physician === currentDoc && p.admissionType !== 'Outpatient').length;
});

const pendingPatients = computed(() => {
  const currentDoc = authStore.currentUser?.name || 'Dr. Santos';
  return dataStore.patients.filter((p) => {
    if (p.status !== 'Active' || p.admissionType === 'Outpatient') return false;
    if (p.physician !== currentDoc) return false;
    const hasActivePrescription = dataStore.prescriptions.some(
      (rx) => rx.patientId === p.id && rx.status === 'Active'
    );
    return !hasActivePrescription;
  });
});

const activePrescriptions = computed(() => {
  return pendingPatients.value.length;
});

const prescribedPatients = computed(() => {
  return myPatients.value - activePrescriptions.value;
});

const recentPatients = computed(() => {
  const currentDoc = authStore.currentUser?.name || 'Dr. Santos';
  return dataStore.patients.
  filter((p) => p.status === 'Active' && p.physician === currentDoc && p.admissionType !== 'Outpatient').
  sort((a, b) => {
    const timeA = a.updatedAt ? new Date(a.updatedAt).getTime() : (a.createdAt ? new Date(a.createdAt).getTime() : new Date(a.admissionDate).getTime());
    const timeB = b.updatedAt ? new Date(b.updatedAt).getTime() : (b.createdAt ? new Date(b.createdAt).getTime() : new Date(b.admissionDate).getTime());
    return timeB - timeA;
  }).
  slice(0, 3);
});

function formatDate(dateString) {
  const date = new Date(dateString);
  return getLocalDateStr(date);
}

onMounted(async () => {
  await dataStore.fetchActivityLogs();
});

const activityLogs = computed(() => {
  return [...(dataStore.activityLogs || [])].sort((a, b) => {
    const timeA = a.updatedAt ? new Date(a.updatedAt).getTime() : (a.time ? new Date(a.time).getTime() : 0);
    const timeB = b.updatedAt ? new Date(b.updatedAt).getTime() : (b.time ? new Date(b.time).getTime() : 0);
    return timeB - timeA;
  });
});

function getActivityTypeColor(type) {
  switch (type) {
    case 'admission': return 'bg-green-100 text-green-600';
    case 'discharge': return 'bg-slate-100 text-slate-600';
    case 'diet_changed': return 'bg-blue-100 text-blue-600';
    case 'profile_updated': return 'bg-purple-100 text-purple-600';
    default: return 'bg-blue-100 text-blue-600';
  }
}

function formatLogTime(timeStr) {
  if (!timeStr) return '';
  const d = new Date(timeStr);
  return d.toLocaleDateString('en-PH', { month: 'short', day: 'numeric' }) + ' ' + d.toLocaleTimeString('en-PH', { hour: '2-digit', minute: '2-digit' });
}

</script>
