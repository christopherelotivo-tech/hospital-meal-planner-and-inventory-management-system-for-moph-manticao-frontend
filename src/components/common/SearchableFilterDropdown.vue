<template>
  <div class="relative w-full" ref="containerRef">
    <!-- Trigger Button -->
    <button
      ref="triggerRef"
      type="button"
      @click="toggleOpen"
      @keydown.escape.stop="close"
      class="w-full h-[42px] px-3 py-2 border rounded-xl text-xs sm:text-sm bg-white transition-all flex items-center justify-between gap-2 cursor-pointer focus:outline-none"
      :class="triggerStateClass"
      :aria-expanded="isOpen"
      :title="displayLabel"
    >
      <div class="flex items-center gap-2 min-w-0 flex-1">
        <component
          :is="icon"
          v-if="icon"
          :size="15"
          class="shrink-0"
          :class="hasSelection ? theme.iconActive : 'text-gray-400'"
        />
        <span
          class="truncate text-left"
          :class="hasSelection ? theme.textActive : 'font-medium text-gray-600'"
        >
          {{ displayLabel }}
        </span>
      </div>

      <div class="flex items-center gap-1 shrink-0">
        <span
          v-if="hasSelection"
          role="button"
          tabindex="0"
          @click.stop="clearSelection"
          @keydown.enter.stop.prevent="clearSelection"
          class="p-0.5 rounded-full text-gray-400 hover:text-gray-700 hover:bg-gray-200/70 transition-colors"
          :title="`Reset to ${defaultLabel}`"
          :aria-label="`Clear ${defaultLabel}`"
        >
          <X :size="13" />
        </span>
        <ChevronDown
          :size="15"
          class="text-gray-400 transition-transform duration-150"
          :class="isOpen ? `rotate-180 ${theme.chevronActive}` : ''"
        />
      </div>
    </button>

    <!-- Searchable Dropdown Menu (inline or viewport-safe teleported) -->
    <Teleport to="body" :disabled="!teleportMenu">
      <transition
        enter-active-class="transition duration-120 ease-out"
        enter-from-class="opacity-0 -translate-y-1"
        enter-to-class="opacity-100 translate-y-0"
        leave-active-class="transition duration-100 ease-in"
        leave-from-class="opacity-100 translate-y-0"
        leave-to-class="opacity-0 -translate-y-1"
      >
        <div
          v-if="isOpen"
          ref="menuRef"
          data-filter-popover-child="true"
          :style="teleportMenu ? teleportMenuStyle : undefined"
          @mousedown.stop
          @click.stop
          :class="[
            teleportMenu
              ? 'fixed bg-white border border-gray-200 rounded-xl shadow-2xl z-[9995] overflow-hidden'
              : 'absolute left-0 right-0 mt-1.5 bg-white border border-gray-200 rounded-xl shadow-xl z-40 overflow-hidden min-w-[210px]'
          ]"
        >
          <!-- Search Input -->
          <div class="p-2 border-b border-gray-100 bg-gray-50/80">
            <div class="relative">
              <Search :size="13" class="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
              <input
                ref="searchInputRef"
                v-model="query"
                type="text"
                :placeholder="searchPlaceholder"
                class="w-full pl-8 pr-7 py-1.5 text-xs bg-white border border-gray-200 rounded-lg focus:outline-none text-gray-800 placeholder-gray-400"
                :class="theme.inputFocus"
                @keydown.escape.stop="close"
                @keydown.enter.prevent="selectFirstMatch"
              />
              <button
                v-if="query"
                type="button"
                @click="query = ''"
                class="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer"
                aria-label="Clear search"
              >
                <X :size="12" />
              </button>
            </div>
          </div>

          <!-- Option List -->
          <div class="max-h-56 overflow-y-auto divide-y divide-gray-50">
            <!-- Default "All ..." option -->
            <button
              v-if="showDefaultOption"
              type="button"
              @click="selectValue('')"
              class="w-full px-3.5 py-2 text-left text-xs flex items-center justify-between transition-colors cursor-pointer"
              :class="!hasSelection ? theme.optionActive : 'text-gray-700 hover:bg-gray-50 font-medium'"
            >
              <span>{{ defaultLabel }}</span>
              <Check v-if="!hasSelection" :size="14" :class="[theme.iconActive, 'shrink-0']" />
            </button>

            <!-- Optional Pinned Options Section (e.g., Not Prescribed or General Allergy Status) -->
            <template v-if="filteredPinnedOptions.length > 0">
              <div
                v-if="pinnedSectionLabel"
                class="px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-wider text-gray-400 bg-gray-50/70 select-none"
              >
                {{ pinnedSectionLabel }}
              </div>
              <button
                v-for="opt in filteredPinnedOptions"
                :key="`pinned-${opt}`"
                type="button"
                @click="selectValue(opt)"
                :title="opt"
                class="w-full px-3.5 py-2 text-left text-xs flex items-center justify-between gap-2 transition-colors cursor-pointer"
                :class="isSelected(opt) ? theme.optionActive : 'text-gray-700 hover:bg-gray-50 font-medium'"
              >
                <span class="truncate">{{ opt }}</span>
                <Check v-if="isSelected(opt)" :size="14" :class="[theme.iconActive, 'shrink-0']" />
              </button>
            </template>

            <!-- Dynamic Sorted Options Section -->
            <template v-if="filteredOptions.length > 0">
              <div
                v-if="optionsSectionLabel && filteredPinnedOptions.length > 0"
                class="px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-wider text-gray-400 bg-gray-50/70 select-none"
              >
                {{ optionsSectionLabel }}
              </div>
              <button
                v-for="opt in filteredOptions"
                :key="opt"
                type="button"
                @click="selectValue(opt)"
                :title="opt"
                class="w-full px-3.5 py-2 text-left text-xs flex items-center justify-between gap-2 transition-colors cursor-pointer"
                :class="isSelected(opt) ? theme.optionActive : 'text-gray-700 hover:bg-gray-50'"
              >
                <span class="truncate">{{ opt }}</span>
                <Check v-if="isSelected(opt)" :size="14" :class="[theme.iconActive, 'shrink-0']" />
              </button>
            </template>

            <!-- No Match State -->
            <div
              v-if="filteredPinnedOptions.length === 0 && filteredOptions.length === 0 && !showDefaultOption"
              class="px-3.5 py-3 text-center text-xs text-gray-400 italic"
            >
              No matching options found.
            </div>
          </div>
        </div>
      </transition>
    </Teleport>
  </div>
