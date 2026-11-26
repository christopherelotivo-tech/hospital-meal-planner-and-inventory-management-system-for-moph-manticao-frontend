<template>
  <div class="inline-flex flex-wrap items-center gap-2 print:hidden">
    <!-- Print Button -->
    <button
      type="button"
      @click="$emit('print')"
      :disabled="disabled || loading"
      :class="printButtonClass"
      :title="printTooltip || printLabel"
    >
      <Printer :size="iconSize" class="shrink-0" />
      <span v-if="!iconOnly" :class="labelVisibilityClass">{{ printLabel }}</span>
    </button>

    <!-- Download PDF Button -->
    <button
      type="button"
      @click="$emit('download')"
      :disabled="disabled || loading"
      :class="downloadButtonClass"
      :title="loading ? 'Generating PDF...' : (downloadTooltip || downloadLabel)"
    >
      <Loader2 v-if="loading" :size="iconSize" class="animate-spin shrink-0" />
      <Download v-else :size="iconSize" class="shrink-0" />
      <span v-if="!iconOnly" :class="labelVisibilityClass">
        {{ loading ? 'Generating PDF...' : downloadLabel }}
      </span>
    </button>
  </div>
</template>

<script setup>
import { computed } from 'vue';
import { Printer, Download, Loader2 } from 'lucide-vue-next';

const props = defineProps({
  printLabel: {
    type: String,
    default: 'Print'
  },
  downloadLabel: {
    type: String,
    default: 'Download PDF'
  },
  printTooltip: {
    type: String,
    default: ''
  },
  downloadTooltip: {
    type: String,
    default: ''
  },
  loading: {
    type: Boolean,
    default: false
  },
  disabled: {
    type: Boolean,
    default: false
  },
  iconOnly: {
    type: Boolean,
    default: false
  },
  compactMobileLabels: {
    type: Boolean,
    default: false
  },
  size: {
    type: String,
    default: 'md', // 'xs' | 'sm' | 'md'
    validator: (v) => ['xs', 'sm', 'md'].includes(v)
  },
  theme: {
    type: String,
    default: 'emerald', // 'emerald' | 'glass' | 'blue' | 'orange' | 'slate' | 'soft-emerald' | 'neutral'
    validator: (v) => ['emerald', 'glass', 'blue', 'orange', 'slate', 'soft-emerald', 'neutral'].includes(v)
  }
});

defineEmits(['print', 'download']);

const iconSize = computed(() => {
  if (props.size === 'xs') return 14;
  if (props.size === 'sm') return 15;
  return 16;
});

const labelVisibilityClass = computed(() => (props.compactMobileLabels ? 'hidden sm:inline' : ''));

const sizeClasses = computed(() => {
  if (props.iconOnly) {
    return 'p-1.5 rounded-lg';
  }
  if (props.size === 'xs') {
    return 'px-3.5 py-2 rounded-xl text-xs font-semibold space-x-2';
  }
  if (props.size === 'sm') {
    return 'px-4 py-2 rounded-lg text-sm font-semibold space-x-2';
  }
  return 'px-4 md:px-5 py-2.5 rounded-xl text-sm font-semibold space-x-2';
});

const baseBtn = 'inline-flex items-center justify-center transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap';

const printButtonClass = computed(() => {
  const map = {
    emerald: 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm',
    glass: 'bg-white/20 hover:bg-white/30 text-white border border-white/30',
    blue: 'bg-blue-600 hover:bg-blue-700 text-white shadow-sm',
    orange: 'bg-orange-600 hover:bg-orange-700 text-white shadow-sm',
    slate: 'bg-slate-600 hover:bg-slate-700 text-white shadow-sm',
    'soft-emerald': 'bg-emerald-100 hover:bg-emerald-200 text-emerald-700',
    neutral: 'bg-gray-200 hover:bg-gray-300 text-gray-700'
  };
  return `${baseBtn} ${sizeClasses.value} ${map[props.theme] || map.emerald}`;
});

const downloadButtonClass = computed(() => {
  const map = {
    emerald: 'bg-white hover:bg-emerald-50 text-emerald-700 border border-emerald-300 shadow-sm',
    glass: 'bg-white text-[#007a5e] hover:bg-emerald-50 shadow-sm font-bold',
    blue: 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm',
    orange: 'bg-white hover:bg-orange-50 text-orange-700 border border-orange-300 shadow-sm',
    slate: 'bg-purple-600 hover:bg-purple-700 text-white shadow-sm',
    'soft-emerald': 'bg-[#00a67e] hover:bg-[#008a61] text-white shadow-sm',
    neutral: 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm'
  };
  return `${baseBtn} ${sizeClasses.value} ${map[props.theme] || map.emerald}`;
});
</script>
