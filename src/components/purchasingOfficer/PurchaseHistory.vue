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

    <!-- KPI Cards (Preserves unfiltered current-month total across all eligible purchases) -->
    <div class="grid grid-cols-1">
      <div class="bg-emerald-50/35 rounded-xl shadow-sm border border-emerald-200/70 p-5 flex items-center justify-between">
        <div>
          <p class="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Total Spent (Month)</p>
          <h3 class="text-2xl font-bold text-emerald-600">{{ monthlyTotalFormatted }}</h3>
        </div>
        <div class="w-12 h-12 rounded-full bg-white/90 border border-emerald-100 flex items-center justify-center text-emerald-500">
          <TrendingUp :size="22" />
        </div>
      </div>
    </div>

    <!-- Info Banner -->
    <div class="bg-violet-50 border-l-4 border-violet-500 rounded-r-xl p-4 flex items-start space-x-3">
      <Info :size="18" class="text-violet-600 mt-0.5 shrink-0" />
      <p class="text-sm text-violet-700"><strong>Auto-inventory update:</strong> When you log a market purchase, the inventory is automatically updated for each item. No need to manually stock in afterwards.</p>
    </div>

    <!-- Search, Compact Filters Dropdown & Result Count Bar -->
    <div class="space-y-2.5">
      <div class="flex flex-wrap gap-3 items-center justify-between">
        <div class="flex flex-1 flex-wrap sm:flex-nowrap items-center gap-2.5 min-w-[240px]">
          <div class="flex-1 min-w-[200px] relative">
            <Search class="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" :size="16" />
            <input
              v-model="searchQuery"
              type="text"
              placeholder="Search by reference # or ingredient name..."
              class="w-full pl-9 pr-8 py-2.5 rounded-lg border border-slate-200 focus:border-violet-500 focus:ring-1 focus:ring-violet-500 outline-none text-sm bg-white shadow-sm"
            />
            <button
              v-if="searchQuery"
              type="button"
              @click="clearSearch"
              class="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5 rounded transition-colors cursor-pointer"
              aria-label="Clear search"
              title="Clear search"
            >
              <X :size="14" />
            </button>
          </div>

          <!-- Compact Filters Dropdown Button -->
          <PurchaseFilterPopover
            v-model="appliedFilters"
            :ingredient-options="ingredientFilterOptions"
            :category-options="categoryFilterOptions"
            :purchase-type-options="purchaseTypeFilterOptions"
            align="right"
            @apply="handleApplyFilters"
            @reset="handleResetFilters"
          />
        </div>

        <!-- Dynamic Record Count -->
        <div class="text-xs font-medium text-slate-500 flex items-center gap-2 whitespace-nowrap">
          <Loader2 v-if="isLoading" :size="14" class="animate-spin text-violet-600" />
          <span>
            Showing <strong class="text-slate-800">{{ filteredTotal }}</strong> of
            <strong class="text-slate-800">{{ totalUnfiltered }}</strong> purchase records
          </span>
        </div>
      </div>

      <!-- Compact Individually Removable Active Filter Chips (Hidden when no filters active) -->
      <div v-if="activeFilterChips.length > 0" class="flex flex-wrap items-center gap-2">
        <span
          v-for="chip in activeFilterChips"
          :key="chip.key"
          class="inline-flex items-center gap-1.5 pl-2.5 pr-1.5 py-1 rounded-full text-xs font-semibold bg-violet-50 text-violet-800 border border-violet-200 shadow-2xs"
        >
          <span>{{ chip.label }}</span>
          <button
            type="button"
            @click="removeFilterChip(chip.key)"
            class="p-0.5 rounded-full text-violet-500 hover:text-violet-800 hover:bg-violet-200/70 transition-colors cursor-pointer"
            :aria-label="`Remove ${chip.label} filter`"
            :title="`Remove ${chip.label}`"
          >
            <X :size="12" />
          </button>
        </span>
      </div>
    </div>

    <!-- Records Table -->
    <div class="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
      <div class="p-5 border-b border-slate-100 bg-slate-50 flex items-center justify-between gap-3">
        <h3 class="font-bold text-slate-800">All Purchase History & Receipts</h3>
        <span v-if="hasActiveSearchOrFilters && !isLoading" class="text-xs font-semibold text-violet-700 bg-violet-50 border border-violet-200 px-2.5 py-0.5 rounded-full">
          Filtered View
        </span>
      </div>

      <!-- Inline Filter/Network Error Notice -->
      <div
        v-if="loadError"
        role="alert"
        class="mx-5 mt-4 p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-medium text-red-700 flex items-center justify-between gap-2"
      >
        <span>{{ loadError }}</span>
        <button
          type="button"
          @click="loadFilteredPurchases"
          class="px-2.5 py-1 rounded-lg bg-white border border-red-200 text-red-700 font-bold hover:bg-red-100 cursor-pointer shrink-0"
        >
          Retry
        </button>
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
          <tbody class="divide-y divide-slate-50" :class="{ 'opacity-60 transition-opacity': isLoading }">
            <tr v-for="order in displayedOrders" :key="order.id" class="hover:bg-slate-50 transition-colors">
              <td class="py-3 px-5 text-sm font-bold text-violet-700 whitespace-nowrap">{{ order.id }}</td>
              <td class="py-3 px-5 text-sm text-slate-600 whitespace-nowrap">{{ formatDate(order.date) }}</td>
              <td class="py-3 px-5 text-sm text-slate-600">
                <span class="text-xs bg-slate-100 text-slate-700 px-2 py-0.5 rounded-full font-medium">{{ order.items.length }} item{{ order.items.length !== 1 ? 's' : '' }}</span>
                <span class="ml-2 text-slate-400 text-xs hidden sm:inline">{{ order.items.slice(0, 2).map(function(i) { return i.name; }).join(', ') }}{{ order.items.length > 2 ? '...' : '' }}</span>
              </td>
              <td class="py-3 px-5 text-sm font-bold text-emerald-700 whitespace-nowrap">{{ formatCurrency(order.totalCost) }}</td>
              <td class="py-3 px-5 whitespace-nowrap">
                <button type="button" @click="viewOrder(order)" class="text-violet-600 hover:text-violet-800 text-xs font-semibold underline cursor-pointer">View Details</button>
              </td>
            </tr>
            <tr v-if="!isLoading && displayedOrders.length === 0">
              <td colspan="5" class="py-12 px-6 text-center">
                <template v-if="hasActiveSearchOrFilters">
                  <div class="max-w-sm mx-auto space-y-1.5">
                    <Search :size="28" class="mx-auto text-slate-300 mb-2" />
                    <p class="text-sm font-bold text-slate-700">No Matching Purchase Records Found</p>
                    <p class="text-xs text-slate-500">
                      Try adjusting your search or selected filters to find the purchase records you are looking for.
                    </p>
                  </div>
                </template>
                <template v-else>
                  <p class="text-sm text-slate-400">No market purchase records yet.</p>
                </template>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Pagination Footer -->
      <TablePagination
        v-if="totalUnfiltered > 0 || filteredTotal > 0"
        :current-page="currentPage"
        :per-page="perPage"
        :total-records="filteredTotal"
        :total-pages="totalPages"
        :loading="isLoading"
        accent="purple"
        select-id="purchase-history-per-page"
        @update:current-page="handlePageChange"
        @update:per-page="handlePerPageChange"
      />
    </div>

    <!-- View Record Modal (Always displays complete original receipt; closing preserves active filters) -->
    <Teleport to="body">
      <div v-if="selectedOrder" class="fixed inset-0 bg-black/50 flex items-center justify-center z-[60] p-4">
        <div class="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden" @mousedown.stop @click.stop>
          <div class="bg-gradient-to-r from-violet-700 to-indigo-500 text-white p-5 flex items-center justify-between">
            <div>
              <h3 class="font-bold text-lg">{{ selectedOrder.id }}</h3>
              <p class="text-violet-100 text-sm">{{ formatDate(selectedOrder.date) }}</p>
            </div>
            <button type="button" @click="selectedOrder = null" class="text-white hover:text-violet-200 p-1 cursor-pointer"><X :size="20" /></button>
          </div>
          <div class="p-6 space-y-4 max-h-[60vh] overflow-y-auto">
            <div>
              <p class="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Items Purchased</p>
              <div class="space-y-2">
                <div v-for="(item, idx) in selectedOrder.items" :key="item.id || idx" class="flex justify-between items-center p-3 bg-slate-50 rounded-lg">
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
            <button type="button" @click="handleVoid(selectedOrder)" class="px-5 py-2.5 bg-rose-50 text-rose-600 hover:bg-rose-100 hover:text-rose-700 border border-rose-200 rounded-lg text-sm font-semibold transition-colors flex items-center space-x-1 cursor-pointer">
              <Trash2 :size="16" />
              <span>Void Record</span>
            </button>
            <button type="button" @click="selectedOrder = null" class="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-sm font-semibold transition-colors cursor-pointer">Close</button>
          </div>
        </div>
      </div>
    </Teleport>

    <!-- Void Confirm Modal -->
    <ConfirmDialog
      :show="showVoidConfirm"
      title="Void Purchase Order"
      :message="`Are you sure you want to void ${orderToVoid?.id}? This will reverse the stock addition.`"
      confirmText="Void Purchase"
      loadingText="Voiding..."
      variant="danger"
      @cancel="closeVoidConfirm"
      @confirm="confirmVoid"
    />
  </div>