</template>

<script setup>
import { ref, computed, nextTick, onMounted, onBeforeUnmount } from 'vue';
import { ChevronDown, Search, Check, X } from 'lucide-vue-next';

const props = defineProps({
  modelValue: {
    type: String,
    default: ''
  },
  options: {
    type: Array,
    default: () => []
  },
  pinnedOptions: {
    type: Array,
    default: () => []
  },
  pinnedSectionLabel: {
    type: String,
    default: ''
  },
  optionsSectionLabel: {
    type: String,
    default: ''
  },
  defaultLabel: {
    type: String,
    default: 'All'
  },
  searchPlaceholder: {
    type: String,
    default: 'Search...'
  },
  icon: {
    type: [Object, Function],
    default: null
  },
  accent: {
    type: String,
    default: 'emerald', // 'emerald' | 'blue' | 'violet'
    validator: (v) => ['emerald', 'blue', 'violet'].includes(v)
  },
  sortOptions: {
    type: Boolean,
    default: true
  },
  teleportMenu: {
    type: Boolean,
    default: false
  }
});

const emit = defineEmits(['update:modelValue']);

const containerRef = ref(null);
const triggerRef = ref(null);
const menuRef = ref(null);
const searchInputRef = ref(null);
const isOpen = ref(false);
const query = ref('');
const teleportMenuStyle = ref({});

const theme = computed(() => {
  if (props.accent === 'violet') {
    return {
      triggerOpen: 'border-violet-600 ring-2 ring-violet-100',
      triggerSelected: 'border-violet-400 bg-violet-50/50 text-gray-800',
      iconActive: 'text-violet-600',
      textActive: 'font-semibold text-violet-700',
      chevronActive: 'text-violet-600',
      inputFocus: 'focus:border-violet-600 focus:ring-1 focus:ring-violet-500',
      optionActive: 'bg-violet-50 text-violet-700 font-bold'
    };
  }
  if (props.accent === 'blue') {
    return {
      triggerOpen: 'border-blue-600 ring-2 ring-blue-100',
      triggerSelected: 'border-blue-400 bg-blue-50/50 text-gray-800',
      iconActive: 'text-blue-600',
      textActive: 'font-semibold text-blue-700',
      chevronActive: 'text-blue-600',
      inputFocus: 'focus:border-blue-600 focus:ring-1 focus:ring-blue-500',
      optionActive: 'bg-blue-50 text-blue-700 font-bold'
    };
  }
  return {
    triggerOpen: 'border-[#00a67e] ring-1 ring-[#00a67e]',
    triggerSelected: 'border-[#00a67e]/60 bg-emerald-50/40 text-gray-800',
    iconActive: 'text-[#00a67e]',
    textActive: 'font-semibold text-[#007a5e]',
    chevronActive: 'text-[#00a67e]',
    inputFocus: 'focus:border-[#00a67e] focus:ring-1 focus:ring-[#00a67e]',
    optionActive: 'bg-emerald-50/70 text-[#007a5e] font-bold'
  };
});

