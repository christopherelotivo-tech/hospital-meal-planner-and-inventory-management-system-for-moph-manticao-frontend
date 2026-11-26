<template>
  <div class="space-y-3" ref="containerRef">
    <!-- Label & Selected Count -->
    <div class="flex items-center justify-between gap-2">
      <label class="block text-sm font-semibold text-gray-700">
        Medical Orders <span class="text-red-500">*</span>
      </label>
      <span
        v-if="selectedItems.length > 0"
        class="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-blue-50 text-blue-700 border border-blue-200"
      >
        {{ selectedItems.length }} {{ selectedItems.length === 1 ? 'order' : 'orders' }} selected
      </span>
    </div>

    <!-- Compact Multi-Select Trigger -->
    <div class="relative">
      <div
        role="combobox"
        :aria-expanded="isOpen"
        aria-haspopup="listbox"
        tabindex="0"
        @click="toggleOpen"
        @keydown.enter.prevent="toggleOpen"
        @keydown.space.prevent="toggleOpen"
        @keydown.escape.stop="closeDropdown"
        class="w-full min-h-[46px] px-3.5 py-2 border-2 rounded-xl bg-white transition-all flex items-center justify-between gap-2 cursor-pointer focus:outline-none"
        :class="[
          validationState?.generalError
            ? 'border-red-400 ring-2 ring-red-100'
            : (isOpen ? 'border-blue-600 ring-2 ring-blue-100' : 'border-gray-200 hover:border-blue-300'),
          disabled ? 'opacity-60 pointer-events-none bg-gray-50' : ''
        ]"
      >
        <!-- Selected Chips or Default Placeholder -->
        <div class="flex-1 flex flex-wrap items-center gap-1.5 min-w-0">
          <span v-if="selectedItems.length === 0" class="text-sm text-gray-400 select-none">
            Select medical orders...
          </span>

          <span
            v-for="(item, idx) in selectedItems"
            :key="getItemKey(item, idx)"
            class="inline-flex items-center gap-1.5 pl-2.5 pr-1.5 py-1 rounded-lg text-xs font-semibold border max-w-full"
            :class="itemNeedsAttention(item, idx)
              ? 'bg-amber-50 text-amber-800 border-amber-300'
              : (item.isCustom ? 'bg-indigo-50 text-indigo-800 border-indigo-200' : 'bg-blue-50 text-blue-800 border-blue-200')"
          >
            <span class="truncate max-w-[260px]" :title="formatChipTitle(item)">
              {{ item.name }}
              <span v-if="item.details" class="font-normal opacity-80">: {{ item.details }}</span>
            </span>
            <span
              v-if="item.requiresInstructions && !item.details?.trim()"
              class="text-[10px] font-bold px-1.5 py-0.2 rounded bg-amber-200/80 text-amber-900 shrink-0"
            >
              Details needed
            </span>
            <span
              v-else-if="item.isLegacy"
              class="text-[10px] font-semibold px-1.5 py-0.2 rounded bg-slate-200/80 text-slate-700 shrink-0"
            >
              Saved
            </span>
            <span
              v-else-if="item.isCustom"
              class="text-[10px] font-semibold px-1.5 py-0.2 rounded bg-indigo-100 text-indigo-700 shrink-0"
            >
              Custom
            </span>
            <button
              type="button"
              @click.stop="removeSelectedItem(idx)"
              class="p-0.5 rounded-full hover:bg-black/10 transition-colors cursor-pointer shrink-0 focus:outline-none"
              :aria-label="`Remove ${item.name}`"
              :title="`Remove ${item.name}`"
            >
              <X :size="12" />
            </button>
          </span>
        </div>

        <!-- Right Controls -->
        <div class="flex items-center gap-1 shrink-0">
          <ChevronDown
            :size="18"
            class="text-gray-400 transition-transform duration-150"
            :class="{ 'rotate-180 text-blue-600': isOpen }"
          />
        </div>
      </div>

      <!-- Categorized Searchable Dropdown Panel (Hidden by Default) -->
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
          class="absolute left-0 right-0 mt-1.5 bg-white border border-gray-200 rounded-xl shadow-2xl z-40 overflow-hidden"
        >
          <!-- Search Bar inside Dropdown -->
          <div class="p-2.5 border-b border-gray-100 bg-gray-50/80">
            <div class="relative">
              <Search :size="14" class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
              <input
                ref="searchInputRef"
                v-model="searchQuery"
                type="text"
                placeholder="Search medical orders or categories..."
                class="w-full pl-8 pr-7 py-1.5 text-xs bg-white border border-gray-200 rounded-lg focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-500 text-gray-800 placeholder-gray-400"
                @keydown.escape.stop="closeDropdown"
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

          <!-- Categorized Options with Checkboxes -->
          <div class="max-h-64 overflow-y-auto divide-y divide-gray-100">
            <template v-for="group in filteredCategoryGroups" :key="group.category">
              <div>
                <div class="px-3.5 py-1.5 bg-slate-50/90 border-b border-gray-100 flex items-center justify-between sticky top-0 z-10">
                  <span class="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    {{ group.category }}
                  </span>
                  <span class="text-[10px] font-semibold text-slate-400">
                    {{ group.items.length }}
                  </span>
                </div>

                <div class="divide-y divide-gray-50">
                  <button
                    v-for="tpl in group.items"
                    :key="tpl.id || tpl.name"
                    type="button"
                    @click="toggleTemplate(tpl)"
                    class="w-full px-3.5 py-2 text-left text-xs flex items-center justify-between gap-2.5 transition-colors cursor-pointer"
                    :class="isTemplateSelected(tpl) ? 'bg-blue-50/70 text-blue-900 font-semibold' : 'text-gray-700 hover:bg-gray-50'"
                  >
                    <div class="flex items-center gap-2.5 min-w-0">
                      <span
                        class="w-4 h-4 rounded border flex items-center justify-center shrink-0 transition-colors"
                        :class="isTemplateSelected(tpl) ? 'bg-blue-600 border-blue-600 text-white' : 'border-gray-300 bg-white'"
                      >
                        <Check v-if="isTemplateSelected(tpl)" :size="11" />
                      </span>
                      <span class="leading-snug">{{ tpl.name }}</span>
                    </div>
                    <span
                      v-if="tpl.requires_instructions"
                      class="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-200 shrink-0"
                    >
                      Details required
                    </span>
                  </button>
                </div>
              </div>
            </template>

            <!-- Empty Search Result -->
            <div v-if="filteredCategoryGroups.length === 0" class="px-4 py-4 text-center text-xs text-gray-400 italic">
              No matching medical order templates found. Use "Others (Please Specify)" below to enter a custom order.
            </div>

            <!-- G. Special Instructions — Pinned Others (Please Specify) -->
            <div class="bg-blue-50/30">
              <div class="px-3.5 py-1.5 bg-slate-50/90 border-b border-gray-100">
                <span class="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  Special Instructions
                </span>
              </div>
              <button
                type="button"
                @click="openCustomOrderInput"
                class="w-full px-3.5 py-2.5 text-left text-xs font-semibold text-blue-700 hover:bg-blue-50 flex items-center gap-2 transition-colors cursor-pointer"
              >
                <PlusCircle :size="14" class="text-blue-600 shrink-0" />
                <span>Others (Please Specify)</span>
              </button>
            </div>
          </div>

          <!-- Dropdown Footer: Count + Clear All + Done -->
          <div class="px-3.5 py-2.5 border-t border-gray-200 bg-gray-50 flex items-center justify-between gap-2">
            <div class="flex items-center gap-3">
              <span class="text-[11px] font-medium text-gray-500">
                <strong class="text-blue-700">{{ selectedItems.length }}</strong> selected
              </span>
              <button
                type="button"
                @click="handleClearAll"
                :disabled="selectedItems.length === 0"
                class="text-xs font-semibold transition-colors"
                :class="selectedItems.length > 0 ? 'text-red-600 hover:text-red-700 hover:underline cursor-pointer' : 'text-gray-300 cursor-not-allowed'"
              >
                Clear All
              </button>
            </div>

            <button
              type="button"
              @click="closeDropdown"
              class="px-3.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-xs transition-colors cursor-pointer"
            >
              Done
            </button>
          </div>
        </div>
      </transition>
    </div>

    <!-- General Required Error -->
    <p v-if="validationState?.generalError" class="text-xs font-medium text-red-600 flex items-center gap-1">
      <AlertCircle :size="13" class="shrink-0" />
      <span>{{ validationState.generalError }}</span>
    </p>

    <!-- Dynamic Patient-Specific Instruction Fields (Only shown for selected orders requiring details) -->
    <div v-if="itemsRequiringDetails.length > 0" class="space-y-2.5 pt-1">
      <div
        v-for="entry in itemsRequiringDetails"
        :key="`detail-${entry.index}-${entry.item.name}`"
        class="p-3 rounded-xl border bg-blue-50/40 space-y-1.5 transition-colors"
        :class="validationState?.itemErrors?.[entry.index] ? 'border-red-300 bg-red-50/40' : 'border-blue-200/80'"
      >
        <div class="flex items-center justify-between gap-2">
          <label class="text-xs font-bold text-gray-800 flex items-center gap-1.5 flex-wrap">
            <span class="text-blue-700">{{ entry.item.name }}</span>
            <span class="text-gray-400 font-normal">→</span>
            <span>{{ entry.item.instructionLabel || 'Additional Instructions' }} <span class="text-red-500">*</span></span>
          </label>
          <button
            type="button"
            @click="removeSelectedItem(entry.index)"
            class="text-gray-400 hover:text-red-600 p-0.5 rounded transition-colors cursor-pointer shrink-0"
            :title="`Remove ${entry.item.name}`"
          >
            <X :size="14" />
          </button>
        </div>

        <input
          :value="entry.item.details"
          @input="updateItemDetails(entry.index, $event.target.value)"
          type="text"
          maxlength="255"
          :placeholder="entry.item.instructionPlaceholder || 'Specify patient-specific instructions...'"
          class="w-full px-3 py-2 text-xs sm:text-sm bg-white border rounded-lg focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100 transition-all"
          :class="validationState?.itemErrors?.[entry.index] ? 'border-red-400' : 'border-gray-200'"
        />

        <p v-if="validationState?.itemErrors?.[entry.index]" class="text-[11px] font-medium text-red-600">
          {{ validationState.itemErrors[entry.index] }}
        </p>
      </div>
    </div>

    <!-- Others (Please Specify) Dynamic Custom Order Box -->
    <div
      v-if="showCustomInput"
      class="p-3.5 rounded-xl border-2 border-blue-200 bg-blue-50/40 space-y-2.5"
    >
      <div class="flex items-center justify-between gap-2">
        <label class="text-xs font-bold text-blue-900">
          Specify Medical Order
        </label>
        <button
          type="button"
          @click="closeCustomOrderInput"
          class="text-xs font-semibold text-gray-500 hover:text-gray-700 cursor-pointer"
        >
          Cancel
        </button>
      </div>

      <div class="flex flex-col sm:flex-row gap-2">
        <input
          ref="customInputRef"
          v-model="customOrderText"
          type="text"
          maxlength="220"
          placeholder="Enter custom medical order..."
          @input="customOrderError = ''"
          @keydown.enter.prevent="addCustomMedicalOrder"
          class="flex-1 px-3.5 py-2 text-sm bg-white border border-blue-300 rounded-lg focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100 transition-all"
        />
        <button
          type="button"
          @click="addCustomMedicalOrder"
          class="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-lg transition-colors shadow-xs whitespace-nowrap cursor-pointer shrink-0"
        >
          Add Medical Order
        </button>
      </div>

      <!-- Optional Explicit "Save as Template" Opt-In (Never Auto-Published) -->
      <div v-if="allowSaveTemplate" class="pt-1 border-t border-blue-200/70 space-y-2">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <label class="inline-flex items-center gap-2 text-[11px] font-medium text-gray-700 cursor-pointer select-none">
            <input
              v-model="saveAsTemplateChecked"
              type="checkbox"
              class="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
            />
            <span>Also submit as a reusable template (requires clinical approval; no patient-specific details)</span>
          </label>
          <select
            v-if="saveAsTemplateChecked"
            v-model="customTemplateCategory"
            class="px-2.5 py-1 text-[11px] font-semibold bg-white border border-gray-200 rounded-lg focus:border-blue-500 outline-none"
          >
            <option v-for="cat in templateCategoryChoices" :key="cat" :value="cat">
              {{ cat }}
            </option>
          </select>
        </div>
      </div>

      <p v-if="customOrderError" class="text-xs font-medium text-red-600">
        {{ customOrderError }}
      </p>
      <p v-if="templateSubmitNotice" class="text-xs font-medium text-blue-700">
        {{ templateSubmitNotice }}
      </p>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, nextTick, onMounted, onBeforeUnmount } from 'vue';
