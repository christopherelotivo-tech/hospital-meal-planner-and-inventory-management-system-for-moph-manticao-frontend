<template>
  <div class="space-y-6 w-full max-w-full overflow-x-hidden pb-8">

    <!-- Header Banner -->
    <div class="w-full rounded-2xl shadow-sm px-6 py-8 flex justify-between items-center text-white bg-gradient-to-r from-violet-700 to-indigo-500">
      <div>
        <h2 class="text-2xl font-semibold tracking-tight">Market Purchase Records</h2>
        <p class="text-violet-100 text-sm mt-1">Log daily market purchases — inventory updates automatically</p>
      </div>
      <div class="text-right hidden sm:block">
        <p class="text-xs uppercase tracking-wider text-violet-100 font-semibold">{{ currentDate }}</p>
        <p class="text-2xl font-bold font-mono tracking-tight mt-1 text-white flex items-center justify-end space-x-2">
          <Clock :size="20" class="text-violet-100" />
          <span>{{ currentTime }}</span>
        </p>
      </div>
    </div>

    <!-- KPI Cards -->
    <div class="grid grid-cols-1">
      <div class="bg-white rounded-xl shadow-sm border border-slate-100 p-5 flex items-center justify-between">
        <div>
          <p class="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Total Spent (Month)</p>
          <h3 class="text-2xl font-bold text-emerald-600">{{ monthlyTotalFormatted }}</h3>
        </div>
        <div class="w-12 h-12 rounded-full bg-emerald-50 flex items-center justify-center text-emerald-500">
          <TrendingUp :size="22" />
        </div>
      </div>
    </div>

    <!-- Info Banner -->
    <div class="bg-violet-50 border-l-4 border-violet-500 rounded-r-xl p-4 flex items-start space-x-3">
      <Info :size="18" class="text-violet-600 mt-0.5 shrink-0" />
      <p class="text-sm text-violet-700"><strong>Auto-inventory update:</strong> When you log a market purchase, the inventory is automatically updated for each item. No need to manually stock in afterwards.</p>
    </div>

    <!-- Action Bar -->
    <div class="flex flex-wrap gap-3 items-center">
      <div class="flex-1 min-w-[200px] relative">
        <Search class="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" :size="16" />
        <input v-model="searchQuery" @input="searchQuery = toTitleCase($event.target.value)" type="text" placeholder="Search records..." class="w-full pl-9 pr-4 py-2.5 rounded-lg border border-slate-200 focus:border-violet-500 focus:ring-1 focus:ring-violet-500 outline-none text-sm bg-white shadow-sm" />
      </div>
    </div>

    <!-- Records Table -->
    <div class="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
      <div class="p-5 border-b border-slate-100 bg-slate-50">
        <h3 class="font-bold text-slate-800">All Purchase History & Receipts</h3>
      </div>
      <div class="overflow-x-auto">
        <table class="w-full text-left border-collapse">
          <thead>
            <tr class="border-b border-slate-100 text-xs font-semibold text-slate-500 uppercase tracking-wider bg-white">
              <th class="py-3 px-5">Record #</th>
              <th class="py-3 px-5">Date</th>
              <th class="py-3 px-5">Items Bought</th>
              <th class="py-3 px-5">Total Spent</th>
              <th class="py-3 px-5">Action</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-50">
            <tr v-for="order in filteredOrders" :key="order.id" class="hover:bg-slate-50 transition-colors">
              <td class="py-3 px-5 text-sm font-bold text-violet-700">{{ order.id }}</td>
              <td class="py-3 px-5 text-sm text-slate-600">{{ formatDate(order.date) }}</td>
              <td class="py-3 px-5 text-sm text-slate-600">
                <span class="text-xs bg-slate-100 text-slate-700 px-2 py-0.5 rounded-full font-medium">{{ order.items.length }} item{{ order.items.length !== 1 ? 's' : '' }}</span>
                <span class="ml-2 text-slate-400 text-xs hidden sm:inline">{{ order.items.slice(0, 2).map(function(i) { return i.name; }).join(', ') }}{{ order.items.length > 2 ? '...' : '' }}</span>
              </td>
              <td class="py-3 px-5 text-sm font-bold text-emerald-700">{{ formatCurrency(order.totalCost) }}</td>
              <td class="py-3 px-5">
                <button @click="viewOrder(order)" class="text-violet-600 hover:text-violet-800 text-xs font-semibold underline">View Details</button>
              </td>
            </tr>
            <tr v-if="filteredOrders.length === 0">
              <td colspan="6" class="py-10 text-center text-sm text-slate-400">No market purchase records yet.</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- View Record Modal -->
    <div v-if="selectedOrder" class="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div class="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden" @click.stop>
        <div class="bg-gradient-to-r from-violet-700 to-indigo-500 text-white p-5 flex items-center justify-between">
          <div>
            <h3 class="font-bold text-lg">{{ selectedOrder.id }}</h3>
            <p class="text-violet-100 text-sm">{{ formatDate(selectedOrder.date) }}</p>
          </div>
          <button @click="selectedOrder = null" class="text-white hover:text-violet-200 p-1"><X :size="20" /></button>
        </div>
        <div class="p-6 space-y-4 max-h-[60vh] overflow-y-auto">
          <div>
            <p class="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Items Purchased</p>
            <div class="space-y-2">
              <div v-for="(item, idx) in selectedOrder.items" :key="idx" class="flex justify-between items-center p-3 bg-slate-50 rounded-lg">
                <div>
                  <p class="text-sm font-semibold text-slate-800">{{ item.name }}</p>
                  <p class="text-xs text-slate-500">{{ item.qty }} {{ item.unit }}</p>
                </div>
                <p class="text-sm font-bold text-slate-700">{{ formatCurrency(item.cost) }}</p>
              </div>
            </div>
          </div>
          <div class="border-t border-slate-100 pt-4 flex justify-between items-center">
            <span class="font-bold text-slate-700">Total Spent</span>
            <span class="font-bold text-xl text-emerald-600">{{ formatCurrency(selectedOrder.totalCost) }}</span>
          </div>
          <div class="bg-green-50 border border-green-200 rounded-lg p-3 flex items-center space-x-2 text-sm text-green-700">
            <CheckCircle :size="16" class="shrink-0" />
            <span>Inventory was automatically updated when this record was saved.</span>
          </div>
          <p v-if="selectedOrder.notes" class="text-xs text-slate-500 bg-slate-50 rounded-lg p-3">Notes: {{ selectedOrder.notes }}</p>
        </div>
        <div class="px-6 pb-5 flex justify-end space-x-3">
          <button @click="handleVoid(selectedOrder)" class="px-5 py-2.5 bg-rose-50 text-rose-600 hover:bg-rose-100 hover:text-rose-700 border border-rose-200 rounded-lg text-sm font-semibold transition-colors flex items-center space-x-1">
            <Trash2 :size="16" />
            <span>Void Record</span>
          </button>
          <button @click="selectedOrder = null" class="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-sm font-semibold transition-colors">Close</button>
        </div>
      </div>
    </div>



  </div>
  <!-- Void Confirm Modal -->
  <ConfirmDialog
    :show="showVoidConfirm"
    title="Void Purchase Order"
    :message="`Are you sure you want to void PO-${orderToVoid?.id}? This will reverse the stock addition.`"
    confirmText="Void Purchase"
    loadingText="Voiding..."
    variant="danger"
    @cancel="closeVoidConfirm"
    @confirm="confirmVoid"
  />

