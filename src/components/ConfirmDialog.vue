<template>
  <Teleport to="body">
  <transition enter-active-class="transition duration-300 ease-out" enter-from-class="transform scale-95 opacity-0" enter-to-class="transform scale-100 opacity-100" leave-active-class="transition duration-200 ease-in" leave-from-class="transform scale-100 opacity-100" leave-to-class="transform scale-95 opacity-0">
    <div v-if="show" class="fixed inset-0 z-[10000] bg-[#000000]/30 backdrop-blur-sm flex justify-center items-center overflow-y-auto font-sans p-4" style="isolation: isolate;">
      <div class="bg-white rounded-[1.5rem] w-full max-w-sm shadow-[0_20px_60px_-15px_rgba(0,0,0,0.15)] overflow-hidden border border-gray-100 flex flex-col transform transition-all relative">
        
        <!-- Header -->
        <div class="px-6 pt-8 pb-4 text-center">
          <div class="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4 border" :class="iconBgClass">
            <component :is="iconComponent" :size="24" :class="iconTextClass" />
          </div>
          <h3 class="text-xl font-bold text-gray-800 mb-2 font-caprasimo">{{ title }}</h3>
          <p class="text-[13px] text-gray-500 font-medium leading-relaxed">
            {{ message }}
          </p>
        </div>

        <!-- Actions -->
        <div class="px-6 pb-6 pt-2 flex space-x-3">
          <button
            @click="$emit('cancel')"
            class="flex-1 px-4 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl text-sm font-bold transition-colors"
          >
            Cancel
          </button>
          <button
            @click="handleConfirm"
            :disabled="loading"
            class="flex-1 px-4 py-2.5 rounded-xl text-sm font-bold transition-all flex justify-center items-center gap-2 text-white shadow-sm"
            :class="[buttonClass, {'opacity-70 cursor-not-allowed': loading}]"
          >
            <Loader2 v-if="loading" :size="16" class="animate-spin" />
            <span>{{ loading ? loadingText : confirmText }}</span>
          </button>
        </div>
      </div>
    </div>
  </transition>
</Teleport>
</template>

<script setup>
import { computed } from 'vue';
import { AlertTriangle, Trash2, ShieldAlert, Loader2 } from 'lucide-vue-next';

const props = defineProps({
  show: Boolean,
  title: {
    type: String,
    default: 'Confirm Action'
  },
  message: {
    type: String,
    default: 'Are you sure you want to proceed?'
  },
  confirmText: {
    type: String,
    default: 'Confirm'
  },
  loadingText: {
    type: String,
    default: 'Processing...'
  },
  variant: {
    type: String,
    default: 'danger', // 'danger' | 'warning' | 'primary'
    validator: (value) => ['danger', 'warning', 'primary'].includes(value)
  },
  loading: Boolean
});

const emit = defineEmits(['cancel', 'confirm']);

function handleConfirm() {
  if (!props.loading) {
    emit('confirm');
  }
}

const iconComponent = computed(() => {
  if (props.variant === 'danger') return Trash2;
  if (props.variant === 'warning') return AlertTriangle;
  return ShieldAlert;
});

const iconBgClass = computed(() => {
  if (props.variant === 'danger') return 'bg-red-50 border-red-100';
  if (props.variant === 'warning') return 'bg-amber-50 border-amber-100';
  return 'bg-blue-50 border-blue-100';
});

const iconTextClass = computed(() => {
  if (props.variant === 'danger') return 'text-red-500';
  if (props.variant === 'warning') return 'text-amber-500';
  return 'text-blue-500';
});

const buttonClass = computed(() => {
  if (props.variant === 'danger') return 'bg-red-500 hover:bg-red-600 shadow-red-500/30';
  if (props.variant === 'warning') return 'bg-amber-500 hover:bg-amber-600 shadow-amber-500/30';
  return 'bg-[#00a67e] hover:bg-[#008a61] shadow-[#00a67e]/30';
});
</script>
