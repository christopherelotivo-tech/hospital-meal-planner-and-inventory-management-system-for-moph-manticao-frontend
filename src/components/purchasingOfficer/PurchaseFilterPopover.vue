<template>
  <div class="relative inline-flex shrink-0" ref="triggerWrapperRef">
    <!-- Compact Filters Trigger Button -->
    <button
      ref="triggerButtonRef"
      type="button"
      @click="togglePopover"
      :aria-expanded="isOpen"
      aria-haspopup="dialog"
      class="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border text-sm font-semibold transition-all cursor-pointer select-none whitespace-nowrap focus:outline-none shadow-sm"
      :class="isOpen || activeCount > 0
        ? 'bg-violet-50 border-violet-500 text-violet-700 ring-2 ring-violet-100'
        : 'bg-white border-slate-200 text-slate-700 hover:border-violet-300 hover:bg-violet-50/40 hover:text-violet-700'"
    >
      <Filter :size="16" :class="isOpen || activeCount > 0 ? 'text-violet-600' : 'text-slate-500'" />
      <span>{{ buttonLabel }}</span>
      <ChevronDown
        :size="15"
        class="transition-transform duration-150"
        :class="isOpen ? 'rotate-180 text-violet-600' : (activeCount > 0 ? 'text-violet-600' : 'text-slate-400')"
      />
    </button>

    <!-- Viewport-Safe Overlay Popover Panel -->
    <Teleport to="body">
      <transition
        enter-active-class="transition duration-150 ease-out"
        enter-from-class="opacity-0 -translate-y-1.5 scale-[0.98]"
        enter-to-class="opacity-100 translate-y-0 scale-100"
        leave-active-class="transition duration-120 ease-in"
        leave-from-class="opacity-100 translate-y-0 scale-100"
        leave-to-class="opacity-0 -translate-y-1.5 scale-[0.98]"
      >
        <div
          v-if="isOpen"
          ref="popoverRef"
          :style="popoverStyle"
          role="dialog"
          aria-label="Filter Purchase Records"
          @mousedown.stop
          @click.stop
          class="fixed z-[9980] bg-white rounded-2xl border border-slate-200 shadow-2xl shadow-slate-900/15 flex flex-col overflow-hidden"
        >
          <!-- Panel Header -->
          <div class="px-4 py-3.5 border-b border-slate-100 bg-gradient-to-r from-violet-50/80 to-white flex items-center justify-between gap-3 shrink-0">
            <div class="flex items-center gap-2 min-w-0">
              <div class="w-7 h-7 rounded-lg bg-violet-600 text-white flex items-center justify-center shrink-0 shadow-xs">
                <Filter :size="14" />
              </div>
              <div class="min-w-0">
                <h3 class="text-sm font-bold text-slate-900 leading-tight">Filter Purchase Records</h3>
                <p class="text-[11px] text-slate-500 leading-tight mt-0.5">
                  Combine criteria to narrow purchase receipts
                </p>
              </div>
            </div>

            <button
              type="button"
              @click="handleResetAll"
              :disabled="!canReset"
              class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors shrink-0"
              :class="canReset
                ? 'text-violet-700 hover:bg-violet-100/70 cursor-pointer'
                : 'text-slate-300 cursor-not-allowed'"
              title="Reset all filters to defaults"
            >
              <RotateCcw :size="13" />
              <span>Reset All</span>
            </button>
          </div>

          <!-- Vertically Stacked Filter Fields -->
          <div class="p-4 space-y-3.5 overflow-y-auto overscroll-contain" :style="{ maxHeight: bodyMaxHeight }">
            <!-- Inline Validation Error -->
            <div
              v-if="validationError"
              role="alert"
              class="p-2.5 rounded-xl bg-red-50 border border-red-200 text-xs font-medium text-red-700 flex items-start gap-2"
            >
              <AlertCircle :size="14" class="text-red-500 shrink-0 mt-0.5" />
              <span>{{ validationError }}</span>
            </div>

            <!-- 1. Date Range -->
            <div class="space-y-1.5">
              <label class="block text-xs font-bold text-slate-700 tracking-tight">Date Range</label>
              <SearchableFilterDropdown
                :ref="(el) => setDropdownRef('dateRange', el)"
                :model-value="draft.dateRangeLabel"
                @update:model-value="handleDateRangeChange"
                :options="dateRangeOptionLabels"
                default-label="All Dates"
                search-placeholder="Search date range..."
                :icon="Calendar"
                :sort-options="false"
                accent="violet"
                :teleport-menu="true"
              />
              <div v-if="draft.dateRange === 'custom'" class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1.5">
                <div>
                  <label class="block text-[11px] font-semibold text-slate-600 mb-1">From Date</label>
                  <input
                    v-model="draft.dateFrom"
                    type="date"
                    :max="draft.dateTo || undefined"
                    @input="validationError = ''"
                    class="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-800 bg-white focus:outline-none focus:border-violet-600 focus:ring-1 focus:ring-violet-500"
                  />
                </div>
                <div>
                  <label class="block text-[11px] font-semibold text-slate-600 mb-1">To Date</label>
                  <input
                    v-model="draft.dateTo"
                    type="date"
                    :min="draft.dateFrom || undefined"
                    @input="validationError = ''"
                    class="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-800 bg-white focus:outline-none focus:border-violet-600 focus:ring-1 focus:ring-violet-500"
                  />
                </div>
              </div>
            </div>

            <!-- 2. Purchased Ingredient -->
            <div class="space-y-1.5">
              <label class="block text-xs font-bold text-slate-700 tracking-tight">Purchased Ingredient</label>
              <SearchableFilterDropdown
                :ref="(el) => setDropdownRef('ingredient', el)"
                :model-value="draft.ingredient"
                @update:model-value="(val) => { draft.ingredient = val; validationError = ''; }"
                :options="ingredientOptions"
                default-label="All Ingredients"
                search-placeholder="Search purchased ingredient..."
                :icon="Package"
                :sort-options="true"
                accent="violet"
                :teleport-menu="true"
              />
            </div>

            <!-- 3. Provincial Report Category -->
            <div class="space-y-1.5">
              <label class="block text-xs font-bold text-slate-700 tracking-tight">Provincial Report Category</label>
              <SearchableFilterDropdown
                :ref="(el) => setDropdownRef('category', el)"
                :model-value="draft.category"
                @update:model-value="(val) => { draft.category = val; validationError = ''; }"
                :options="categoryOptions"
                default-label="All Categories"
                search-placeholder="Search report category..."
                :icon="Layers"
                :sort-options="true"
                accent="violet"
                :teleport-menu="true"
              />
            </div>

            <!-- 4. Purchase Type -->
            <div class="space-y-1.5">
              <label class="block text-xs font-bold text-slate-700 tracking-tight">Purchase Type</label>
              <SearchableFilterDropdown
                :ref="(el) => setDropdownRef('purchaseType', el)"
                :model-value="draft.purchaseType"
                @update:model-value="(val) => { draft.purchaseType = val; validationError = ''; }"
                :options="purchaseTypeOptions"
                default-label="All Purchase Types"
                search-placeholder="Search purchase type..."
                :icon="Tag"
                :sort-options="false"
                accent="violet"
                :teleport-menu="true"
              />
            </div>

            <!-- 5. Total Purchase Amount -->
            <div class="space-y-1.5">
              <label class="block text-xs font-bold text-slate-700 tracking-tight">Total Purchase Amount</label>
              <SearchableFilterDropdown
                :ref="(el) => setDropdownRef('amountRange', el)"
                :model-value="draft.amountRangeLabel"
                @update:model-value="handleAmountRangeChange"
                :options="['Custom Amount Range']"
                default-label="All Amounts"
                search-placeholder="Select amount range..."
                :icon="Banknote"
                :sort-options="false"
                accent="violet"
                :teleport-menu="true"
              />
              <div v-if="draft.amountRange === 'custom'" class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1.5">
                <div>
                  <label class="block text-[11px] font-semibold text-slate-600 mb-1">Minimum Amount (₱)</label>
                  <div class="relative">
                    <span class="absolute left-2.5 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400 pointer-events-none">₱</span>
                    <input
                      v-model="draft.minAmount"
                      type="number"
                      step="0.01"
                      min="0"
                      placeholder="0.00"
                      @input="validationError = ''"
                      class="w-full pl-6 pr-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-800 bg-white focus:outline-none focus:border-violet-600 focus:ring-1 focus:ring-violet-500"
                    />
                  </div>
                </div>
                <div>
                  <label class="block text-[11px] font-semibold text-slate-600 mb-1">Maximum Amount (₱)</label>
                  <div class="relative">
                    <span class="absolute left-2.5 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400 pointer-events-none">₱</span>
                    <input
                      v-model="draft.maxAmount"
                      type="number"
                      step="0.01"
                      min="0"
                      placeholder="0.00"
                      @input="validationError = ''"
                      class="w-full pl-6 pr-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-800 bg-white focus:outline-none focus:border-violet-600 focus:ring-1 focus:ring-violet-500"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Panel Footer -->
          <div class="px-4 py-3 border-t border-slate-100 bg-slate-50/80 flex items-center justify-between gap-3 shrink-0">
            <span class="text-[11px] font-medium text-slate-500">
              <template v-if="draftActiveCount > 0">
                <strong class="text-violet-700">{{ draftActiveCount }}</strong>
                {{ draftActiveCount === 1 ? 'filter' : 'filters' }} selected
              </template>
              <template v-else>
                Showing all records
              </template>
            </span>

            <button
              type="button"
              @click="handleApply"
              class="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-700 active:scale-[0.98] text-white text-xs font-bold shadow-sm transition-all cursor-pointer"
            >
              <Check :size="14" />
              <span>Apply Filters</span>
            </button>
          </div>
        </div>
      </transition>
    </Teleport>
  </div>