import { ChevronDown, Search, Check, X, PlusCircle, AlertCircle } from 'lucide-vue-next';
import {
  MEDICAL_ORDER_CATEGORIES,
  normalizeMedicalOrderText,
  cleanMedicalOrderText,
  isInvalidCustomOrderText,
  isDuplicateMedicalOrder
} from '@/utils/medicalOrdersHelper';

const props = defineProps({
  modelValue: {
    type: Array,
    default: () => []
  },
  templates: {
    type: Array,
    default: () => []
  },
  categories: {
    type: Array,
    default: () => MEDICAL_ORDER_CATEGORIES
  },
  disabled: {
    type: Boolean,
    default: false
  },
  validationState: {
    type: Object,
    default: () => ({ generalError: '', itemErrors: {} })
  },
  allowSaveTemplate: {
    type: Boolean,
    default: true
  },
  onSubmitTemplate: {
    type: Function,
    default: null
  }
});

const emit = defineEmits(['update:modelValue', 'clear-error']);

const containerRef = ref(null);
const searchInputRef = ref(null);
const customInputRef = ref(null);

const isOpen = ref(false);
const searchQuery = ref('');
const showCustomInput = ref(false);
const customOrderText = ref('');
const customOrderError = ref('');
const saveAsTemplateChecked = ref(false);
const customTemplateCategory = ref('Special Instructions');
const templateSubmitNotice = ref('');

