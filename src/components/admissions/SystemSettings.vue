<template>
  <div class="space-y-6 max-w-full overflow-hidden pb-8">
    <div class="bg-white rounded-2xl p-6 md:p-8 shadow-sm border border-gray-100 flex flex-col min-h-[calc(100vh-200px)]">
      <!-- Header -->
      <div class="flex flex-col md:flex-row md:items-center justify-between mb-6 gap-4 border-b border-gray-100 pb-5">
        <div>
          <div class="flex items-center space-x-2.5">
            <div class="w-9 h-9 rounded-xl bg-[#e6f4f1] text-[#00a67e] flex items-center justify-center shrink-0">
              <Wallet :size="20" />
            </div>
            <h2 class="text-xl font-bold text-gray-800">Dietary Budget Control</h2>
          </div>
          <p class="text-sm text-gray-500 mt-1.5 pl-11">
            Configure and control the daily meal budget allocation for hospital patients.
          </p>
        </div>
      </div>

      <!-- Budget Configuration Container -->
      <div class="max-w-2xl space-y-6">
        <!-- Compact Current Daily Meal Budget Summary Card -->
        <div class="bg-gradient-to-br from-[#f0faf7] to-white rounded-2xl p-5 border border-[#c4e8de] shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div class="flex items-center space-x-4">
            <div class="w-12 h-12 rounded-xl bg-[#e6f4f1] text-[#00a67e] border border-[#b0dfd3] flex items-center justify-center shrink-0">
              <Wallet :size="24" />
            </div>
            <div>
              <p class="text-xs font-bold text-[#007a5e] uppercase tracking-wider">
                Current Daily Meal Budget
              </p>
              <div class="flex items-baseline gap-2 mt-1 flex-wrap">
                <span v-if="loadingBudget" class="text-lg font-bold text-gray-400">
                  Loading...
                </span>
                <span v-else class="text-2xl sm:text-3xl font-bold text-gray-900 tracking-tight">
                  ₱{{ formatPeso(currentSavedBudget) }}
                </span>
                <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-white text-[#007a5e] border border-[#b0dfd3]">
                  Per Patient / Per Day
                </span>
              </div>
            </div>
          </div>
        </div>

        <!-- Daily Meal Budget Allocation Form -->
        <form @submit.prevent="requestBudgetUpdate" novalidate class="space-y-6">
          <div class="bg-gray-50/80 p-5 sm:p-6 rounded-2xl border border-gray-100">
            <h3 class="text-sm font-bold text-gray-800 uppercase tracking-wider mb-4 flex items-center">
              <span class="w-2 h-2 rounded-full bg-emerald-500 mr-2"></span>
              DAILY MEAL BUDGET ALLOCATION
            </h3>

            <div class="space-y-3">
              <div>
                <label for="daily-meal-budget-input" class="block text-sm font-semibold text-gray-700 mb-2">
                  Daily Meal Budget per Patient (₱)
                </label>
                <div class="relative">
                  <div class="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                    <span class="text-gray-500 font-bold">₱</span>
                  </div>
                  <input
                    id="daily-meal-budget-input"
                    v-model="budgetInput"
                    type="number"
                    step="0.01"
                    min="0"
                    :max="DAILY_BUDGET_MAX"
                    inputmode="decimal"
                    :disabled="loadingBudget || saving"
                    placeholder="0.00"
                    class="w-full pl-8 pr-4 py-2.5 bg-white border rounded-xl outline-none transition-all text-sm font-semibold text-gray-800 disabled:bg-gray-100 disabled:text-gray-400"
                    :class="validationError ? 'border-red-400 focus:border-red-500 focus:ring-1 focus:ring-red-400' : 'border-gray-300 focus:border-[#00a67e] focus:ring-1 focus:ring-[#00a67e]'"
                  />
                </div>
                <p class="text-xs text-gray-500 mt-2 leading-relaxed">
                  Maximum daily meal budget covering breakfast, lunch, and dinner for each eligible patient.
                </p>

                <!-- Inline Validation Feedback -->
                <div
                  v-if="validationError"
                  class="mt-3 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium flex items-start gap-2"
                >
                  <AlertCircle :size="15" class="shrink-0 mt-0.5 text-red-500" />
                  <span>{{ validationError }}</span>
                </div>
              </div>
            </div>
          </div>

          <div class="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="submit"
              class="bg-[#00a67e] hover:bg-[#008a61] text-white px-6 py-2.5 rounded-xl font-bold text-sm transition-colors shadow-sm flex items-center justify-center space-x-2 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
              :disabled="loadingBudget || saving || isUnchanged"
            >
              <Save v-if="!saving" :size="18" />
              <Loader2 v-else :size="18" class="animate-spin" />
              <span>{{ saving ? 'Saving...' : 'Save Budget' }}</span>
            </button>
            <span v-if="!loadingBudget && isUnchanged && !validationError" class="text-xs text-gray-400 font-medium">
              Current value matches the saved budget allocation.
            </span>
          </div>
        </form>
      </div>
    </div>

    <!-- Budget Update Confirmation Dialog -->
    <ConfirmDialog
      :show="showConfirmModal"
      title="Confirm Budget Update"
      message="Are you sure you want to update the daily meal budget allocation?"
      confirmText="Confirm Update"
      cancelText="Cancel"
      loadingText="Saving..."
      variant="primary"
      maxWidth="max-w-md"
      :showClose="true"
      :loading="saving"
      @cancel="closeConfirmModal"
      @confirm="confirmBudgetUpdate"
    >
      <template #details>
        <div class="space-y-3 text-left">
          <!-- Budget Comparison Card -->
          <div class="rounded-xl bg-gray-50 border border-gray-200/80 p-3.5 space-y-2 text-xs">
            <div class="flex items-center justify-between gap-3">
              <span class="font-semibold text-gray-500">Current Daily Meal Budget</span>
              <span class="font-bold text-gray-800">₱{{ formatPeso(currentSavedBudget) }}</span>
            </div>
            <div class="flex items-center justify-between gap-3 border-t border-gray-200/60 pt-2">
              <span class="font-semibold text-gray-500">New Daily Meal Budget</span>
              <span class="font-bold text-[#007a5e]">₱{{ formatPeso(pendingNewBudget) }}</span>
            </div>
            <div class="flex items-center justify-between gap-3 border-t border-gray-200/60 pt-2">
              <span class="font-semibold text-gray-500">Budget Difference</span>
              <span
                class="font-bold px-2 py-0.5 rounded-full text-[11px]"
                :class="budgetDifference >= 0 ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-amber-50 text-amber-700 border border-amber-200'"
              >
                {{ budgetDifference >= 0 ? '+' : '-' }}₱{{ formatPeso(Math.abs(budgetDifference)) }}
              </span>
            </div>
          </div>

          <!-- Informational Scope Notice -->
          <div class="p-3 rounded-xl bg-blue-50/70 border border-blue-200/80 text-blue-900 text-xs leading-relaxed flex items-start gap-2">
            <Info :size="15" class="shrink-0 mt-0.5 text-blue-600" />
            <span>
              The updated budget will apply to subsequent meal assignments. Previously saved meal assignments and their recorded costs will remain unchanged.
            </span>
          </div>

          <!-- Inline Error if Transaction Failed -->
          <div
            v-if="modalError"
            class="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium leading-relaxed flex items-start gap-2"
          >
            <AlertCircle :size="15" class="shrink-0 mt-0.5 text-red-500" />
            <span>{{ modalError }}</span>
          </div>
        </div>
      </template>
    </ConfirmDialog>

    <!-- Reusable Toast Notification -->
    <ToastNotification
      :show="toastState.show"
      :toast-key="toastState.key"
      :title="toastState.title"
      :message="toastState.message"
      :variant="toastState.variant"
      :duration="5000"
      @close="closeToast"
    />
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue';
import { useDataStore } from '@/stores/dataStore';
import { Wallet, Save, Loader2, AlertCircle, Info } from 'lucide-vue-next';
import ConfirmDialog from '@/components/ConfirmDialog.vue';
import ToastNotification from '@/components/common/ToastNotification.vue';
import { DAILY_BUDGET_MAX } from '@/utils/validationHelpers';

const dataStore = useDataStore();

const loadingBudget = ref(true);
const currentSavedBudget = ref(0);
const budgetInput = ref('');
const validationError = ref('');
const saving = ref(false);

// Confirmation Dialog State
const showConfirmModal = ref(false);
const pendingNewBudget = ref(0);
const modalError = ref('');

// Reusable Toast Notification State
const toastState = ref({
  key: 0,
  show: false,
  title: '',
  message: '',
  variant: 'success'
});

function showToast({ title, message, variant = 'success' }) {
  toastState.value = {
    key: toastState.value.key + 1,
    show: true,
    title,
    message,
    variant
  };
}

function closeToast() {
  toastState.value.show = false;
}

function formatPeso(amount) {
  const num = Number(amount);
  if (!Number.isFinite(num)) return '0.00';
  return num.toLocaleString('en-PH', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
}

function parseValidatedBudget(rawValue) {
  const str = String(rawValue ?? '').trim();
  if (str === '') {
    return { valid: false, error: 'Please enter a daily meal budget amount.' };
  }
  if (!/^-?\d+(\.\d+)?$/.test(str)) {
    return { valid: false, error: 'Please enter a valid numerical budget amount.' };
  }
  const num = Number(str);
  if (!Number.isFinite(num)) {
    return { valid: false, error: 'Please enter a valid numerical budget amount.' };
  }
  if (num < 0) {
    return { valid: false, error: 'Daily meal budget cannot be negative.' };
  }
  if (num > DAILY_BUDGET_MAX) {
    return { valid: false, error: 'Daily meal budget cannot exceed ₱100,000.00 per patient.' };
  }
  if (!/^\d+(\.\d{1,2})?$/.test(str)) {
    return { valid: false, error: 'Daily meal budget supports up to two decimal places only.' };
  }
  return { valid: true, value: Math.round(num * 100) / 100 };
}

const isUnchanged = computed(() => {
  const parsed = parseValidatedBudget(budgetInput.value);
  if (!parsed.valid) return false;
  return Math.abs(parsed.value - currentSavedBudget.value) < 0.005;
});

const budgetDifference = computed(() => {
  return Math.round((pendingNewBudget.value - currentSavedBudget.value) * 100) / 100;
});

watch(budgetInput, () => {
  if (validationError.value) {
    validationError.value = '';
  }
});

function syncFromStore() {
  const raw = dataStore.settings?.daily_budget_limit;
  if (raw !== undefined && raw !== null && String(raw).trim() !== '' && Number.isFinite(Number(raw))) {
    const num = Math.round(Number(raw) * 100) / 100;
    currentSavedBudget.value = num;
    budgetInput.value = num.toFixed(2);
  }
}

onMounted(async () => {
  loadingBudget.value = true;
  try {
    await dataStore.fetchSettings();
    syncFromStore();
  } finally {
    loadingBudget.value = false;
  }
});

function requestBudgetUpdate() {
  if (saving.value || loadingBudget.value) return;
  validationError.value = '';
  modalError.value = '';

  const parsed = parseValidatedBudget(budgetInput.value);
  if (!parsed.valid) {
    validationError.value = parsed.error;
    return;
  }

  if (Math.abs(parsed.value - currentSavedBudget.value) < 0.005) {
    validationError.value = 'No changes detected. Enter a different daily meal budget to update.';
    return;
  }

  pendingNewBudget.value = parsed.value;
  showConfirmModal.value = true;
}

function closeConfirmModal() {
  if (saving.value) return;
  showConfirmModal.value = false;
  modalError.value = '';
}

async function confirmBudgetUpdate() {
  if (saving.value) return;

  const previousBudget = currentSavedBudget.value;
  const targetBudget = pendingNewBudget.value;
  const formattedPayloadValue = targetBudget.toFixed(2);

  saving.value = true;
  modalError.value = '';

  try {
    const updatedSettings = await dataStore.updateSettings({
      daily_budget_limit: formattedPayloadValue
    });

    const confirmedRaw = updatedSettings?.daily_budget_limit ?? formattedPayloadValue;
    const confirmedBudget = Math.round(Number(confirmedRaw) * 100) / 100;

    currentSavedBudget.value = confirmedBudget;
    budgetInput.value = confirmedBudget.toFixed(2);
    showConfirmModal.value = false;

    showToast({
      title: 'Budget Updated Successfully',
      message: `The daily meal budget has been successfully updated from ₱${formatPeso(previousBudget)} to ₱${formatPeso(confirmedBudget)} per patient.`,
      variant: 'success'
    });
  } catch (err) {
    console.error('Failed to update daily meal budget:', err);
    // Preserve existing saved budget and retain entered budgetInput for retry
    modalError.value =
      err?.response?.data?.message || 'Unable to update the daily meal budget. Please try again.';

    showToast({
      title: 'Budget Update Failed',
      message: 'Unable to update the daily meal budget. Please try again.',
      variant: 'error'
    });
  } finally {
    saving.value = false;
  }
}
</script>