</template>

<script setup>
import { ref, computed, nextTick, onMounted, onBeforeUnmount } from 'vue';
import {
  Filter,
  ChevronDown,
  RotateCcw,
  Check,
  Calendar,
  Package,
  Layers,
  Tag,
  Banknote,
  AlertCircle
} from 'lucide-vue-next';
import SearchableFilterDropdown from '@/components/common/SearchableFilterDropdown.vue';

const DATE_RANGE_MAP = {
  'Today': 'today',
  'Yesterday': 'yesterday',
  'This Week': 'this_week',
  'This Month': 'this_month',
  'Last Month': 'last_month',
  'Custom Date Range': 'custom'
};

const DATE_RANGE_LABELS = {
  today: 'Today',
  yesterday: 'Yesterday',
  this_week: 'This Week',
  this_month: 'This Month',
  last_month: 'Last Month',
  custom: 'Custom Date Range'
};

const dateRangeOptionLabels = Object.keys(DATE_RANGE_MAP);

const props = defineProps({
  modelValue: {
    type: Object,
    required: true
  },
  ingredientOptions: {
    type: Array,
    default: () => []
  },
  categoryOptions: {
    type: Array,
    default: () => []
  },
  purchaseTypeOptions: {
    type: Array,
    default: () => []
  },
  align: {
    type: String,
    default: 'right'
  }
});