</template>

<script>
// Keep last viewed unfiltered purchase page cached across sidebar tab switches
// so returning to Purchase History renders immediately without blanking out.
const purchaseHistoryCache = {
  records: [],
  currentPage: 1,
  perPage: 15,
  totalPages: 1,
  filteredTotal: 0,
  totalUnfiltered: 0,
  monthlyTotal: null
};
</script>

<script setup>
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue';
import { useDataStore } from '@/stores/dataStore';
import { TrendingUp, Search, X, Info, CheckCircle, Trash2, Clock, Loader2 } from 'lucide-vue-next';
import { useRealtimeClock } from '@/composables/useRealtimeClock';
import { useToast } from '@/composables/useToast';
import ConfirmDialog from '@/components/ConfirmDialog.vue';
import PurchaseFilterPopover from '@/components/purchasingOfficer/PurchaseFilterPopover.vue';
import TablePagination from '@/components/common/TablePagination.vue';

const dataStore = useDataStore();
const toast = useToast();
const { currentDate, currentTime } = useRealtimeClock();

const DATE_RANGE_LABELS = {
  today: 'Today',
  yesterday: 'Yesterday',
  this_week: 'This Week',
  this_month: 'This Month',
  last_month: 'Last Month',
  custom: 'Custom Date Range'
};

