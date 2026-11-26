<template>
  <div class="relative" ref="wrapperRef">
    <!-- Label -->
    <div v-if="label" class="flex items-center justify-between mb-1.5">
      <label class="block text-xs font-semibold text-gray-700">
        {{ label }} <span v-if="required" class="text-red-500">*</span>
      </label>
      <span v-if="multiple && selectedList.length > 0 && !isNoneSelected" class="text-[10px] font-bold px-2 py-0.5 rounded-full" :class="badgePillClass">
        {{ selectedList.length }} selected
      </span>
    </div>

    <!-- Hidden native input for HTML5 required form validation -->
    <input
      v-if="required"
      type="text"
      :value="hasValidSelection ? 'valid' : ''"
      required
      tabindex="-1"
      aria-hidden="true"
      class="sr-only pointer-events-none"
      @invalid="onNativeInvalid"
    />

    <!-- Dropdown Trigger -->
    <div
      role="combobox"
      :aria-expanded="isOpen"
      tabindex="0"
      @click="toggleDropdown"
      @keydown.enter.prevent="toggleDropdown"
      @keydown.escape.stop="closeDropdown"
      class="w-full min-h-[42px] px-3.5 py-2 border rounded-xl bg-white transition-all cursor-pointer flex items-center justify-between gap-2 text-sm"
      :class="[
        validationError ? 'border-red-400 ring-1 ring-red-200' : (isOpen ? activeBorderClass : 'border-gray-300 hover:border-gray-400'),
        disabled ? 'bg-gray-50 cursor-not-allowed opacity-70' : ''
      ]"
    >
      <!-- Selected Display -->
      <div class="flex-1 flex flex-wrap items-center gap-1.5 min-w-0">
        <template v-if="multiple">
          <span v-if="selectedList.length === 0" class="text-gray-400 text-sm truncate">
            {{ placeholder }}
          </span>
          <span
            v-for="item in selectedList"
            :key="item"
            class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg text-xs font-semibold border"
            :class="isNoneValue(item) ? 'bg-gray-100 text-gray-600 border-gray-200' : chipClass"
          >
            <span class="truncate max-w-[220px]">{{ item }}</span>
            <button
              v-if="!disabled"
              type="button"
              @click.stop="removeItem(item)"
              class="hover:opacity-75 focus:outline-none cursor-pointer"
              aria-label="Remove item"
            >
              <X :size="12" />
            </button>
          </span>
        </template>
        <template v-else>
          <span v-if="singleValue" class="text-gray-800 font-medium truncate">
            {{ singleValue }}
          </span>
          <span v-else class="text-gray-400 truncate">
            {{ placeholder }}
          </span>
        </template>
      </div>

      <!-- Right Controls -->
      <div class="flex items-center gap-1 shrink-0">
        <button
          v-if="!disabled && hasValidSelection && !required"
          type="button"
          @click.stop="clearAll"
          class="p-0.5 text-gray-400 hover:text-gray-600 rounded transition-colors cursor-pointer"
          title="Clear selection"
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

    <!-- Dropdown Popover -->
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
        @mousedown.stop
        @click.stop
        class="absolute left-0 right-0 mt-1.5 bg-white border border-gray-200 rounded-xl shadow-xl z-[90] overflow-hidden"
      >
        <!-- Search Input -->
        <div class="p-2 border-b border-gray-100 bg-gray-50/70">
          <div class="relative">
            <Search :size="14" class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
            <input
              ref="searchInputRef"
              v-model="searchQuery"
              type="text"
              class="w-full pl-8 pr-7 py-1.5 text-xs bg-white border border-gray-200 rounded-lg focus:outline-none transition-colors"
              :class="searchFocusClass"
              :placeholder="`Search ${(label || 'options').toLowerCase()}...`"
              @keydown.escape.stop="closeDropdown"
              @keydown.enter.prevent="handleSearchEnter"
            />
            <button
              v-if="searchQuery"
              type="button"
              @click="searchQuery = ''"
              class="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer"
            >
              <X :size="12" />
            </button>
          </div>
        </div>

        <!-- Options List (Alphabetical A-Z, None option at top when configured, Others pinned at bottom) -->
        <div class="max-h-56 overflow-y-auto divide-y divide-gray-50">
          <!-- Exclusive None / None Reported Option -->
          <button
            v-if="noneLabel && (!searchQuery.trim() || noneLabel.toLowerCase().includes(searchQuery.trim().toLowerCase()))"
            type="button"
            @click="selectNone"
            class="w-full px-3.5 py-2 text-left text-xs flex items-center justify-between hover:bg-gray-50 transition-colors cursor-pointer"
            :class="isNoneSelected ? 'bg-gray-100 font-bold text-gray-800' : 'text-gray-600 font-medium'"
          >
            <span>{{ noneLabel }}</span>
            <Check v-if="isNoneSelected" :size="14" class="text-gray-700 shrink-0" />
          </button>

          <!-- Alphabetical Medical Terms -->
          <button
            v-for="opt in filteredOptions"
            :key="opt.id || opt.name"
            type="button"
            @click="toggleOption(opt.name)"
            class="w-full px-3.5 py-2 text-left text-xs flex items-center justify-between gap-2 transition-colors cursor-pointer"
            :class="isSelected(opt.name) ? selectedRowClass : 'text-gray-700 hover:bg-gray-50'"
          >
            <div class="flex items-center gap-2 min-w-0">
              <span
                v-if="multiple"
                class="w-4 h-4 rounded border flex items-center justify-center shrink-0 transition-colors"
                :class="isSelected(opt.name) ? checkboxActiveClass : 'border-gray-300 bg-white'"
              >
                <Check v-if="isSelected(opt.name)" :size="11" class="text-white" />
              </span>
              <span class="truncate">{{ opt.name }}</span>
              <span
                v-if="opt.is_custom"
                class="text-[9px] font-bold uppercase px-1.5 py-0.5 rounded bg-slate-100 text-slate-500 shrink-0"
                :title="opt.created_by ? `Added by ${opt.created_by}` : 'Custom entry'"
              >
                Added
              </span>
            </div>
            <Check v-if="!multiple && isSelected(opt.name)" :size="14" :class="checkIconClass" class="shrink-0" />
          </button>

          <!-- Empty Search State -->
          <div v-if="filteredOptions.length === 0" class="px-3.5 py-3 text-center text-xs text-gray-400 italic">
            No matching entry found for "{{ searchQuery.trim() }}". Use "Others (Please Specify)" below to add it.
          </div>
        </div>

        <!-- Pinned Bottom: Others (Please Specify) -->
        <div v-if="allowAdd" class="border-t border-gray-200 bg-gray-50/90 p-1.5">
          <button
            type="button"
            @click="openCustomInput"
            class="w-full px-3 py-2 rounded-lg text-left text-xs font-bold flex items-center justify-between transition-colors cursor-pointer"
            :class="othersBtnClass"
          >
            <span class="flex items-center gap-1.5">
              <PlusCircle :size="14" />
              <span>Others (Please Specify)</span>
            </span>
            <span v-if="searchQuery.trim()" class="text-[10px] font-medium opacity-80 truncate max-w-[140px]">
              Add "{{ searchQuery.trim() }}"
            </span>
          </button>
        </div>
      </div>
    </transition>

    <!-- Inline "Others (Please Specify)" Input Panel -->
    <div
      v-if="showCustomPanel"
      class="mt-2 p-3 rounded-xl border bg-gray-50/90 space-y-2.5"
      :class="accent === 'blue' ? 'border-blue-200' : 'border-emerald-200'"
    >
      <div class="flex items-center justify-between">
        <span class="text-[11px] font-bold text-gray-700 flex items-center gap-1.5">
          <PlusCircle :size="13" :class="accent === 'blue' ? 'text-blue-600' : 'text-[#00a67e]'" />
          <span>Specify New {{ singularLabel }}</span>
        </span>
        <button
          type="button"
          @click="closeCustomPanel"
          class="text-gray-400 hover:text-gray-600 text-xs cursor-pointer"
        >
          Cancel
        </button>
      </div>

      <div class="flex flex-col sm:flex-row gap-2">
        <input
          ref="customInputRef"
          v-model="customInput"
          type="text"
          maxlength="180"
          class="flex-1 px-3 py-2 text-xs bg-white border border-gray-300 rounded-lg focus:outline-none transition-colors"
          :class="searchFocusClass"
          :placeholder="`Type new ${singularLabel.toLowerCase()} (saved for future admissions)...`"
          @keydown.enter.prevent="saveCustomTerm"
          @keydown.escape="closeCustomPanel"
        />
        <button
          type="button"
          :disabled="isSavingCustom"
          @click="saveCustomTerm"
          class="px-3.5 py-2 rounded-lg text-xs font-bold text-white transition-colors flex items-center justify-center gap-1.5 shrink-0 cursor-pointer disabled:opacity-60"
          :class="accent === 'blue' ? 'bg-blue-600 hover:bg-blue-700' : 'bg-[#00a67e] hover:bg-[#008a61]'"
        >
          <Loader2 v-if="isSavingCustom" :size="13" class="animate-spin" />
          <Plus v-else :size="13" />
          <span>{{ isSavingCustom ? 'Saving...' : 'Add & Select' }}</span>
        </button>
      </div>

      <!-- Inline Duplicate / Validation Error -->
      <div
        v-if="customError"
        class="p-2.5 rounded-lg bg-red-50 border border-red-200 text-red-700 text-[11px] flex flex-wrap items-center justify-between gap-2"
      >
        <div class="flex items-start gap-1.5">
          <AlertCircle :size="14" class="shrink-0 mt-0.5 text-red-500" />
          <span class="font-medium">{{ customError }}</span>
        </div>
        <button
          v-if="duplicateExisting"
          type="button"
          @click="selectDuplicateExisting"
          class="px-2.5 py-1 rounded-md bg-white border border-red-200 text-red-700 hover:bg-red-100 font-bold text-[11px] cursor-pointer shrink-0"
        >
          Select "{{ duplicateExisting.name }}"
        </button>
      </div>
    </div>

    <!-- Saved Confirmation Banner -->
    <div
      v-if="savedFeedback"
      class="mt-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-medium flex items-center gap-1.5"
    >
      <CheckCircle2 :size="13" class="text-[#00a67e] shrink-0" />
      <span>{{ savedFeedback }}</span>
    </div>

    <!-- Validation Error Banner -->
    <p v-if="validationError" class="mt-1 text-[11px] font-semibold text-red-600 flex items-center gap-1">
      <AlertCircle :size="12" />
      <span>{{ validationError }}</span>
    </p>

    <!-- Helper / Clinical Validation Text -->
    <p v-if="helperText" class="mt-1 text-[11px] text-gray-400">
      {{ helperText }}
    </p>
  </div>
