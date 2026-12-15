<template>
  <div class="relative w-full" ref="containerRef">
    <!-- Combobox Mode (searchable free-text OR filterable ID-backed select) -->
    <div
      v-if="searchable || filterable"
      ref="triggerRef"
      class="w-full flex items-center justify-between border rounded-lg bg-white transition-all shadow-sm"
      :class="[
        disabled ? 'bg-slate-50 border-slate-200 opacity-70 cursor-not-allowed' : (
          isOpen
            ? 'border-emerald-500 ring-1 ring-emerald-500'
            : 'border-slate-300 hover:border-slate-400'
        )
      ]"
      @mousedown.stop
      @click.stop="openMenu"
    >
      <input
        ref="inputRef"
        type="text"
        :value="filterable ? filterText : modelValue"
        :placeholder="placeholder"
        :required="required"
        :disabled="disabled"
        autocomplete="off"
        role="combobox"
        :aria-expanded="isOpen"
        aria-autocomplete="list"
        :aria-controls="listboxId"
        @focus="openMenu"
        @input="handleComboboxInput"
        @keydown="handleKeydown"
        class="w-full px-3.5 py-2 text-sm outline-none bg-transparent text-slate-800 placeholder-slate-400 min-w-0"
      />
      <div class="flex items-center pr-2 gap-1 shrink-0">
        <button
          v-if="!disabled && (filterable ? (filterText || modelValue) : modelValue)"
          type="button"
          tabindex="-1"
          @mousedown.prevent.stop
          @click.stop="clearValue"
          class="p-0.5 text-slate-400 hover:text-slate-600 rounded transition-colors cursor-pointer"
          aria-label="Clear selection"
          title="Clear"
        >
          <X :size="14" />
        </button>
        <button
          type="button"
          tabindex="-1"
          :disabled="disabled"
          @mousedown.prevent.stop
          @click.stop="toggleMenu"
          class="p-0.5 text-slate-400 hover:text-slate-600 rounded transition-colors cursor-pointer disabled:cursor-not-allowed"
          aria-label="Toggle options"
        >
          <ChevronDown
            :size="16"
            class="transition-transform duration-150"
            :class="{ 'rotate-180 text-emerald-600': isOpen }"
          />
        </button>
      </div>
    </div>

    <!-- Select Mode (fixed option list, viewport-safe teleported dropdown) -->
    <button
      v-else
      ref="triggerRef"
      type="button"
      :disabled="disabled"
      role="combobox"
      :aria-expanded="isOpen"
      aria-haspopup="listbox"
      :aria-controls="listboxId"
      @mousedown.stop
      @click.stop="toggleMenu"
      @keydown="handleKeydown"
      class="w-full px-3.5 py-2 border rounded-lg text-sm bg-white transition-all shadow-sm flex items-center justify-between gap-2 text-left cursor-pointer focus:outline-none"
      :class="[
        disabled ? 'bg-slate-50 border-slate-200 text-slate-400 cursor-not-allowed' : (
          isOpen
            ? 'border-emerald-500 ring-1 ring-emerald-500 text-slate-800'
            : 'border-slate-300 hover:border-slate-400 text-slate-800'
        )
      ]"
    >
      <span class="truncate font-medium" :class="displayText ? 'text-slate-800' : 'text-slate-400'">
        {{ displayText || placeholder }}
      </span>
      <ChevronDown
        :size="16"
        class="text-slate-400 shrink-0 transition-transform duration-150"
        :class="{ 'rotate-180 text-emerald-600': isOpen }"
      />
    </button>

    <!-- Teleported Viewport-Safe Dropdown Menu -->
    <Teleport to="body">
      <transition
        enter-active-class="transition duration-120 ease-out"
        enter-from-class="opacity-0 scale-98"
        enter-to-class="opacity-100 scale-100"
        leave-active-class="transition duration-90 ease-in"
        leave-from-class="opacity-100 scale-100"
        leave-to-class="opacity-0 scale-98"
      >
        <div
          v-if="isOpen && !disabled"
          :id="listboxId"
          ref="menuRef"
          role="listbox"
          data-modal-dropdown-portal="true"
          :style="menuStyle"
          @mousedown.stop
          @click.stop
          @wheel.stop
          class="fixed z-[9995] bg-white border border-slate-200 rounded-xl shadow-2xl overflow-hidden flex flex-col"
        >
          <!-- Scrollable Options Container -->
          <div
            ref="listContainerRef"
            class="overflow-y-auto overscroll-contain divide-y divide-slate-100"
            :style="{ maxHeight: `${menuMaxHeight}px` }"
          >
            <button
              v-for="(opt, idx) in filteredOptions"
              :key="opt.key"
              type="button"
              role="option"
              :aria-selected="isSelected(opt)"
              :data-option-index="idx"
              @mousedown.prevent.stop
              @click.stop="selectOption(opt)"
              @mouseenter="highlightedIndex = idx"
              class="w-full px-3.5 py-2.5 text-left text-sm flex items-center justify-between gap-2 transition-colors cursor-pointer"
              :class="[
                highlightedIndex === idx ? 'bg-emerald-50 text-emerald-900' : 'text-slate-700 hover:bg-slate-50',
                isSelected(opt) ? 'font-bold text-emerald-800 bg-emerald-50/70' : 'font-medium'
              ]"
            >
              <div class="min-w-0 flex-1">
                <p class="truncate">{{ opt.label }}</p>
                <p v-if="opt.meta" class="text-[11px] text-slate-400 truncate mt-0.5">{{ opt.meta }}</p>
              </div>
              <div class="flex items-center gap-1.5 shrink-0">
                <span
                  v-if="opt.badge"
                  class="text-[10px] font-bold px-1.5 py-0.5 rounded-full"
                  :class="opt.badgeClass || 'bg-slate-100 text-slate-600'"
                >
                  {{ opt.badge }}
                </span>
                <Check v-if="isSelected(opt)" :size="15" class="text-emerald-600 shrink-0" />
              </div>
            </button>

            <!-- Free-text create hint when allowCustom and typed value doesn't match an existing option -->
            <button
              v-if="searchable && allowCustom && trimmedQuery && !hasExactMatch"
              type="button"
              role="option"
              @mousedown.prevent.stop
              @click.stop="confirmCustomValue"
              class="w-full px-3.5 py-2.5 text-left text-xs font-semibold text-emerald-700 bg-emerald-50/50 hover:bg-emerald-100/70 flex items-center justify-between gap-2 transition-colors cursor-pointer"
            >
              <span class="truncate">Use new item: "{{ trimmedQuery }}"</span>
              <span class="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 shrink-0">New</span>
            </button>

            <div
              v-if="filteredOptions.length === 0 && (!allowCustom || !trimmedQuery)"
              class="px-3.5 py-4 text-center text-xs text-slate-400 italic"
            >
              {{ emptyText }}
            </div>
          </div>
        </div>
      </transition>
    </Teleport>
  </div>
