<template>
  <div class="relative inline-flex shrink-0" ref="triggerWrapperRef">
    <!-- Compact Filters Trigger Button -->
    <button
      ref="triggerButtonRef"
      type="button"
      @click="togglePopover"
      :aria-expanded="isOpen"
      aria-haspopup="dialog"
      class="inline-flex items-center justify-center gap-2 rounded-xl border text-sm font-semibold transition-all cursor-pointer select-none whitespace-nowrap focus:outline-none"
      :class="[
        buttonSize === 'sm' ? 'px-3.5 py-2' : 'px-4 py-2.5',
        isOpen || activeCount > 0
          ? 'bg-blue-50 border-blue-500 text-blue-700 ring-2 ring-blue-100 shadow-xs'
          : 'bg-white border-gray-200 text-gray-700 hover:border-blue-300 hover:bg-blue-50/40 hover:text-blue-700'
      ]"
    >
      <Filter :size="16" :class="isOpen || activeCount > 0 ? 'text-blue-600' : 'text-gray-500'" />
      <span>{{ buttonLabel }}</span>
      <ChevronDown
        :size="15"
        class="transition-transform duration-150"
        :class="[
          isOpen ? 'rotate-180 text-blue-600' : (activeCount > 0 ? 'text-blue-600' : 'text-gray-400')
        ]"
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
          aria-label="Filter Patients"
          class="fixed z-[9980] bg-white rounded-2xl border border-gray-200 shadow-2xl shadow-slate-900/12 flex flex-col overflow-hidden"
        >
          <!-- Panel Header -->
          <div class="px-4 py-3.5 border-b border-gray-100 bg-gradient-to-r from-blue-50/70 to-white flex items-center justify-between gap-3 shrink-0">
            <div class="flex items-center gap-2 min-w-0">
              <div class="w-7 h-7 rounded-lg bg-blue-600 text-white flex items-center justify-center shrink-0 shadow-xs">
                <Filter :size="14" />
              </div>
              <div class="min-w-0">
                <h3 class="text-sm font-bold text-gray-900 leading-tight">Filter Patients</h3>
                <p class="text-[11px] text-gray-500 leading-tight mt-0.5">
                  Combine criteria to narrow patient results
                </p>
              </div>
            </div>

            <button
              type="button"
              @click="handleResetAll"
              :disabled="!canReset"
              class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors shrink-0"
              :class="canReset
                ? 'text-blue-700 hover:bg-blue-100/70 cursor-pointer'
                : 'text-gray-300 cursor-not-allowed'"
              title="Reset all filter fields to default"
            >
              <RotateCcw :size="13" />
              <span>Reset All</span>
            </button>
          </div>

          <!-- Vertically Stacked Searchable Dropdown Fields -->
          <div class="p-4 space-y-3.5 overflow-y-auto" :style="{ maxHeight: bodyMaxHeight }">
            <div v-for="field in fields" :key="field.key" class="space-y-1.5">
              <label class="block text-xs font-bold text-gray-700 tracking-tight">
                {{ field.label }}
              </label>
              <SearchableFilterDropdown
                :ref="(el) => setDropdownRef(field.key, el)"
                :model-value="draftFilters[field.key] || ''"
                @update:model-value="(val) => updateDraftField(field.key, val)"
                :options="field.options || []"
                :pinned-options="field.pinnedOptions || []"
                :pinned-section-label="field.pinnedSectionLabel || ''"
                :options-section-label="field.optionsSectionLabel || ''"
                :default-label="field.defaultLabel"
                :search-placeholder="field.searchPlaceholder || `Search ${field.label.toLowerCase()}...`"
                :icon="field.icon || null"
                :sort-options="field.sortOptions !== undefined ? field.sortOptions : true"
                accent="blue"
                :teleport-menu="true"
              />
            </div>
          </div>

          <!-- Panel Footer -->
          <div class="px-4 py-3 border-t border-gray-100 bg-gray-50/80 flex items-center justify-between gap-3 shrink-0">
            <span class="text-[11px] font-medium text-gray-500">
              <template v-if="draftActiveCount > 0">
                <strong class="text-blue-700">{{ draftActiveCount }}</strong>
                {{ draftActiveCount === 1 ? 'filter' : 'filters' }} selected
              </template>
              <template v-else>
                Showing all records
              </template>
            </span>

            <button
              type="button"
              @click="handleApply"
              class="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 active:scale-[0.98] text-white text-xs font-bold shadow-sm transition-all cursor-pointer"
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
import { Filter, ChevronDown, RotateCcw, Check } from 'lucide-vue-next';
import SearchableFilterDropdown from '@/components/common/SearchableFilterDropdown.vue';