</template>

<script setup>
import { ref, computed, watch, nextTick, onMounted, onBeforeUnmount } from 'vue';
import {
  ChevronDown,
  Search,
  Check,
  X,
  Plus,
  PlusCircle,
  AlertCircle,
  CheckCircle2,
  Loader2
} from 'lucide-vue-next';
import { useDataStore } from '@/stores/dataStore';

const props = defineProps({
  modelValue: {
    type: String,
    default: ''
  },
  options: {
    type: Array,
    default: () => []
  },
  termType: {
    type: String,
    required: true,
    validator: (v) => ['chief_complaint', 'diagnosis', 'symptom'].includes(v)
  },
  label: {
    type: String,
    default: ''
  },
  placeholder: {
    type: String,
    default: 'Select an option'
  },
  multiple: {
    type: Boolean,
    default: false
  },
  required: {
    type: Boolean,
    default: false
  },
  noneLabel: {
    type: String,
    default: ''
  },
  helperText: {
    type: String,
    default: ''
  },
  accent: {
    type: String,
    default: 'emerald'
  },
  allowAdd: {
    type: Boolean,
    default: true
  },
  disabled: {
    type: Boolean,
    default: false
  }
});

const emit = defineEmits(['update:modelValue', 'term-added']);
const dataStore = useDataStore();

