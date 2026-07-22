<template>
  <div class="space-y-6 max-w-full overflow-hidden pb-8">
    <div class="bg-white rounded-2xl p-6 md:p-8 shadow-sm border border-gray-100 flex flex-col min-h-[calc(100vh-200px)]">
      
      <!-- Header -->
      <div class="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
        <div>
          <h2 class="text-xl font-bold text-gray-800">System Settings</h2>
          <p class="text-sm text-gray-500 mt-1">Configure global application parameters.</p>
        </div>
      </div>
      
      <!-- Settings Form -->
      <div class="max-w-2xl">
        <form @submit.prevent="saveSettings" class="space-y-6">
          <div class="bg-gray-50 p-5 rounded-xl border border-gray-100">
            <h3 class="text-sm font-bold text-gray-800 uppercase tracking-wider mb-4 flex items-center">
              <span class="w-2 h-2 rounded-full bg-emerald-500 mr-2"></span>
              Budget & Financials
            </h3>
            
            <div class="space-y-4">
              <div>
                <label class="block text-sm font-semibold text-gray-700 mb-2">Daily Budget Limit (₱)</label>
                <div class="relative">
                  <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <span class="text-gray-500 font-bold">₱</span>
                  </div>
                  <input
                    v-model.number="form.daily_budget_limit"
                    type="number"
                    step="0.01"
                    min="0"
                    required
                    class="w-full pl-8 pr-4 py-2.5 border border-gray-300 rounded-xl focus:border-[#00a67e] focus:ring-1 focus:ring-[#00a67e] outline-none transition-all"
                  />
                </div>
                <p class="text-xs text-gray-500 mt-1.5">This limit triggers a warning in the Dietitian's Meal Assignment screen when assigning daily meals.</p>
              </div>
            </div>
          </div>
          
          <div class="flex items-center space-x-3 pt-4">
            <button 
              type="submit" 
              class="bg-[#00a67e] hover:bg-[#008a61] text-white px-6 py-2.5 rounded-xl font-bold transition-colors shadow-sm flex items-center justify-center space-x-2"
              :disabled="saving"
            >
              <Save v-if="!saving" :size="18" />
              <Loader2 v-else :size="18" class="animate-spin" />
              <span>{{ saving ? 'Saving...' : 'Save Settings' }}</span>
            </button>
            <span v-if="successMsg" class="text-emerald-600 text-sm font-bold flex items-center">
              <CheckCircle2 :size="16" class="mr-1" />
              {{ successMsg }}
            </span>
            <span v-if="errorMsg" class="text-red-600 text-sm font-bold flex items-center">
              <AlertCircle :size="16" class="mr-1" />
              {{ errorMsg }}
            </span>
          </div>
        </form>
      </div>

    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useDataStore } from '@/stores/dataStore';
import { Save, Loader2, CheckCircle2, AlertCircle } from 'lucide-vue-next';

const dataStore = useDataStore();

const form = ref({
  daily_budget_limit: 150
});

const saving = ref(false);
const successMsg = ref('');
const errorMsg = ref('');

onMounted(async () => {
  await dataStore.fetchSettings();
  if (dataStore.settings?.daily_budget_limit) {
    form.value.daily_budget_limit = Number(dataStore.settings.daily_budget_limit);
  }
});

async function saveSettings() {
  saving.value = true;
  successMsg.value = '';
  errorMsg.value = '';
  try {
    await dataStore.updateSettings({
      daily_budget_limit: form.value.daily_budget_limit
    });
    successMsg.value = 'Settings saved successfully.';
    setTimeout(() => { successMsg.value = ''; }, 3000);
  } catch (e) {
    errorMsg.value = 'Failed to save settings.';
  } finally {
    saving.value = false;
  }
}
</script>