const selectedItems = computed(() => (Array.isArray(props.modelValue) ? props.modelValue : []));

const templateCategoryChoices = computed(() => {
  const base = Array.isArray(props.categories) && props.categories.length > 0
    ? props.categories
    : MEDICAL_ORDER_CATEGORIES;
  return base;
});

const orderedCategories = computed(() => {
  const base = templateCategoryChoices.value.filter((c) => c !== 'Special Instructions');
  const extras = [];
  for (const tpl of props.templates || []) {
    if (tpl?.category && tpl.category !== 'Special Instructions' && !base.includes(tpl.category) && !extras.includes(tpl.category)) {
      extras.push(tpl.category);
    }
  }
  return [...base, ...extras, 'Special Instructions'];
});

const filteredCategoryGroups = computed(() => {
  const q = normalizeMedicalOrderText(searchQuery.value);
  const groups = [];

  for (const category of orderedCategories.value) {
    const items = (props.templates || []).filter((tpl) => {
      if (!tpl || !tpl.name || tpl.category !== category) return false;
      if (!q) return true;
      return (
        normalizeMedicalOrderText(tpl.name).includes(q) ||
        normalizeMedicalOrderText(tpl.category).includes(q)
      );
    });
    if (items.length > 0) {
      groups.push({ category, items });
    }
  }

  return groups;
});