</template>

<script setup>
import { ref, computed } from 'vue';
import { useDataStore } from '@/stores/dataStore';
import { ShoppingBag, Calendar, TrendingUp, Search, Plus, X, Info, MapPin, CheckCircle, Trash2, Clock } from 'lucide-vue-next';
import { useRealtimeClock } from '@/composables/useRealtimeClock';

const dataStore = useDataStore();
const { currentDate, currentTime, greeting } = useRealtimeClock();

const searchQuery = ref('');
const selectedOrder = ref(null);

const purchaseOrders = computed(function() { return dataStore.purchaseOrders || []; });

const monthlyCount = computed(function() {
  const now = new Date();
  return purchaseOrders.value.filter(function(o) {
    const d = new Date(o.date);
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  }).length;
});

const monthlyTotal = computed(function() {
  const now = new Date();
  return purchaseOrders.value
    .filter(function(o) {
      const d = new Date(o.date);
      return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    })
    .reduce(function(sum, o) { return sum + o.totalCost; }, 0);
});

const monthlyTotalFormatted = computed(function() { return formatCurrency(monthlyTotal.value); });

const filteredOrders = computed(function() {
  var list = purchaseOrders.value.slice().sort(function(a, b) {
    const timeA = a.updatedAt ? new Date(a.updatedAt).getTime() : (a.createdAt ? new Date(a.createdAt).getTime() : new Date(a.date).getTime());
    const timeB = b.updatedAt ? new Date(b.updatedAt).getTime() : (b.createdAt ? new Date(b.createdAt).getTime() : new Date(b.date).getTime());
    return timeB - timeA;
  });
  if (searchQuery.value) {
    var q = searchQuery.value.toLowerCase();
    list = list.filter(function(o) {
      return o.id.toLowerCase().includes(q);
    });
  }
  return list;
});

function formatDate(dateStr) {
  return new Date(dateStr).toLocaleDateString('en-PH', { year: 'numeric', month: 'short', day: 'numeric' });
}

function formatCurrency(val) {
  return 'P' + (val || 0).toLocaleString('en-PH', { minimumFractionDigits: 2 });
}

function viewOrder(order) { selectedOrder.value = order; }

  import ConfirmDialog from '@/components/ConfirmDialog.vue';

const showVoidConfirm = ref(false);
const orderToVoid = ref(null);

function handleVoid(order) {
  orderToVoid.value = order;
  showVoidConfirm.value = true;
}

function closeVoidConfirm() {
  showVoidConfirm.value = false;
  orderToVoid.value = null;
}

async function confirmVoid() {
  if (!orderToVoid.value) return;
  try {
    await dataStore.voidPurchaseOrder(orderToVoid.value.id);
    selectedOrder.value = null;
  } catch (e) {
    alert('Failed to void purchase.');
  } finally {
    closeVoidConfirm();
  }
}



function toTitleCase(str) {
  if (!str) return '';
  return str.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
}
</script>
