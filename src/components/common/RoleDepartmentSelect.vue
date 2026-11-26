<template>
  <div class="relative" ref="wrapperRef">
    <!-- Dropdown Trigger -->
    <div
      role="combobox"
      :aria-expanded="isOpen"
      :aria-disabled="isControlDisabled"
      :tabindex="isControlDisabled ? -1 : 0"
      @click="toggleDropdown"
      @keydown.enter.prevent="toggleDropdown"
      @keydown.escape.stop="closeDropdown"
      class="w-full min-h-[42px] px-4 py-2.5 border rounded-xl transition-all flex items-center justify-between gap-2 text-sm"
      :class="[
        isControlDisabled
          ? 'bg-gray-50 border-gray-200 text-gray-400 cursor-not-allowed'
          : (isOpen
              ? 'bg-white border-[#00a67e] ring-1 ring-[#00a67e] cursor-pointer'
              : 'bg-white border-gray-300 hover:border-gray-400 cursor-pointer')
      ]"
    >
      <span
        v-if="modelValue"
        class="truncate font-medium"
        :class="isControlDisabled ? 'text-gray-400' : 'text-gray-800'"
      >
        {{ modelValue }}
      </span>
      <span v-else class="truncate text-gray-400">
        {{ triggerPlaceholder }}
      </span>

      <div class="flex items-center gap-1.5 shrink-0">
        <Loader2 v-if="loading" :size="15" class="animate-spin text-[#00a67e]" />
        <button
          v-else-if="!isControlDisabled && modelValue"
          type="button"
          @click.stop="clearSelection"
          class="p-0.5 text-gray-400 hover:text-gray-600 rounded transition-colors cursor-pointer"
          title="Clear department"
          aria-label="Clear department"
        >
          <X :size="14" />
        </button>
        <ChevronDown
          :size="16"
          class="text-gray-400 transition-transform duration-150"
          :class="{ 'rotate-180': isOpen }"
        />
      </div>
    </div>

    <!-- Searchable Dropdown Popover -->
    <transition
      enter-active-class="transition duration-120 ease-out"
      enter-from-class="opacity-0 -translate-y-1"
      enter-to-class="opacity-100 translate-y-0"
      leave-active-class="transition duration-100 ease-in"
      leave-from-class="opacity-100 translate-y-0"
      leave-to-class="opacity-0 -translate-y-1"
    >
      <div
        v-if="isOpen && !isControlDisabled"
        @mousedown.stop
        @click.stop
        class="absolute left-0 right-0 mt-1.5 bg-white border border-gray-200 rounded-xl shadow-xl z-[90] overflow-hidden"
      >
        <!-- Search Box -->
        <div class="p-2 border-b border-gray-100 bg-gray-50/70">
          <div class="relative">
            <Search :size="14" class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
            <input
              ref="searchInputRef"
              v-model="searchQuery"
              type="text"
              class="w-full pl-8 pr-7 py-1.5 text-xs bg-white border border-gray-200 rounded-lg focus:outline-none focus:border-[#00a67e] focus:ring-1 focus:ring-[#00a67e] transition-colors"
              placeholder="Search department..."
              @keydown.escape.stop="closeDropdown"
              @keydown.enter.prevent="handleSearchEnter"
            />
            <button
              v-if="searchQuery"
              type="button"
              @click="searchQuery = ''"
              class="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer"
              aria-label="Clear search"
            >
              <X :size="12" />
            </button>
          </div>
        </div>

        <!-- Alphabetical Role-Based Department Options -->
        <div class="max-h-52 overflow-y-auto divide-y divide-gray-50">
          <div v-if="loading && sortedOptions.length === 0" class="px-3.5 py-4 text-center text-xs text-gray-400 flex items-center justify-center gap-2">
            <Loader2 :size="14" class="animate-spin text-[#00a67e]" />
            <span>Loading departments...</span>
          </div>

          <template v-else>
            <button
              v-for="dept in filteredOptions"
              :key="dept.id || dept.name"
              type="button"
              @click="selectDepartment(dept.name)"
              class="w-full px-3.5 py-2 text-left text-xs flex items-center justify-between gap-2 transition-colors cursor-pointer"
              :class="isSelected(dept.name)
                ? 'bg-[#e6f4f1] text-[#007a5e] font-bold'
                : 'text-gray-700 hover:bg-gray-50 font-medium'"
            >
              <div class="flex items-center gap-2 min-w-0">
                <span class="truncate">{{ dept.name }}</span>
                <span
                  v-if="dept.is_custom"
                  class="text-[9px] font-bold uppercase px-1.5 py-0.5 rounded bg-slate-100 text-slate-500 shrink-0"
                  :title="dept.created_by ? `Added by ${dept.created_by}` : 'Custom department'"
                >
                  Added
                </span>
              </div>
              <Check v-if="isSelected(dept.name)" :size="14" class="text-[#00a67e] shrink-0" />
            </button>

            <div
              v-if="filteredOptions.length === 0"
              class="px-3.5 py-3 text-center text-xs text-gray-400 italic"
            >
              No matching department found for "{{ searchQuery.trim() }}". Select "Others (Please Specify)" below to add it.
            </div>
          </template>
        </div>

        <!-- Pinned Bottom Option: Others (Please Specify) -->
        <div class="border-t border-gray-200 bg-gray-50/90 p-1.5">
          <button
            type="button"
            @click="openSpecifyPanel"
            class="w-full px-3 py-2 rounded-lg text-left text-xs font-bold text-[#007a5e] hover:bg-[#e6f4f1] flex items-center justify-between gap-2 transition-colors cursor-pointer"
          >
            <span class="flex items-center gap-1.5">
              <PlusCircle :size="14" class="shrink-0" />
              <span>Others (Please Specify)</span>
            </span>
            <span
              v-if="searchQuery.trim()"
              class="text-[10px] font-medium opacity-80 truncate max-w-[130px]"
            >
              Add "{{ searchQuery.trim() }}"
            </span>
          </button>
        </div>
      </div>
    </transition>

    <!-- Dynamic Inline "Specify Department" Input Panel -->
    <div
      v-if="showSpecifyPanel && !isControlDisabled"
      class="mt-2.5 p-3.5 rounded-xl border border-emerald-200 bg-emerald-50/30 space-y-2.5"
    >
      <div class="flex items-center justify-between gap-2">
        <label :for="specifyInputId" class="text-xs font-bold text-gray-800 flex items-center gap-1.5">
          <PlusCircle :size="13" class="text-[#00a67e] shrink-0" />
          <span>Specify Department</span>
        </label>
        <button
          type="button"
          @click="closeSpecifyPanel"
          :disabled="isAdding"
          class="text-xs font-semibold text-gray-500 hover:text-gray-700 cursor-pointer disabled:opacity-50"
        >
          Cancel
        </button>
      </div>

      <div class="flex flex-col gap-2">
        <input
          :id="specifyInputId"
          ref="specifyInputRef"
          v-model="customDepartmentName"
          type="text"
          maxlength="180"
          :disabled="isAdding"
          placeholder="Enter new department name"
          class="w-full min-w-0 px-3 py-2 text-xs bg-white border border-gray-300 rounded-lg focus:outline-none focus:border-[#00a67e] focus:ring-1 focus:ring-[#00a67e] transition-colors disabled:bg-gray-50"
          @keydown.enter.prevent.stop="handleAddDepartment"
          @keydown.escape.stop="closeSpecifyPanel"
        />
        <button
          type="button"
          :disabled="isAdding"
          @click="handleAddDepartment"
          class="w-full px-3.5 py-2 rounded-lg text-xs font-bold text-white bg-[#00a67e] hover:bg-[#008a61] transition-colors flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed shadow-xs"
        >
          <Loader2 v-if="isAdding" :size="13" class="animate-spin" />
          <Plus v-else :size="13" />
          <span>{{ isAdding ? 'Adding...' : 'Add Department' }}</span>
        </button>
      </div>

      <!-- Inline Validation / Error Feedback -->
      <div
        v-if="inlineError"
        class="p-2.5 rounded-lg bg-red-50 border border-red-200 text-red-700 text-[11px] flex items-start gap-1.5"
      >
        <AlertCircle :size="14" class="shrink-0 mt-0.5 text-red-500" />
        <span class="font-medium leading-snug">{{ inlineError }}</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, nextTick, onMounted, onBeforeUnmount } from 'vue';