const itemsRequiringDetails = computed(() => {
  const list = [];
  selectedItems.value.forEach((item, index) => {
    if (item && item.requiresInstructions) {
      list.push({ item, index });
    }
  });
  return list;
});

function getItemKey(item, idx) {
  return `${item.templateId || 'custom'}-${normalizeMedicalOrderText(item.name)}-${idx}`;
}

function formatChipTitle(item) {
  return item.details ? `${item.name}: ${item.details}` : item.name;
}

function itemNeedsAttention(item, idx) {
  if (props.validationState?.itemErrors?.[idx]) return true;
  return Boolean(item.requiresInstructions && !cleanMedicalOrderText(item.details || ''));
}

function isTemplateSelected(tpl) {
  const norm = normalizeMedicalOrderText(tpl?.name || '');
  if (!norm) return false;
  return selectedItems.value.some((item) => {
    if (tpl.id && item.templateId && String(item.templateId) === String(tpl.id)) return true;
    return normalizeMedicalOrderText(item.name) === norm;
  });
}

function toggleOpen() {
  if (props.disabled) return;
  isOpen.value = !isOpen.value;
  if (isOpen.value) {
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

function toggleTemplate(tpl) {
  if (!tpl || !tpl.name) return;
  const norm = normalizeMedicalOrderText(tpl.name);
  const existingIdx = selectedItems.value.findIndex((item) => {
    if (tpl.id && item.templateId && String(item.templateId) === String(tpl.id)) return true;
    return normalizeMedicalOrderText(item.name) === norm;
  });

  if (existingIdx !== -1) {
    const next = [...selectedItems.value];
    next.splice(existingIdx, 1);
    emit('update:modelValue', next);
  } else {
    const next = [
      ...selectedItems.value,
      {
        templateId: tpl.id ?? null,
        name: tpl.name,
        category: tpl.category || 'Dietary Orders',
        requiresInstructions: Boolean(tpl.requires_instructions),
        instructionLabel: tpl.instruction_label || 'Additional Instructions',
        instructionPlaceholder: tpl.instruction_placeholder || 'Specify patient-specific instructions...',
        details: '',
        isCustom: false,
        isLegacy: false
      }
    ];
    emit('update:modelValue', next);
  }
  emit('clear-error');
}

function removeSelectedItem(index) {
  const next = [...selectedItems.value];
  next.splice(index, 1);
  emit('update:modelValue', next);
  emit('clear-error');
}

function updateItemDetails(index, rawValue) {
  const next = selectedItems.value.map((item, idx) =>
    idx === index ? { ...item, details: String(rawValue ?? '') } : item
  );
  emit('update:modelValue', next);
  emit('clear-error', index);
}

function handleClearAll() {
  if (selectedItems.value.length === 0) return;
  emit('update:modelValue', []);
  emit('clear-error');
}

function openCustomOrderInput() {
  closeDropdown();
  showCustomInput.value = true;
  customOrderError.value = '';
  templateSubmitNotice.value = '';
  saveAsTemplateChecked.value = false;
  nextTick(() => {
    customInputRef.value?.focus();
  });
}

function closeCustomOrderInput() {
  showCustomInput.value = false;
  customOrderText.value = '';
  customOrderError.value = '';
  templateSubmitNotice.value = '';
  saveAsTemplateChecked.value = false;
}

async function addCustomMedicalOrder() {
  const clean = cleanMedicalOrderText(customOrderText.value);
  if (isInvalidCustomOrderText(clean)) {
    customOrderError.value = 'Please enter a valid custom medical order (at least 2 characters containing letters).';
    return;
  }

  // Case- and whitespace-insensitive duplicate check within current prescription
  if (isDuplicateMedicalOrder(clean, selectedItems.value)) {
    customOrderError.value = `"${clean}" is already included in the selected medical orders.`;
    return;
  }

  // If the typed custom order matches an existing approved template, select that template cleanly instead of duplicating
  const normClean = normalizeMedicalOrderText(clean);
  const matchingTemplate = (props.templates || []).find(
    (tpl) => normalizeMedicalOrderText(tpl?.name || '') === normClean
  );

  if (matchingTemplate) {
    toggleTemplate(matchingTemplate);
    closeCustomOrderInput();
    return;
  }

  // Optional explicit "Save as Template" submission (only when user explicitly opted in)
  if (saveAsTemplateChecked.value && typeof props.onSubmitTemplate === 'function') {
    try {
      await props.onSubmitTemplate({
        name: clean,
        category: customTemplateCategory.value || 'Special Instructions',
        requires_instructions: false
      });
    } catch (err) {
      customOrderError.value =
        err?.response?.data?.message ||
        err?.message ||
        'Unable to submit as reusable template. Uncheck the option to add it for this patient only.';
      return;
    }
  }

  const next = [
    ...selectedItems.value,
    {
      templateId: null,
      name: clean,
      category: 'Special Instructions',
      requiresInstructions: false,
      instructionLabel: '',
      instructionPlaceholder: '',
      details: '',
      isCustom: true,
      isLegacy: false
    }
  ];

  emit('update:modelValue', next);
  emit('clear-error');
  closeCustomOrderInput();
}

function handleClickOutside(event) {
  if (containerRef.value && !containerRef.value.contains(event.target)) {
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