function createDefaultFilters() {
  return {
    dateRange: 'all',
    dateFrom: '',
    dateTo: '',
    ingredient: '',
    category: '',
    purchaseType: '',
    amountRange: 'all',
    minAmount: '',
    maxAmount: ''
  };
}

const searchQuery = ref('');
const appliedFilters = ref(createDefaultFilters());
const selectedOrder = ref(null);
const isVoiding = ref(false);
const showVoidConfirm = ref(false);
const orderToVoid = ref(null);

// Paginated server-filtered state (hydrated from cache for instant sidebar re-entry)
const displayedOrders = ref([...purchaseHistoryCache.records]);
const currentPage = ref(purchaseHistoryCache.currentPage);
const perPage = ref(purchaseHistoryCache.perPage);
const totalPages = ref(purchaseHistoryCache.totalPages);
const filteredTotal = ref(purchaseHistoryCache.filteredTotal);
const totalUnfiltered = ref(purchaseHistoryCache.totalUnfiltered);
const serverMonthlyTotal = ref(purchaseHistoryCache.monthlyTotal);
const isLoading = ref(false);
const loadError = ref('');

let requestSeq = 0;
let activeController = null;
let searchDebounceTimer = null;

// Dynamic database-driven filter options (auto-updates as new purchases are recorded)
const ingredientFilterOptions = computed(() => {
  const list = dataStore.purchaseFilterOptions?.ingredients || [];
  return list.map((item) => (typeof item === 'string' ? item : item.name)).filter(Boolean);
});

const categoryFilterOptions = computed(() => {
  return (dataStore.purchaseFilterOptions?.categories || []).filter(Boolean);
});

const purchaseTypeFilterOptions = computed(() => {
  return (dataStore.purchaseFilterOptions?.purchase_types || []).filter(Boolean);
});

// Unfiltered monthly total across ALL eligible current-month purchases (unaffected by search/filters)
const monthlyTotal = computed(() => {
  if (serverMonthlyTotal.value !== null && Number.isFinite(serverMonthlyTotal.value)) {
    return serverMonthlyTotal.value;
  }
  const metaMonthly = dataStore.purchaseFilterOptions?.meta?.monthly_total;
  if (metaMonthly !== undefined && metaMonthly !== null && Number.isFinite(Number(metaMonthly))) {
    return Number(metaMonthly);
  }
  const now = new Date();
  return (dataStore.purchaseOrders || [])
    .filter((o) => {
      const d = new Date(o.date);
      return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    })
    .reduce((sum, o) => sum + (Number(o.totalCost) || 0), 0);
});

const monthlyTotalFormatted = computed(() => formatCurrency(monthlyTotal.value));