const wrapperRef = ref(null);
const searchInputRef = ref(null);
const customInputRef = ref(null);

const isOpen = ref(false);
const searchQuery = ref('');
const showCustomPanel = ref(false);
const customInput = ref('');
const customError = ref('');
const duplicateExisting = ref(null);
const isSavingCustom = ref(false);
const savedFeedback = ref('');
const validationError = ref('');

let feedbackTimeout = null;

function normalize(str) {
  return String(str || '').trim().replace(/\s+/g, ' ').toLowerCase();
}

const singularLabel = computed(() => {
  if (props.termType === 'chief_complaint') return 'Chief Complaint';
  if (props.termType === 'diagnosis') return 'Diagnosis';
  return 'Symptom';
});

const singleValue = computed(() => {
  if (props.multiple) return '';
  return String(props.modelValue || '').trim();
});

const selectedList = computed(() => {
  if (!props.multiple) return [];
  const raw = String(props.modelValue || '').trim();
  if (!raw) return [];
  return raw
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
});

function isNoneValue(val) {
  if (!props.noneLabel) return false;
  return normalize(val) === normalize(props.noneLabel);
}

const isNoneSelected = computed(() => {
  if (!props.noneLabel) return false;
  if (props.multiple) {
    return selectedList.value.length === 1 && isNoneValue(selectedList.value[0]);
  }
  return isNoneValue(singleValue.value);
});