const emit = defineEmits(['update:modelValue', 'apply', 'reset']);

const triggerWrapperRef = ref(null);
const triggerButtonRef = ref(null);
const popoverRef = ref(null);
const isOpen = ref(false);
const validationError = ref('');
const popoverStyle = ref({});
const bodyMaxHeight = ref('420px');
const dropdownRefs = {};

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

const draft = ref({
  ...createDefaultFilters(),
  dateRangeLabel: '',
  amountRangeLabel: ''
});

function setDropdownRef(key, el) {
  if (el) dropdownRefs[key] = el;
  else delete dropdownRefs[key];
}

function syncDraftFromApplied() {
  const m = props.modelValue || {};
  const dr = m.dateRange || 'all';
  const ar = m.amountRange || 'all';
  draft.value = {
    dateRange: dr,
    dateRangeLabel: DATE_RANGE_LABELS[dr] || '',
    dateFrom: String(m.dateFrom || ''),
    dateTo: String(m.dateTo || ''),
    ingredient: String(m.ingredient || ''),
    category: String(m.category || ''),
    purchaseType: String(m.purchaseType || ''),
    amountRange: ar,
    amountRangeLabel: ar === 'custom' ? 'Custom Amount Range' : '',
    minAmount: m.minAmount !== undefined && m.minAmount !== null ? String(m.minAmount) : '',
    maxAmount: m.maxAmount !== undefined && m.maxAmount !== null ? String(m.maxAmount) : ''
  };
  validationError.value = '';
}