const activeFilterChips = computed(() => {
  const f = appliedFilters.value || {};
  const chips = [];

  if (f.dateRange && f.dateRange !== 'all') {
    if (f.dateRange === 'custom') {
      const rangeText = f.dateFrom && f.dateTo
        ? `${f.dateFrom} to ${f.dateTo}`
        : (f.dateFrom ? `From ${f.dateFrom}` : `Up to ${f.dateTo}`);
      chips.push({ key: 'dateRange', label: `Date: ${rangeText}` });
    } else {
      chips.push({ key: 'dateRange', label: `Date: ${DATE_RANGE_LABELS[f.dateRange] || f.dateRange}` });
    }
  }

  if (String(f.ingredient || '').trim()) {
    chips.push({ key: 'ingredient', label: `Ingredient: ${f.ingredient}` });
  }

  if (String(f.category || '').trim()) {
    chips.push({ key: 'category', label: `Category: ${f.category}` });
  }

  if (String(f.purchaseType || '').trim()) {
    chips.push({ key: 'purchaseType', label: `Type: ${f.purchaseType}` });
  }

  if (f.amountRange === 'custom' && (String(f.minAmount || '').trim() !== '' || String(f.maxAmount || '').trim() !== '')) {
    const minLabel = String(f.minAmount || '').trim() !== '' ? formatCurrency(Number(f.minAmount)) : '';
    const maxLabel = String(f.maxAmount || '').trim() !== '' ? formatCurrency(Number(f.maxAmount)) : '';
    const amtText = minLabel && maxLabel
      ? `${minLabel} – ${maxLabel}`
      : (minLabel ? `Min ${minLabel}` : `Max ${maxLabel}`);
    chips.push({ key: 'amountRange', label: `Amount: ${amtText}` });
  }

  return chips;
});

const hasActiveSearchOrFilters = computed(() =>
  String(searchQuery.value || '').trim().length > 0 || activeFilterChips.value.length > 0
);

function buildQueryParams() {
  const f = appliedFilters.value || {};
  const params = {
    page: currentPage.value,
    per_page: perPage.value
  };

  const q = String(searchQuery.value || '').trim();
  if (q) params.search = q;

  if (f.dateRange && f.dateRange !== 'all') {
    params.date_range = f.dateRange;
    if (f.dateRange === 'custom') {
      if (f.dateFrom) params.date_from = f.dateFrom;
      if (f.dateTo) params.date_to = f.dateTo;
    }
  }

  if (String(f.ingredient || '').trim()) {
    params.ingredient = String(f.ingredient).trim();
  }

  if (String(f.category || '').trim()) {
    params.category = String(f.category).trim();
  }

  if (String(f.purchaseType || '').trim()) {
    params.purchase_type = String(f.purchaseType).trim();
  }

  if (f.amountRange === 'custom') {
    params.amount_range = 'custom';
    if (String(f.minAmount || '').trim() !== '') params.min_amount = String(f.minAmount).trim();
    if (String(f.maxAmount || '').trim() !== '') params.max_amount = String(f.maxAmount).trim();
  }

  return params;
}

async function loadFilteredPurchases() {
  if (activeController) {
    activeController.abort();
  }
  const controller = new AbortController();
  activeController = controller;
  const seq = ++requestSeq;

  if (displayedOrders.value.length === 0) {
    isLoading.value = true;
  }
  loadError.value = '';

  try {
    const result = await dataStore.fetchFilteredPurchaseHistory(buildQueryParams(), controller.signal);
    // Ignore stale out-of-order responses
    if (seq !== requestSeq) return;

    if (result.currentPage > result.lastPage && result.lastPage >= 1) {
      currentPage.value = result.lastPage;
      loadFilteredPurchases();
      return;
    }

    displayedOrders.value = result.records;
    currentPage.value = result.currentPage;
    totalPages.value = result.lastPage;
    filteredTotal.value = result.total;
    totalUnfiltered.value = result.totalUnfiltered;
    if (result.monthlyTotal !== null) {
      serverMonthlyTotal.value = result.monthlyTotal;
    }

    if (!hasActiveSearchOrFilters.value) {
      purchaseHistoryCache.records = [...result.records];
      purchaseHistoryCache.currentPage = result.currentPage;
      purchaseHistoryCache.perPage = perPage.value;
      purchaseHistoryCache.totalPages = result.lastPage;
      purchaseHistoryCache.filteredTotal = result.total;
      purchaseHistoryCache.totalUnfiltered = result.totalUnfiltered;
      purchaseHistoryCache.monthlyTotal = serverMonthlyTotal.value;
    }
  } catch (err) {
    if (err?.code === 'ERR_CANCELED' || err?.name === 'CanceledError' || err?.name === 'AbortError') {
      return;
    }
    if (seq !== requestSeq) return;
    console.error('Error loading filtered purchase history:', err);
    loadError.value = err?.response?.data?.message || 'Unable to load purchase records. Please try again.';
  } finally {
    if (seq === requestSeq) {
      isLoading.value = false;
    }
  }
}

