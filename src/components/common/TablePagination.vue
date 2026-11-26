<template>
  <div
    class="px-4 py-3.5 border-t border-gray-100 bg-gray-50/70 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3"
  >
    <!-- Left: Records Per Page Dropdown -->
    <div class="flex items-center justify-between sm:justify-start gap-2.5">
      <div class="flex items-center gap-2 text-xs text-gray-600">
        <label :for="selectId" class="font-semibold text-gray-500 whitespace-nowrap">
          Rows per page:
        </label>
        <select
          :id="selectId"
          :value="perPage"
          :disabled="loading"
          @change="handlePerPageChange"
          class="px-2.5 py-1.5 rounded-lg border border-gray-200 bg-white text-xs font-bold text-gray-800 outline-none focus:border-[#00a67e] focus:ring-1 focus:ring-[#00a67e] transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
        >
          <option v-for="opt in pageSizeOptions" :key="opt" :value="opt">
            {{ opt }} records
          </option>
        </select>
      </div>

      <!-- Record Count Indicator (mobile inline) -->
      <p class="text-xs text-gray-600 lg:hidden">
        <template v-if="totalRecords > 0">
          Showing <strong class="text-gray-800">{{ rangeStart }}–{{ rangeEnd }}</strong> of
          <strong class="text-gray-800">{{ totalRecords }}</strong> records
        </template>
        <template v-else>
          Showing <strong class="text-gray-800">0</strong> of <strong class="text-gray-800">0</strong> records
        </template>
      </p>
    </div>

    <!-- Center: Record Count Indicator (desktop) -->
    <p class="hidden lg:block text-xs text-gray-600">
      <template v-if="totalRecords > 0">
        Showing <strong class="text-gray-800">{{ rangeStart }}–{{ rangeEnd }}</strong> of
        <strong class="text-gray-800">{{ totalRecords }}</strong> records
      </template>
      <template v-else>
        Showing <strong class="text-gray-800">0</strong> of <strong class="text-gray-800">0</strong> records
      </template>
    </p>

    <!-- Right: Pagination Controls (First, Prev, Numbered + Ellipsis, Next, Last) -->
    <nav
      class="flex items-center justify-center sm:justify-end gap-1 flex-wrap"
      aria-label="Table pagination"
    >
      <!-- First Page -->
      <button
        type="button"
        @click="goToPage(1)"
        :disabled="isFirstDisabled"
        class="h-8 px-2 rounded-lg border text-xs font-semibold flex items-center gap-1 transition-colors"
        :class="isFirstDisabled ? disabledBtnClass : enabledBtnClass"
        title="First Page"
        aria-label="First Page"
      >
        <ChevronsLeft :size="14" />
        <span class="hidden sm:inline">First</span>
      </button>

      <!-- Previous Page -->
      <button
        type="button"
        @click="goToPage(currentPage - 1)"
        :disabled="isFirstDisabled"
        class="h-8 px-2.5 rounded-lg border text-xs font-semibold flex items-center gap-1 transition-colors"
        :class="isFirstDisabled ? disabledBtnClass : enabledBtnClass"
        title="Previous Page"
        aria-label="Previous Page"
      >
        <ChevronLeft :size="14" />
        <span class="hidden sm:inline">Prev</span>
      </button>

      <!-- Numbered Page Buttons with Ellipsis -->
      <template v-if="totalRecords > 0">
        <template v-for="(item, idx) in pageItems" :key="`${item.type}-${item.value ?? idx}`">
          <span
            v-if="item.type === 'ellipsis'"
            class="min-w-[28px] h-8 px-1 inline-flex items-center justify-center text-xs font-bold text-gray-400 select-none"
            aria-hidden="true"
          >
            ...
          </span>
          <button
            v-else
            type="button"
            @click="goToPage(item.value)"
            :disabled="loading"
            :aria-current="item.value === currentPage ? 'page' : undefined"
            class="min-w-[32px] h-8 px-2 rounded-lg text-xs font-bold transition-colors cursor-pointer disabled:cursor-not-allowed"
            :class="item.value === currentPage ? activePageBtnClass : enabledBtnClass"
          >
            {{ item.value }}
          </button>
        </template>
      </template>

      <!-- Next Page -->
      <button
        type="button"
        @click="goToPage(currentPage + 1)"
        :disabled="isLastDisabled"
        class="h-8 px-2.5 rounded-lg border text-xs font-semibold flex items-center gap-1 transition-colors"
        :class="isLastDisabled ? disabledBtnClass : enabledBtnClass"
        title="Next Page"
        aria-label="Next Page"
      >
        <span class="hidden sm:inline">Next</span>
        <ChevronRight :size="14" />
      </button>

      <!-- Last Page -->
      <button
        type="button"
        @click="goToPage(totalPages)"
        :disabled="isLastDisabled"
        class="h-8 px-2 rounded-lg border text-xs font-semibold flex items-center gap-1 transition-colors"
        :class="isLastDisabled ? disabledBtnClass : enabledBtnClass"
        title="Last Page"
        aria-label="Last Page"
      >
        <span class="hidden sm:inline">Last</span>
        <ChevronsRight :size="14" />
      </button>
    </nav>
  </div>