import {
  ChevronDown,
  Search,
  X,
  Check,
  PlusCircle,
  Plus,
  Loader2,
  AlertCircle
} from 'lucide-vue-next';
import { useDataStore } from '@/stores/dataStore';

const props = defineProps({
  modelValue: {
    type: String,
    default: ''
  },
  role: {
    type: String,
    default: ''
  },
  departments: {
    type: Array,
    default: () => []
  },
  loading: {
    type: Boolean,
    default: false
  },
  disabled: {
    type: Boolean,
    default: false
  }
});

const emit = defineEmits(['update:modelValue', 'toast']);
const dataStore = useDataStore();

const wrapperRef = ref(null);
const searchInputRef = ref(null);
const specifyInputRef = ref(null);
const specifyInputId = `specify-department-${Math.random().toString(36).slice(2, 8)}`;

const isOpen = ref(false);
const searchQuery = ref('');
const showSpecifyPanel = ref(false);
const customDepartmentName = ref('');
const isAdding = ref(false);
const inlineError = ref('');

const isControlDisabled = computed(() => props.disabled || !String(props.role || '').trim());

const triggerPlaceholder = computed(() => {
  if (!String(props.role || '').trim()) {
    return 'Select a role first...';
  }
  if (props.loading && sortedOptions.value.length === 0) {
    return 'Loading departments...';
  }
  return 'Select Department';
});

function normalizeName(str) {
  return String(str || '').trim().replace(/\s+/g, ' ').toLowerCase();
}

function cleanName(str) {
  return String(str || '').trim().replace(/\s+/g, ' ');
}