function countNonDefaultFilters(state) {
  if (!state) return 0;
  let count = 0;
  if (state.dateRange && state.dateRange !== 'all') count++;
  if (String(state.ingredient || '').trim()) count++;
  if (String(state.category || '').trim()) count++;
  if (String(state.purchaseType || '').trim()) count++;
  if (state.amountRange === 'custom' && (String(state.minAmount || '').trim() !== '' || String(state.maxAmount || '').trim() !== '')) {
    count++;
  }
  return count;
}

const activeCount = computed(() => countNonDefaultFilters(props.modelValue));
const draftActiveCount = computed(() => {
  let count = countNonDefaultFilters(draft.value);
  // Count custom amount range if selected in draft even before typing
  if (draft.value.amountRange === 'custom' && String(draft.value.minAmount || '').trim() === '' && String(draft.value.maxAmount || '').trim() === '') {
    count++;
  }
  return count;
});

const canReset = computed(() => activeCount.value > 0 || draftActiveCount.value > 0);
const buttonLabel = computed(() => (activeCount.value > 0 ? `Filters (${activeCount.value})` : 'Filters'));

function handleDateRangeChange(label) {
  validationError.value = '';
  const code = DATE_RANGE_MAP[label] || 'all';
  draft.value.dateRangeLabel = label || '';
  draft.value.dateRange = code;
  if (code !== 'custom') {
    draft.value.dateFrom = '';
    draft.value.dateTo = '';
  }
  nextTick(updatePopoverPosition);
}

function handleAmountRangeChange(label) {
  validationError.value = '';
  if (label === 'Custom Amount Range') {
    draft.value.amountRangeLabel = 'Custom Amount Range';
    draft.value.amountRange = 'custom';
  } else {
    draft.value.amountRangeLabel = '';
    draft.value.amountRange = 'all';
    draft.value.minAmount = '';
    draft.value.maxAmount = '';
  }
  nextTick(updatePopoverPosition);
}

function closeAllChildDropdowns() {
  for (const child of Object.values(dropdownRefs)) {
    child?.close?.();
  }
}

function hasOpenChildDropdown() {
  return Object.values(dropdownRefs).some((child) => Boolean(child?.isOpen));
}

function updatePopoverPosition() {
  if (!triggerButtonRef.value || typeof window === 'undefined') return;
  const rect = triggerButtonRef.value.getBoundingClientRect();
  const viewportWidth = window.innerWidth;
  const viewportHeight = window.innerHeight;
  const horizontalMargin = 12;
  const desiredWidth = Math.min(410, viewportWidth - horizontalMargin * 2);

  let left = props.align === 'right' ? rect.right - desiredWidth : rect.left;
  if (left + desiredWidth > viewportWidth - horizontalMargin) {
    left = viewportWidth - desiredWidth - horizontalMargin;
  }
  if (left < horizontalMargin) {
    left = horizontalMargin;
  }

  const gap = 8;
  const spaceBelow = viewportHeight - rect.bottom - gap - 12;
  const spaceAbove = rect.top - gap - 12;
  const openAbove = spaceBelow < 320 && spaceAbove > spaceBelow;

  const availableHeight = Math.max(240, Math.min(openAbove ? spaceAbove : spaceBelow, viewportHeight - 32));
  bodyMaxHeight.value = `${Math.max(160, availableHeight - 120)}px`;

  const style = {
    width: `${Math.round(desiredWidth)}px`,
    left: `${Math.round(left)}px`
  };

  if (openAbove) {
    style.bottom = `${Math.round(Math.max(12, viewportHeight - rect.top + gap))}px`;
  } else {
    style.top = `${Math.round(Math.max(12, rect.bottom + gap))}px`;
  }

  popoverStyle.value = style;
}

function togglePopover() {
  if (isOpen.value) {
    dismissPopover();
  } else {
    syncDraftFromApplied();
    isOpen.value = true;
    updatePopoverPosition();
    nextTick(updatePopoverPosition);
  }
}

function dismissPopover() {
  closeAllChildDropdowns();
  isOpen.value = false;
  syncDraftFromApplied();
}

function validateMoneyField(raw, fieldLabel) {
  const str = String(raw ?? '').trim();
  if (str === '') return { valid: true, value: '' };
  if (!/^\d+(\.\d{1,2})?$/.test(str)) {
    return {
      valid: false,
      error: `${fieldLabel} must be a non-negative number with up to 2 decimal places.`
    };
  }
  const num = Number(str);
  if (!Number.isFinite(num) || num < 0) {
    return {
      valid: false,
      error: `${fieldLabel} cannot be negative or invalid.`
    };
  }
  return { valid: true, value: str, num };
}