</template>

<script setup>
import { computed } from 'vue';
import { ChevronsLeft, ChevronLeft, ChevronRight, ChevronsRight } from 'lucide-vue-next';

const props = defineProps({
  currentPage: {
    type: Number,
    default: 1
  },
  perPage: {
    type: Number,
    default: 10
  },
  totalRecords: {
    type: Number,
    default: 0
  },
  totalPages: {
    type: Number,
    default: 1
  },
  pageSizeOptions: {
    type: Array,
    default: () => [5, 10, 15, 25, 50, 100]
  },
  loading: {
    type: Boolean,
    default: false
  },
  accent: {
    type: String,
    default: 'emerald' // 'emerald' | 'blue' | 'purple'
  },
  selectId: {
    type: String,
    default: 'table-per-page'
  }
});

const emit = defineEmits(['update:currentPage', 'update:perPage']);

const safeTotalPages = computed(() => Math.max(1, Number(props.totalPages) || 1));
const safeCurrentPage = computed(() => Math.min(Math.max(1, Number(props.currentPage) || 1), safeTotalPages.value));

const rangeStart = computed(() => {
  if (props.totalRecords <= 0) return 0;
  return (safeCurrentPage.value - 1) * props.perPage + 1;
});

const rangeEnd = computed(() => {
  if (props.totalRecords <= 0) return 0;
  return Math.min(props.totalRecords, safeCurrentPage.value * props.perPage);
});

const isFirstDisabled = computed(() => props.loading || props.totalRecords <= 0 || safeCurrentPage.value <= 1);
const isLastDisabled = computed(
  () => props.loading || props.totalRecords <= 0 || safeCurrentPage.value >= safeTotalPages.value
);

const disabledBtnClass = 'bg-white border-gray-100 text-gray-300 cursor-not-allowed';
const enabledBtnClass = 'bg-white border-gray-200 text-gray-700 hover:bg-gray-100 cursor-pointer';

const activePageBtnClass = computed(() => {
  if (props.accent === 'blue') return 'bg-blue-600 border border-blue-600 text-white shadow-xs';
  if (props.accent === 'purple') return 'bg-purple-700 border border-purple-700 text-white shadow-xs';
  return 'bg-[#00a67e] border border-[#00a67e] text-white shadow-xs';
});

// Builds numbered page buttons with ellipses for large datasets
const pageItems = computed(() => {
  const total = safeTotalPages.value;
  const current = safeCurrentPage.value;

  if (total <= 7) {
    return Array.from({ length: total }, (_, idx) => ({ type: 'page', value: idx + 1 }));
  }

  const pages = new Set([1, total, current]);
  if (current - 1 > 1) pages.add(current - 1);
  if (current + 1 < total) pages.add(current + 1);
  if (current <= 3) {
    pages.add(2);
    pages.add(3);
    pages.add(4);
  }
  if (current >= total - 2) {
    pages.add(total - 1);
    pages.add(total - 2);
    pages.add(total - 3);
  }

  const sorted = Array.from(pages)
    .filter((p) => p >= 1 && p <= total)
    .sort((a, b) => a - b);

  const items = [];
  for (let i = 0; i < sorted.length; i += 1) {
    if (i > 0 && sorted[i] - sorted[i - 1] > 1) {
      items.push({ type: 'ellipsis' });
    }
    items.push({ type: 'page', value: sorted[i] });
  }
  return items;
});

function goToPage(page) {
  if (props.loading || props.totalRecords <= 0) return;
  const clamped = Math.min(Math.max(1, page), safeTotalPages.value);
  if (clamped !== safeCurrentPage.value) {
    emit('update:currentPage', clamped);
  }
}

function handlePerPageChange(event) {
  const nextSize = Number(event.target.value);
  if (!Number.isFinite(nextSize) || nextSize <= 0) return;
  emit('update:perPage', nextSize);
}
</script>