const sortedOptions = computed(() => {
  return [...(props.departments || [])]
    .filter((d) => d && d.name)
    .sort((a, b) => a.name.toLowerCase().localeCompare(b.name.toLowerCase()));
});

const filteredOptions = computed(() => {
  const q = normalizeName(searchQuery.value);
  if (!q) return sortedOptions.value;
  return sortedOptions.value.filter((d) => normalizeName(d.name).includes(q));
});

function isSelected(name) {
  return normalizeName(props.modelValue) !== '' && normalizeName(props.modelValue) === normalizeName(name);
}

function toggleDropdown() {
  if (isControlDisabled.value) return;
  isOpen.value = !isOpen.value;
  if (isOpen.value) {
    searchQuery.value = '';
    nextTick(() => {
      searchInputRef.value?.focus();
    });
  }
}

function closeDropdown() {
  isOpen.value = false;
  searchQuery.value = '';
}

function selectDepartment(name) {
  emit('update:modelValue', name);
  showSpecifyPanel.value = false;
  customDepartmentName.value = '';
  inlineError.value = '';
  closeDropdown();
}

function clearSelection() {
  if (isControlDisabled.value) return;
  emit('update:modelValue', '');
}

function handleSearchEnter() {
  if (filteredOptions.value.length === 1) {
    selectDepartment(filteredOptions.value[0].name);
  } else if (filteredOptions.value.length === 0 && searchQuery.value.trim()) {
    openSpecifyPanel();
  }
}

function openSpecifyPanel() {
  const prefill = cleanName(searchQuery.value);
  closeDropdown();
  showSpecifyPanel.value = true;
  inlineError.value = '';
  if (prefill && !customDepartmentName.value) {
    customDepartmentName.value = prefill;
  }
  nextTick(() => {
    specifyInputRef.value?.focus();
  });
}

function closeSpecifyPanel() {
  if (isAdding.value) return;
  showSpecifyPanel.value = false;
  customDepartmentName.value = '';
  inlineError.value = '';
}

async function handleAddDepartment() {
  if (isAdding.value || isControlDisabled.value) return;

  inlineError.value = '';
  const cleaned = cleanName(customDepartmentName.value);
  const normalized = normalizeName(cleaned);

  const blockedPlaceholders = [
    'none',
    'n/a',
    'na',
    'nil',
    'null',
    'other',
    'others',
    'others (please specify)',
    'please specify'
  ];

  if (!cleaned) {
    inlineError.value = 'Please enter a department name before clicking Add Department.';
    return;
  }
  if (cleaned.length < 2 || !/[A-Za-z]/.test(cleaned) || blockedPlaceholders.includes(normalized)) {
    inlineError.value = 'Please enter a valid department name (at least 2 characters containing letters).';
    return;
  }

  // Frontend duplicate check under the currently selected role (preserves approved display name)
  const localMatch = sortedOptions.value.find((d) => normalizeName(d.name) === normalized);
  if (localMatch) {
    emit('update:modelValue', localMatch.name);
    showSpecifyPanel.value = false;
    customDepartmentName.value = '';
    inlineError.value = '';
    emit('toast', {
      title: 'Department Already Exists',
      message: 'This department already exists and has been automatically selected.',
      variant: 'info'
    });
    return;
  }

  isAdding.value = true;
  try {
    const result = await dataStore.addDepartment(props.role, cleaned);
    const savedName = result?.department?.name || cleaned;

    emit('update:modelValue', savedName);
    showSpecifyPanel.value = false;
    customDepartmentName.value = '';
    inlineError.value = '';

    if (result?.outcome === 'already_exists') {
      emit('toast', {
        title: 'Department Already Exists',
        message: 'This department already exists and has been automatically selected.',
        variant: 'info'
      });
    } else if (result?.outcome === 'assigned') {
      emit('toast', {
        title: 'Department Assigned Successfully',
        message: `${savedName} is now available for the selected user role.`,
        variant: 'success'
      });
    } else {
      emit('toast', {
        title: 'Department Added Successfully',
        message: `${savedName} has been successfully added and is now available for selection.`,
        variant: 'success'
      });
    }
  } catch (err) {
    console.error('Failed to add department:', err);
    // Preserve entered department name so Admissions Admin can retry
    inlineError.value =
      err?.response?.data?.message || 'Unable to add the department. Please try again.';
    emit('toast', {
      title: 'Department Addition Failed',
      message: 'Unable to add the department. Please try again.',
      variant: 'error'
    });
  } finally {
    isAdding.value = false;
  }
}

watch(
  () => props.role,
  () => {
    closeDropdown();
    showSpecifyPanel.value = false;
    customDepartmentName.value = '';
    inlineError.value = '';
  }
);

watch(customDepartmentName, () => {
  if (inlineError.value) {
    inlineError.value = '';
  }
});

function handleClickOutside(event) {
  if (wrapperRef.value && !wrapperRef.value.contains(event.target)) {
    closeDropdown();
  }
}

onMounted(() => {
  document.addEventListener('mousedown', handleClickOutside);
});

onBeforeUnmount(() => {
  document.removeEventListener('mousedown', handleClickOutside);
});
</script>