const props = defineProps({
  modelValue: {
    type: Object,
    required: true
  },
  fields: {
    type: Array,
    required: true
  },
  align: {
    type: String,
    default: 'left', // 'left' | 'right'
    validator: (v) => ['left', 'right'].includes(v)
  },
  buttonSize: {
    type: String,
    default: 'md', // 'md' | 'sm'
    validator: (v) => ['md', 'sm'].includes(v)
  }
});

const emit = defineEmits(['update:modelValue', 'apply', 'reset']);

const triggerWrapperRef = ref(null);
const triggerButtonRef = ref(null);
const popoverRef = ref(null);
const isOpen = ref(false);
const draftFilters = ref({});
const popoverStyle = ref({});
const bodyMaxHeight = ref('420px');
const dropdownRefs = {};

function setDropdownRef(key, el) {
  if (el) {
    dropdownRefs[key] = el;
  } else {
    delete dropdownRefs[key];
  }
}

function buildDefaultState() {
  const empty = {};
  for (const field of props.fields || []) {
    empty[field.key] = '';
  }
  return empty;
}

function syncDraftFromApplied() {
  const next = buildDefaultState();
  for (const field of props.fields || []) {
    next[field.key] = String(props.modelValue?.[field.key] || '');
  }
  draftFilters.value = next;
}

const activeCount = computed(() => {
  return (props.fields || []).reduce((count, field) => {
    return count + (String(props.modelValue?.[field.key] || '').trim() ? 1 : 0);
  }, 0);
});

const draftActiveCount = computed(() => {
  return (props.fields || []).reduce((count, field) => {
    return count + (String(draftFilters.value?.[field.key] || '').trim() ? 1 : 0);
  }, 0);
});

const canReset = computed(() => activeCount.value > 0 || draftActiveCount.value > 0);

const buttonLabel = computed(() => {
  return activeCount.value > 0 ? `Filters (${activeCount.value})` : 'Filters';
});

function updateDraftField(key, value) {
  draftFilters.value = {
    ...draftFilters.value,
    [key]: String(value || '')
  };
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
  if (!triggerButtonRef.value) return;
  const rect = triggerButtonRef.value.getBoundingClientRect();
  const viewportWidth = window.innerWidth;
  const viewportHeight = window.innerHeight;
  const horizontalMargin = 12;
  const desiredWidth = Math.min(400, viewportWidth - horizontalMargin * 2);

  let left = props.align === 'right'
    ? rect.right - desiredWidth
    : rect.left;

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

  const availableHeight = Math.max(220, Math.min(openAbove ? spaceAbove : spaceBelow, viewportHeight - 32));
  // Reserve ~118px for header + footer
  bodyMaxHeight.value = `${Math.max(140, availableHeight - 118)}px`;

  const style = {
    width: `${desiredWidth}px`,
    left: `${left}px`
  };

  if (openAbove) {
    style.bottom = `${Math.max(12, viewportHeight - rect.top + gap)}px`;
  } else {
    style.top = `${Math.max(12, rect.bottom + gap)}px`;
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
    nextTick(() => {
      updatePopoverPosition();
    });
  }
}

function dismissPopover() {
  closeAllChildDropdowns();
  isOpen.value = false;
  // Discard unapplied draft changes so active filters remain untouched
  syncDraftFromApplied();
}

function handleApply() {
  closeAllChildDropdowns();
  const applied = buildDefaultState();
  for (const field of props.fields || []) {
    applied[field.key] = String(draftFilters.value?.[field.key] || '').trim();
  }
  emit('update:modelValue', applied);
  emit('apply', applied);
  isOpen.value = false;
}

function handleResetAll() {
  if (!canReset.value) return;
  closeAllChildDropdowns();
  const cleared = buildDefaultState();
  draftFilters.value = { ...cleared };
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
  // If an inner searchable dropdown is open, close it first; otherwise close the popover
  if (hasOpenChildDropdown()) {
    closeAllChildDropdowns();
    return;
  }
  event.preventDefault();
  dismissPopover();
  triggerButtonRef.value?.focus?.();
}

function handleViewportChange() {
  if (isOpen.value) {
    updatePopoverPosition();
  }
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