const hasValidSelection = computed(() => {
  if (props.multiple) {
    return selectedList.value.length > 0;
  }
  return singleValue.value.length > 0;
});

// Alphabetical sorting (case-insensitive)
const sortedOptions = computed(() => {
  const list = Array.isArray(props.options) ? [...props.options] : [];
  return list
    .filter((item) => item && item.name && (!props.noneLabel || !isNoneValue(item.name)))
    .sort((a, b) => String(a.name).localeCompare(String(b.name), undefined, { sensitivity: 'base' }));
});

const filteredOptions = computed(() => {
  const q = normalize(searchQuery.value);
  if (!q) return sortedOptions.value;
  return sortedOptions.value.filter((opt) => normalize(opt.name).includes(q));
});

// Styling helpers
const activeBorderClass = computed(() =>
  props.accent === 'blue'
    ? 'border-blue-600 ring-1 ring-blue-500/30'
    : 'border-[#00a67e] ring-1 ring-[#00a67e]/30'
);

const searchFocusClass = computed(() =>
  props.accent === 'blue'
    ? 'focus:border-blue-600 focus:ring-1 focus:ring-blue-500/30'
    : 'focus:border-[#00a67e] focus:ring-1 focus:ring-[#00a67e]/30'
);

const chipClass = computed(() =>
  props.accent === 'blue'
    ? 'bg-blue-50 text-blue-800 border-blue-200'
    : 'bg-emerald-50 text-emerald-800 border-emerald-200'
);

const badgePillClass = computed(() =>
  props.accent === 'blue' ? 'bg-blue-50 text-blue-700' : 'bg-emerald-50 text-[#00a67e]'
);

const selectedRowClass = computed(() =>
  props.accent === 'blue'
    ? 'bg-blue-50/70 text-blue-900 font-semibold'
    : 'bg-emerald-50/70 text-emerald-900 font-semibold'
);

const checkboxActiveClass = computed(() =>
  props.accent === 'blue' ? 'bg-blue-600 border-blue-600' : 'bg-[#00a67e] border-[#00a67e]'
);

const checkIconClass = computed(() =>
  props.accent === 'blue' ? 'text-blue-600' : 'text-[#00a67e]'
);

const othersBtnClass = computed(() =>
  props.accent === 'blue'
    ? 'text-blue-700 hover:bg-blue-50'
    : 'text-[#00a67e] hover:bg-emerald-50'
);

function isSelected(name) {
  const target = normalize(name);
  if (props.multiple) {
    return selectedList.value.some((s) => normalize(s) === target);
  }
  return normalize(singleValue.value) === target;
}

function toggleDropdown() {
  if (props.disabled) return;
  isOpen.value = !isOpen.value;
  if (isOpen.value) {
    validationError.value = '';
    nextTick(() => {
      searchInputRef.value?.focus();
    });
  } else {
    searchQuery.value = '';
  }
}

function closeDropdown() {
  isOpen.value = false;
  searchQuery.value = '';
}

function selectNone() {
  validationError.value = '';
  emit('update:modelValue', props.noneLabel);
  closeDropdown();
}

function toggleOption(name) {
  validationError.value = '';
  if (!props.multiple) {
    emit('update:modelValue', name);
    closeDropdown();
    return;
  }

  // Remove None / None Reported when any actual condition is chosen
  const current = selectedList.value.filter((item) => !isNoneValue(item));
  const idx = current.findIndex((item) => normalize(item) === normalize(name));
  if (idx >= 0) {
    current.splice(idx, 1);
  } else {
    current.push(name);
  }
  emit('update:modelValue', current.join(', '));
}