</template>

<script setup>
import { ref, computed, watch, nextTick, onMounted, onBeforeUnmount } from 'vue';
import { ChevronDown, Check, X } from 'lucide-vue-next';

const props = defineProps({
  modelValue: {
    type: [String, Number],
    default: ''
  },
  options: {
    type: Array,
    default: () => []
  },
  placeholder: {
    type: String,
    default: 'Select an option...'
  },
  searchable: {
    type: Boolean,
    default: false
  },
  filterable: {
    type: Boolean,
    default: false
  },
  allowCustom: {
    type: Boolean,
    default: false
  },
  titleCaseInput: {
    type: Boolean,
    default: false
  },
  required: {
    type: Boolean,
    default: false
  },
  disabled: {
    type: Boolean,
    default: false
  },
  emptyText: {
    type: String,
    default: 'No matching options found.'
  }
});

const emit = defineEmits(['update:modelValue', 'select', 'clear', 'input-text']);

const instanceId = Math.random().toString(36).slice(2, 9);
const listboxId = `modal-safe-listbox-${instanceId}`;

const containerRef = ref(null);
const triggerRef = ref(null);
const inputRef = ref(null);
const menuRef = ref(null);
const listContainerRef = ref(null);

const isOpen = ref(false);
const highlightedIndex = ref(-1);
const menuStyle = ref({});
const menuMaxHeight = ref(224);
const filterText = ref('');

function toTitleCase(str) {
  if (!str) return '';
  return str.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
}

const normalizedOptions = computed(() => {
  return (props.options || []).map((opt, idx) => {
    if (typeof opt === 'string' || typeof opt === 'number') {
      const str = String(opt);
      return { key: `opt-${idx}-${str}`, value: str, label: str, raw: opt };
    }
    const value = opt.value !== undefined ? opt.value : (opt.name ?? '');
    const label = opt.label !== undefined ? opt.label : (opt.name ?? String(value));
    return {
      key: opt.id !== undefined && opt.id !== null ? `id-${opt.id}` : `opt-${idx}-${String(value)}`,
      id: opt.id ?? null,
      value,
      label: String(label),
      meta: opt.meta || '',
      badge: opt.badge || '',
      badgeClass: opt.badgeClass || '',
      raw: opt
    };
  });
});

