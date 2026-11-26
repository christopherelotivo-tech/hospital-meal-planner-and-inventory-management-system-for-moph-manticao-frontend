<template>
  <div class="space-y-6">
    <div class="flex items-center justify-between mb-6">
      <div>
        <h2 class="text-2xl font-caprasimo text-gray-800">Profile Approvals</h2>
        <p class="text-gray-500 font-dm-sans">Review patient profile update requests submitted by Dietitians.</p>
      </div>
      <button @click="dataStore.fetchPendingPatientUpdates()" class="flex items-center space-x-2 text-sm text-blue-600 hover:text-blue-700 bg-blue-50 px-3 py-1.5 rounded-lg transition-colors">
        <RefreshCw :size="16" />
        <span>Refresh</span>
      </button>
    </div>

    <div v-if="dataStore.pendingPatientUpdates.length === 0" class="bg-white rounded-2xl shadow-sm border border-gray-100 p-12 text-center">
      <CheckCircle2 :size="48" class="mx-auto text-gray-300 mb-4" />
      <h3 class="text-lg font-bold text-gray-700 mb-1">No Pending Approvals</h3>
      <p class="text-gray-500">All patient update requests have been reviewed.</p>
    </div>

    <div v-else class="grid gap-6">
      <div v-for="request in sortedRequests" :key="request.id" class="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div class="border-b border-gray-100 p-5 bg-gray-50 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h3 class="font-bold text-lg text-gray-800 flex items-center space-x-2">
              <User :size="18" class="text-blue-600" />
              <span>{{ request.patient?.first_name }} {{ request.patient?.last_name }}</span>
            </h3>
            <p class="text-sm text-gray-500 mt-1 flex items-center space-x-1">
              <Clock :size="14" />
              <span>Requested on {{ formatDate(request.created_at) }} by <strong>{{ request.requester?.name || 'Dietitian' }}</strong></span>
            </p>
          </div>
          <div class="flex items-center space-x-3 shrink-0">
            <button @click="reject(request.id)" class="px-4 py-2 bg-white border border-red-200 text-red-600 rounded-lg text-sm font-bold hover:bg-red-50 transition-colors shadow-sm flex items-center space-x-2">
              <X :size="16" />
              <span>Reject</span>
            </button>
            <button @click="approve(request.id)" class="px-4 py-2 bg-green-600 text-white rounded-lg text-sm font-bold hover:bg-green-700 transition-colors shadow-sm flex items-center space-x-2">
              <Check :size="16" />
              <span>Approve Update</span>
            </button>
          </div>
        </div>
        
        <div class="p-5">
          <h4 class="text-xs font-bold text-gray-400 uppercase tracking-wider mb-4">Requested Changes</h4>
          <div v-if="Object.keys(getChangedFields(request)).length === 0" class="text-sm text-gray-500 italic p-2">
            No actual changes detected. The new data matches the existing patient data.
          </div>
          <div v-else class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div v-for="(value, key) in getChangedFields(request)" :key="key" class="bg-blue-50/50 rounded-xl p-4 border border-blue-100/50">
              <p class="text-xs font-medium text-gray-500 mb-1">{{ formatKey(key) }}</p>
              <div class="flex items-center space-x-3">
                <span class="text-sm text-gray-400 line-through truncate max-w-[45%]">{{ getOldValue(request.patient, key) }}</span>
                <ArrowRight :size="14" class="text-blue-400 shrink-0" />
                <span class="text-sm font-bold text-blue-700 truncate max-w-[45%]">{{ formatValue(value) }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { onMounted, computed, ref } from 'vue';
import { useDataStore } from '@/stores/dataStore';
import { useDialog } from '@/composables/useDialog';
import { useToast } from '@/composables/useToast';
import { RefreshCw, CheckCircle2, User, Clock, Check, X, ArrowRight } from 'lucide-vue-next';

const dataStore = useDataStore();
const dialog = useDialog();
const toast = useToast();
const processingId = ref(null);
const sortedRequests = computed(() => {
  return [...dataStore.pendingPatientUpdates].sort((a, b) => {
    const timeA = a.updated_at ? new Date(a.updated_at).getTime() : (a.created_at ? new Date(a.created_at).getTime() : 0);
    const timeB = b.updated_at ? new Date(b.updated_at).getTime() : (b.created_at ? new Date(b.created_at).getTime() : 0);
    return timeB - timeA;
  });
});

onMounted(async () => {
  await dataStore.fetchPendingPatientUpdates();
});

function formatDate(dateString) {
  if (!dateString) return '';
  return new Date(dateString).toLocaleString('en-US', {
    month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit'
  });
}

function formatKey(key) {
  return key.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
}

function formatValue(value) {
  if (value === null || value === undefined || value === '') return 'None / Empty';
  if (typeof value === 'object') return JSON.stringify(value);
  return String(value);
}

function getChangedFields(request) {
  const changes = {};
  if (!request.requested_data) return changes;
  
  for (const [key, newValue] of Object.entries(request.requested_data)) {
    let oldVal = request.patient ? request.patient[key] : null;
    let newVal = newValue;

    // Normalize empty strings and nulls
    if (oldVal === "" || oldVal === undefined) oldVal = null;
    if (newVal === "" || newVal === undefined) newVal = null;

    // Normalize numeric strings (e.g., "175.00" vs "175")
    if (oldVal !== null && !isNaN(oldVal) && newVal !== null && !isNaN(newVal)) {
      if (Number(oldVal) === Number(newVal)) continue;
    }

    // Normalize dates (e.g., "2026-09-29 10:00:00" vs "2026-09-29 10:00")
    if (typeof oldVal === "string" && typeof newVal === "string" && oldVal.includes("-") && newVal.includes("-")) {
      // Just check if they represent the same date/time roughly, or just substring match
      const dateOld = new Date(oldVal.replace(" ", "T")).getTime();
      const dateNew = new Date(newVal.replace(" ", "T")).getTime();
      if (!isNaN(dateOld) && !isNaN(dateNew) && dateOld === dateNew) continue;
    }

    const oldStr = getOldValue(request.patient, key);
    const newStr = formatValue(newValue);
    
    // Only include fields that actually changed
    if (oldStr !== newStr) {
      changes[key] = newStr;
    }
  }
  return changes;
}

function getOldValue(patient, key) {
  if (!patient) return 'Unknown';
  const val = patient[key];
  if (val === null || val === undefined || val === '') return 'None / Empty';
  if (typeof val === 'object') return JSON.stringify(val);
  return String(val);
}

async function approve(id) {
  if (processingId.value === id) return;
  processingId.value = id;
  try {
    await dataStore.approvePatientUpdate(id);
    toast.success(
      'Patient Information Updated Successfully',
      'The pending patient information update has been approved and saved.'
    );
  } catch (error) {
    toast.error(
      'Patient Information Update Failed',
      'Unable to approve the patient update request. Please try again.'
    );
  } finally {
    processingId.value = null;
  }
}

async function reject(id) {
  if (processingId.value === id) return;
  const confirmed = await dialog.confirm({
    title: 'Reject Patient Update?',
    message: 'Are you sure you want to reject these changes?',
    description: 'The pending update request will be discarded and the current patient record will remain unchanged.',
    confirmText: 'Reject Changes',
    cancelText: 'Cancel',
    variant: 'danger'
  });
  if (!confirmed) return;

  processingId.value = id;
  try {
    await dataStore.rejectPatientUpdate(id);
    toast.info(
      'Patient Update Rejected',
      'The pending patient update request has been rejected.'
    );
  } catch (error) {
    toast.error(
      'Patient Update Rejection Failed',
      'Unable to reject the patient update request. Please try again.'
    );
  } finally {
    processingId.value = null;
  }
}
</script>