function handleApply() {
  validationError.value = '';

  // Validate Custom Date Range
  if (draft.value.dateRange === 'custom') {
    const from = String(draft.value.dateFrom || '').trim();
    const to = String(draft.value.dateTo || '').trim();
    if (!from && !to) {
      validationError.value = 'Please select at least a From Date or To Date for the custom date range.';
      return;
    }
    if (from && to && from > to) {
      validationError.value = 'From Date cannot be later than To Date.';
      return;
    }
  }

  // Validate Custom Amount Range
  let cleanMin = '';
  let cleanMax = '';
  if (draft.value.amountRange === 'custom') {
    const minCheck = validateMoneyField(draft.value.minAmount, 'Minimum Amount');
    if (!minCheck.valid) {
      validationError.value = minCheck.error;
      return;
    }
    const maxCheck = validateMoneyField(draft.value.maxAmount, 'Maximum Amount');
    if (!maxCheck.valid) {
      validationError.value = maxCheck.error;
      return;
    }
    if (minCheck.value === '' && maxCheck.value === '') {
      validationError.value = 'Please enter at least a Minimum Amount or Maximum Amount.';
      return;
    }
    if (minCheck.value !== '' && maxCheck.value !== '' && minCheck.num > maxCheck.num) {
      validationError.value = 'Minimum Amount cannot exceed Maximum Amount.';
      return;
    }
    cleanMin = minCheck.value;
    cleanMax = maxCheck.value;
  }

  closeAllChildDropdowns();
  const applied = {
    dateRange: draft.value.dateRange || 'all',
    dateFrom: draft.value.dateRange === 'custom' ? String(draft.value.dateFrom || '').trim() : '',
    dateTo: draft.value.dateRange === 'custom' ? String(draft.value.dateTo || '').trim() : '',
    ingredient: String(draft.value.ingredient || '').trim(),
    category: String(draft.value.category || '').trim(),
    purchaseType: String(draft.value.purchaseType || '').trim(),
    amountRange: draft.value.amountRange === 'custom' ? 'custom' : 'all',
    minAmount: draft.value.amountRange === 'custom' ? cleanMin : '',
    maxAmount: draft.value.amountRange === 'custom' ? cleanMax : ''
  };

  emit('update:modelValue', applied);
  emit('apply', applied);
  isOpen.value = false;
}

function handleResetAll() {
  if (!canReset.value) return;
  closeAllChildDropdowns();
  const cleared = createDefaultFilters();
  draft.value = {
    ...cleared,
    dateRangeLabel: '',
    amountRangeLabel: ''
  };
  validationError.value = '';
  emit('update:modelValue', cleared);
  emit('reset', cleared);
}

function handleDocumentMouseDown(event) {
  if (!isOpen.value) return;
  const target = event.target;
  if (triggerWrapperRef.value && triggerWrapperRef.value.contains(target)) return;
  if (popoverRef.value && popoverRef.value.contains(target)) return;
  if (target instanceof Element && target.closest('[data-filter-popover-child="true"]')) return;
  dismissPopover();
}

function handleDocumentKeyDown(event) {
  if (!isOpen.value || event.key !== 'Escape') return;
  if (hasOpenChildDropdown()) {
    closeAllChildDropdowns();
    return;
  }
  event.preventDefault();
  event.stopPropagation();
  dismissPopover();
  triggerButtonRef.value?.focus?.();
}

function handleViewportChange(event) {
  if (!isOpen.value) return;
  if (event && event.target && popoverRef.value && popoverRef.value.contains(event.target)) return;
  updatePopoverPosition();
}

onMounted(() => {
  syncDraftFromApplied();
  document.addEventListener('mousedown', handleDocumentMouseDown);
  document.addEventListener('keydown', handleDocumentKeyDown);
  window.addEventListener('resize', handleViewportChange);
  window.addEventListener('scroll', handleViewportChange, true);
});

onBeforeUnmount(() => {
  document.removeEventListener('mousedown', handleDocumentMouseDown);
  document.removeEventListener('keydown', handleDocumentKeyDown);
  window.removeEventListener('resize', handleViewportChange);
  window.removeEventListener('scroll', handleViewportChange, true);
});
</script>