function normalize(val) {
  return String(val || '').trim().replace(/\s+/g, ' ').toLowerCase();
}

const hasSelection = computed(() => Boolean(String(props.modelValue || '').trim()));
const displayLabel = computed(() => (hasSelection.value ? props.modelValue : props.defaultLabel));

const triggerStateClass = computed(() => {
  if (isOpen.value) return theme.value.triggerOpen;
  if (hasSelection.value) return theme.value.triggerSelected;
  return 'border-gray-200 hover:border-gray-300 text-gray-700';
});

const normalizedPinnedOptions = computed(() => {
  const seen = new Set();
  const list = [];
  for (const raw of props.pinnedOptions || []) {
    const label = String(raw || '').trim().replace(/\s+/g, ' ');
    if (!label) continue;
    const key = label.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    list.push(label);
  }
  return list;
});

const normalizedOptions = computed(() => {
  const seen = new Set(normalizedPinnedOptions.value.map((p) => p.toLowerCase()));
  const unique = [];
  for (const raw of props.options || []) {
    const label = String(raw || '').trim().replace(/\s+/g, ' ');
    if (!label) continue;
    const key = label.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    unique.push(label);
  }
  if (props.sortOptions) {
    unique.sort((a, b) => a.localeCompare(b, undefined, { sensitivity: 'base' }));
  }
  return unique;
});

const showDefaultOption = computed(() => {
  const q = normalize(query.value);
  return !q || normalize(props.defaultLabel).includes(q);
});

const filteredPinnedOptions = computed(() => {
  const q = normalize(query.value);
  if (!q) return normalizedPinnedOptions.value;
  return normalizedPinnedOptions.value.filter((opt) => normalize(opt).includes(q));
});

const filteredOptions = computed(() => {
  const q = normalize(query.value);
  if (!q) return normalizedOptions.value;
  return normalizedOptions.value.filter((opt) => normalize(opt).includes(q));
});

function isSelected(opt) {
  return hasSelection.value && normalize(props.modelValue) === normalize(opt);
}

function updateTeleportPosition() {
  if (!props.teleportMenu || !triggerRef.value) return;
  const rect = triggerRef.value.getBoundingClientRect();
  const viewportWidth = window.innerWidth;
  const viewportHeight = window.innerHeight;
  const menuWidth = Math.min(Math.max(rect.width, 240), viewportWidth - 24);
  const estimatedHeight = 276;
  const spaceBelow = viewportHeight - rect.bottom;
  const openAbove = spaceBelow < estimatedHeight && rect.top > spaceBelow;

  let left = rect.left;
  if (left + menuWidth > viewportWidth - 12) {
    left = Math.max(12, viewportWidth - menuWidth - 12);
  }
  if (left < 12) left = 12;

  const style = {
    width: `${menuWidth}px`,
    left: `${left}px`
  };

  if (openAbove) {
    style.bottom = `${Math.max(12, viewportHeight - rect.top + 6)}px`;
  } else {
    style.top = `${Math.min(viewportHeight - 60, rect.bottom + 6)}px`;
  }

  teleportMenuStyle.value = style;
}

function toggleOpen() {
  isOpen.value = !isOpen.value;
  if (isOpen.value) {
    updateTeleportPosition();
    nextTick(() => {
      updateTeleportPosition();
      searchInputRef.value?.focus();
    });
  } else {
    query.value = '';
  }
}

function close() {
  isOpen.value = false;
  query.value = '';
}

function selectValue(val) {
  emit('update:modelValue', val);
  close();
}

function clearSelection() {
  emit('update:modelValue', '');
  close();
}

function selectFirstMatch() {
  const combined = [...filteredPinnedOptions.value, ...filteredOptions.value];
  if (combined.length === 1) {
    selectValue(combined[0]);
  }
}

function handleClickOutside(event) {
  const target = event.target;
  if (containerRef.value && containerRef.value.contains(target)) return;
  if (menuRef.value && menuRef.value.contains(target)) return;
  close();
}

function handleViewportChange() {
  if (isOpen.value && props.teleportMenu) {
    updateTeleportPosition();
  }
}

onMounted(() => {
  document.addEventListener('mousedown', handleClickOutside);
  window.addEventListener('resize', handleViewportChange);
  window.addEventListener('scroll', handleViewportChange, true);
});

onBeforeUnmount(() => {
  document.removeEventListener('mousedown', handleClickOutside);
  window.removeEventListener('resize', handleViewportChange);
  window.removeEventListener('scroll', handleViewportChange, true);
});

defineExpose({ isOpen, close });
</script>
