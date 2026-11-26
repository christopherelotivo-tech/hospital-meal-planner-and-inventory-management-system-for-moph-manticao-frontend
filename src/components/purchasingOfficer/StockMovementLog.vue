<template>
  <div class="space-y-6">
    <!-- Summary Cards -->
    <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
      <div class="bg-emerald-50/35 rounded-xl shadow-sm border border-emerald-200/70 p-6">
        <div class="flex justify-between items-start">
          <div>
            <p class="text-gray-600 text-sm font-medium">Total Stock In</p>
            <p class="text-3xl font-bold text-gray-900 mt-2">{{ stockInCount }}</p>
            <p class="text-sm text-green-600 font-medium mt-1">Transactions</p>
          </div>
          <TrendingUp class="text-green-400 bg-green-50 p-2 rounded-full" :size="32" />
        </div>
      </div>

      <div class="bg-red-50/35 rounded-xl shadow-sm border border-red-200/70 p-6">
        <div class="flex justify-between items-start">
          <div>
            <p class="text-gray-600 text-sm font-medium">Total Deductions</p>
            <p class="text-3xl font-bold text-gray-900 mt-2">{{ deductionCount }}</p>
            <p class="text-sm text-red-600 font-medium mt-1">Transactions</p>
          </div>
          <TrendingDown class="text-red-400 bg-red-50 p-2 rounded-full" :size="32" />
        </div>
      </div>

      <div class="bg-blue-50/35 rounded-xl shadow-sm border border-blue-200/70 p-6">
        <div class="flex justify-between items-start">
          <div>
            <p class="text-gray-600 text-sm font-medium">Adjustments</p>
            <p class="text-3xl font-bold text-gray-900 mt-2">{{ adjustmentCount }}</p>
            <p class="text-sm text-blue-600 font-medium mt-1">Corrections Made</p>
          </div>
          <Calendar class="text-blue-400 bg-blue-50 p-2 rounded-full" :size="32" />
        </div>
      </div>
    </div>

    <!-- Search and Filters -->
    <div class="bg-white rounded-lg shadow p-6">
      <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">Search</label>
          <input v-model="searchQuery" @input="searchQuery = toTitleCase($event.target.value)" type="text" placeholder="Search by item name or reference" class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent">
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">Filter by Action</label>
          <select v-model="actionFilter" class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent">
            <option value="All Actions">All Actions</option>
            <option value="Stock In">Stock In</option>
            <option value="Deduction">Deduction</option>
            <option value="Adjustment">Adjustment</option>
          </select>
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">Filter by Date</label>
          <input v-model="dateFilter" type="date" placeholder="mm/dd/yyyy" class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent">
        </div>
      </div>
    </div>

    <!-- Stock Movement Log Table -->
    <div class="bg-white rounded-lg shadow overflow-hidden">
      <div class="px-6 py-4 border-b border-gray-200">
        <h2 class="text-lg font-bold text-gray-900">Stock Movement Log</h2>
        <p class="text-sm text-gray-600 mt-1">Track all inventory transactions including stock-in and production deductions</p>
      </div>
      <div class="overflow-x-auto">
        <table class="w-full">
          <thead class="bg-gray-50 border-b border-gray-200">
            <tr>
              <th class="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Date & Time</th>
              <th class="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Item Name</th>
              <th class="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Action</th>
              <th class="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Quantity</th>
              <th class="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Reference</th>
              <th class="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Performed By</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-200">
            <tr v-for="log in filteredLogs" :key="log.id" class="hover:bg-gray-50">
              <td class="px-6 py-4 text-sm text-gray-600">{{ new Date(log.timestamp).toLocaleString() }}</td>
              <td class="px-6 py-4 text-sm text-gray-900 font-medium">{{ log.itemName }}</td>
              <td class="px-6 py-4 text-sm">
                <span class="px-2 py-1 rounded-full text-xs font-semibold"
                      :class="{
                        'bg-green-100 text-green-700': log.action === 'Stock In',
                        'bg-red-100 text-red-700': log.action === 'Deduction',
                        'bg-blue-100 text-blue-700': log.action === 'Adjustment'
                      }">
                  {{ log.action }}
                </span>
              </td>
              <td class="px-6 py-4 text-sm text-gray-900">{{ log.quantity }}</td>
              <td class="px-6 py-4 text-sm text-gray-600">{{ log.reference }}</td>
              <td class="px-6 py-4 text-sm text-gray-600">{{ log.performedBy }}</td>
            </tr>
            <tr v-if="filteredLogs.length === 0">
              <td colspan="6" class="px-6 py-8 text-center text-sm text-gray-500">
                No stock movement logs found.
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';
import { TrendingUp, TrendingDown, Calendar } from 'lucide-vue-next';
import { useDataStore, getLocalDateStr } from '@/stores/dataStore';

const dataStore = useDataStore();

const searchQuery = ref('');
const actionFilter = ref('All Actions');
const dateFilter = ref('');

const filteredLogs = computed(() => {
  let logs = dataStore.stockMovementLogs || [];

  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase();
    logs = logs.filter(log => 
      log.itemName.toLowerCase().includes(query) || 
      log.reference.toLowerCase().includes(query)
    );
  }

  if (actionFilter.value !== 'All Actions') {
    logs = logs.filter(log => log.action === actionFilter.value);
  }

  if (dateFilter.value) {
    logs = logs.filter(log => {
      const logDate = getLocalDateStr(new Date(log.timestamp || log.createdAt));
      return logDate === dateFilter.value;
    });
  }

  return logs.sort((a, b) => {
    const timeA = a.updatedAt ? new Date(a.updatedAt).getTime() : new Date(a.timestamp).getTime();
    const timeB = b.updatedAt ? new Date(b.updatedAt).getTime() : new Date(b.timestamp).getTime();
    return timeB - timeA;
  });
});

const stockInCount = computed(() => (dataStore.stockMovementLogs || []).filter(l => l.action === 'Stock In').length);
const deductionCount = computed(() => (dataStore.stockMovementLogs || []).filter(l => l.action === 'Deduction').length);
const adjustmentCount = computed(() => (dataStore.stockMovementLogs || []).filter(l => l.action === 'Adjustment').length);

function toTitleCase(str) {
  if (!str) return '';
  return str.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
}
</script>

<style scoped>
</style>