function handleApplyFilters() {
  currentPage.value = 1;
  loadFilteredPurchases();
}

function handleResetFilters() {
  appliedFilters.value = createDefaultFilters();
  currentPage.value = 1;
  // Retain searchQuery unless user explicitly clears it
  loadFilteredPurchases();
}

function removeFilterChip(key) {
  const next = { ...appliedFilters.value };
  if (key === 'dateRange') {
    next.dateRange = 'all';
    next.dateFrom = '';
    next.dateTo = '';
  } else if (key === 'amountRange') {
    next.amountRange = 'all';
    next.minAmount = '';
    next.maxAmount = '';
  } else if (key === 'ingredient') {
    next.ingredient = '';
  } else if (key === 'category') {
    next.category = '';
  } else if (key === 'purchaseType') {
    next.purchaseType = '';
  }
  appliedFilters.value = next;
  currentPage.value = 1;
  loadFilteredPurchases();
}

function clearSearch() {
  if (searchDebounceTimer) {
    clearTimeout(searchDebounceTimer);
    searchDebounceTimer = null;
  }
  searchQuery.value = '';
  currentPage.value = 1;
  loadFilteredPurchases();
}

function handlePageChange(nextPage) {
  currentPage.value = nextPage;
  loadFilteredPurchases();
}

function handlePerPageChange(nextPerPage) {
  perPage.value = nextPerPage;
  currentPage.value = 1;
  loadFilteredPurchases();
}

// Debounced search (280ms) resets to page 1 and combines seamlessly with active filters
watch(searchQuery, () => {
  if (searchDebounceTimer) clearTimeout(searchDebounceTimer);
  searchDebounceTimer = setTimeout(() => {
    currentPage.value = 1;
    loadFilteredPurchases();
  }, 280);
});

// Keep filter options & current view fresh if new purchases are recorded in the store
watch(
  () => (dataStore.purchaseOrders || []).length,
  (newLen, oldLen) => {
    if (oldLen > 0 && newLen !== oldLen && !isVoiding.value) {
      Promise.allSettled([
        dataStore.fetchPurchaseFilterOptions(),
        loadFilteredPurchases()
      ]);
    }
  }
);

onMounted(async () => {
  await Promise.allSettled([
    dataStore.fetchPurchaseFilterOptions(),
    loadFilteredPurchases()
  ]);
});

onBeforeUnmount(() => {
  if (searchDebounceTimer) clearTimeout(searchDebounceTimer);
  if (activeController) activeController.abort();
});

function formatDate(dateStr) {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString('en-PH', { year: 'numeric', month: 'short', day: 'numeric' });
}

function formatCurrency(val) {
  return '₱' + (Number(val) || 0).toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function viewOrder(order) {
  selectedOrder.value = order;
}

function handleVoid(order) {
  orderToVoid.value = order;
  showVoidConfirm.value = true;
}

function closeVoidConfirm() {
  showVoidConfirm.value = false;
  orderToVoid.value = null;
}

async function confirmVoid() {
  if (isVoiding.value || !orderToVoid.value) return;
  const targetOrderId = orderToVoid.value.id;
  isVoiding.value = true;
  try {
    await dataStore.voidPurchaseOrder(targetOrderId);
    selectedOrder.value = null;
    closeVoidConfirm();
    toast.success(
      'Stock Adjustment Saved Successfully',
      `Purchase order ${targetOrderId} has been voided and inventory stock adjusted.`
    );
    // Refresh active filtered view & dynamic filter options without resetting active filters
    Promise.allSettled([
      dataStore.fetchPurchaseFilterOptions(),
      loadFilteredPurchases()
    ]);
  } catch (e) {
    closeVoidConfirm();
    toast.error(
      'Inventory Update Failed',
      e?.response?.status === 422 && e?.response?.data?.message
        ? e.response.data.message
        : 'Unable to void the purchase order. Please try again.'
    );
  } finally {
    isVoiding.value = false;
  }
}
</script>