const trimmedQuery = computed(() =>
  String(props.filterable ? filterText.value : (props.modelValue || '')).trim()
);

const filteredOptions = computed(() => {
  if (!props.searchable && !props.filterable) return normalizedOptions.value;
  const q = trimmedQuery.value.toLowerCase();
  if (!q) return normalizedOptions.value;

  // If the current input exactly matches an option and user just focused it, show all options so they can switch easily
  const exact = normalizedOptions.value.find(o => o.label.toLowerCase() === q);
  if (exact && !userHasTypedSinceOpen.value) {
    return normalizedOptions.value;
  }

  return normalizedOptions.value.filter(o =>
    o.label.toLowerCase().includes(q) || (o.meta && o.meta.toLowerCase().includes(q))
  );
});

const hasExactMatch = computed(() => {
  const q = trimmedQuery.value.toLowerCase();
  if (!q) return false;
  return normalizedOptions.value.some(o => o.label.toLowerCase() === q);
});

const displayText = computed(() => {
  const current = String(props.modelValue ?? '');
  if (!current) return '';
  const match = normalizedOptions.value.find(o => String(o.value) === current);
  return match ? match.label : current;
});

watch([() => props.modelValue, normalizedOptions], () => {
  if (props.filterable) {
    filterText.value = displayText.value;
  }
}, { immediate: true });

const userHasTypedSinceOpen = ref(false);

function isSelected(opt) {
  const cur = String(props.modelValue ?? '').trim().toLowerCase();
  if (!cur) return false;
  return String(opt.value).trim().toLowerCase() === cur || opt.label.trim().toLowerCase() === cur;
}

function updateMenuPosition() {
  if (!triggerRef.value || typeof window === 'undefined') return;

  const rect = triggerRef.value.getBoundingClientRect();
  const viewportWidth = window.innerWidth;
  const viewportHeight = window.innerHeight;
  const edgePadding = 12;
  const gap = 6;

  // Match trigger width while respecting viewport bounds (zero horizontal overflow)
  const desiredWidth = Math.max(rect.width, (props.searchable || props.filterable) ? 220 : 120);
  const maxAllowedWidth = Math.max(120, viewportWidth - edgePadding * 2);
  const width = Math.min(desiredWidth, maxAllowedWidth);

  let left = rect.left;
  if (left + width > viewportWidth - edgePadding) {
    left = viewportWidth - width - edgePadding;
  }
  if (left < edgePadding) {
    left = edgePadding;
  }

  const spaceBelow = Math.max(0, viewportHeight - rect.bottom - edgePadding - gap);
  const spaceAbove = Math.max(0, rect.top - edgePadding - gap);
  const preferredHeight = 232;

  // Flip upward automatically when space below is tight and more room exists above
  const openAbove = spaceBelow < Math.min(preferredHeight, 180) && spaceAbove > spaceBelow;
  const availableVertical = openAbove ? spaceAbove : spaceBelow;
  menuMaxHeight.value = Math.max(96, Math.min(224, Math.floor(availableVertical - 8)));

  const nextStyle = {
    width: `${Math.round(width)}px`,
    left: `${Math.round(left)}px`
  };

  if (openAbove) {
    nextStyle.bottom = `${Math.round(viewportHeight - rect.top + gap)}px`;
  } else {
    nextStyle.top = `${Math.round(rect.bottom + gap)}px`;
  }

  menuStyle.value = nextStyle;
}

function openMenu() {
  if (props.disabled) return;
  if (!isOpen.value) {
    isOpen.value = true;
    userHasTypedSinceOpen.value = false;
    const selectedIdx = filteredOptions.value.findIndex(isSelected);
    highlightedIndex.value = selectedIdx >= 0 ? selectedIdx : (filteredOptions.value.length > 0 ? 0 : -1);
  }
  updateMenuPosition();
  nextTick(() => {
    updateMenuPosition();
    scrollHighlightedIntoView();
  });
}

function closeMenu(restoreFilter = true) {
  if (!isOpen.value) return;
  isOpen.value = false;
  highlightedIndex.value = -1;
  userHasTypedSinceOpen.value = false;
  if (props.filterable && restoreFilter) {
    filterText.value = displayText.value;
  }
}

function toggleMenu() {
  if (props.disabled) return;
  if (isOpen.value) {
    closeMenu();
  } else {
    openMenu();
    if (props.searchable || props.filterable) {
      nextTick(() => inputRef.value?.focus());
    }
  }
}