function removeItem(name) {
  if (!props.multiple) {
    emit('update:modelValue', '');
    return;
  }
  const updated = selectedList.value.filter((item) => normalize(item) !== normalize(name));
  emit('update:modelValue', updated.join(', '));
}

function clearAll() {
  emit('update:modelValue', '');
}

function handleSearchEnter() {
  if (filteredOptions.value.length === 1) {
    toggleOption(filteredOptions.value[0].name);
  } else if (filteredOptions.value.length === 0 && props.allowAdd && searchQuery.value.trim()) {
    openCustomInput();
  }
}

function openCustomInput() {
  const prefill = searchQuery.value.trim();
  closeDropdown();
  showCustomPanel.value = true;
  customError.value = '';
  duplicateExisting.value = null;
  if (prefill) {
    customInput.value = prefill;
  }
  nextTick(() => {
    customInputRef.value?.focus();
  });
}

function closeCustomPanel() {
  showCustomPanel.value = false;
  customInput.value = '';
  customError.value = '';
  duplicateExisting.value = null;
}

function selectDuplicateExisting() {
  if (!duplicateExisting.value) return;
  const existingName = duplicateExisting.value.name;
  if (props.multiple) {
    if (!isSelected(existingName)) {
      toggleOption(existingName);
    }
  } else {
    emit('update:modelValue', existingName);
  }
  closeCustomPanel();
}

function showSavedMessage(msg) {
  savedFeedback.value = msg;
  if (feedbackTimeout) clearTimeout(feedbackTimeout);
  feedbackTimeout = setTimeout(() => {
    savedFeedback.value = '';
  }, 4500);
}

async function saveCustomTerm() {
  customError.value = '';
  duplicateExisting.value = null;

  const cleaned = String(customInput.value || '').trim().replace(/\s+/g, ' ');
  const norm = normalize(cleaned);

  const blocked = [
    'none',
    'none reported',
    'n/a',
    'na',
    'nil',
    'null',
    'other',
    'others',
    'others (please specify)',
    'please specify'
  ];

  if (cleaned.length < 2 || !/[A-Za-z]/.test(cleaned) || blocked.includes(norm)) {
    customError.value = `Please enter a valid ${singularLabel.value.toLowerCase()} (at least 2 characters with letters; placeholder values are not allowed).`;
    return;
  }

  // Client-side duplicate check (case-insensitive & whitespace-normalized)
  const localDup = sortedOptions.value.find((opt) => normalize(opt.name) === norm);
  if (localDup) {
    duplicateExisting.value = localDup;
    customError.value = `"${localDup.name}" already exists in the dropdown list.`;
    return;
  }

  isSavingCustom.value = true;
  try {
    const res = await dataStore.addMedicalTerm(props.termType, cleaned);
    const savedName = res?.term?.name || cleaned;

    if (props.multiple) {
      const current = selectedList.value.filter((item) => !isNoneValue(item));
      if (!current.some((item) => normalize(item) === normalize(savedName))) {
        current.push(savedName);
      }
      emit('update:modelValue', current.join(', '));
    } else {
      emit('update:modelValue', savedName);
    }

    emit('term-added', res?.term || { name: savedName });
    closeCustomPanel();
    validationError.value = '';

    const sharedNote =
      props.termType === 'diagnosis'
        ? `Saved "${savedName}" to Master Diagnoses (available in both Primary & Additional Diagnosis).`
        : `Saved "${savedName}" to database and added to dropdown.`;
    showSavedMessage(sharedNote);
  } catch (err) {
    const data = err?.response?.data;
    if (data?.duplicate && data?.existing) {
      duplicateExisting.value = data.existing;
      customError.value = data.message || `"${data.existing.name}" already exists.`;
    } else {
      customError.value = data?.message || err?.humanMessage || 'Failed to save new entry. Please try again.';
    }
  } finally {
    isSavingCustom.value = false;
  }
}

function onNativeInvalid(e) {
  e.preventDefault();
  validationError.value = `Please select ${props.label || 'a value'} from the dropdown.`;
}

watch(
  () => props.modelValue,
  () => {
    if (hasValidSelection.value) {
      validationError.value = '';
    }
  }
);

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
  if (feedbackTimeout) clearTimeout(feedbackTimeout);
});
</script>