function handleComboboxInput(event) {
  let val = event.target.value;
  if (props.titleCaseInput) {
    val = toTitleCase(val);
  }
  userHasTypedSinceOpen.value = true;
  if (props.filterable) {
    filterText.value = val;
    if (!val.trim()) {
      emit('update:modelValue', '');
    }
  } else {
    emit('update:modelValue', val);
  }
  emit('input-text', val);
  if (!isOpen.value) {
    isOpen.value = true;
  }
  highlightedIndex.value = filteredOptions.value.length > 0 ? 0 : -1;
  nextTick(() => updateMenuPosition());
}

function selectOption(opt) {
  if (props.filterable) {
    filterText.value = opt.label;
  }
  emit('update:modelValue', opt.value);
  emit('select', opt.raw);
  closeMenu(false);
}

function confirmCustomValue() {
  emit('update:modelValue', trimmedQuery.value);
  emit('select', { id: null, name: trimmedQuery.value, isCustom: true });
  closeMenu();
}

function clearValue() {
  if (props.filterable) {
    filterText.value = '';
  }
  emit('update:modelValue', '');
  emit('clear');
  userHasTypedSinceOpen.value = true;
  openMenu();
  nextTick(() => inputRef.value?.focus());
}

function scrollHighlightedIntoView() {
  if (!listContainerRef.value || highlightedIndex.value < 0) return;
  const el = listContainerRef.value.querySelector(`[data-option-index="${highlightedIndex.value}"]`);
  if (el && typeof el.scrollIntoView === 'function') {
    el.scrollIntoView({ block: 'nearest' });
  }
}

function handleKeydown(event) {
  if (props.disabled) return;

  if (event.key === 'Escape') {
    if (isOpen.value) {
      event.preventDefault();
      event.stopPropagation();
      closeMenu();
    }
    return;
  }

  if (event.key === 'ArrowDown') {
    event.preventDefault();
    event.stopPropagation();
    if (!isOpen.value) {
      openMenu();
      return;
    }
    if (filteredOptions.value.length > 0) {
      highlightedIndex.value = (highlightedIndex.value + 1) % filteredOptions.value.length;
      nextTick(scrollHighlightedIntoView);
    }
    return;
  }

  if (event.key === 'ArrowUp') {
    event.preventDefault();
    event.stopPropagation();
    if (!isOpen.value) {
      openMenu();
      return;
    }
    if (filteredOptions.value.length > 0) {
      highlightedIndex.value =
        highlightedIndex.value <= 0
          ? filteredOptions.value.length - 1
          : highlightedIndex.value - 1;
      nextTick(scrollHighlightedIntoView);
    }
    return;
  }

  if (event.key === 'Enter') {
    if (isOpen.value) {
      event.preventDefault();
      event.stopPropagation();
      if (highlightedIndex.value >= 0 && filteredOptions.value[highlightedIndex.value]) {
        selectOption(filteredOptions.value[highlightedIndex.value]);
      } else if (props.searchable && props.allowCustom && trimmedQuery.value) {
        confirmCustomValue();
      } else {
        closeMenu();
      }
    } else if (!props.searchable && !props.filterable) {
      event.preventDefault();
      openMenu();
    }
    return;
  }

  if (event.key === ' ' && !props.searchable && !props.filterable) {
    event.preventDefault();
    toggleMenu();
    return;
  }

  if (event.key === 'Tab' && isOpen.value) {
    closeMenu();
  }
}

function handleDocumentPointerDown(event) {
  if (!isOpen.value) return;
  const target = event.target;
  if (containerRef.value && containerRef.value.contains(target)) return;
  if (menuRef.value && menuRef.value.contains(target)) return;
  closeMenu();
}

function handleViewportChange(event) {
  if (!isOpen.value) return;
  // Don't recompute/jiggle position when scrolling inside the menu itself
  if (event && event.target && menuRef.value && menuRef.value.contains(event.target)) {
    return;
  }
  updateMenuPosition();
}

watch(filteredOptions, (nextOpts) => {
  if (!isOpen.value) return;
  if (highlightedIndex.value >= nextOpts.length) {
    highlightedIndex.value = nextOpts.length > 0 ? 0 : -1;
  }
  nextTick(updateMenuPosition);
});

onMounted(() => {
  document.addEventListener('mousedown', handleDocumentPointerDown, true);
  window.addEventListener('resize', handleViewportChange);
  window.addEventListener('scroll', handleViewportChange, true);
});

onBeforeUnmount(() => {
  document.removeEventListener('mousedown', handleDocumentPointerDown, true);
  window.removeEventListener('resize', handleViewportChange);
  window.removeEventListener('scroll', handleViewportChange, true);
});

defineExpose({
  isOpen,
  open: openMenu,
  close: closeMenu
});
</script>
